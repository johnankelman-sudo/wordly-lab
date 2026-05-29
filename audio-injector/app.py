# app.py — v1.0 — Wordly Audio Injector backend
# Accepts MP3/MP4/URL/YouTube/Vimeo, converts to PCM, streams to Wordly /present WSS endpoint
# Part of wordly-lab — internal POC, not SOC 2 hardened

import os
import sys
import re
import json
import queue
import asyncio
import shutil
import tempfile
import threading
import subprocess

from flask import Flask, render_template, request, Response, jsonify
from dotenv import load_dotenv
import requests as http_requests
import yt_dlp

# Reach up to common/ regardless of working directory
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from common.session_utils import validate_session_id

load_dotenv()

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 500 * 1024 * 1024  # 500MB upload limit

# ─── Constants ───────────────────────────────────────────────
WORDLY_PRESENT_URL = 'wss://endpoint.wordly.ai/present'
SAMPLE_RATE = 16000
CHUNK_BYTES = 3200   # 100ms of PCM 16-bit mono at 16kHz
ALLOWED_EXTENSIONS = {'mp3', 'mp4', 'wav', 'm4a', 'aac', 'ogg', 'flac'}

# ─── Global stream state (single-user POC) ───────────────────
stream_state: dict = {
    'running': False,
    'stop_event': None,
    'status_queue': queue.Queue(),
}


# ─── Helpers ─────────────────────────────────────────────────

def push_status(message: str, level: str = 'info'):
    """Push a status message to the SSE queue."""
    stream_state['status_queue'].put({'message': message, 'level': level})


def detect_source_type(source: str) -> str:
    """Return 'ytdlp', 'url', or 'file'."""
    yt_vimeo = [
        r'youtube\.com/', r'youtu\.be/', r'vimeo\.com/'
    ]
    for pattern in yt_vimeo:
        if re.search(pattern, source):
            return 'ytdlp'
    if source.startswith('http://') or source.startswith('https://'):
        return 'url'
    return 'file'


def acquire_audio(source: str, tmp_dir: str) -> str | None:
    """Download or locate audio. Returns path to raw file, or None on failure."""
    source_type = detect_source_type(source)

    if source_type == 'ytdlp':
        push_status('Fetching audio via yt-dlp...')
        raw_path = os.path.join(tmp_dir, 'raw')
        ydl_opts = {
            'format': 'bestaudio/best',
            'outtmpl': raw_path + '.%(ext)s',
            'quiet': True,
            'no_warnings': True,
        }
        try:
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                ydl.download([source])
            # Find what yt-dlp actually saved
            for fname in os.listdir(tmp_dir):
                if fname.startswith('raw.'):
                    return os.path.join(tmp_dir, fname)
            push_status('yt-dlp completed but no file found.', 'error')
            return None
        except Exception as e:
            push_status(f'yt-dlp error: {e}', 'error')
            return None

    elif source_type == 'url':
        push_status('Downloading from URL...')
        try:
            resp = http_requests.get(source, stream=True, timeout=60)
            resp.raise_for_status()
            ext = source.split('.')[-1].split('?')[0][:5] or 'mp3'
            out_path = os.path.join(tmp_dir, f'raw.{ext}')
            with open(out_path, 'wb') as f:
                for chunk in resp.iter_content(chunk_size=65536):
                    f.write(chunk)
            return out_path
        except Exception as e:
            push_status(f'Download error: {e}', 'error')
            return None

    else:
        # Already on disk (file upload)
        return source


def convert_to_pcm(input_path: str, tmp_dir: str) -> str | None:
    """Convert any audio/video to raw PCM s16le 16kHz mono."""
    push_status('Converting to PCM (this may take a moment)...')
    output_path = os.path.join(tmp_dir, 'audio.pcm')
    cmd = [
        'ffmpeg', '-y',
        '-i', input_path,
        '-ar', str(SAMPLE_RATE),
        '-ac', '1',
        '-f', 's16le',
        output_path,
        '-loglevel', 'error'
    ]
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
        if result.returncode != 0:
            push_status(f'FFmpeg conversion failed: {result.stderr}', 'error')
            return None
        push_status('Conversion complete.')
        return output_path
    except FileNotFoundError:
        push_status('FFmpeg not found. Contact your administrator.', 'error')
        return None
    except subprocess.TimeoutExpired:
        push_status('Conversion timed out (file may be too large).', 'error')
        return None


async def stream_to_wordly(pcm_path: str, session_id: str, passcode: str,
                            stop_event: threading.Event):
    """Open WSS to Wordly /present and stream PCM in real-time chunks."""
    import websockets

    url = f'{WORDLY_PRESENT_URL}?sessionId={session_id}'
    if passcode:
        url += f'&passcode={passcode}'

    push_status(f'Connecting to Wordly session {session_id}...')

    try:
        async with websockets.connect(url) as ws:
            push_status('Connected. Streaming audio...', 'success')

            file_size = os.path.getsize(pcm_path)
            total_chunks = file_size // CHUNK_BYTES
            chunks_sent = 0

            with open(pcm_path, 'rb') as f:
                while not stop_event.is_set():
                    chunk = f.read(CHUNK_BYTES)
                    if not chunk:
                        push_status('Audio file complete. Stream finished.', 'success')
                        break

                    await ws.send(chunk)
                    chunks_sent += 1

                    # Progress update every 10 seconds (~100 chunks)
                    if chunks_sent % 100 == 0:
                        pct = int((chunks_sent / total_chunks) * 100) if total_chunks else 0
                        elapsed_sec = chunks_sent // 10
                        push_status(f'Streaming... {elapsed_sec}s sent ({pct}%)', 'info')

                    await asyncio.sleep(0.1)  # Pace at real-time (100ms per chunk)

            if stop_event.is_set():
                push_status('Stream stopped by user.', 'warning')

    except Exception as e:
        push_status(f'WebSocket error: {e}', 'error')


def run_stream_thread(source: str, session_id: str, passcode: str,
                       tmp_dir: str, stop_event: threading.Event):
    """Worker thread: acquire → convert → stream → cleanup."""
    try:
        raw_path = acquire_audio(source, tmp_dir)
        if not raw_path or stop_event.is_set():
            return

        pcm_path = convert_to_pcm(raw_path, tmp_dir)
        if not pcm_path or stop_event.is_set():
            return

        asyncio.run(stream_to_wordly(pcm_path, session_id, passcode, stop_event))

    except Exception as e:
        push_status(f'Unexpected error: {e}', 'error')

    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)
        stream_state['running'] = False
        push_status('Session ended.', 'info')


# ─── Routes ──────────────────────────────────────────────────

@app.route('/')
def index():
    return render_template('index.html')


@app.route('/start', methods=['POST'])
def start():
    if stream_state['running']:
        return jsonify({'error': 'A stream is already running. Stop it first.'}), 400

    session_id_raw = request.form.get('session_id', '').strip()
    passcode = request.form.get('passcode', '').strip()
    url_source = request.form.get('url_source', '').strip()
    file_upload = request.files.get('file_upload')

    # Validate and normalize session ID
    session_id, err = validate_session_id(session_id_raw)
    if err:
        return jsonify({'error': err}), 400

    # Determine source
    tmp_dir = tempfile.mkdtemp()

    if file_upload and file_upload.filename:
        ext = file_upload.filename.rsplit('.', 1)[-1].lower()
        if ext not in ALLOWED_EXTENSIONS:
            shutil.rmtree(tmp_dir, ignore_errors=True)
            return jsonify({
                'error': f'Unsupported file type ".{ext}". Accepted: MP3, MP4, WAV, M4A, AAC.'
            }), 400
        save_path = os.path.join(tmp_dir, f'upload.{ext}')
        file_upload.save(save_path)
        source = save_path

    elif url_source:
        source = url_source

    else:
        shutil.rmtree(tmp_dir, ignore_errors=True)
        return jsonify({'error': 'Provide a file or a URL.'}), 400

    # Clear stale status messages
    while not stream_state['status_queue'].empty():
        try:
            stream_state['status_queue'].get_nowait()
        except queue.Empty:
            break

    # Start stream thread
    stop_event = threading.Event()
    stream_state['running'] = True
    stream_state['stop_event'] = stop_event

    thread = threading.Thread(
        target=run_stream_thread,
        args=(source, session_id, passcode, tmp_dir, stop_event),
        daemon=True
    )
    thread.start()

    return jsonify({'ok': True, 'session_id': session_id})


@app.route('/stop', methods=['POST'])
def stop():
    if stream_state['stop_event']:
        stream_state['stop_event'].set()
    stream_state['running'] = False
    return jsonify({'ok': True})


@app.route('/status')
def status_stream():
    """Server-Sent Events endpoint for real-time status updates."""
    def generate():
        while True:
            try:
                item = stream_state['status_queue'].get(timeout=25)
                yield f"data: {json.dumps(item)}\n\n"
            except queue.Empty:
                # Keepalive ping
                yield f"data: {json.dumps({'message': '', 'level': 'ping'})}\n\n"

    return Response(
        generate(),
        mimetype='text/event-stream',
        headers={
            'Cache-Control': 'no-cache',
            'X-Accel-Buffering': 'no',
            'Connection': 'keep-alive',
        }
    )


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=False, host='0.0.0.0', port=port)

import os
import json
import re

from flask import Flask, jsonify, request, send_from_directory
from dotenv import load_dotenv

from database import init_db, get_all_items, get_item, create_item, update_item, delete_item, get_stats

load_dotenv()

ANTHROPIC_API_KEY = os.environ.get('ANTHROPIC_API_KEY', '')
CLAUDE_MODEL = 'claude-sonnet-4-6'
FRONTEND_DIST = os.path.join(os.path.dirname(__file__), 'frontend', 'dist')

app = Flask(__name__, static_folder=FRONTEND_DIST, static_url_path='')

_db_ready = False


@app.before_request
def ensure_db():
    global _db_ready
    if not _db_ready:
        init_db()
        _db_ready = True


# ─── React SPA catch-all ──────────────────────────────────────

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_react(path):
    full = os.path.join(FRONTEND_DIST, path)
    if path and os.path.exists(full):
        return send_from_directory(FRONTEND_DIST, path)
    index = os.path.join(FRONTEND_DIST, 'index.html')
    if os.path.exists(index):
        return send_from_directory(FRONTEND_DIST, 'index.html')
    return jsonify({'error': 'Frontend not built. Run: cd frontend && npm run build'}), 404


# ─── Items ───────────────────────────────────────────────────

@app.route('/api/items', methods=['GET'])
def list_items():
    items = get_all_items(
        status=request.args.get('status'),
        category=request.args.get('category'),
        q=request.args.get('q'),
    )
    return jsonify({'items': items})


@app.route('/api/items', methods=['POST'])
def add_item():
    data = request.get_json(silent=True) or {}
    if not data.get('title', '').strip():
        return jsonify({'error': 'title is required'}), 400
    item = create_item(data)
    return jsonify({'item': item}), 201


@app.route('/api/items/<int:item_id>', methods=['GET'])
def get_one(item_id):
    item = get_item(item_id)
    if not item:
        return jsonify({'error': 'not found'}), 404
    return jsonify({'item': item})


@app.route('/api/items/<int:item_id>', methods=['PUT', 'PATCH'])
def patch_item(item_id):
    data = request.get_json(silent=True) or {}
    item = update_item(item_id, data)
    if not item:
        return jsonify({'error': 'not found'}), 404
    return jsonify({'item': item})


@app.route('/api/items/<int:item_id>', methods=['DELETE'])
def remove_item(item_id):
    item = get_item(item_id)
    if not item:
        return jsonify({'error': 'not found'}), 404
    delete_item(item_id)
    return '', 204


# ─── Stats ───────────────────────────────────────────────────

@app.route('/api/stats', methods=['GET'])
def stats():
    return jsonify(get_stats())


# ─── AI Recommendations ──────────────────────────────────────

def _generate_suggestions():
    if not ANTHROPIC_API_KEY:
        return []

    import anthropic

    completed = get_all_items(status='completed')
    context_lines = [
        f"- {i['title']} [{i['category']}]" + (f" rated {i['rating']}/5" if i.get('rating') else '')
        for i in completed[-20:]
    ]
    context = '\n'.join(context_lines) if context_lines else 'No completed items yet — suggest a variety of family-friendly ideas.'

    prompt = f"""You are a warm, enthusiastic family activity advisor. Based on what this family has done:

{context}

Suggest 6 wonderful new bucket list ideas. Respond ONLY with a valid JSON array, no other text.
Each object must have exactly these keys:
- "title": string (short, 3-7 words, fun and memorable)
- "description": string (1-2 warm sentences describing the experience)
- "category": must be exactly one of: "Travel", "Food & Dining", "Adventure & Outdoors", "Arts & Culture", "Entertainment", "Home & Family", "Learning", "Special Moments"
- "why": string (1 sentence connecting it to what they've enjoyed)

Example: [{{"title": "Sunrise Hike Together", "description": "Watch the world wake up from a mountain peak.", "category": "Adventure & Outdoors", "why": "Perfect for adventure-loving families."}}]"""

    client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)
    message = client.messages.create(
        model=CLAUDE_MODEL,
        max_tokens=1200,
        messages=[{'role': 'user', 'content': prompt}],
    )
    raw = message.content[0].text.strip()

    # Strip markdown code fences if present
    raw = re.sub(r'^```(?:json)?\s*', '', raw)
    raw = re.sub(r'\s*```$', '', raw)

    try:
        return json.loads(raw.strip())
    except json.JSONDecodeError:
        # Try to extract JSON array with regex as fallback
        match = re.search(r'\[.*\]', raw, re.DOTALL)
        if match:
            return json.loads(match.group())
        return []


@app.route('/api/recommend', methods=['POST'])
def recommend():
    try:
        suggestions = _generate_suggestions()
    except Exception as e:
        return jsonify({'error': str(e), 'suggestions': []}), 500
    return jsonify({'suggestions': suggestions})


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    app.run(debug=True, port=port)

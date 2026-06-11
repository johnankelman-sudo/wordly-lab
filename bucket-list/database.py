import sqlite3
import json
import os
from datetime import datetime

DB_PATH = os.environ.get('DB_PATH', os.path.join(os.path.dirname(__file__), 'bucket_list.db'))


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_conn() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS items (
                id           INTEGER PRIMARY KEY AUTOINCREMENT,
                title        TEXT    NOT NULL,
                description  TEXT,
                category     TEXT    NOT NULL DEFAULT 'other',
                location     TEXT,
                status       TEXT    NOT NULL DEFAULT 'wishlist',
                priority     TEXT    NOT NULL DEFAULT 'medium',
                rating       INTEGER,
                notes        TEXT,
                tags         TEXT    DEFAULT '[]',
                created_at   TEXT    DEFAULT (datetime('now')),
                completed_at TEXT
            )
        """)
        conn.commit()


def row_to_dict(row):
    d = dict(row)
    if d.get('tags'):
        try:
            d['tags'] = json.loads(d['tags'])
        except (json.JSONDecodeError, TypeError):
            d['tags'] = []
    return d


def get_all_items(status=None, category=None, q=None):
    sql = "SELECT * FROM items WHERE 1=1"
    params = []
    if status:
        sql += " AND status = ?"
        params.append(status)
    if category:
        sql += " AND category = ?"
        params.append(category)
    if q:
        sql += " AND (title LIKE ? OR description LIKE ? OR location LIKE ?)"
        like = f"%{q}%"
        params.extend([like, like, like])
    sql += " ORDER BY CASE status WHEN 'planned' THEN 0 WHEN 'wishlist' THEN 1 ELSE 2 END, created_at DESC"
    with get_conn() as conn:
        rows = conn.execute(sql, params).fetchall()
    return [row_to_dict(r) for r in rows]


def get_item(item_id):
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
    return row_to_dict(row) if row else None


def create_item(data):
    fields = ['title', 'description', 'category', 'location', 'status', 'priority', 'tags']
    cols = [f for f in fields if f in data]
    values = []
    for f in cols:
        values.append(json.dumps(data[f]) if f == 'tags' and isinstance(data[f], list) else data[f])
    sql = f"INSERT INTO items ({', '.join(cols)}) VALUES ({', '.join(['?'] * len(cols))})"
    with get_conn() as conn:
        cursor = conn.execute(sql, values)
        conn.commit()
        return get_item(cursor.lastrowid)


def update_item(item_id, data):
    allowed = ['title', 'description', 'category', 'location', 'status', 'priority', 'rating', 'notes', 'tags']
    updates = {}
    for k in allowed:
        if k in data:
            updates[k] = json.dumps(data[k]) if k == 'tags' and isinstance(data[k], list) else data[k]

    if 'status' in data and data['status'] == 'completed':
        updates['completed_at'] = datetime.utcnow().isoformat()
    elif 'status' in data and data['status'] != 'completed':
        updates['completed_at'] = None

    if not updates:
        return get_item(item_id)

    set_clause = ', '.join(f"{k} = ?" for k in updates)
    sql = f"UPDATE items SET {set_clause} WHERE id = ?"
    with get_conn() as conn:
        conn.execute(sql, list(updates.values()) + [item_id])
        conn.commit()
    return get_item(item_id)


def delete_item(item_id):
    with get_conn() as conn:
        conn.execute("DELETE FROM items WHERE id = ?", (item_id,))
        conn.commit()


def get_stats():
    with get_conn() as conn:
        total = conn.execute("SELECT COUNT(*) FROM items").fetchone()[0]
        completed = conn.execute("SELECT COUNT(*) FROM items WHERE status = 'completed'").fetchone()[0]
        avg_row = conn.execute(
            "SELECT AVG(rating) FROM items WHERE status = 'completed' AND rating IS NOT NULL"
        ).fetchone()[0]
        categories = conn.execute(
            "SELECT category, COUNT(*) as cnt FROM items GROUP BY category ORDER BY cnt DESC"
        ).fetchall()
        completed_items = conn.execute(
            "SELECT id, title, category, rating, notes, completed_at FROM items "
            "WHERE status = 'completed' ORDER BY completed_at DESC LIMIT 20"
        ).fetchall()
    return {
        'total': total,
        'completed': completed,
        'avg_rating': round(avg_row, 1) if avg_row else None,
        'categories': [dict(r) for r in categories],
        'completed_items': [dict(r) for r in completed_items],
    }

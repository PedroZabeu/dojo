"""Dojo local server: serves the app and keeps progress in SQLite (dojo.db).

    python3 server.py        # then open http://localhost:8000

Standard library only. The schema in schema.sql is written to move to Postgres unchanged.
"""
import json, sqlite3, http.server, pathlib, threading, urllib.parse

ROOT = pathlib.Path(__file__).parent
DB = ROOT / 'dojo.db'
USER = 'local'                      # single user until there is a login
PROFILE_KEY = 'dojo-profile-v1'

db = sqlite3.connect(DB, check_same_thread=False)
lock = threading.Lock()             # one connection shared by the server threads: serialize every use
db.executescript((ROOT / 'schema.sql').read_text())
db.execute('insert or ignore into users (id, name) values (?, ?)', (USER, 'Local user'))
db.commit()


def read_state():
    out = {}
    look = db.execute('select look from users where id = ?', (USER,)).fetchone()[0]
    if look != '{}':
        out[PROFILE_KEY] = {'look': json.loads(look)}
    for key, points in db.execute('select course_key, points from course_state where user_id = ?', (USER,)):
        out[key] = {'points': points, 'belts': {}}
    for key, belt, bs, bd, rs, rd, att, cor, earned, stripe in db.execute(
            'select course_key, belt_id, base_streak, base_done, r_streak, r_done, att, cor, earned, stripe '
            'from belt_progress where user_id = ?', (USER,)):
        b = {'t': {'base': {'streak': bs, 'done': bool(bd)}, 'r': {'streak': rs, 'done': bool(rd)}},
             'att': att, 'cor': cor, 'earned': bool(earned)}
        if stripe:
            b['stripe'] = True
        out[key]['belts'][belt] = b
    return out


def write_state(key, obj):
    if key == PROFILE_KEY:
        db.execute('update users set look = ? where id = ?', (json.dumps(obj.get('look', {})), USER))
    else:
        db.execute('insert into course_state (user_id, course_key, points) values (?, ?, ?) '
                   'on conflict (user_id, course_key) do update set points = excluded.points, updated_at = current_timestamp',
                   (USER, key, obj.get('points', 0)))
        db.execute('delete from belt_progress where user_id = ? and course_key = ?', (USER, key))
        db.executemany('insert into belt_progress values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
            (USER, key, belt, b['t']['base']['streak'], b['t']['base']['done'], b['t']['r']['streak'], b['t']['r']['done'],
             b['att'], b['cor'], b['earned'], b.get('stripe', False)) for belt, b in obj.get('belts', {}).items()])
    db.commit()


def write_attempt(a):
    db.execute('insert into attempts (user_id, course_id, belt_id, track, gen_id, level, correct, hint_used, exam) '
               'values (?, ?, ?, ?, ?, ?, ?, ?, ?)',
               (USER, a['course'], a['belt'], a['track'], a['gen_id'], a['level'], a['correct'], a['hint_used'], a['exam']))
    db.commit()


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kw):
        super().__init__(*args, directory=str(ROOT), **kw)

    def reply(self, code, obj=None):
        body = json.dumps(obj).encode() if obj is not None else b''
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def body(self):
        return json.loads(self.rfile.read(int(self.headers['Content-Length'])))

    def do_GET(self):
        if self.path == '/api/state':
            with lock:
                state = read_state()
            return self.reply(200, state)
        super().do_GET()

    def do_PUT(self):
        if self.path.startswith('/api/state/'):
            key, obj = urllib.parse.unquote(self.path[len('/api/state/'):]), self.body()
            with lock:
                write_state(key, obj)
            return self.reply(204)
        self.reply(404)

    def do_POST(self):
        if self.path == '/api/attempts':
            a = self.body()
            with lock:
                write_attempt(a)
            return self.reply(204)
        self.reply(404)

    def log_message(self, *args):
        pass


if __name__ == '__main__':
    print('Dojo on http://localhost:8000')
    http.server.ThreadingHTTPServer(('localhost', 8000), Handler).serve_forever()

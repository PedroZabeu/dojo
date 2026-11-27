// ---------- persistence: localStorage always; SQLite through server.py when it is running ----------
// With server.py the page is served from /, and /api/* answers. Opened as a file or as an artifact, there is no API
// and everything stays in localStorage.
const API = (() => {
  if (location.protocol === 'file:') return false;
  try {
    const x = new XMLHttpRequest();
    x.open('GET', 'api/state', false); x.send();   // synchronous on purpose: state must be in place before app.js reads it
    if (x.status !== 200) return false;
    const st = JSON.parse(x.responseText);         // { localStorageKey: json }
    Object.entries(st).forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v)));
    return true;
  } catch (e) { return false; }
})();
const apiSend = (path, body, method = 'POST') => { if (API) fetch(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => {}); };
const syncState = (key, obj) => apiSend('api/state/' + encodeURIComponent(key), obj, 'PUT');

// stable generator id: course.belt.track.hash of the generator's source; editing a generator gives it a new id
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const GID = new WeakMap();
function gidOf(g, course, belt, track) {
  if (!GID.has(g)) GID.set(g, `${course}.${belt}.${track}.${fnv(g.d + ':' + g.f.toString())}`);
  return GID.get(g);
}
const logAttempt = (p, ok, hint) => apiSend('api/attempts', { course: C.id, belt: BELTS[p.belt ?? V.belt].id, track: p.track || V.track || 'base', gen_id: p.gid || null, level: p.d, correct: ok, hint_used: hint, exam: V.view === 'exam' });

// export / import every Dojo key (older exports used a prefixed key name; import maps it to dojo-*), to move progress between the artifact and the local app
// export downloads a .json file and also copies it to the clipboard (the artifact frame blocks downloads)
function dojoExport(btn) {
  const o = {}; Object.keys(localStorage).filter(k => k.startsWith('dojo-')).forEach(k => { o[k] = JSON.parse(localStorage.getItem(k)); });
  const txt = JSON.stringify(o, null, 1);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
  a.download = `dojo-progress-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  navigator.clipboard.writeText(txt).then(() => { btn.textContent = 'Progress copied: paste it into a .json file to import elsewhere'; }).catch(() => {});
}
function dojoImport(file) {
  file.text().then(t => { const o = JSON.parse(t); Object.entries(o).forEach(([k0, v]) => { const k = k0.replace(/^.*?(?=dojo-)/, ''); localStorage.setItem(k, JSON.stringify(v)); syncState(k, v); }); location.reload(); });
}

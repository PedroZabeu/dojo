# Dojo authoring notes

- Read `docs/rules/*.md` before writing or editing exercises. They are binding for every module.
- Exercise text, code, variable names and comments in English.
- Concept-only modules: base track only (`rgens = []`), `conceptOnly: true` in `COURSES`.
- Modules with code: base (no-R) generators plus R generators per belt.
- Each belt needs generators at levels d1, d2 and d3, and at least 4 non-book contexts (business and pricing first, then sports and betting).
- After changes, run `python3 server.py` and `python3 tools/audit.py <course id>`; then `python3 tools/bundle.py` to refresh `dist/dojo.html`.

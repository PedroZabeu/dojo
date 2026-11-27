# Dojo

Khan-style belt training for data science and pricing. Each module is a belt ladder (white → black); each belt is a lesson plus random exercise generators.

## Run

```bash
python3 server.py          # http://localhost:8000, progress saved in dojo.db (SQLite)
```

No dependencies: Python standard library on the server, plain scripts in the browser. Opening `index.html` directly also works; progress then stays in the browser's localStorage only.

## Layout

```
index.html                  page shell; loads the scripts below in order
css/dojo.css
js/core.js                  helpers: MC, NUM, tables, R code blocks, addCtx
js/courses/bayes/           intro, m01 … m16 (Statistical Rethinking track)
js/courses/pricing/         p01 … (Phillips, Pricing and Revenue Optimization, 2nd ed.)
js/store.js                 persistence: localStorage + SQLite API, generator ids, export/import
js/app.js                   catalog (SUBJECTS, SKILLS, COURSES), state, UI
server.py, schema.sql       static server + /api/state and /api/attempts
tools/bundle.py             inline everything into dist/dojo.html (single file)
tools/audit.py              option-length and numeric-format audit for one course
docs/rules/                 authoring rules every module follows
```

Scripts are classic (not ES modules) and share one global scope, so load order in `index.html` matters.

## Pricing track (Phillips, 2nd ed.)

| Module | Chapters | Status |
|---|---|---|
| 1 Pricing and Revenue Optimization Fundamentals | 1–2 | done (concepts only) |
| 2 Price-Response Functions and Elasticity | 3 | planned |
| 3 Estimating Price Response | 4 | planned |
| 4 Price Optimization | 5 | planned |
| 5 Price Differentiation | 6 | planned |
| 6 Pricing with Constrained Supply | 7 | planned |
| 7 Revenue Management Systems | 8 | planned |
| 8 Capacity Allocation | 9 | planned |
| 9 Network Revenue Management | 10 | planned |
| 10 Overbooking | 11 | planned |
| 11 Markdown Optimization | 12 | planned |
| 12 Customized and Bid Pricing | 13 | planned |
| 13 Behavioral Economics and Pricing | 14 | planned |

## Add a module

1. Create `js/courses/<track>/<id>.js` with the belt generators, `<ID>_BELTS` and `<ID>_LESSONS` (copy `pricing/p01.js`).
2. Add its `<script>` tag to `index.html` before `js/store.js`.
3. Register it in `COURSES` (`js/app.js`) and move it from `soon` to `courses` in its unit in `SKILLS`.
4. Run `python3 tools/audit.py <id>` and fix the flags (see `docs/rules/`).

## Data

`schema.sql` is written to move to Postgres unchanged (`jsonb` for `users.look`, `bigserial` for `attempts.id`). Exercises are not stored; every answer is logged in `attempts` with a stable `gen_id` (course.belt.track.hash of the generator's source), so item difficulty can be measured:

```sql
select gen_id, count(*) n, avg(case when correct then 1.0 else 0 end) hit_rate
from attempts where not hint_used
group by gen_id having count(*) >= 20
order by hit_rate limit 10;
```

Editing a generator's code gives it a new `gen_id`.

## License

MIT. See [LICENSE](LICENSE). The lessons and exercises are original material written to accompany the books named above; they do not reproduce the books.

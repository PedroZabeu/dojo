# Usage: python3 server.py &  then  python3 tools/audit.py p01   (needs playwright + chrome)
# Audit one course: MC option lengths (mc-option-rules), numeric formats (numeric-answer-rules), level coverage.
import sys, json
from playwright.sync_api import sync_playwright
JS = r"""(cid) => {
  const strip = s => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const c = COURSES[cid], rows = [], lv = {};
  for (const b of c.belts) {
    const all = [...b.gens.map(g => ['base', g]), ...(b.rgens || []).map(g => ['r', g])];
    lv[b.id] = [1, 2, 3].map(d => b.gens.filter(g => g.d === d).length);
    all.forEach(([t, g], i) => { const fmts = new Set();
      for (let k = 0; k < 6; k++) { const p = g.f();
        if (p.type === 'mc') { const ok = p.choices.find(x => x.ok), ds = p.choices.filter(x => !x.ok).map(x => strip(x.t).length), L = strip(ok.t).length, mean = ds.reduce((a, x) => a + x, 0) / ds.length;
          rows.push({ belt: b.id, i, kind: 'mc', L, mean, longest: L > Math.max(...ds), ratio: L / mean, q: strip(p.q).slice(0, 70), a: strip(ok.t), tf: p.choices.length === 2 });
        } else { fmts.add(JSON.stringify(p.fmt)); const tolOk = p.fmt.k === null || p.fmt.int || p.tol >= 0.5 * 10 ** -p.fmt.k - 1e-12 || Number.isInteger(p.ans);
          rows.push({ belt: b.id, i, kind: 'num', fmt: p.fmt, tolOk, q: strip(p.q).slice(0, 70) }); }
      }
      if (fmts.size > 1) rows.push({ belt: b.id, i, kind: 'fmtvary', q: [...fmts].join(' ') });
    });
  }
  return { rows, lv };
}"""
cid = sys.argv[1]
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = br.new_page()
    pg.on('pageerror', lambda e: print('PAGEERROR', e))
    pg.goto('http://localhost:8000/'); r = pg.evaluate(JS, cid); br.close()
rows = r['rows']; mc = [x for x in rows if x['kind'] == 'mc' and not x['tf']]
print('levels per belt (d1,d2,d3):', r['lv'])
items = {}
for x in mc: items.setdefault((x['belt'], x['i']), []).append(x)
longest = sum(any(y['longest'] for y in v) for v in items.values())
print(f'MC items: {len(items)}; correct longest in some draw: {longest} ({100*longest/len(items):.0f}%)')
for k, v in items.items():
    x = max(v, key=lambda y: y['ratio']); y = min(v, key=lambda y: y['ratio'])
    if (x['longest'] and x['ratio'] >= 1.15) or x['ratio'] > 1.15 or y['ratio'] < 0.85:
        print(f"  FLAG {k} ratio {y['ratio']:.2f}-{x['ratio']:.2f} longest={x['longest']} | {x['a']} | {x['q']}")
for x in rows:
    if x['kind'] == 'fmtvary' or (x['kind'] == 'num' and not x['tolOk']): print('  NUMFLAG', x)
nums = {}
for x in rows:
    if x['kind'] == 'num': nums.setdefault((x['belt'], x['i']), x)
for k, x in nums.items(): print('  num', k, x['fmt'], '|', x['q'])

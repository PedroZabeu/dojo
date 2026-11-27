// ---------- helpers ----------
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
const dbin = (w, n, p) => choose(n, w) * Math.pow(p, w) * Math.pow(1 - p, n - w);
const kern = (w, n, p) => Math.pow(p, w) * Math.pow(1 - p, n - w);
const fx = (x, d) => x.toFixed(d);
const fr = (x, d = 3) => String(+x.toFixed(d));
const sum = a => a.reduce((s, x) => s + x, 0);
const argmaxUnique = a => { const m = Math.max(...a); const idx = a.map((v, i) => v === m ? i : -1).filter(i => i >= 0); return idx.length === 1 ? idx[0] : -1; };

const mb = c => `<span class="mb ${c}" aria-hidden="true"></span>`;
const bagHTML = (n, k) => `<span class="bag" aria-label="${k} blue, ${n - k} white">${Array.from({ length: n }, (_, i) => mb(i < k ? 'b' : 'w')).join('')}</span>`;
const unknownBag = n => `<span class="bag" aria-label="${n} marbles of unknown color">${Array.from({ length: n }, () => mb('q')).join('')}</span>`;
const seqHTML = s => `<span class="seq" aria-label="${seqTxt(s)}">${s.map(mb).join('')}</span>`;
const seqTxt = s => s.map(c => c === 'b' ? 'blue' : 'white').join(', ');
const conj = (n, k) => `[${k} blue, ${n - k} white]`;
const randSeq = (L, both) => { for (;;) { const s = Array.from({ length: L }, () => Math.random() < .5 ? 'b' : 'w'); if (!both || (s.includes('b') && s.includes('w'))) return s; } };
const ways = (n, k, s) => s.reduce((m, c) => m * (c === 'b' ? k : n - k), 1);
const factorTxt = (n, k, s) => s.map(c => c === 'b' ? k : n - k).join(' × ');
const tosses = s => `<span class="seq">${s.map(c => `<span class="ts ${c}">${c}</span>`).join('')}</span>`;
const randTosses = N => Array.from({ length: N }, () => Math.random() < .6 ? 'W' : 'L');
const nW = s => s.filter(c => c === 'W').length;
const vis = rows => `<div class="vis">${rows.map(([l, h]) => `<div class="vrow"><span class="vl">${l}</span><span class="vv">${h}</span></div>`).join('')}</div>`;
const tbl = (cols, rows, hl) => `<div class="tbl"><table><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr${i === hl ? ' class="hl"' : ''}>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function bars(labels, vals, hl) {
  const W = 300, H = 120, pad = 10, n = vals.length, bw = (W - pad * 2) / n, mx = Math.max(...vals) || 1;
  return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="posterior bars">${vals.map((v, i) => {
    const h = (H - 44) * v / mx, w = Math.min(bw * .62, 46), x = pad + i * bw + (bw - w) / 2;
    return `<rect x="${x}" y="${H - 22 - h}" width="${w}" height="${Math.max(h, 1)}" rx="3" fill="${i === hl ? 'var(--green)' : 'var(--bar)'}"/><text x="${x + w / 2}" y="${H - 6}" text-anchor="middle" class="bl">${labels[i]}</text><text x="${x + w / 2}" y="${H - 28 - h}" text-anchor="middle" class="bv">${fx(v, 2)}</text>`;
  }).join('')}</svg>`;
}
const m = s => `<span class="mx">${s}</span>`;

// ---------- problem constructors ----------
const fact = n => n <= 1 ? 1 : n * fact(n - 1);
const fmtAns = (x, tol) => Number.isInteger(x) && !tol ? x.toLocaleString('en-US') : fr(x, tol && tol < .002 ? 3 : 2);
// hints: the user's first nudge(s), then worked steps, then the final answer (Khan-style)
function MC(o) {
  let choices, hints;
  if (o.tf !== undefined) {
    choices = [{ t: 'True', ok: o.tf === true }, { t: 'False', ok: o.tf === false }];
    hints = [o.h, `The statement is <b>${o.tf ? 'true' : 'false'}</b>.`];
  } else {
    choices = shuffle([{ t: o.a, ok: true }, ...o.x.map(t => ({ t, ok: false }))]);
    const out = shuffle(o.x).slice(0, Math.min(2, o.x.length - 1));
    hints = [o.h, ...(o.s || []), ...out.map(t => `Rule out: “${t}”.`), `The answer is <b>${o.a}</b>.`];
  }
  return { type: 'mc', q: o.q, visual: o.v || '', choices, hints, explain: o.e };
}
// answer format: unit (pct | pp | prob | num) and decimals, stated under the input so a right answer is never graded wrong for its form
function ansFmt(o) {
  const q = o.q.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), e = (o.e || '').trim();
  const ask = q.split(/(?<=[.?!])\s+/).filter(s => s.includes('?')).pop() || q; // the sentence that asks
  let u = o.u;
  if (!u) {
    if (/percentage[- ]points?/i.test(ask)) u = 'pp';
    else if (/^<b>[^<]*%\s*<\/b>|^<b>[^<]*<\/b>\s*%/.test(e) || /\(in %\)|\(%\)|by what (%|percent)|what % |percent (change|lift)|the % change/i.test(ask)) u = 'pct';
    else if (o.ans >= 0 && o.ans <= 1 && /\bPr?\(|probabilit|\bshare\b|proportion|fraction|conversion rate/i.test(ask) && !/odds|ratio|times|entropy|density|expected|profit|revenue|log/i.test(ask)) u = 'prob';
    else if (Math.abs(o.ans) <= 1 && /proportional change|change in (the )?probability|lift in (purchase )?probability|absolute lift|acceptance rate/i.test(ask)) u = 'dec';
    else u = 'num';
  }
  const W = { one: 1, two: 2, three: 3, four: 4 }, m = q.match(/(?:round(?:ed)? to|\()\s*(\d|one|two|three|four) decimals?/i);
  let int = /whole (number|unit)|nearest whole|nearest integer/i.test(q) && !m, k = null;
  if (m) k = W[m[1].toLowerCase()] ?? +m[1];
  else if (!int && Number.isInteger(o.ans) && !o.tol && !o.rel) int = true;
  else if (!int && o.tol) { k = 0; while (k < 6 && 0.5 * 10 ** -k > o.tol + 1e-12) k++; }
  return { u, k, int };
}
const SFX = { pct: '%', pp: 'pp' };
function fmtNote(f) {
  const dec = f.int ? 'whole number' : f.k === null ? 'about 3 significant digits' : f.k === 0 ? 'whole number' : `${f.k} decimal${f.k > 1 ? 's' : ''}`;
  const ex = f.k === 0 || f.int ? '12' : f.k === 1 ? '12.5' : f.k === 2 ? '12.25' : '12.125';
  if (f.u === 'pct') return `Answer in <b>percent</b>, ${dec}: type ${ex} for ${ex}%, not 0.${ex.replace('.', '')}. Use a minus sign for a decrease.`;
  if (f.u === 'pp') return `Answer in <b>percentage points</b>, ${dec}: type ${ex} for a ${ex} pp change.`;
  if (f.u === 'prob') return `Answer as a <b>decimal from 0 to 1</b>, ${dec}: type ${f.k === 3 ? '0.425' : f.k === 1 ? '0.4' : '0.42'}, not ${f.k === 3 ? '42.5' : f.k === 1 ? '40' : '42'}%.`;
  if (f.u === 'dec') return `Answer as a <b>decimal</b>, ${dec}: type 0.25 for 25%, not 25. Use a minus sign for a decrease.`;
  return f.int || f.k === 0 ? 'Answer as a <b>whole number</b>.' : `Answer as a <b>number</b>, ${dec}.`;
}
const fmtShow = (x, f) => (f.int || f.k === 0 ? Math.round(x).toLocaleString('en-US') : f.k === null ? String(+x.toPrecision(3)) : x.toFixed(f.k)) + (f.u === 'pct' ? '%' : f.u === 'pp' ? ' pp' : '');
function NUM(o) {
  const fmt = ansFmt(o);
  const hints = [o.h, ...(o.s || []), `So the answer is <b>${o.fa || fmtShow(o.ans, fmt)}</b>.`];
  return { type: 'num', q: o.q, visual: o.v || '', ans: o.ans, tol: o.tol || 0, rel: o.rel || 0, fmt, hints, explain: o.e, ph: o.ph || (fmt.int || fmt.k === 0 ? 'e.g. 12' : fmt.u === 'prob' || fmt.u === 'dec' ? 'e.g. 0.42' : 'e.g. 12.5') };
}
const cq = (d, q, a, x, h, e) => ({ d, f: () => MC({ q, a, x, h, e }) });
const tq = (d, q, tf, h, e) => ({ d, f: () => MC({ q, tf, h, e }) });
const G3 = [.25, .5, .75];

// ================= R practice sets (one per belt, both courses) =================
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const code = (...lines) => `<div class="cwrap"><pre class="code"><code>${lines.map(esc).join('\n')}</code></pre><button type="button" class="cpy" aria-label="Copy code">Copy</button></div>`;
const ic = s => `<code class="ic">${esc(s)}</code>`;
// multiple choice where every option is a line of R
// full R solution shown as a hint step (never in the visible question)
const SOL = (...lines) => `Full solution in R:${code(...lines)}`;
const RMC = o => { const m = MC({ ...o, a: ic(o.a), x: o.x.map(ic) }); m.hints[m.hints.length - 1] = `The answer is ${ic(o.a)}.`; return m; };
const rvec = v => `c(${v.join(', ')})`;
const waysVec = (b, w) => [0, 1, 2, 3, 4].map(k => k ** b * (4 - k) ** w);

// ---------- Bayesian Reasoning Basics ----------
// R-track helpers (intro + Module 3)
const rTD = s => `# TODO: ${s}`;
const rq7 = (v, p) => { const x = v.slice().sort((a, b) => a - b), h = (x.length - 1) * p, lo = Math.floor(h); return lo + 1 < x.length ? x[lo] + (h - lo) * (x[lo + 1] - x[lo]) : x[lo]; };   // R quantile type 7
const rG1000 = Array.from({ length: 1000 }, (_, i) => i / 999);
const rGP1000 = (W, N) => { const k = rG1000.map(p => kern(W, N, p)), t = sum(k); return k.map(v => v / t); };
const rGRID = (W, N) => ['p_grid <- seq(0, 1, length.out = 1000)', `posterior <- dbinom(${W}, ${N}, p_grid)        # flat prior`, 'posterior <- posterior / sum(posterior)'];
const rSamp = s => `samples <- c(${s.map(v => fx(v, 2)).join(', ')})`;

const R_NOTES = {
  rethink2: [
    ['d <- read.csv("data/globe_tosses.csv")', 'mean(d$resultado == "W")', 'tapply(d$resultado == "W", d$pessoa, sum)'],
    ['ways <- sapply(0:4, function(k) k^2 * (4 - k))  # blue, white, blue', 'ways             # 0 3 8 9 0', 'which.max(ways)  # 4: position 4 = 3 blue'],
    ['ways * 0:4     # one more blue', 'ways * 4:0     # one more white', 'prior * ways   # factory counts as prior'],
    ['plaus <- ways / sum(ways)', 'p <- (0:4) / 4   # proportion of blue per conjecture'],
    ['dbinom(6, size = 9, prob = 0.5)   # 0.164', 'choose(9, 6)                      # 84', 'rbinom(10, size = 9, prob = 0.7)  # simulate'],
    ['p_grid <- seq(0, 1, length.out = 20)', 'prior <- rep(1, 20)', 'likelihood <- dbinom(6, size = 9, prob = p_grid)', 'unstd <- likelihood * prior', 'posterior <- unstd / sum(unstd)'],
    ['m <- quap(alist(W ~ dbinom(W + L, p), p ~ dunif(0, 1)),', '          data = list(W = 6, L = 3))', 'precis(m)', 'dbeta(p_grid, 6 + 1, 3 + 1)   # exact posterior'],
  ],
  intro: [
    ['x <- sample(1:6, 1000, replace = TRUE)', 'mean(x %% 2 == 0)   # P(even), about 0.5', '1 - 0.3             # complement'],
    ['m <- matrix(c(10, 20, 15, 55), nrow = 2, byrow = TRUE)', 'rowSums(m); colSums(m)', 'm / sum(m)   # probability matrix'],
    ['prop.table(m, 2)   # P(row | column)', 'prop.table(m, 1)   # P(column | row)'],
    ['share <- c(0.6, 0.4); defect <- c(0.02, 0.05)', 'sum(share * defect)   # 0.032'],
    ['prior <- c(sick = 0.01, healthy = 0.99)', 'lik <- c(0.9, 0.05)   # P(positive | each)', 'prior * lik / sum(prior * lik)'],
    ['post <- 0.01', 'for (i in 1:2) post <- 0.9 * post / (0.9 * post + 0.05 * (1 - post))', 'post   # 0.77 after two positives'],
    ['car <- sample(1:3, 1e5, replace = TRUE)', 'mean(car == 1)   # stay:   about 1/3', 'mean(car != 1)   # switch: about 2/3'],
  ],
};
// ================= Context exercises: sports betting, business and pricing (all modules) =================
// addCtx appends extra generators to a belt; CTX_NEW keeps a list for testing
const CTX_NEW = [];
const addCtx = (belts, id, gens = [], rgens = []) => { const b = belts.find(x => x.id === id); b.gens = b.gens.concat(gens); b.rgens = (b.rgens || []).concat(rgens); CTX_NEW.push({ belts, id, gens, rgens }); };
const implied = o => 1 / o;                                   // decimal odds -> implied probability
const ev = (p, o) => p * o - 1;                               // expected profit per 1 staked
const kelly = (p, o) => (p * o - 1) / (o - 1);                // Kelly fraction of bankroll
const dpois = (k, l) => Math.exp(-l) * Math.pow(l, k) / fact(k);


// ---------- Intro, Module 1 and Module 2 · business exercises (elasticity, forecasting, pricing decisions) ----------
// elasticity conjectures with plausibilities; revenue change of a price move ≈ (1 + ε) × %ΔP
const Y2EPS = [-0.5, -1.5, -2.5];
const y2rev = (e, dp) => (1 + e) * dp;
const Y2SEQ = [
  { what: 'the share of B2B clients who accept a 5% price increase', s: 'A', f: 'R', sN: 'acceptance', fN: 'rejection', obs: 'Clients' },
  { what: 'the share of shoppers who use a coupon', s: 'U', f: 'N', sN: 'coupon use', fN: 'no use', obs: 'Shoppers' },
  { what: 'the share of weeks in which sales land inside the forecast interval', s: 'H', f: 'M', sN: 'hit', fN: 'miss', obs: 'Weeks' },
];
const Y2BIN = [
  { t: (k, n) => `Of ${n} B2B quotes sent with the new price list, ${k} were accepted.`, p: 'the acceptance probability at the new prices' },
  { t: (k, n) => `In ${n} weeks, sales landed inside the 80% forecast interval ${k} times.`, p: 'the interval’s true hit rate' },
  { t: (k, n) => `After a 10% discount, ${k} of ${n} lapsed customers bought again.`, p: 'the reactivation probability with the discount' },
];


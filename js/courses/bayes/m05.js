// ================= Module 5 · Multiple Regression and Causal Graphs =================
// running examples: divorce rate D, marriage rate M, median age at marriage A (US states);
// weekly sales Q, own price P, competitor price C, season S; milk energy K, neocortex N, body mass M
const r2 = x => Math.round(x * 100) / 100;
const pnorm5 = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
const sd5 = a => { const m = sum(a) / a.length; return Math.sqrt(sum(a.map(x => (x - m) ** 2)) / (a.length - 1)); };
// causal graph: o.n {id: [x, y]}, o.e [[from, to]], o.lat ids drawn as unobserved
let dagN = 0;
function dagSvg(o) {
  const W = o.w || 200, H = o.h || 112, id = 'm5ah' + (++dagN), r = 14, lat = o.lat || [];
  const ar = o.e.map(([a, b]) => { const [x1, y1] = o.n[a], [x2, y2] = o.n[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    return `<line x1="${(x1 + ux * r).toFixed(1)}" y1="${(y1 + uy * r).toFixed(1)}" x2="${(x2 - ux * (r + 2)).toFixed(1)}" y2="${(y2 - uy * (r + 2)).toFixed(1)}" stroke="var(--ink)" stroke-width="1.6" marker-end="url(#${id})"/>`; }).join('');
  const nd = Object.entries(o.n).map(([k, [x, y]]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${lat.includes(k) ? 'none' : 'var(--water)'}" stroke="var(--water-ink)" stroke-width="1.4"${lat.includes(k) ? ' stroke-dasharray="3 2"' : ''}/><text x="${x}" y="${y + 4.5}" text-anchor="middle" style="font-size:13px;font-weight:700;fill:var(--water-ink)">${k}</text>`).join('');
  return `<svg class="plot" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="${o.label || 'causal graph: ' + o.e.map(e => e.join(' to ')).join(', ')}"><defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker></defs>${ar}${nd}</svg>`;
}
// coefficient plot: rows [label, mean, lo, hi, color]
function coefPlot(rows, xr = [-1, 1], w = 280) {
  const L = 92, R = w - 12, H = 22 * rows.length + 26, X = v => (L + (R - L) * (v - xr[0]) / (xr[1] - xr[0])).toFixed(1);
  return `<svg class="plot" viewBox="0 0 ${w} ${H}" width="${w}" role="img" aria-label="coefficient plot"><line x1="${X(0)}" y1="6" x2="${X(0)}" y2="${H - 18}" stroke="#C9CDCB" stroke-dasharray="3 3"/>
    ${rows.map(([lab, m, lo, hi, c], i) => { const y = 16 + 22 * i; return `<text x="${L - 6}" y="${y + 4}" text-anchor="end" class="pt">${lab}</text><line x1="${X(lo)}" y1="${y}" x2="${X(hi)}" y2="${y}" stroke="${c || 'var(--ink)'}" stroke-width="2"/><circle cx="${X(m)}" cy="${y}" r="3.6" fill="${c || 'var(--ink)'}"/>`; }).join('')}
    ${[xr[0], 0, xr[1]].map(v => `<text x="${X(v)}" y="${H - 5}" text-anchor="middle" class="ax">${v}</text>`).join('')}</svg>`;
}
const TRI = { A: [100, 22], M: [40, 92], D: [160, 92] };
const DAGS5 = [
  { n: TRI, e: [['A', 'M'], ['A', 'D']], ci: 'M ⊥ D | A', pair: ['M', 'D'], paths: 1, leg: 'A = median age at marriage · M = marriage rate · D = divorce rate', d: 1 },
  { n: TRI, e: [['A', 'M'], ['A', 'D'], ['M', 'D']], ci: 'Nothing', pair: ['M', 'D'], paths: 2, leg: 'A = median age at marriage · M = marriage rate · D = divorce rate', d: 1 },
  { n: { A: [30, 56], M: [100, 56], D: [170, 56] }, e: [['A', 'M'], ['M', 'D']], ci: 'A ⊥ D | M', pair: ['A', 'D'], paths: 1, leg: 'A = median age at marriage · M = marriage rate · D = divorce rate', d: 1 },
  { n: { S: [100, 22], P: [40, 92], Q: [160, 92] }, e: [['S', 'P'], ['S', 'Q']], ci: 'P ⊥ Q | S', pair: ['P', 'Q'], paths: 1, leg: 'S = season · P = price · Q = weekly sales', d: 1 },
  { n: { S: [100, 22], P: [40, 92], Q: [160, 92] }, e: [['S', 'P'], ['S', 'Q'], ['P', 'Q']], ci: 'Nothing', pair: ['P', 'Q'], paths: 2, leg: 'S = season · P = price · Q = weekly sales', d: 2 },
  { n: { A: [40, 22], M: [160, 22], D: [100, 92] }, e: [['A', 'D'], ['M', 'D']], ci: 'A ⊥ M', pair: ['A', 'M'], paths: 1, leg: 'A = median age at marriage · M = marriage rate · D = divorce rate', d: 3 },
  { n: { P: [30, 56], T: [100, 56], Q: [170, 56] }, e: [['P', 'T'], ['T', 'Q']], ci: 'P ⊥ Q | T', pair: ['P', 'Q'], paths: 1, leg: 'P = promotion · T = store traffic · Q = sales', d: 2 },
];
const ciOpts = g => { const v = Object.keys(g.n); return [...new Set([`${v[1]} ⊥ ${v[2]} | ${v[0]}`, `${v[0]} ⊥ ${v[2]} | ${v[1]}`, `${v[0]} ⊥ ${v[1]} | ${v[2]}`, `${g.pair[0]} ⊥ ${g.pair[1]}`, 'Nothing'])].filter(s => s !== g.ci); };
const dagQ = (g, extra = '') => `${extra}${dagSvg(g)}<p class="terms">${g.leg}</p>`;

// ---------- White · 5.1 Spurious association ----------
const STD5 = [{ v: 'Median age at marriage', u: 'years', m: 26.1, s: 1.2 }, { v: 'Weekly price', u: 'R$', m: 12, s: 1.5 }, { v: 'Marriage rate', u: 'per 1,000 adults', m: 20, s: 3.8 }];
const m5White = [
  cq(1, 'Across US states, Waffle House restaurants per person correlate with the divorce rate. The most plausible explanation is…', 'A third factor, region, drives both rates', ['Divorce pushes people toward cheap restaurants', 'Waffle House openings raise local divorce rates', 'The two rates are linked only by measurement error'],
    'Look for a third variable related to both.', 'Waffle House started in the US South, and Southern states also have high divorce rates. A common cause (a <b>confounder</b>) creates correlation without causation.'),
  cq(1, 'Which is <b>not</b> a standard reason to use multiple regression?', 'To make every coefficient a causal effect', ['To control statistically for confounders', 'To model several causes acting at once', 'To let one predictor’s effect depend on another'],
    'Regression answers the question you encode in it.', 'Multiple regression helps with confounding, multiple causation and interactions. Whether a coefficient is causal depends on the causal model, not on the regression.'),
  { d: 1, f: () => { const c = pick(STD5), k = pick([-2, -1.5, -1, .5, 1, 1.5, 2]), x = +(c.m + k * c.s).toFixed(2);
    return NUM({ q: `${c.v} has mean ${c.m} and sd ${c.s} ${c.u}. What is the standardized (z) value of ${x}?`, ans: k, tol: .006, fa: String(k),
      h: 'Subtract the mean, then divide by the sd.', s: [`(${x} − ${c.m}) / ${c.s}.`], e: `z = <b>${k}</b>. On the z scale, 0 is the average and 1 is one sd above it.` }); } },
  { d: 2, f: () => { const r = pick([.37, -.6, .45, -.72, .25]);
    return NUM({ q: `D and M are both standardized. The least-squares line of D on M has slope ${r}. What is the correlation between D and M?`, ans: r, tol: .006, fa: String(r),
      h: 'Slope = r × sd(y) / sd(x).', s: ['Both sds are 1 after standardizing.'], e: `<b>${r}</b>. With standardized variables the simple-regression slope is the correlation.` }); } },
  { d: 2, f: () => { const b = pick([-.6, -.9, -1.2]), sa = 1.2, sdd = pick([1.8, 2.4]), v = b * sa / sdd;
    return NUM({ q: `Raw model: each extra year of median age at marriage changes the divorce rate by ${b} per 1,000 adults. sd(A) = ${sa} years, sd(D) = ${sdd}. What is the standardized slope? Round to 2 decimals.`, ans: v, tol: .006,
      h: 'Standardized slope = raw slope × sd(x) / sd(y).', s: [`sd(A) / sd(D) = ${sa} / ${sdd} = ${fr(sa / sdd, 3)}.`, `${b} × ${fr(sa / sdd, 3)}.`], e: `<b>${f2(v)}</b> sd of D per sd of A.` }); } },
  { d: 2, f: () => { const sb = pick([.5, .25, 1]), k = pick([1, 2]), dx = pick([1, 2]), v = k * sb * dx;
    return NUM({ q: `Standardized variables, prior β ~ Normal(0, ${sb}). Take a slope ${k} prior sd above zero. If x rises by ${dx} sd, by how many sd does the expected outcome change?`, ans: v, tol: .006, fa: fr(v, 2),
      h: `The slope is ${k} × ${sb} = ${fr(k * sb, 2)}.`, s: [`${fr(k * sb, 2)} × ${dx}.`], e: `<b>${fr(v, 2)}</b> sd. Prior predictive checks like this show whether a prior allows absurdly strong effects.` }); } },
  tq(2, 'If X and Y are strongly correlated in observational data, intervening on X will change Y.', false,
    'Could a third variable cause both?', 'False. A confounder can create the whole correlation. Only a causal model (or an experiment) tells you what an intervention does.'),
  cq(3, 'Ice cream price and ice cream sales both peak in summer. A regression of sales on price gives a <b>positive</b> slope. The best next step is…', 'Add season as a predictor and re-estimate', ['Conclude that this product’s demand slopes up', 'Drop the summer weeks and refit the same model', 'Regress price on sales instead of sales on price'],
    'What drives both price and sales?', 'Season → price and season → sales. Conditioning on season closes that path (a <b>backdoor path</b>), and the within-season price slope can turn negative.'),
  cq(3, 'Why standardize outcome and predictors before choosing priors such as α ~ Normal(0, 0.2) and β ~ Normal(0, 0.5)?', 'Plausible values of α and β are easy to judge in z units', ['Standardized slopes no longer depend on the other predictors', 'The Normal likelihood requires data with mean 0 and sd 1', 'It removes the need to estimate σ separately for each group'],
    'What is the mean of a standardized variable?', 'A standardized outcome has mean 0, so α should be close to 0. A slope of 1 means one sd of outcome per sd of predictor, which is near the maximum for a single predictor.'),
];
// ---------- Module 5 · R track helpers (complete-the-code, write-it, find-the-bug, read-the-output) ----------
const rt5m = v => sum(v) / v.length;
const rt5sd = v => { const m = rt5m(v); return Math.sqrt(sum(v.map(x => (x - m) ** 2)) / (v.length - 1)); };
const rt5cor = (x, y) => { const mx = rt5m(x), my = rt5m(y); return sum(x.map((a, i) => (a - mx) * (y[i] - my))) / Math.sqrt(sum(x.map(a => (a - mx) ** 2)) * sum(y.map(b => (b - my) ** 2))); };
// least squares with intercept: returns [b0, b1, ...]
const rt5ls = (cols, y) => {
  const X = y.map((_, i) => [1, ...cols.map(c => c[i])]), k = X[0].length;
  const A = Array.from({ length: k }, (_, r) => [...Array.from({ length: k }, (_, c) => sum(X.map(row => row[r] * row[c]))), sum(X.map((row, i) => row[r] * y[i]))]);
  for (let c = 0; c < k; c++) { let p = c; for (let r = c + 1; r < k; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < k; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let j = c; j <= k; j++) A[r][j] -= f * A[c][j]; } }
  return A.map((row, i) => row[k] / row[i]);
};
const rt5fit = (cols, y) => { const b = rt5ls(cols, y); return y.map((_, i) => b[0] + cols.reduce((s, c, j) => s + b[j + 1] * c[i], 0)); };
const rt5ints = (n, a, b) => { let v; do { v = Array.from({ length: n }, () => rint(a, b)); } while (rt5sd(v) === 0); return v; };
const rt5v = v => v.join(', ');
const rt5q7 = (v, p) => { const s = v.slice().sort((a, b) => a - b), h = (s.length - 1) * p, lo = Math.floor(h); return s[lo] + (h - lo) * (s[Math.min(lo + 1, s.length - 1)] - s[lo]); };
// price and weekly sales for six weeks
const rt5xy = () => { const x = rt5ints(6, 8, 15), b = rint(8, 14), y = x.map(p => Math.round(300 - b * p + rint(-15, 15))); return { x, y }; };
// three variables: D depends on A (and on M when dM != 0)
const rt5amd = (n, dM) => { let A, M, D; do { A = rt5ints(n, 1, 9); M = A.map(a => Math.round(2 + pick([-1, 1]) * .7 * a + rint(-3, 3))); D = A.map((a, i) => Math.round(10 - 1.2 * a + dM * M[i] + rint(-3, 3))); }
  while (Math.abs(rt5cor(A, M)) > .9 || rt5sd(M) === 0 || rt5sd(D) === 0); return { A, M, D }; };

const m5rWhite = [
  { d: 1, f: () => { const x = rt5ints(5, 20, 40), k = rint(1, 5), z = (x[k - 1] - rt5m(x)) / rt5sd(x);
    return NUM({ q: 'Prices of a SKU in five stores. Complete the TODO line, then report what the last line prints.', v: code(`x <- c(${rt5v(x)})`, '# TODO: z <- x standardized (center at the mean, scale by the sd)', `round(z[${k}], 2)`), ans: z, tol: .006, fa: f2(z),
      h: 'A z-score subtracts the mean and divides by the standard deviation.', s: ['<code>z &lt;- (x - ____) / ____</code>', SOL(`x <- c(${rt5v(x)})`, 'z <- (x - mean(x)) / sd(x)', `round(z[${k}], 2)`)], e: `<b>${f2(z)}</b>. <code>scale(x)</code> gives the same; <code>sd()</code> divides by n − 1.` }); } },
  { d: 1, f: () => { const my = pick([380, 400, 450]), sy = pick([40, 50, 60]), pz = pick([-1.2, -.6, .4, .8, 1.5]), v = my + pz * sy;
    return NUM({ q: 'A model fitted on standardized data predicts next week’s sales on the z scale. Complete the TODO to express the prediction in units.', v: code(`mu_y <- ${my}; sd_y <- ${sy}      # mean and sd of weekly sales`, `pred_z <- ${pz}                   # prediction on the z scale`, '# TODO: pred <- prediction in units of sales', 'pred'), ans: v, tol: .06, fa: f1(v),
      h: 'Undo the standardization: multiply by the sd, add the mean.', s: ['<code>pred &lt;- ____ + pred_z * ____</code>', SOL(`mu_y <- ${my}; sd_y <- ${sy}`, `pred_z <- ${pz}`, 'pred <- mu_y + pred_z * sd_y', 'pred')], e: `<b>${f1(v)}</b> units: z = (y − ȳ) / s, so y = ȳ + z·s, with ȳ = mean and s = sd of sales.` }); } },
  { d: 2, f: () => { const { x, y } = rt5xy(), r = rt5cor(x, y);
    return NUM({ q: 'Weekly price and sales. Complete the TODO and report the slope printed.', v: code(`price <- c(${rt5v(x)})`, `sales <- c(${rt5v(y)})`, '# TODO: m <- regression of standardized sales on standardized price', 'round(unname(coef(m)[2]), 2)'), ans: r, tol: .006, fa: f2(r),
      h: 'Standardize both variables inside the formula.', s: ['<code>m &lt;- lm(scale(____) ~ scale(____))</code>', SOL(`price <- c(${rt5v(x)})`, `sales <- c(${rt5v(y)})`, 'm <- lm(scale(sales) ~ scale(price))', 'round(unname(coef(m)[2]), 2)')], e: `<b>${f2(r)}</b>: with both variables in sd units the slope equals the correlation r.` }); } },
  { d: 2, f: () => { const b = pick([-.8, -.6, .5]), mx = 10, sx = 2, my = 400, sy = 50, p = pick([8, 11, 12, 13]), v = my + sy * b * (p - mx) / sx;
    return NUM({ q: 'A regression fitted on standardized price and sales. Complete the two TODO lines to forecast sales in units at a price of R$ ' + p + '. Round to 1 decimal.', v: code(`b  <- ${b}                    # slope of sales_z on price_z (intercept 0)`, 'mx <- 10;  sx <- 2           # price mean and sd', 'my <- 400; sy <- 50          # sales mean and sd', `# TODO: z_in <- price ${p} on the z scale`, '# TODO: pred <- forecast in units of sales', 'round(pred, 1)'), ans: v, tol: .06, fa: f1(v),
      h: 'Standardize the input, predict on the z scale, then back-transform the output.', s: [`<code>z_in &lt;- (${p} - mx) / sx</code>`, SOL(`b <- ${b}`, 'mx <- 10; sx <- 2', 'my <- 400; sy <- 50', `z_in <- (${p} - mx) / sx`, 'pred <- my + sy * b * z_in', 'round(pred, 1)')], e: `<b>${f1(v)}</b> units.` }); } },
  { d: 2, f: () => { let x; do { x = Array.from({ length: 6 }, () => rint(-150, 150)); } while (rt5sd(x) === 0); const z = x.map(v => Math.abs((v - rt5m(x)) / rt5sd(x))), mz = Math.max(...z);
    return NUM({ q: 'Elo rating differences of six matches are stored below. Write the code that standardizes them and returns the largest absolute z-score. Round to 2 decimals.', v: code(`elo <- c(${rt5v(x)})`), ans: mz, tol: .006, fa: f2(mz),
      h: 'Standardize the vector, take absolute values, then the maximum.', s: ['<code>max(abs((elo - ____) / ____))</code>', SOL(`elo <- c(${rt5v(x)})`, 'round(max(abs((elo - mean(elo)) / sd(elo))), 2)')], e: `<b>${f2(mz)}</b> sd from the average rating gap.` }); } },
  { d: 2, f: () => { const sb = pick([.5, .8, 1]), v = 2 * (1 - pnorm5(1 / sb));
    return NUM({ q: `On the z scale, a slope prior β ~ Normal(0, ${sb}) is proposed. Write R code that draws 100,000 slopes from this prior and reports the share with |β| > 1 (implausibly strong on the z scale). Round to 2 decimals.`, ans: v, tol: .01, fa: f2(v),
      h: '<code>rnorm(n, mean, sd)</code> draws from a Normal; the mean of a logical vector is a share.', s: [`<code>b &lt;- rnorm(1e5, 0, ${sb})</code>, then the share of <code>abs(b) &gt; 1</code>.`, SOL('set.seed(1)', `b <- rnorm(1e5, 0, ${sb})`, 'round(mean(abs(b) > 1), 2)')], e: `About <b>${f2(v)}</b>. ${sb >= 1 ? 'A third of the prior is implausible: tighten it.' : 'Most of the prior stays in a plausible range.'}` }); } },
  { d: 3, f: () => { const { x, y } = rt5xy(), b = rt5ls([x], y)[1], wrong = b * rt5sd(y) / rt5sd(x), r = rt5cor(x, y);
    return NUM({ q: 'This code is supposed to convert the raw price slope into the standardized slope, but the printed value is wrong. Fix it: what is the correct standardized slope? Round to 2 decimals.', v: code(`price <- c(${rt5v(x)})`, `sales <- c(${rt5v(y)})`, 'b_raw <- coef(lm(sales ~ price))[2]', 'b_std <- b_raw * sd(sales) / sd(price)', 'round(unname(b_std), 2)', `#> ${f2(wrong)}`), ans: r, tol: .006, fa: f2(r),
      h: 'A standardized slope is "sd of y per sd of x". Which sd multiplies, which divides?', s: ['β<sub>std</sub> = β × sd(x) / sd(y): the ratio in line 4 is upside down.', SOL(`price <- c(${rt5v(x)})`, `sales <- c(${rt5v(y)})`, 'b_raw <- coef(lm(sales ~ price))[2]', 'b_std <- b_raw * sd(price) / sd(sales)', 'round(unname(b_std), 2)')], e: `<b>${f2(r)}</b>, which is also cor(price, sales). β = raw slope, sd(x) = sd of price, sd(y) = sd of sales.` }); } },
  { d: 3, f: () => { const bp = -pick([.4, .5, .6]), bi = pick([.5, .6, .7]), r = pick([.5, .6, .7]), bn = +(bp + bi * r).toFixed(2), v = (bn - bp) / r;
    return NUM({ q: 'All variables are standardized. The income coefficient was cut from the second printout. Use omitted-variable bias to recover it. Round to 2 decimals.', v: code('coef(lm(sales_z ~ price_z, data = d))', '#> (Intercept)     price_z', `#>        0.00       ${bn}`, 'coef(lm(sales_z ~ price_z + income_z, data = d))', '#> (Intercept)     price_z    income_z', `#>        0.00       ${bp}         ???`, 'cor(d$price_z, d$income_z)', `#> [1] ${r}`), ans: v, tol: .015, fa: f2(v),
      h: 'Short slope = long slope + (omitted coefficient) × (slope of the omitted variable on price). With standardized data, that slope is the correlation.', s: [`${bn} = ${bp} + β<sub>income</sub> × ${r}.`, SOL(`bn <- ${bn}; bp <- ${bp}; r <- ${r}`, 'round((bn - bp) / r, 2)')], e: `<b>${f2(v)}</b>. Income raises sales and goes with higher prices, so leaving it out pulls the price slope up.` }); } },
  { d: 3, f: () => { const naive = pick([.2, .3, .4]), adj = pick([-1.2, -1.4, -1.8]), r = 100 * (Math.pow(1.1, adj) - 1);
    return NUM({ q: 'Two estimates of a premium coffee’s price elasticity across stores. Using the estimate that is not confounded, by what percent do units change after a 10% price increase? Round to 1 decimal (negative for a drop).', v: code('coef(lm(log(q) ~ log(p), data = d))["log(p)"]', `#> ${naive}`, 'coef(lm(log(q) ~ log(p) + log(income), data = d))["log(p)"]', `#> ${adj}`), ans: r, tol: .06, fa: f1(r),
      h: 'Income drives both price and demand; use the model that adjusts for it. In a log-log model, units scale by 1.1<sup>ε</sup>.', s: [`1.1<sup>${adj}</sup> = ${fr(Math.pow(1.1, adj), 4)}.`, SOL(`e <- ${adj}`, 'round(100 * (1.1^e - 1), 1)')], e: `<b>${f1(r)}%</b>. The naive ${naive} absorbs the income effect and even has the wrong sign.` }); } },
  { d: 1, f: () => RMC({ q: 'Which line standardizes the column A?', a: 'd$A <- (d$A - mean(d$A)) / sd(d$A)', x: ['d$A <- (d$A - mean(d$A)) / var(d$A)', 'd$A <- (d$A - min(d$A)) / (max(d$A) - min(d$A))', 'd$A <- (d$A - median(d$A)) / mean(d$A)'],
      h: 'Center, then divide by the sd.', e: 'Same as <code>scale(d$A)</code>. Min-max rescaling maps to [0, 1] but is not a z-score.' }) },
];

// ---------- Yellow · 5.1 Causal DAGs ----------
const m5Yellow = [
  cq(1, 'In a causal DAG, an arrow X → Y means…', 'Changing X can change Y directly', ['X and Y are correlated, direction unknown', 'Y is a linear function of X', 'X is measured before Y in time'],
    'DAGs encode assumed causal directions.', 'An arrow is a causal assumption. The DAG says nothing about the size or functional form of the effect.'),
  { d: 1, f: () => { const g = pick(DAGS5.filter(g => g.d === 1));
    return MC({ q: dagQ(g, 'Which conditional independence does this DAG imply? (⊥ reads “is independent of”)'), a: g.ci, x: shuffle(ciOpts(g)).slice(0, 3),
      h: 'Find every path between the two variables. Which variable sits in the middle of each one?', e: g.ci === 'Nothing' ? 'Every pair is linked by a direct arrow, so no conditioning set separates them.' : `Conditioning on the middle variable blocks the only path: <b>${g.ci}</b>.` }); } },
  { d: 1, f: () => { const g = pick(DAGS5);
    return NUM({ q: dagQ(g, `How many paths connect ${g.pair[0]} and ${g.pair[1]}? Ignore arrow direction.`), ans: g.paths,
      h: 'A path is any sequence of arrows, in any direction, that does not revisit a node.', s: ['Count the direct arrow, if there is one, then the routes through the third variable.'], e: `<b>${g.paths}</b>.` }); } },
  tq(1, 'Acyclic means that, following the arrows, you can never return to the variable where you started.', true,
    'Read the A in DAG.', 'True. Directed acyclic graph: no feedback loops. Feedback over time is drawn by unrolling the variables in time.'),
  cq(2, 'Two DAGs: (1) M ← A → D and (2) M ← A → D plus M → D. Both predict that M and D are correlated. Which result favors DAG 1?', 'In D ~ M + A, the coefficient of M is near 0', ['In D ~ M + A, the coefficient of A is near 0', 'In D ~ M alone, the coefficient of M is near 0', 'In M ~ A, the coefficient of A is near 0'],
    'Which testable implication does only DAG 1 have?', 'DAG 1 implies M ⊥ D | A. DAG 2 implies no conditional independence. Including A and finding β<sub>M</sub> ≈ 0 supports DAG 1.'),
  { d: 2, f: () => { const g = pick(DAGS5.filter(g => g.d === 2));
    return MC({ q: dagQ(g, 'Which conditional independence does this DAG imply?'), a: g.ci, x: shuffle(ciOpts(g)).slice(0, 3),
      h: 'A direct arrow between two variables means nothing can separate them.', e: g.ci === 'Nothing' ? 'P → Q is direct, so P and Q stay dependent whatever you condition on.' : `T sits in the middle of the only path: <b>${g.ci}</b>.` }); } },
  cq(2, '“Conditioning on A” in a regression means…', 'Adding A as a predictor in the model', ['Dropping the rows where A is missing', 'Using A as the outcome instead', 'Fixing A’s coefficient at its prior mean'],
    'Think “stratify by”.', 'Adding A to the model is a form of statistical control: the coefficient of M then measures the association of M and D within levels of A.'),
  { d: 3, f: () => { const g = DAGS5[5];
    return MC({ q: dagQ(g, 'A and M are independent causes of D. What does this DAG imply?'), a: g.ci, x: ['M ⊥ D | A', 'A ⊥ D | M', 'Nothing'],
      h: 'Which pair has no path except through D, where two arrows meet?', e: 'Two arrows colliding at D block the path. A and M are independent unless you condition on D (a <b>collider</b>, covered in the next module).' }); } },
  cq(3, 'A DAG with an arrow between every pair of variables implies…', 'No testable conditional independencies', ['That every pair is independent given the rest', 'A causal ordering the data can confirm', 'That all pairwise correlations are equal'],
    'Can any variable separate two directly connected ones?', 'A fully connected DAG makes no testable claim about conditional independence. It is compatible with any correlation pattern.'),
  tq(3, 'If two DAGs imply the same conditional independencies, observational data alone cannot tell them apart.', true,
    'Think about Markov equivalence.', 'True. They belong to the same <b>Markov equivalence class</b>. You need experiments, timing or outside knowledge to choose between them.'),
];
const rt5fork = () => ({ a: pick([-.7, .6, .8]), s: .6, c: pick([.6, .7, -.6]) });
const m5rYellow = [
  { d: 1, f: () => { const { a, s, c } = rt5fork();
    return NUM({ q: 'Data simulated from the fork M ← A → D. Complete the TODO to test the implication M ⊥ D | A, then report the value printed (1 decimal).', v: code('set.seed(1)', 'A <- rnorm(1e4)', `M <- ${a} * A + rnorm(1e4, 0, ${s})`, `D <- ${c} * A + rnorm(1e4)`, '# TODO: b_M <- coefficient of M in the regression of D on M and A', 'round(unname(b_M), 1)'), ans: 0, tol: .05, fa: '0',
      h: 'The implication is conditional on A, so A must be in the model.', s: ['<code>b_M &lt;- coef(lm(D ~ ____ + ____))["M"]</code>', SOL('set.seed(1)', 'A <- rnorm(1e4)', `M <- ${a} * A + rnorm(1e4, 0, ${s})`, `D <- ${c} * A + rnorm(1e4)`, 'b_M <- coef(lm(D ~ M + A))["M"]', 'round(unname(b_M), 1)')], e: '<b>0</b>: holding A fixed, M carries no information about D, as the fork implies.' }); } },
  { d: 2, f: () => { const { a, s, c } = rt5fork(), v = a * c / (a * a + s * s);
    return NUM({ q: 'Same fork M ← A → D. Complete the TODO with the regression that ignores A and report its slope (2 decimals). Predict it before running.', v: code('set.seed(1)', 'A <- rnorm(1e4)', `M <- ${a} * A + rnorm(1e4, 0, ${s})`, `D <- ${c} * A + rnorm(1e4)`, '# TODO: b <- slope of D regressed on M alone', 'round(unname(b), 2)'), ans: v, tol: .03, fa: f2(v),
      h: 'Simple slope = cov(M, D) / var(M), and both are created by A.', s: [`cov(M, D) = ${a} × ${c}; var(M) = ${a}² + ${s}².`, SOL('set.seed(1)', 'A <- rnorm(1e4)', `M <- ${a} * A + rnorm(1e4, 0, ${s})`, `D <- ${c} * A + rnorm(1e4)`, 'b <- coef(lm(D ~ M))[2]', 'round(unname(b), 2)')], e: `About <b>${f2(v)}</b>: a spurious slope created entirely by A.` }); } },
  { d: 2, f: () => { const a = pick([.8, .6, -.5]), b = pick([.7, -.6, .5]), v = a * b;
    return NUM({ q: 'Data from the chain A → M → D. Complete the TODO and report the coefficient (2 decimals). Predict it first.', v: code('set.seed(1)', 'A <- rnorm(1e4)', `M <- ${a} * A + rnorm(1e4)`, `D <- ${b} * M + rnorm(1e4)`, '# TODO: b_A <- slope of D regressed on A alone', 'round(unname(b_A), 2)'), ans: v, tol: .03, fa: f2(v),
      h: 'Along a chain the slopes multiply.', s: [`${a} × ${b}.`, SOL('set.seed(1)', 'A <- rnorm(1e4)', `M <- ${a} * A + rnorm(1e4)`, `D <- ${b} * M + rnorm(1e4)`, 'b_A <- coef(lm(D ~ A))[2]', 'round(unname(b_A), 2)')], e: `About <b>${f2(v)}</b>. Adding M to the model would send it to 0 (A ⊥ D | M).` }); } },
  { d: 2, f: () => { const { A, M, D } = rt5amd(7, 0), v = rt5ls([M, A], D)[1];
    return NUM({ q: 'The DAG M ← A → D implies M ⊥ D | A. Write the regression that tests this implication on the data below and report the coefficient of M. Round to 2 decimals.', v: code(`A <- c(${rt5v(A)})`, `M <- c(${rt5v(M)})`, `D <- c(${rt5v(D)})`), ans: v, tol: .006, fa: f2(v),
      h: 'Regress D on M while conditioning on A.', s: ['<code>coef(lm(D ~ M + A))["M"]</code>', SOL(`A <- c(${rt5v(A)})`, `M <- c(${rt5v(M)})`, `D <- c(${rt5v(D)})`, 'round(unname(coef(lm(D ~ M + A))["M"]), 2)')], e: `<b>${f2(v)}</b>. With 7 rows it is not exactly 0; look at its uncertainty before rejecting the DAG.` }); } },
  { d: 2, f: () => { const est = pick([.31, .24, .12, .05]), se = pick([.08, .1]), v = est / se;
    return NUM({ q: 'The DAG B → T → W (budget, talent, wins) implies B ⊥ W | T. Read the output: how many standard errors from 0 is the coefficient of B? Round to 1 decimal.', v: code('coef(summary(lm(W ~ B + T, data = d)))["B", 1:2]', '#>   Estimate Std. Error', `#>     ${est}       ${se}`), ans: v, tol: .06, fa: f1(v),
      h: 'Divide the estimate by its standard error.', s: [`${est} / ${se}.`, SOL(`round(${est} / ${se}, 1)`)], e: `<b>${f1(v)}</b>. ${v > 2.5 ? 'Far from 0: the implication fails, so a direct budget → wins path is likely missing.' : 'Close to 0: consistent with the chain.'}` }); } },
  { d: 3, f: () => { const { a, s, c } = rt5fork(), sp = a * c / (a * a + s * s);
    return NUM({ q: 'This code is meant to test M ⊥ D | A, but it tests the wrong thing. After fixing it, what does it print (1 decimal)?', v: code('set.seed(1)', 'A <- rnorm(1e4)', `M <- ${a} * A + rnorm(1e4, 0, ${s})`, `D <- ${c} * A + rnorm(1e4)`, 'b_M <- coef(lm(D ~ M))["M"]        # test of M ⊥ D | A', 'round(unname(b_M), 1)', `#> ${f1(sp)}`), ans: 0, tol: .05, fa: '0',
      h: 'Which variable is the implication conditional on?', s: ['The model must include A: <code>lm(D ~ M + A)</code>.', SOL('set.seed(1)', 'A <- rnorm(1e4)', `M <- ${a} * A + rnorm(1e4, 0, ${s})`, `D <- ${c} * A + rnorm(1e4)`, 'b_M <- coef(lm(D ~ M + A))["M"]', 'round(unname(b_M), 1)')], e: `<b>0</b>. The printed ${f1(sp)} is the unconditional association, which the fork says is not zero.` }); } },
  { d: 2, f: () => { const t = pick([20, 30, 40]), b = pick([.4, .5, .6]);
    return NUM({ q: 'Promotions bring traffic, and traffic brings sales (promo → traffic → sales). Complete the TODO and report the traffic coefficient (2 decimals).', v: code('set.seed(1)', 'promo   <- rbinom(1e4, 1, 0.3)', `traffic <- 100 + ${t} * promo + rnorm(1e4, 0, 10)`, `sales   <- ${b} * traffic + rnorm(1e4, 0, 5)`, '# TODO: m <- regression of sales on promo and traffic', 'round(unname(coef(m)["traffic"]), 2)'), ans: b, tol: .02, fa: f2(b),
      h: 'Both predictors go in the same model.', s: ['<code>m &lt;- lm(sales ~ ____ + ____)</code>', SOL('set.seed(1)', 'promo <- rbinom(1e4, 1, 0.3)', `traffic <- 100 + ${t} * promo + rnorm(1e4, 0, 10)`, `sales <- ${b} * traffic + rnorm(1e4, 0, 5)`, 'm <- lm(sales ~ promo + traffic)', 'round(unname(coef(m)["traffic"]), 2)')], e: `About <b>${f2(b)}</b>, and the promo coefficient is near 0: promo ⊥ sales | traffic.` }); } },
  { d: 3, f: () => { const e = pick([-1.4, -1.8, -2.2]), r = 100 * (Math.pow(1.1, e) - 1);
    return NUM({ q: 'dagitty returned the adjustment set, and the matching regression was fitted. By what percent do sales change after a 10% price increase? Round to 1 decimal (negative for a drop).', v: code('adjustmentSets(g, exposure = "price", outcome = "sales")', '#> { season }', 'coef(lm(log(sales) ~ log(price) + season, data = d))["log(price)"]', '#> log(price)', `#>      ${e}`), ans: r, tol: .06, fa: f1(r),
      h: 'In a log-log model, sales scale by 1.1<sup>ε</sup> when price rises 10%.', s: [`1.1<sup>${e}</sup> = ${fr(Math.pow(1.1, e), 4)}.`, SOL(`e <- ${e}`, 'round(100 * (1.1^e - 1), 1)')], e: `<b>${f1(r)}%</b>. Adjusting for season closes the backdoor price ← season → sales.` }); } },
  { d: 1, f: () => RMC({ q: 'Which dagitty line encodes the fork M ← A → D?', a: 'dag <- dagitty("dag{ A -> M; A -> D }")', x: ['dag <- dagitty("dag{ M -> A; D -> A }")', 'dag <- dagitty("dag{ A -> M -> D }")', 'dag <- dagitty("dag{ A -- M; A -- D }")'],
      h: 'Both arrows leave A.', e: 'dagitty is a general DAG tool (R package and website). <code>impliedConditionalIndependencies(dag)</code> then prints M _||_ D | A.' }) },
];

// ---------- Orange · 5.1 Multiple regression ----------
const PRI5 = ['α ~ Normal(0, 0.2)', 'σ ~ Exponential(1)'];
const MODELS5 = [
  { lines: ['D<sub>i</sub> ~ Normal(μ<sub>i</sub>, σ)', 'μ<sub>i</sub> = α + β<sub>M</sub>M<sub>i</sub> + β<sub>A</sub>A<sub>i</sub>', PRI5[0], 'β<sub>M</sub> ~ Normal(0, 0.5)', 'β<sub>A</sub> ~ Normal(0, 0.5)', PRI5[1]], k: 4 },
  { lines: ['Q<sub>i</sub> ~ Normal(μ<sub>i</sub>, σ)', 'μ<sub>i</sub> = α + β<sub>P</sub>P<sub>i</sub> + β<sub>C</sub>C<sub>i</sub> + β<sub>S</sub>S<sub>i</sub>', PRI5[0], 'β<sub>P</sub> ~ Normal(0, 0.5)', 'β<sub>C</sub> ~ Normal(0, 0.5)', 'β<sub>S</sub> ~ Normal(0, 0.5)', PRI5[1]], k: 5 },
  { lines: ['D<sub>i</sub> ~ Normal(μ<sub>i</sub>, σ)', 'μ<sub>i</sub> = α + β<sub>A</sub>A<sub>i</sub>', PRI5[0], 'β<sub>A</sub> ~ Normal(0, 0.5)', PRI5[1]], k: 3 },
];
const corrSet = () => ({ rMD: pick([.37, .4, .3]), rAD: pick([-.6, -.55, -.65]), rMA: pick([-.72, -.7, -.6]) });
const bFromR = c => (c.rMD - c.rMA * c.rAD) / (1 - c.rMA * c.rMA);
// conceptual version: r_MA × r_AD is close to r_MD, so β_M collapses toward 0
const c5_cset = () => { const [rAD, rMA] = pick([[-.6, -.7], [-.5, -.8]]); return { rMD: pick([.35, .4, .45]), rAD, rMA }; };
const C5_VIF = [{ r: .5, t: 'About 1.3' }, { r: .8, t: 'About 2.8' }, { r: .9, t: 'About 5' }, { r: .95, t: 'About 10' }];
const c5_vifQ = (r, q, boss) => { const v = 1 / (1 - r * r), a = C5_VIF.find(o => o.r === r).t;
  return MC({ q, a, x: C5_VIF.filter(o => o.r !== r).map(o => o.t), h: boss ? '' : 'VIF = 1 / (1 − r²), where r = correlation between the predictors.', s: boss ? [] : [`1 − ${r}² = ${fr(1 - r * r, 4)}. How many times does that fit into 1?`],
    e: `<b>${a}</b>: 1 / ${fr(1 - r * r, 4)} = ${f2(v)}. The posterior variance of each coefficient is about ${f2(v)} times what it would be with uncorrelated predictors.` }); };
const c5_maskQ = (bN, bM, r, lead, boss) => { const v = (bN - r * bM) / (1 - r * r), a = `Much larger than ${bN}`;
  return MC({ q: `${lead}Simple standardized slopes: K ~ N gives ${bN}, K ~ M gives ${bM}, cor(N, M) = ${r}. In K ~ N + M, the coefficient β<sub>N</sub> is…`, a, x: [`About equal to ${bN}`, `Much smaller than ${bN}`, `Negative, below ${bM}`],
    h: boss ? '' : 'β<sub>N</sub> = (b<sub>N</sub> − r × b<sub>M</sub>) / (1 − r²), where b = simple slopes and r = cor(N, M). Look at the sign of each piece.', s: boss ? [] : [`b<sub>M</sub> is negative, so − r × b<sub>M</sub> adds to b<sub>N</sub>.`, `1 − r² is below 1, so dividing by it enlarges the result again.`],
    e: `<b>${a}</b>: (${bN} − ${r} × (${bM})) / (1 − ${r}²) = ${f2(v)}. N and M are positively correlated but push K in opposite directions, so each masks the other in the simple regressions.` }); };
const c5_sumSdQ = (sa, sb, q, boss) => { const v = Math.round(Math.sqrt(sa * sa + sb * sb));
  return MC({ q, a: String(v), x: [String(sa + sb), String(Math.max(sa, sb)), fr((sa + sb) / 2, 1)],
    h: boss ? '' : 'For independent quantities the variances add, not the sds.', s: boss ? [] : [`Variance = ${sa}² + ${sb}² = ${sa * sa + sb * sb}. Which option squared gives that?`],
    e: `<b>${v}</b>, since ${v}² = ${sa * sa + sb * sb}. It is wider than ${Math.max(sa, sb)} but narrower than ${sa + sb}: dummy coding gives the second group more prior uncertainty than the reference group. Index coding avoids this.` }); };
const c5_bMQ = (c, lead, boss) => MC({ q: `${lead}All variables standardized: cor(M, D) = ${c.rMD}, cor(A, D) = ${c.rAD}, cor(M, A) = ${c.rMA}. In the regression of D on M and A, what happens to M’s coefficient compared with its simple slope ${c.rMD}?`,
  a: 'It drops to about zero', x: [`It stays at about ${c.rMD}`, `It grows to about ${fr(2 * c.rMD, 1)}`, `It flips to about ${c.rAD}`],
  h: boss ? '' : 'β<sub>M</sub> = (r<sub>MD</sub> − r<sub>MA</sub> r<sub>AD</sub>) / (1 − r<sub>MA</sub>²), where r = correlation. Start with the numerator.', s: boss ? [] : [`r<sub>MA</sub> × r<sub>AD</sub> = ${fr(c.rMA * c.rAD, 2)}. Compare it with r<sub>MD</sub> = ${c.rMD}.`],
  e: `<b>It drops to about zero</b>. The numerator ${c.rMD} − ${fr(c.rMA * c.rAD, 2)} ≈ ${fr(c.rMD - c.rMA * c.rAD, 2)} is tiny, so β<sub>M</sub> ≈ ${f2(bFromR(c))}: almost all of M’s association with D is the part of M explained by A.` });
const COEF5 = tbl(['Model', 'β<sub>M</sub>', 'β<sub>A</sub>'], [['D ~ M', '0.35 [0.05, 0.65]', '—'], ['D ~ A', '—', '−0.57 [−0.80, −0.34]'], ['D ~ M + A', '−0.07 [−0.38, 0.24]', '−0.61 [−0.91, −0.31]']]);
const m5Orange = [
  cq(1, 'In μ<sub>i</sub> = α + β<sub>M</sub>M<sub>i</sub> + β<sub>A</sub>A<sub>i</sub>, the coefficient β<sub>M</sub> is…', 'The change in D per unit of M, holding A fixed', ['The change in D per unit of M, ignoring A entirely', 'The change in D per unit of M and A together', 'The share of the variance of D explained by M'],
    'What does the model hold fixed?', 'A multiple-regression coefficient is a <b>partial effect</b>: once A is known, how much more does M tell you about D.'),
  { d: 1, f: () => { const m = pick(MODELS5);
    return NUM({ q: `How many parameters does this model estimate?${modelBox(m)}`, ans: m.k, h: 'Count the symbols with a prior. μ<sub>i</sub> is defined by =, so it is not a parameter.', s: ['One prior line per parameter.'], e: `<b>${m.k}</b>.` }); } },
  { d: 1, f: () => { const a = pick([0, .05, -.05]), bM = pick([-.07, -.1, .2]), bA = pick([-.61, -.5, -.7]), M = pick([-1, .5, 1, 2]), A = pick([-1.5, -1, 1, .5]), v = a + bM * M + bA * A;
    return NUM({ q: `Standardized model: μ = ${a} + (${bM})M + (${bA})A. A state has M = ${M} and A = ${A}. What is μ? Round to 2 decimals.`, ans: v, tol: .006,
      h: 'Plug in both predictors.', s: [`${a} + (${bM} × ${M}) + (${bA} × ${A}).`, `= ${a} + ${fr(bM * M)} + ${fr(bA * A)}.`], e: `<b>${f2(v)}</b> sd from the average divorce rate.` }); } },
  { d: 2, f: () => { const bP = pick([-1.1, -.9, -1.3]), bC = pick([.8, .6, 1]), p = pick([-1, .5, 1]), c = pick([.5, 1, 1.5]), v = bP * p + bC * c;
    return NUM({ q: `Sales model in matrix form: μ = Xβ. A week’s row of the design matrix is X<sub>i</sub> = [1, ${p}, ${c}] (intercept, own price, competitor price) and β = [0, ${bP}, ${bC}]. What is μ<sub>i</sub>? Round to 2 decimals.`, ans: v, tol: .006,
      h: 'μ<sub>i</sub> is the dot product of the row and β.', s: [`1 × 0 + ${p} × (${bP}) + ${c} × ${bC}.`], e: `<b>${f2(v)}</b>. Matrix notation is just the sum of coefficient × predictor.` }); } },
  { d: 2, f: () => { const bA = pick([-.61, -.5, -.7]), k = pick([1, 2, -1]), v = k * bA;
    return NUM({ q: `Standardized model: β<sub>A</sub> = ${bA}. A state’s A changes by ${k} sd and M stays the same. By how many sd does the expected D change?`, ans: v, tol: .006, fa: fr(v, 2),
      h: 'Holding M fixed, only β<sub>A</sub> acts.', s: [`${k} × (${bA}).`], e: `<b>${fr(v, 2)}</b> sd.` }); } },
  cq(2, `Coefficient comparison (mean and 89% interval):${COEF5}What do you conclude?`, 'Once A is known, M adds little about D', ['M causes D, and A acts only through M', 'The model is wrong, since β<sub>M</sub> flipped sign', 'A and M are uncorrelated in these data'],
    'Which coefficient moved and which stayed put?', 'β<sub>A</sub> barely moves; β<sub>M</sub> collapses to around 0. A carries the information M seemed to carry: consistent with M ⊥ D | A.'),
  tq(2, 'Adding a predictor can only move the other coefficients toward zero.', false,
    'Remember the price example with a competitor’s price.', 'False. It can also move them away from zero, as when two effects mask each other (Blue belt).'),
  { d: 3, f: () => c5_bMQ(c5_cset(), '') },
  cq(3, 'The posterior sd of β<sub>A</sub> rises from 0.12 (D ~ A) to 0.15 (D ~ M + A). Why?', 'A and M share much of their variation', ['The prior on β<sub>A</sub> became wider', 'σ is larger in the bigger model', 'The second model uses fewer observations'],
    'Which part of A is used to estimate β<sub>A</sub> in the multiple regression?', 'Only the variation of A not predicted by M informs β<sub>A</sub>. Correlated predictors leave less unique variation, so the posterior widens.'),
];
const m5rOrange = [
  { d: 1, f: () => { const a = pick([0, .05, -.05]), bM = pick([-.07, -.1, .2]), bA = pick([-.61, -.5, -.7]), M = pick([-1, .5, 2]), A = pick([-1, 1, 1.5]), v = a + bM * M + bA * A;
    return NUM({ q: 'Coefficients of a standardized model and one state’s predictors. Complete the TODO and report the result.', v: code(`b <- c(${a}, ${bM}, ${bA})        # alpha, bM, bA`, `x <- c(1, ${M}, ${A})              # intercept, M, A`, '# TODO: mu <- linear predictor for this state', 'round(mu, 2)'), ans: v, tol: .006, fa: f2(v),
      h: 'μ = α + β<sub>M</sub>M + β<sub>A</sub>A: multiply element by element and add.', s: ['<code>mu &lt;- sum(____ * ____)</code>', SOL(`b <- c(${a}, ${bM}, ${bA})`, `x <- c(1, ${M}, ${A})`, 'mu <- sum(b * x)', 'round(mu, 2)')], e: `<b>${f2(v)}</b> sd from the average outcome.` }); } },
  { d: 1, f: () => { const { A, M, D } = rt5amd(7, .6), b = rt5ls([M, A], D);
    return NUM({ q: 'Complete the TODO: fit the multiple regression and report the coefficient of A.', v: code(`d <- data.frame(D = c(${rt5v(D)}),`, `                M = c(${rt5v(M)}),`, `                A = c(${rt5v(A)}))`, '# TODO: m <- least-squares regression of D on M and A', 'round(unname(coef(m)["A"]), 2)'), ans: b[2], tol: .006, fa: f2(b[2]),
      h: 'One <code>lm()</code> call with both predictors.', s: ['<code>m &lt;- lm(D ~ ____ + ____, data = d)</code>', SOL(`d <- data.frame(D = c(${rt5v(D)}), M = c(${rt5v(M)}), A = c(${rt5v(A)}))`, 'm <- lm(D ~ M + A, data = d)', 'round(unname(coef(m)["A"]), 2)')], e: `<b>${f2(b[2])}</b>: the change in D per unit of A, holding M fixed.` }); } },
  { d: 2, f: () => { const { A, M, D } = rt5amd(6, .5), b = rt5ls([M, A], D);
    return NUM({ q: 'No <code>lm()</code> allowed: complete the TODO with the normal equations and report the coefficient of A.', v: code(`X <- cbind(1, M = c(${rt5v(M)}), A = c(${rt5v(A)}))`, `y <- c(${rt5v(D)})`, "# TODO: beta <- solution of (X'X) beta = X'y", 'round(beta[3], 2)'), ans: b[2], tol: .006, fa: f2(b[2]),
      h: '<code>t(X) %*% X</code> is X\'X; <code>solve(A, b)</code> solves A β = b.', s: ['<code>beta &lt;- solve(t(X) %*% X, ____)</code>', SOL(`X <- cbind(1, M = c(${rt5v(M)}), A = c(${rt5v(A)}))`, `y <- c(${rt5v(D)})`, 'beta <- solve(t(X) %*% X, t(X) %*% y)', 'round(beta[3], 2)')], e: `<b>${f2(b[2])}</b>, identical to <code>coef(lm(y ~ M + A))</code>.` }); } },
  { d: 2, f: () => { const c = corrSet(), v = bFromR(c);
    return NUM({ q: `All variables standardized: cor(M, D) = ${c.rMD}, cor(A, D) = ${c.rAD}, cor(M, A) = ${c.rMA}. Write R code that solves for the standardized coefficients of D ~ M + A from these correlations and report β<sub>M</sub>. Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'For standardized data the normal equations are R β = r<sub>y</sub>, with R = correlation matrix of the predictors and r<sub>y</sub> = their correlations with D.', s: [`<code>R &lt;- matrix(c(1, ${c.rMA}, ${c.rMA}, 1), 2)</code>`, SOL(`R  <- matrix(c(1, ${c.rMA}, ${c.rMA}, 1), 2)`, `ry <- c(${c.rMD}, ${c.rAD})`, 'round(solve(R, ry)[1], 2)')], e: `<b>${f2(v)}</b>. The simple slope was ${c.rMD}; removing what A explains changes it.` }); } },
  { d: 3, f: () => { let a, bM, bA, M, A; do { a = pick([0, .05]); bM = pick([-.07, -.1, .2]); bA = pick([-.61, -.5]); M = pick([-1, .5, 2]); A = pick([-1, 1, 1.5]); } while (Math.abs((bM - bA) * (A - M)) < .05);
    const right = a + bM * M + bA * A, wrong = a + bM * A + bA * M;
    return NUM({ q: 'This prediction for a new state prints a wrong value. Fix it: what should it print? Round to 2 decimals.', v: code(`b <- c(${a}, ${bM}, ${bA})            # alpha, bM, bA`, `new <- c(M = ${M}, A = ${A})`, 'mu <- b[1] + b[2] * new["A"] + b[3] * new["M"]', 'round(unname(mu), 2)', `#> ${f2(wrong)}`), ans: right, tol: .006, fa: f2(right),
      h: 'Check which coefficient multiplies which predictor.', s: ['b[2] is β<sub>M</sub> and must multiply M; b[3] multiplies A.', SOL(`b <- c(${a}, ${bM}, ${bA})`, `new <- c(M = ${M}, A = ${A})`, 'mu <- b[1] + b[2] * new["M"] + b[3] * new["A"]', 'round(unname(mu), 2)')], e: `<b>${f2(right)}</b>.` }); } },
  { d: 2, f: () => { const bo = pick([-2.4, -2, -1.6]), bc = pick([.6, .8, 1]), r = pick([1.05, 1.1]), ch = (r ** (bo + bc) - 1) * 100;
    return NUM({ q: 'Log-log demand with own and competitor prices. Both prices rise by the factor r. Complete the TODO and report the % change in sales (1 decimal).', v: code(`e_own <- ${bo}; e_cross <- ${bc}`, `r <- ${r}                      # both prices multiplied by r`, '# TODO: ch <- % change in sales', 'round(ch, 1)'), ans: ch, tol: .06, fa: f1(ch),
      h: 'In a log-log model sales scale by r<sup>ε<sub>own</sub></sup> × r<sup>ε<sub>cross</sub></sup>.', s: ['<code>ch &lt;- 100 * (r^(____ + ____) - 1)</code>', SOL(`e_own <- ${bo}; e_cross <- ${bc}`, `r <- ${r}`, 'ch <- 100 * (r^(e_own + e_cross) - 1)', 'round(ch, 1)')], e: `<b>${f1(ch)}%</b>. ε<sub>own</sub> = own-price elasticity, ε<sub>cross</sub> = cross-price elasticity.` }); } },
  { d: 3, f: () => { const eaa = pick([-1.8, -2.2, -2.6]), eab = pick([.4, .6, .9]), v = (Math.pow(.9, eaa) * Math.pow(1.05, eab) - 1) * 100;
    return NUM({ q: 'Read the output. A cuts its price 10% while B raises its price 5%. By what percent does A’s quantity change? Round to 1 decimal.', v: code('coef(lm(log(qA) ~ log(pA) + log(pB), data = d))', '#> (Intercept)      log(pA)      log(pB)', `#>        6.10        ${eaa}        ${eab}`), ans: v, tol: .06, fa: f1(v),
      h: 'Each price change multiplies quantity by (price ratio)<sup>elasticity</sup>.', s: [`0.9<sup>${eaa}</sup> × 1.05<sup>${eab}</sup>.`, SOL(`round(100 * (0.9^(${eaa}) * 1.05^(${eab}) - 1), 1)`)], e: `<b>${f1(v)}%</b>.` }); } },
  { d: 3, f: () => { const qa = pick([800, 1000, 1500]), qb = pick([2000, 3000]), eaa = pick([-1.5, -2, -2.5]), eba = pick([.3, .4, .5]), da = qa * eaa * -.1, db = qb * eba * -.1, net = da + db;
    return NUM({ q: `Product A sells ${qa} units and B sells ${qb}. A’s own elasticity is ${eaa}; B’s cross elasticity to A’s price is ${eba}. You cut A’s price 10%. Write R code for the net change in total units (A + B), using %ΔQ ≈ ε × %ΔP. Round to whole units.`, ans: net, tol: .6, fa: String(Math.round(net)),
      h: 'Compute each product’s change, then add.', s: ['ΔQ<sub>A</sub> = Q<sub>A</sub> × ε<sub>AA</sub> × (−0.10); ΔQ<sub>B</sub> = Q<sub>B</sub> × ε<sub>BA</sub> × (−0.10).', SOL(`qa <- ${qa}; qb <- ${qb}`, `e_aa <- ${eaa}; e_ba <- ${eba}`, 'dp <- -0.10', 'round(qa * e_aa * dp + qb * e_ba * dp)')], e: `<b>${Math.round(net)}</b> units: ${Math.round(-db)} of A’s gain is cannibalized from B.` }); } },
  { d: 1, f: () => RMC({ q: 'Which line fits the least-squares regression of D on M and A?', a: 'm <- lm(D ~ M + A, data = d)', x: ['m <- lm(D ~ M * A, data = d)', 'm <- lm(D ~ M, data = d) + lm(D ~ A, data = d)', 'm <- lm(cbind(M, A) ~ D, data = d)'],
      h: '+ adds a predictor.', e: '<code>M * A</code> also adds an interaction. With flat priors, least squares gives the posterior mode of α, β<sub>M</sub>, β<sub>A</sub>.' }) },
];

// ---------- Green · 5.1 Plotting multivariate posteriors ----------
const m5Green = [
  cq(1, 'A predictor residual plot (added-variable plot) for M is built by…', 'Plotting D against the residuals of M on A', ['Plotting the residuals of D on A against M', 'Plotting the residuals of D on M against A', 'Plotting the residuals of D against fitted values'],
    'Which part of M does the multiple regression use?', 'The residuals of M are the part of M that A cannot predict. Their slope with D is β<sub>M</sub> of the multiple regression.'),
  { d: 1, f: () => { const b = pick([-.69, -.72, -.7]), A = pick([-1, 1, 1.5, -.5]), M = pick([.4, -.8, 1.2, -.2]), v = M - b * A;
    return NUM({ q: `Regression of M on A (standardized): M̂ = 0 + (${b})A. A state has A = ${A} and M = ${M}. What is its residual of M? Round to 2 decimals.`, ans: v, tol: .006,
      h: 'Residual = observed − predicted.', s: [`Predicted M: ${b} × ${A} = ${fr(b * A)}.`, `${M} − (${fr(b * A)}).`], e: `<b>${f2(v)}</b>. ${v > 0 ? 'Higher' : 'Lower'} marriage rate than its age at marriage predicts.` }); } },
  cq(1, 'In an observed (vertical axis) vs predicted (horizontal axis) plot with a 45° line, a point far above the line is…', 'Under-predicted by the model', ['Over-predicted by the model', 'Predicted perfectly by the model', 'A high-leverage observation'],
    'Above the line means observed > predicted.', 'This posterior predictive check shows where the model fails. Clusters of misses suggest a missing predictor.'),
  { d: 2, f: () => { const obs = Array.from({ length: 4 }, () => rint(80, 140)), pred = obs.map(o => o + pick([-1, 1]) * rint(2, 18)), res = obs.map((o, i) => Math.abs(o - pred[i])), mx = Math.max(...res);
    if (res.filter(r => r === mx).length > 1) pred[0] = obs[0] + 25;
    const r2v = obs.map((o, i) => Math.abs(o - pred[i])), k = r2v.indexOf(Math.max(...r2v)), names = ['Store 1', 'Store 2', 'Store 3', 'Store 4'];
    return MC({ q: `Observed vs predicted weekly sales:${tbl(['Store', 'Observed', 'Predicted mean'], names.map((s, i) => [s, obs[i], pred[i]]))}Which store does the model predict worst?`, a: names[k], x: names.filter((_, i) => i !== k),
      h: 'Compute |observed − predicted| for each store.', s: [r2v.map((r, i) => `${names[i]}: ${r}`).join(' · ')], e: `<b>${names[k]}</b>, off by ${r2v[k]} units.` }); } },
  { d: 2, f: () => { const bM = pick([-.07, -.1, .15]), dM = pick([1, 2, -1]), v = bM * dM;
    return NUM({ q: `μ<sub>D</sub> = α + (${bM})M + β<sub>A</sub>A. You intervene and set M ${dM > 0 ? 'up' : 'down'} by ${Math.abs(dM)} sd: do(M). By how many sd does the expected D change?`, ans: v, tol: .006, fa: fr(v, 2),
      h: 'Intervening on M cuts the arrow A → M, so A stays where it was.', s: [`${dM} × (${bM}).`], e: `<b>${fr(v, 2)}</b> sd. Changing marriage rate alone barely moves divorce in this model.` }); } },
  { d: 3, f: () => { const bAM = pick([-.69, -.7]), bA = pick([-.61, -.55]), bM = pick([-.07, .1]), dA = pick([1, 2, -1]), v = dA * (bA + bAM * bM);
    return NUM({ q: `DAG: A → M, A → D, M → D. Fitted: M = (${bAM})A and μ<sub>D</sub> = (${bA})A + (${bM})M. You set A up by ${dA} sd. Simulating M first and then D, by how much does the expected D change? Round to 2 decimals.`, ans: v, tol: .006,
      h: 'Total effect = direct path + path through M.', s: [`Direct: ${dA} × (${bA}) = ${fr(dA * bA)}.`, `Through M: ${dA} × (${bAM}) × (${bM}) = ${fr(dA * bAM * bM, 4)}.`], e: `<b>${f2(v)}</b> sd. A counterfactual plot repeats this for a range of A values.` }); } },
  tq(2, 'To simulate an intervention on M in the DAG A → M → D, A → D, you should first update A from a regression of A on M.', false,
    'What does do(M) do to the arrows entering M?', 'False. An intervention removes the arrows into M. A keeps its own distribution; only variables downstream of M change.'),
  cq(2, 'Which plot answers “what would happen to D if we changed A?”', 'A counterfactual plot', ['A predictor residual plot', 'An observed vs predicted plot', 'A posterior predictive plot'],
    'Which plot uses the causal structure?', 'Counterfactual plots push hypothetical values of A through the DAG. The other two describe fit and partial associations.'),
  cq(3, 'The slope of D on the residuals of M (after regressing M on A) equals…', 'β<sub>M</sub> from D ~ M + A', ['β<sub>M</sub> from D ~ M', 'β<sub>A</sub> from D ~ M + A', 'β<sub>A</sub> from M ~ A + D'],
    'This is a classic theorem about partialling out.', 'The <b>Frisch–Waugh–Lovell theorem</b>: partial A out of M, regress D on what is left, and you recover β<sub>M</sub>.'),
];
const m5rGreen = [
  { d: 1, f: () => { const { A, M } = rt5amd(6, 0), k = rint(1, 6), f = rt5fit([A], M), r = M[k - 1] - f[k - 1];
    return NUM({ q: 'Complete the TODO: residualize M on A and report one residual.', v: code(`A <- c(${rt5v(A)})`, `M <- c(${rt5v(M)})`, '# TODO: r_M <- residuals of M after regressing M on A', `round(unname(r_M[${k}]), 2)`), ans: r, tol: .006, fa: f2(r),
      h: 'M is the outcome of this auxiliary regression.', s: ['<code>r_M &lt;- resid(lm(____ ~ ____))</code>', SOL(`A <- c(${rt5v(A)})`, `M <- c(${rt5v(M)})`, 'r_M <- resid(lm(M ~ A))', `round(unname(r_M[${k}]), 2)`)], e: `<b>${f2(r)}</b>: the part of M in row ${k} that A cannot predict.` }); } },
  { d: 1, f: () => { const o = rt5ints(5, 80, 140), fv = o.map(x => x + pick([-1, 1]) * rint(2, 15)), k = rint(1, 5), r = o[k - 1] - fv[k - 1];
    return NUM({ q: 'Observed and fitted weekly sales. Complete the TODO and report what is printed.', v: code(`observed <- c(${rt5v(o)})`, `fitted   <- c(${rt5v(fv)})`, '# TODO: res <- residuals', `res[${k}]`), ans: r,
      h: 'Residual = observed − fitted.', s: ['<code>res &lt;- ____ - ____</code>', SOL(`observed <- c(${rt5v(o)})`, `fitted <- c(${rt5v(fv)})`, 'res <- observed - fitted', `res[${k}]`)], e: `<b>${r}</b>: ${r > 0 ? 'the model under-predicted this week' : 'the model over-predicted this week'}.` }); } },
  { d: 2, f: () => { const { A, M, D } = rt5amd(7, .6), b = rt5ls([M, A], D)[1];
    return NUM({ q: 'Frisch–Waugh–Lovell in practice. Complete the TODO and report the slope (2 decimals). Which coefficient of which model should it equal?', v: code(`d <- data.frame(D = c(${rt5v(D)}),`, `                M = c(${rt5v(M)}),`, `                A = c(${rt5v(A)}))`, 'r_M <- resid(lm(M ~ A, data = d))', '# TODO: b <- slope of D regressed on r_M', 'round(unname(b), 2)'), ans: b, tol: .006, fa: f2(b),
      h: 'Regress D on the residualized M.', s: ['<code>b &lt;- coef(lm(d$D ~ r_M))[2]</code>', SOL(`d <- data.frame(D = c(${rt5v(D)}), M = c(${rt5v(M)}), A = c(${rt5v(A)}))`, 'r_M <- resid(lm(M ~ A, data = d))', 'b <- coef(lm(d$D ~ r_M))[2]', 'round(unname(b), 2)')], e: `<b>${f2(b)}</b>, the same as β<sub>M</sub> in <code>lm(D ~ M + A)</code>.` }); } },
  { d: 2, f: () => { let A, M, D, res, k; do { ({ A, M, D } = rt5amd(7, .5)); const f = rt5fit([M, A], D); res = D.map((y, i) => Math.abs(y - f[i])); const mx = Math.max(...res); k = res.indexOf(mx) + 1; if (res.filter(r => Math.abs(r - mx) < 1e-6).length > 1) k = 0; } while (!k);
    return NUM({ q: 'Complete the TODO: which row does the model predict worst?', v: code(`d <- data.frame(D = c(${rt5v(D)}),`, `                M = c(${rt5v(M)}),`, `                A = c(${rt5v(A)}))`, 'm <- lm(D ~ M + A, data = d)', '# TODO: k <- row with the largest absolute residual', 'k'), ans: k,
      h: 'Take the absolute residuals and find the position of the largest.', s: ['<code>k &lt;- which.max(abs(____))</code>', SOL(`d <- data.frame(D = c(${rt5v(D)}), M = c(${rt5v(M)}), A = c(${rt5v(A)}))`, 'm <- lm(D ~ M + A, data = d)', 'k <- unname(which.max(abs(resid(m))))', 'k')], e: `Row <b>${k}</b>: |residual| = ${f2(res[k - 1])}.` }); } },
  { d: 2, f: () => { let p, pc, q, b; do { p = rt5ints(7, 8, 14); pc = rt5ints(7, 8, 14); q = p.map((x, i) => Math.round(550 - 30 * x + 12 * pc[i] + rint(-10, 10))); } while (Math.abs(rt5cor(p, pc)) > .85); b = rt5ls([p, pc], q)[1];
    return NUM({ q: 'Counterfactual forecast: complete the TODO and report the difference (2 decimals).', v: code(`d <- data.frame(q = c(${rt5v(q)}),`, `                p = c(${rt5v(p)}),`, `                p_comp = c(${rt5v(pc)}))`, 'm <- lm(q ~ p + p_comp, data = d)', '# TODO: pr <- predictions at p = 10 and at p = 11, both with p_comp = 9', 'round(unname(pr[2] - pr[1]), 2)'), ans: b, tol: .006, fa: f2(b),
      h: 'Build a two-row data frame and use <code>predict()</code>.', s: ['<code>pr &lt;- predict(m, data.frame(p = c(10, 11), p_comp = ____))</code>', SOL(`d <- data.frame(q = c(${rt5v(q)}), p = c(${rt5v(p)}), p_comp = c(${rt5v(pc)}))`, 'm <- lm(q ~ p + p_comp, data = d)', 'pr <- predict(m, data.frame(p = c(10, 11), p_comp = 9))', 'round(unname(pr[2] - pr[1]), 2)')], e: `<b>${f2(b)}</b>: the effect of +R$ 1 on own price with the competitor’s price held fixed, i.e. the price coefficient.` }); } },
  { d: 3, f: () => { const bAM = pick([-.69, -.7]), bA = pick([-.61, -.55]), bM = pick([-.07, .1, .2]), dA = pick([1, 2, -1]), v = dA * (bA + bAM * bM);
    return NUM({ q: `DAG: A → M, A → D, M → D. Fitted: M = ${bAM}·A and μ<sub>D</sub> = ${bA}·A + ${bM}·M (standardized, intercepts 0). Write R code for the expected D when you set A = ${dA}, pushing the change through M as well. Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Compute M from the new A first, then D from both.', s: [`<code>A_cf &lt;- ${dA}; M_cf &lt;- ${bAM} * A_cf</code>`, SOL(`A_cf <- ${dA}`, `M_cf <- ${bAM} * A_cf`, `D_cf <- ${bA} * A_cf + ${bM} * M_cf`, 'round(D_cf, 2)')], e: `<b>${f2(v)}</b> = direct effect ${fr(dA * bA, 3)} plus the path through M ${fr(dA * bAM * bM, 4)}.` }); } },
  { d: 3, f: () => { let D, mu, k, wrong; do { D = rt5ints(6, 6, 14); mu = D.map(x => x + pick([-1, 1]) * pick([.5, 1, 1.5])); k = rint(1, 6); mu[k - 1] = D[k - 1] + 3.5; const res = D.map((x, i) => x - mu[i]); wrong = res.indexOf(Math.max(...res)) + 1; } while (wrong === k || k === 1 || res2dup(D, mu));
    return NUM({ q: 'This code should return the worst-predicted case, but it can miss it. Fix it: which case is worst predicted?', v: code(`D  <- c(${rt5v(D)})              # observed`, `mu <- c(${rt5v(mu)})   # predicted`, 'which.max(D - mu)            # worst-predicted case', `#> [1] ${wrong}`), ans: k,
      h: 'A large miss can be negative as well as positive.', s: ['Use <code>which.max(abs(D - mu))</code>.', SOL(`D  <- c(${rt5v(D)})`, `mu <- c(${rt5v(mu)})`, 'which.max(abs(D - mu))')], e: `Case <b>${k}</b>, over-predicted by 3.5.` }); } },
  { d: 3, f: () => { const e = pick([-1.5, -2, -2.5]), ec = pick([.6, .8]), r = Math.pow(.9, e);
    return NUM({ q: 'Read the output. Holding the competitor’s price fixed, what is the ratio of forecast sales at price 9 to sales at price 10? Round to 3 decimals.', v: code('coef(lm(log(q) ~ log(p) + log(p_comp), data = d))', '#> (Intercept)       log(p)  log(p_comp)', `#>        6.00        ${e}         ${ec}`), ans: r, tol: .0006, fa: f3(r),
      h: 'Everything except the own-price term cancels in the ratio.', s: [`(9/10)<sup>${e}</sup>.`, SOL(`round((9 / 10)^(${e}), 3)`)], e: `<b>${f3(r)}</b>: a ${f1((r - 1) * 100)}% counterfactual change in sales.` }); } },
  { d: 2, f: () => RMC({ q: '<code>r_M &lt;- resid(lm(M ~ A, data = d))</code>. Which value equals <code>coef(lm(D ~ r_M, data = d))[2]</code>?', a: 'coef(lm(D ~ M + A, data = d))["M"]', x: ['coef(lm(D ~ M, data = d))["M"]', 'coef(lm(r_M ~ D, data = d))["D"]', 'coef(lm(D ~ M + A, data = d))["A"]'],
      h: 'Frisch–Waugh–Lovell.', e: 'Partialling A out of M and regressing D on the residuals gives the multiple-regression coefficient of M.' }) },
];
const res2dup = (D, mu) => { const a = D.map((x, i) => Math.abs(x - mu[i])), m = Math.max(...a); return a.filter(v => Math.abs(v - m) < 1e-9).length > 1; };

// ---------- Blue · 5.2 Masked relationships ----------
const m5Blue = [
  cq(1, 'A masked relationship (suppression effect) typically arises when…', 'Positively correlated predictors have opposite effects', ['Positively correlated predictors have same-sign effects', 'Uncorrelated predictors have opposite effects', 'One predictor affects the outcome only through the other'],
    'Think of own price and competitor price.', 'Each predictor’s effect cancels part of the other in simple regressions. Including both reveals them.'),
  { d: 1, f: () => { const bP = pick([-1.2, -1, -.9]), bC = pick([1, .8, .7]), r = pick([.8, .7, .9]), v = bP + bC * r;
    return NUM({ q: `Standardized sales model: β<sub>P</sub> = ${bP} (own price), β<sub>C</sub> = ${bC} (competitor price), cor(P, C) = ${r}. What slope does a simple regression of sales on own price find, approximately? Round to 2 decimals.`, ans: v, tol: .006,
      h: 'Omitted-variable bias: b<sub>simple</sub> = β<sub>P</sub> + β<sub>C</sub> × r.', s: [`${bP} + ${bC} × ${r}.`], e: `<b>${f2(v)}</b>. The own-price effect looks much weaker than it is.` }); } },
  tq(1, 'If neither predictor shows an association with the outcome in simple regressions, putting both in one model is pointless.', false,
    'Could two effects cancel?', 'False. Masking can hide both effects in simple regressions; the multiple regression can reveal them.'),
  { d: 2, f: () => { const bN = pick([.68, .6, .75]), bM = pick([-.7, -.6, -.65]), r = pick([.75, .7, .8]), v = bN + bM * r;
    return NUM({ q: `Milk energy K on neocortex share N (standardized): true β<sub>N</sub> = ${bN}, body mass β<sub>M</sub> = ${bM}, cor(N, M) = ${r}. What slope does K ~ N alone find? Round to 2 decimals.`, ans: v, tol: .006,
      h: 'b<sub>simple</sub> = β<sub>N</sub> + β<sub>M</sub> × r.', s: [`${bN} + (${bM}) × ${r}.`], e: `<b>${f2(v)}</b>, close to zero: the effect is masked by M.` }); } },
  { d: 2, f: () => { const r = pick(C5_VIF.map(o => o.r));
    return c5_vifQ(r, `Two predictors have correlation ${r}. The variance inflation factor (VIF) of each coefficient is closest to…`, false); } },
  cq(2, 'The masking pattern in K, N and M is consistent with M → N, with N → M, and with M ← U → N (U unobserved), each with arrows into K. Why can’t the data choose among them?', 'They imply the same conditional independencies', ['The sample is too small to detect the arrows', 'Standardizing the variables hides the direction', 'K is a collider, so it blocks every test'],
    'What testable implications does each DAG have?', 'All three are fully connected among K, N, M, so none implies a conditional independence. Choosing requires outside knowledge.'),
  { d: 3, f: () => c5_maskQ(pick([.13, .1, .15]), pick([-.28, -.3, -.25]), pick([.75, .7]), '', false) },
  cq(3, 'Own price and competitor price move together (r = 0.8). Own price lowers your sales; competitor price raises them. A simple regression of sales on own price will…', 'Understate the own-price effect', ['Overstate the own-price effect', 'Be unbiased for the own-price effect', 'Flip the sign of the own-price effect'],
    'b<sub>simple</sub> = β<sub>P</sub> + β<sub>C</sub> × r. What is the sign of β<sub>C</sub> × r?', 'The omitted competitor term is positive and offsets the negative own-price effect. Elasticities estimated without competitor prices tend to be too small in magnitude.'),
  tq(3, 'Adding a second predictor that is highly correlated with the first always narrows the posterior of the first coefficient.', false,
    'Think about VIF.', 'False. Correlated predictors share information, which inflates the posterior sd of each coefficient by about √VIF.'),
];
const rt5mask = () => ({ b1: pick([.6, .7, .8]), b2: pick([-.6, -.7, -.8]), r: pick([.6, .7, .8]) });
const rt5simMask = (b1, b2, r) => ['set.seed(1)', 'N <- rnorm(1e4)', `M <- ${r} * N + rnorm(1e4, 0, ${fr(Math.sqrt(1 - r * r), 3)})`, `K <- ${b1} * N + ${b2} * M + rnorm(1e4)`];
const m5rBlue = [
  { d: 1, f: () => { const { A, M } = rt5amd(7, 0), r = rt5cor(A, M), v = 1 / (1 - r * r);
    return NUM({ q: 'Two predictors of the same model. Complete the TODO and report the variance inflation factor (2 decimals).', v: code(`N <- c(${rt5v(A)})`, `M <- c(${rt5v(M)})`, 'r <- cor(N, M)', '# TODO: vif <- variance inflation factor of N in a model with N and M', 'round(vif, 2)'), ans: v, tol: .006, fa: f2(v),
      h: 'With two predictors, VIF = 1 / (1 − r²), r = their correlation.', s: ['<code>vif &lt;- 1 / (1 - ____)</code>', SOL(`N <- c(${rt5v(A)})`, `M <- c(${rt5v(M)})`, 'r <- cor(N, M)', 'vif <- 1 / (1 - r^2)', 'round(vif, 2)')], e: `<b>${f2(v)}</b>: the variance of β<sub>N</sub> is ${f2(v)} times what it would be with uncorrelated predictors.` }); } },
  { d: 2, f: () => { const { b1, b2, r } = rt5mask(), v = b1 + b2 * r;
    return NUM({ q: `Masking: N raises K, M lowers K, and N and M are correlated (r = ${r}). Complete the TODO and report the slope (2 decimals). Predict it first.`, v: code(...rt5simMask(b1, b2, r), '# TODO: b <- slope of K regressed on N alone', 'round(unname(b), 2)'), ans: v, tol: .03, fa: f2(v),
      h: 'Ignoring M, N also picks up M’s effect in proportion to how much M moves with N.', s: [`β<sub>1</sub> + β<sub>2</sub> × r = ${b1} + (${b2}) × ${r}.`, SOL(...rt5simMask(b1, b2, r), 'b <- coef(lm(K ~ N))[2]', 'round(unname(b), 2)')], e: `About <b>${f2(v)}</b>, far from the true ${b1}: the two effects partly cancel.` }); } },
  { d: 2, f: () => { const { b1, b2, r } = rt5mask();
    return NUM({ q: 'Same masking data. Complete the TODO and report the coefficient of N (2 decimals).', v: code(...rt5simMask(b1, b2, r), '# TODO: m <- regression of K on both predictors', 'round(unname(coef(m)["N"]), 2)'), ans: b1, tol: .03, fa: f2(b1),
      h: 'Put both predictors in one model.', s: ['<code>m &lt;- lm(K ~ ____ + ____)</code>', SOL(...rt5simMask(b1, b2, r), 'm <- lm(K ~ N + M)', 'round(unname(coef(m)["N"]), 2)')], e: `About <b>${b1}</b>: the multiple regression unmasks the effect.` }); } },
  { d: 3, f: () => { const rKN = pick([.06, .1, .14]), rKM = pick([-.1, -.05, .02]), rNM = pick([.85, .88, .8]), v = (rKN - rNM * rKM) / (1 - rNM * rNM);
    return NUM({ q: `Standardized data: cor(K, N) = ${rKN}, cor(K, M) = ${rKM}, cor(N, M) = ${rNM}. Write R code for the standardized coefficient of N in K ~ N + M. Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Solve R β = r<sub>K</sub> with R = predictor correlation matrix, or use the two-predictor formula (r<sub>KN</sub> − r<sub>NM</sub> r<sub>KM</sub>) / (1 − r<sub>NM</sub>²).', s: [`<code>R &lt;- matrix(c(1, ${rNM}, ${rNM}, 1), 2)</code>`, SOL(`R  <- matrix(c(1, ${rNM}, ${rNM}, 1), 2)`, `rK <- c(${rKN}, ${rKM})`, 'round(solve(R, rK)[1], 2)')], e: `<b>${f2(v)}</b>, much larger than the simple correlation ${rKN}: a masked effect.` }); } },
  { d: 2, f: () => { const eo = pick([-2.2, -1.8, -2.5]), ec = pick([.6, .8, 1]), dl = pick([.5, .7, .9]), v = eo + ec * dl;
    return NUM({ q: 'Read the output. The competitor matches part of your price moves. What slope would the naive regression <code>lm(log(q) ~ log(p))</code> report? Round to 2 decimals.', v: code('coef(lm(log(q) ~ log(p) + log(p_comp), data = d))[2:3]', '#>      log(p)  log(p_comp)', `#>        ${eo}         ${ec}`, 'coef(lm(log(p_comp) ~ log(p), data = d))[2]', '#>      log(p)', `#>        ${dl}`), ans: v, tol: .006, fa: f2(v),
      h: 'Omitted-variable bias: naive slope = own effect + (effect of the omitted variable) × (slope of the omitted variable on the included one).', s: [`${eo} + ${ec} × ${dl}.`, SOL(`round(${eo} + ${ec} * ${dl}, 2)`)], e: `<b>${f2(v)}</b>: demand looks less elastic than it is, because the competitor’s price rises with yours.` }); } },
  { d: 3, f: () => { let K, N, M, wrong, right; do { const idx = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); const kna = idx.slice(0, 2), nna = idx.slice(2, 2 + rint(1, 2)), mna = idx.slice(4, 5); K = Array.from({ length: 10 }, (_, i) => kna.includes(i + 1) ? 'NA' : rint(55, 80)); N = Array.from({ length: 10 }, (_, i) => nna.includes(i + 1) ? 'NA' : fr(.5 + Math.random() * .3, 2)); M = Array.from({ length: 10 }, (_, i) => mna.includes(i + 1) ? 'NA' : rint(1, 40)); wrong = K.filter(x => x !== 'NA').length; right = K.filter((x, i) => x !== 'NA' && N[i] !== 'NA' && M[i] !== 'NA').length; } while (right === wrong || right < 2);
    return NUM({ q: 'The model uses K, N and M. This code should keep the rows the model can use, but keeps too many. After fixing it, how many rows remain?', v: code(`d <- data.frame(K = c(${rt5v(K)}),`, `                N = c(${rt5v(N)}),`, `                M = c(${rt5v(M)}))`, 'dcc <- d[complete.cases(d$K), ]', 'nrow(dcc)', `#> [1] ${wrong}`), ans: right,
      h: 'A row is usable only if none of the model’s variables is missing.', s: ['<code>dcc &lt;- d[complete.cases(d[, c("K", "N", "M")]), ]</code>', SOL(`d <- data.frame(K = c(${rt5v(K)}), N = c(${rt5v(N)}), M = c(${rt5v(M)}))`, 'dcc <- d[complete.cases(d[, c("K", "N", "M")]), ]', 'nrow(dcc)')], e: `<b>${right}</b>. Filtering on K alone leaves NAs in N or M, and <code>lm()</code> would silently drop those rows anyway.` }); } },
  { d: 3, f: () => { const nv = pick([-.9, -1.2, -1.4]), ec = pick([.6, .8]), dl = pick([.5, .75]), v = nv - ec * dl;
    return NUM({ q: 'Only the naive slope was reported, plus two facts you know. Recover the own-price elasticity. Round to 2 decimals.', v: code('coef(lm(log(q) ~ log(p), data = d))[2]', '#>  log(p)', `#>   ${nv}`, `# cross elasticity of q to p_comp: ${ec}`, 'coef(lm(log(p_comp) ~ log(p), data = d))[2]', '#>  log(p)', `#>   ${dl}`), ans: v, tol: .006, fa: f2(v),
      h: 'Naive = own + cross × δ, where δ = slope of log(p_comp) on log(p). Solve for own.', s: [`${nv} − ${ec} × ${dl}.`, SOL(`round(${nv} - ${ec} * ${dl}, 2)`)], e: `<b>${f2(v)}</b>: the naive slope understated the elasticity by ${f2(ec * dl)}.` }); } },
  { d: 1, f: () => { const mass = rt5ints(6, 3, 40), k = rint(1, 6), l = mass.map(Math.log), z = (l[k - 1] - rt5m(l)) / rt5sd(l);
    return NUM({ q: 'Complete the TODO: standardize log body mass and report one value (2 decimals).', v: code(`mass <- c(${rt5v(mass)})`, '# TODO: z <- standardized log(mass)', `round(z[${k}], 2)`), ans: z, tol: .006, fa: f2(z),
      h: 'Take the log first, then subtract the mean and divide by the sd.', s: ['<code>lmass &lt;- log(mass); z &lt;- (lmass - mean(lmass)) / sd(lmass)</code>', SOL(`mass <- c(${rt5v(mass)})`, 'z <- as.numeric(scale(log(mass)))', `round(z[${k}], 2)`)], e: `<b>${f2(z)}</b>. Standardizing the raw mass instead gives a different value, because log is not linear.` }); } },
  { d: 1, f: () => RMC({ q: 'Offense and defense ratings are correlated and both affect margin. Which call reveals both effects?', a: 'lm(margin ~ off + def, data = d)', x: ['lm(margin ~ off, data = d)', 'lm(margin ~ I(off + def), data = d)', 'lm(off ~ margin + def, data = d)'],
      h: 'Both predictors, each with its own slope.', e: 'Only the joint model separates the two effects. <code>I(off + def)</code> forces them to be equal.' }) },
];

// ---------- Purple · 5.3 Categorical predictors ----------
const m5Purple = [
  cq(1, 'Dummy variable m<sub>i</sub> = 1 for male, 0 for female; μ<sub>i</sub> = α + β<sub>m</sub>m<sub>i</sub>. The intercept α is…', 'The expected height of females', ['The average height of everyone', 'The expected height of males', 'The female minus male difference'],
    'Set m<sub>i</sub> = 0.', 'With m = 0 only α remains. β<sub>m</sub> is the difference between the two categories.'),
  { d: 1, f: () => { const a = pick([120, 150, 200]), b = pick([35, 50, -20]);
    return NUM({ q: `Weekly sales: μ = ${a} + ${b} × promo, where promo = 1 in promotion weeks and 0 otherwise. Expected sales in a promotion week?`, ans: a + b,
      h: 'Set promo = 1.', s: [`${a} + ${b}.`], e: `<b>${a + b}</b>. ${a} is the non-promotion baseline; ${b} is the promotion effect.` }); } },
  { d: 1, f: () => { const al = [pick([10, 12]), pick([15, 18]), pick([8, 9]), pick([20, 22])], c = rint(1, 4);
    return NUM({ q: `Index coding for 4 regions: μ<sub>i</sub> = α<sub>region[i]</sub>, with α = [${al.join(', ')}]. Expected sales of a store with region = ${c}?`, ans: al[c - 1],
      h: 'The index picks one α.', s: [`α<sub>${c}</sub>.`], e: `<b>${al[c - 1]}</b>.` }); } },
  tq(1, 'With index coding, the codes 1, 2, 3 are labels: category 3 is not “more” than category 1.', true,
    'Would renumbering the categories change the model?', 'True. Each code just selects its own parameter, so any relabeling gives the same fit.'),
  { d: 2, f: () => { const [sa, sb] = pick([[20, 15], [15, 20], [12, 9], [24, 10], [15, 8]]);
    return c5_sumSdQ(sa, sb, `Dummy model: α ~ Normal(178, ${sa}) for the reference group, β ~ Normal(0, ${sb}) for the difference, independent. What is the prior sd of the other group’s mean, α + β?`, false); } },
  { d: 2, f: () => { const k = rint(3, 8);
    return NUM({ q: `Region has ${k} levels. With an intercept in the model, how many dummy (one-hot) columns do you need?`, ans: k - 1,
      h: 'One level is the reference absorbed by the intercept.', s: [`${k} − 1.`], e: `<b>${k - 1}</b>. Using all ${k} plus an intercept makes the columns perfectly collinear.` }); } },
  cq(2, 'You include an intercept and a dummy for every one of 4 regions. What happens?', 'The parameters are not identified', ['R ignores the extra dummy silently', 'The intercept becomes the overall median', 'The model gains precision per region'],
    'Add the four dummies together.', 'The four dummies sum to 1, the same as the intercept column. Drop the intercept (index coding) or drop one dummy (reference coding).'),
  cq(3, 'Why do many analysts prefer index coding (one α per category) to dummy coding?', 'Every category gets the same prior', ['It always fits the data better', 'It treats the categories as ordered', 'It needs one fewer parameter'],
    'Compare the priors each category receives.', 'In dummy coding the non-reference groups get two priors (α and β), so more uncertainty. Index coding treats all categories symmetrically; contrasts are computed afterwards.'),
  { d: 3, f: () => { const al = [pick([10, 12]), pick([15, 18]), pick([8, 9]), pick([20, 22])], cid = Array.from({ length: 4 }, () => rint(1, 4)), v = sum(cid.map(c => al[c - 1])) / 4;
    return NUM({ q: `α = [${al.join(', ')}] (index coding by region). Four stores have region = [${cid.join(', ')}]. What is their average expected sales?`, ans: v, tol: .001, fa: fr(v, 2),
      h: 'Look up each α, then average.', s: [`${cid.map(c => al[c - 1]).join(' + ')} = ${sum(cid.map(c => al[c - 1]))}.`], e: `<b>${fr(v, 2)}</b>.` }); } },
];
const rt5chan = () => { const lv = ['web', 'app', 'store'], ch = shuffle(['web', 'web', 'app', 'app', 'store', 'store', pick(lv)]), base = { web: .03, app: .045, store: .06 }, y = ch.map(c => +(base[c] + rint(-8, 8) / 1000).toFixed(3)); return { ch, y }; };
const rt5gm = (g, y, lv) => rt5m(y.filter((_, i) => g[i] === lv));
const rt5q = v => v.map(x => `"${x}"`).join(', ');
const m5rPurple = [
  { d: 1, f: () => { const a = [pick([.031, .028]), pick([.045, .042]), pick([.055, .06])], cid = rt5ints(7, 1, 3), k = rint(1, 7), v = a[cid[k - 1] - 1];
    return NUM({ q: 'Index coding: one conversion rate per channel, and each visitor’s channel id. Complete the TODO and report the value printed.', v: code(`a   <- c(${rt5v(a)})        # web, app, store`, `cid <- c(${rt5v(cid)})`, '# TODO: mu <- expected conversion rate of each visitor', `mu[${k}]`), ans: v, tol: .0005, fa: String(v),
      h: 'Use the id vector to index the parameter vector.', s: ['<code>mu &lt;- a[____]</code>', SOL(`a <- c(${rt5v(a)})`, `cid <- c(${rt5v(cid)})`, 'mu <- a[cid]', `mu[${k}]`)], e: `<b>${v}</b>: visitor ${k} has channel ${cid[k - 1]}.` }); } },
  { d: 1, f: () => { const male = rt5ints(8, 0, 1), v = male.length + sum(male);
    return NUM({ q: 'Convert the indicator to an index variable (1 = female, 2 = male). Complete the TODO and report the value printed.', v: code(`male <- c(${rt5v(male)})`, '# TODO: sex <- index variable', 'sum(sex)'), ans: v,
      h: 'The index must start at 1.', s: ['<code>sex &lt;- male + ____</code>', SOL(`male <- c(${rt5v(male)})`, 'sex <- male + 1', 'sum(sex)')], e: `<b>${v}</b>: ${male.length} visitors, ${sum(male)} of them coded 2.` }); } },
  { d: 2, f: () => { const k = rint(3, 6), regs = ['N', 'S', 'E', 'W', 'C', 'X'].slice(0, k), r = shuffle(regs.concat(regs.slice(0, 2))), pr = r.map(() => rint(8, 15)), v = k + 1;
    return NUM({ q: 'Complete the TODO and report the number of columns.', v: code(`d <- data.frame(region = factor(c(${rt5q(r)})),`, `                price  = c(${rt5v(pr)}))`, '# TODO: X <- design matrix that lm() builds for ~ region + price', 'ncol(X)'), ans: v,
      h: 'Dummy coding: intercept, one column per non-reference level, one per numeric predictor.', s: ['<code>X &lt;- model.matrix(~ region + price, data = ____)</code>', SOL(`d <- data.frame(region = factor(c(${rt5q(r)})), price = c(${rt5v(pr)}))`, 'X <- model.matrix(~ region + price, data = d)', 'ncol(X)')], e: `<b>${v}</b> = 1 + (${k} − 1) + 1.` }); } },
  { d: 2, f: () => { const { ch, y } = rt5chan(), v = rt5gm(ch, y, 'store');
    return NUM({ q: 'Dummy coding with web as the reference level. Complete the TODO and report the store mean (3 decimals).', v: code(`d <- data.frame(conv = c(${rt5v(y)}),`, `                channel = factor(c(${rt5q(ch)}),`, '                                 levels = c("web", "app", "store")))', 'm <- lm(conv ~ channel, data = d)', '# TODO: store <- expected conversion for store, from coef(m)', 'round(unname(store), 3)'), ans: v, tol: .0006, fa: f3(v),
      h: 'The intercept is the reference level; each dummy is a difference from it.', s: ['<code>store &lt;- coef(m)["(Intercept)"] + coef(m)[____]</code>', SOL(`d <- data.frame(conv = c(${rt5v(y)}), channel = factor(c(${rt5q(ch)}), levels = c("web", "app", "store")))`, 'm <- lm(conv ~ channel, data = d)', 'store <- coef(m)["(Intercept)"] + coef(m)["channelstore"]', 'round(unname(store), 3)')], e: `<b>${f3(v)}</b>, the mean of the store rows.` }); } },
  { d: 2, f: () => { const lv = shuffle(['south', 'north', 'east']), g = shuffle(lv.concat(lv, [pick(lv)])), y = g.map(() => rint(40, 90)), v = rt5gm(g, y, lv[1]);
    return NUM({ q: 'Complete the TODO with index (cell-means) coding and report the value printed (2 decimals).', v: code(`d <- data.frame(sales = c(${rt5v(y)}),`, `                region = factor(c(${rt5q(g)}),`, `                                levels = c(${rt5q(lv)})))`, '# TODO: m <- one coefficient per region, no reference level', 'round(unname(coef(m)[2]), 2)'), ans: v, tol: .006, fa: f2(v),
      h: 'Remove the intercept from the formula.', s: ['<code>m &lt;- lm(sales ~ ____ + region, data = d)</code>', SOL(`d <- data.frame(sales = c(${rt5v(y)}), region = factor(c(${rt5q(g)}), levels = c(${rt5q(lv)})))`, 'm <- lm(sales ~ 0 + region, data = d)', 'round(unname(coef(m)[2]), 2)')], e: `<b>${f2(v)}</b>, the mean of ${lv[1]}, the second level.` }); } },
  { d: 2, f: () => { const sa = pick([20, 15]), sb = pick([10, 12]), v = Math.sqrt(sa * sa + sb * sb);
    return NUM({ q: `Indicator coding: μ = α + β·male, priors α ~ Normal(178, ${sa}) and β ~ Normal(0, ${sb}). Write R code that simulates the prior of μ for males (1e5 draws) and reports its sd. Round to 1 decimal.`, ans: v, tol: .2, fa: f1(v),
      h: 'For males μ = α + β: draw both and add.', s: [`<code>mu_m &lt;- rnorm(1e5, 178, ${sa}) + rnorm(1e5, 0, ${sb})</code>`, SOL(`mu_m <- rnorm(1e5, 178, ${sa}) + rnorm(1e5, 0, ${sb})`, 'round(sd(mu_m), 1)')], e: `About <b>${f1(v)}</b> = √(${sa}² + ${sb}²), vs ${sa} for females: indicator coding makes one category more uncertain a priori.` }); } },
  { d: 2, f: () => { const att = rt5ints(5, 10, 30).map(x => x / 10), j = rint(1, 5), v = att[j - 1] - rt5m(att), wrong = att[j - 1] - sum(att);
    return NUM({ q: 'Each team’s attack rating relative to the league average. This prints a wrong value. Fix it: what should it print? Round to 2 decimals.', v: code(`att <- c(${rt5v(att)})`, 'dev <- att - sum(att)', `round(dev[${j}], 2)`, `#> ${f2(wrong)}`), ans: v, tol: .006, fa: f2(v),
      h: 'Average, not total.', s: ['<code>dev &lt;- att - mean(att)</code>', SOL(`att <- c(${rt5v(att)})`, 'dev <- att - mean(att)', `round(dev[${j}], 2)`)], e: `<b>${f2(v)}</b>.` }); } },
  { d: 3, f: () => { const b0 = pick([.031, .028]), ba = pick([.012, .015]), bs = pick([.025, .03]), bp = pick([.008, .01]), v = b0 + bs + bp;
    return NUM({ q: 'Read the output. What is the expected conversion rate in the store during a promotion? Round to 3 decimals.', v: code('coef(lm(conv ~ channel + promo, data = d))', '#>  (Intercept)   channelapp channelstore        promo', `#>        ${b0}        ${ba}        ${bs}        ${bp}`), ans: v, tol: .0006, fa: f3(v),
      h: 'Reference level = web without promo. Add the offsets that apply.', s: [`${b0} + ${bs} + ${bp}.`, SOL(`round(${b0} + ${bs} + ${bp}, 3)`)], e: `<b>${f3(v)}</b>. channelapp does not apply.` }); } },
  { d: 2, f: () => { const cw = pick([.031, .028]), ca = pick([.045, .052]), cs = pick([.06, .058]), P = pick([40, 60, 80]), v = P * (ca - cw);
    return NUM({ q: `Read the output. Each conversion earns R$ ${P}. How much more revenue per visitor does app bring than web? Round to 2 decimals.`, v: code('coef(lm(conv ~ 0 + channel, data = d))', '#>   channelweb   channelapp channelstore', `#>        ${cw}        ${ca}        ${cs}`), ans: v, tol: .006, fa: f2(v),
      h: 'Index coding gives each channel’s rate directly: revenue per visitor = price × rate.', s: [`${P} × (${ca} − ${cw}).`, SOL(`round(${P} * (${ca} - ${cw}), 2)`)], e: `<b>R$ ${f2(v)}</b> per visitor.` }); } },
  { d: 3, f: () => RMC({ q: 'Which call returns one mean per region (index coding) instead of a reference level plus differences?', a: 'lm(sales ~ 0 + region, data = d)', x: ['lm(sales ~ region, data = d)', 'lm(sales ~ as.numeric(region), data = d)', 'lm(region ~ sales, data = d)'],
      h: 'Remove the intercept.', e: '<code>0 +</code> gives one coefficient per level (cell-means coding). <code>as.numeric(region)</code> wrongly treats codes as quantities.' }) },
];

// ---------- Brown · 5.3 Many categories and contrasts ----------
const Z5 = [[.5, .69], [1, .84], [1.5, .93], [2, .98]];
const c5_tri = () => pick([[.3, .4], [.4, .3], [.6, .8], [.9, 1.2], [.5, 1.2]]);
const c5_corrSdQ = (s1, s2, rho, op, lead, boss) => { const shrink = (op === '−') === (rho > 0), a = shrink ? 'Smaller than if uncorrelated' : 'Larger than if uncorrelated',
  v = Math.sqrt(s1 * s1 + s2 * s2 + (op === '−' ? -2 : 2) * rho * s1 * s2), v0 = Math.sqrt(s1 * s1 + s2 * s2);
  return MC({ q: `${lead}Posterior sds: α<sub>1</sub> = ${s1}, α<sub>2</sub> = ${s2}, posterior correlation ${rho}. Compared with uncorrelated parameters, the posterior sd of α<sub>1</sub> ${op} α<sub>2</sub> is…`,
    a, x: [shrink ? 'Larger than if uncorrelated' : 'Smaller than if uncorrelated', 'The same as if uncorrelated', 'Equal to the sum of the sds'],
    h: boss ? '' : `Var(X ${op} Y) = Var(X) + Var(Y) ${op === '−' ? '−' : '+'} 2 Cov(X, Y), where Cov = correlation × sd<sub>X</sub> × sd<sub>Y</sub>.`, s: boss ? [] : [`Cov = ${rho} × ${s1} × ${s2} has the sign of the correlation, ${rho > 0 ? 'positive' : 'negative'}.`, `It is ${op === '−' ? 'subtracted' : 'added'} twice.`],
    e: `<b>${a}</b>: ${f2(v)} instead of ${f2(v0)}. ${op === '−' ? 'Parameters that move together cancel in a difference.' : 'Parameters that move in opposite directions cancel in a sum.'} Computing the contrast from samples handles the correlation automatically.` }); };
const c5_bandQ = (q, z, boss, extra) => { const B = ['Greater than 0.95', 'From 0.75 to 0.95', 'From 0.50 to 0.75', 'Less than 0.50'], a = z >= 2 ? B[0] : B[1];
  return MC({ q, a, x: B.filter(t => t !== a), h: boss ? '' : 'Standardize 0: how many sds below the mean is it?', s: boss ? [] : [`z = ${z}. About 68% of a Normal lies within 1 sd of its mean and about 95% within 2 sds; the rest splits evenly between the tails.`],
    e: `<b>${a}</b>: 0 sits ${z} sd below the mean, so Pr(contrast > 0) ≈ ${z >= 2 ? '0.5 + 0.95 / 2 ≈ 0.98' : '0.5 + 0.68 / 2 = 0.84'}.${extra || ''}` }); };
const m5Brown = [
  cq(1, 'The contrast between categories 1 and 2 is…', 'The posterior of α<sub>1</sub> − α<sub>2</sub>, draw by draw', ['The difference of the two posterior means', 'Whether the two 89% intervals overlap', 'The prior of α<sub>1</sub> − α<sub>2</sub>, before data'],
    'You want the uncertainty of the difference itself.', 'Subtract the samples pairwise; the result is the full posterior of the difference.'),
  { d: 1, f: () => { const m1 = pick([12.4, 15.1, 9.8]), m2 = pick([10.9, 13.5, 11.2]), v = m1 - m2;
    return NUM({ q: `Posterior means: region 1 sales ${m1}, region 2 sales ${m2} (thousand units). Posterior mean of the contrast region 1 − region 2? Round to 1 decimal.`, ans: v, tol: .06, fa: f1(v),
      h: 'The mean of a difference is the difference of means.', s: [`${m1} − ${m2}.`], e: `<b>${f1(v)}</b>.` }); } },
  { d: 1, f: () => { const k = rint(3, 7);
    return NUM({ q: `How many pairwise contrasts exist among ${k} categories?`, ans: k * (k - 1) / 2,
      h: 'k(k − 1) / 2.', s: [`${k} × ${k - 1} / 2.`], e: `<b>${k * (k - 1) / 2}</b>.` }); } },
  { d: 2, f: () => { const [s1, s2] = c5_tri(), vv = s1 * s1 + s2 * s2, v = +Math.sqrt(vv).toFixed(2);
    return MC({ q: `Posterior sds: α<sub>1</sub> = ${s1}, α<sub>2</sub> = ${s2}, uncorrelated. What is the posterior sd of α<sub>1</sub> − α<sub>2</sub>?`, a: fr(v, 2), x: [fr(s1 + s2, 2), fr(Math.max(s1, s2), 2), fr(Math.abs(s1 - s2), 2)],
      h: 'Var(X − Y) = Var(X) + Var(Y) when X and Y are uncorrelated: variances add, not sds.', s: [`Variance = ${s1}² + ${s2}² = ${fr(vv, 2)}. Which option squared gives that?`], e: `<b>${fr(v, 2)}</b>, since ${fr(v, 2)}² = ${fr(vv, 2)}: larger than either sd, smaller than their sum.` }); } },
  tq(2, 'If the 89% intervals of two categories overlap, their difference is not reliably different from zero.', false,
    'Compute the interval of the difference itself.', 'False. Two overlapping intervals can hide a difference whose own interval is entirely above zero. Always compute the contrast.'),
  { d: 2, f: () => { const al = [pick([10, 12]), pick([15, 18]), pick([8, 9])], be = [pick([0, 1]), pick([3, 4]), pick([-2, -1])], r = rint(1, 3), c = rint(1, 3);
    return NUM({ q: `μ<sub>i</sub> = α<sub>region[i]</sub> + β<sub>channel[i]</sub>, with α = [${al.join(', ')}] and β = [${be.join(', ')}]. Expected sales for region ${r}, channel ${c}?`, ans: al[r - 1] + be[c - 1],
      h: 'Add one α and one β.', s: [`α<sub>${r}</sub> + β<sub>${c}</sub> = ${al[r - 1]} + (${be[c - 1]}).`], e: `<b>${al[r - 1] + be[c - 1]}</b>. Two categorical variables combine additively here.` }); } },
  { d: 3, f: () => c5_corrSdQ(pick([.4, .5]), pick([.5, .6]), pick([.5, .3, -.3, -.5]), pick(['−', '+']), '', false) },
  { d: 3, f: () => { const pr = shuffle(pick([[[.3, .2], [.5, .5]], [[.4, .2], [.9, .6]], [[.8, .4], [1, 1]], [[.3, .2], [.6, .6]]])), z = pr.map(([m, s]) => m / s), w = z[0] > z[1] ? 1 : 2, a = `Contrast ${w}`;
    return MC({ q: `Two contrast posteriors, both approximately Normal. Contrast 1: mean ${pr[0][0]}, sd ${pr[0][1]}. Contrast 2: mean ${pr[1][0]}, sd ${pr[1][1]}. Which one has the higher Pr(contrast > 0)?`, a, x: [`Contrast ${3 - w}`, 'Both the same'],
      h: 'What matters is how many sds the mean sits above 0, not the mean alone.', s: ['Compute z = mean / sd for each contrast.'], e: `<b>${a}</b>: z = ${fr(z[0], 2)} for contrast 1 and ${fr(z[1], 2)} for contrast 2. The larger mean is not enough when its sd is larger too.` }); } },
  cq(3, 'μ<sub>i</sub> = α<sub>region[i]</sub> + β<sub>channel[i]</sub> with 4 regions and 3 channels. How many parameters describe the means, and why is one of them redundant?', '7, but only the sums α + β are identified', ['7, all fully identified by the data', '12, one per region-channel combination', '4, since channels are absorbed by regions'],
    'Count α and β, then try shifting them.', '4 α + 3 β = 7. The sum α + β is identified but the split is not; priors (or fixing one level) pin it down. This is the same issue as the dummy variable trap.'),
];
const rt5draws = (n, lo, hi) => Array.from({ length: n }, () => rint(lo, hi) / 100);
const m5rBrown = [
  { d: 1, f: () => { const m1 = pick([.5, .4]), m2 = pick([.3, .2]), s = pick([.15, .2]), v = pnorm5((m1 - m2) / (s * Math.SQRT2));
    return NUM({ q: 'Posterior samples for two regions. Complete the TODO and report the probability (2 decimals).', v: code('set.seed(1)', `a1 <- rnorm(1e4, ${m1}, ${s})`, `a2 <- rnorm(1e4, ${m2}, ${s})`, 'diff_12 <- a1 - a2', '# TODO: p <- posterior probability that region 1 is above region 2', 'round(p, 2)'), ans: v, tol: .02, fa: f2(v),
      h: 'The share of samples where the contrast is positive.', s: ['<code>p &lt;- mean(____ &gt; 0)</code>', SOL('set.seed(1)', `a1 <- rnorm(1e4, ${m1}, ${s})`, `a2 <- rnorm(1e4, ${m2}, ${s})`, 'diff_12 <- a1 - a2', 'p <- mean(diff_12 > 0)', 'round(p, 2)')], e: `About <b>${f2(v)}</b>.` }); } },
  { d: 1, f: () => { const k = rint(4, 9), v = k * (k - 1) / 2;
    return NUM({ q: `A model has ${k} store formats. Complete the TODO and report how many pairwise contrasts there are.`, v: code(`k <- ${k}`, '# TODO: n_pairs <- number of distinct pairs of formats', 'n_pairs'), ans: v,
      h: 'Choose 2 out of k.', s: ['<code>n_pairs &lt;- choose(k, ____)</code>', SOL(`k <- ${k}`, 'n_pairs <- choose(k, 2)', 'n_pairs')], e: `<b>${v}</b> = k(k − 1)/2.` }); } },
  { d: 2, f: () => { let a1, a2, v; do { a1 = rt5draws(6, 30, 60); a2 = rt5draws(6, 20, 50); v = rt5sd(a1.map((x, i) => x - a2[i])); } while (Math.abs(v - Math.sqrt(rt5sd(a1) ** 2 + rt5sd(a2) ** 2)) < .02);
    return NUM({ q: 'Six joint posterior draws (one row = one draw). Complete the TODO and report the posterior sd of the contrast (2 decimals).', v: code(`a1 <- c(${rt5v(a1)})`, `a2 <- c(${rt5v(a2)})`, '# TODO: s <- posterior sd of a1 − a2', 'round(s, 2)'), ans: v, tol: .006, fa: f2(v),
      h: 'Subtract draw by draw, then take the sd.', s: ['<code>s &lt;- sd(____ - ____)</code>', SOL(`a1 <- c(${rt5v(a1)})`, `a2 <- c(${rt5v(a2)})`, 's <- sd(a1 - a2)', 'round(s, 2)')], e: `<b>${f2(v)}</b>. Not √(sd₁² + sd₂²): the draws are correlated.` }); } },
  { d: 2, f: () => { const m = pick([.12, .2, .08]), s = pick([.1, .15]), v = pnorm5(m / s);
    return NUM({ q: `The posterior of a contrast is approximately Normal(mean ${m}, sd ${s}). Write R code for Pr(contrast > 0). Round to 3 decimals.`, ans: v, tol: .0015, fa: f3(v),
      h: 'Pr(X > 0) = Pr(Z > −m/s) = Φ(m/s), Φ = standard normal CDF.', s: [`<code>pnorm(0, ${m}, ${s}, lower.tail = ____)</code>`, SOL(`round(pnorm(0, ${m}, ${s}, lower.tail = FALSE), 3)`)], e: `<b>${f3(v)}</b>.` }); } },
  { d: 3, f: () => { const v1 = pick([.0049, .0036]), v2 = pick([.0064, .0025]), c = pick([.002, .0015, -.001]), v = Math.sqrt(v1 + v2 - 2 * c);
    return NUM({ q: 'Read the output. What is the standard error of the contrast a[1] − a[2]? Round to 3 decimals.', v: code('vcov(m)[1:2, 1:2]', '#>          a[1]     a[2]', `#> a[1]   ${v1}   ${c}`, `#> a[2]   ${c}   ${v2}`), ans: v, tol: .0006, fa: f3(v),
      h: 'Var(X − Y) = Var(X) + Var(Y) − 2 Cov(X, Y).', s: [`√(${v1} + ${v2} − 2 × ${c}).`, SOL(`round(sqrt(${v1} + ${v2} - 2 * ${c}), 3)`)], e: `<b>${f3(v)}</b>. ${c > 0 ? 'Positive covariance shrinks it.' : 'Negative covariance inflates it.'}` }); } },
  { d: 2, f: () => { const g = shuffle(['a', 'a', 'a', 'b', 'b', 'b', pick(['a', 'b'])]), y = g.map(x => rint(x === 'a' ? 40 : 50, x === 'a' ? 70 : 80)), v = rt5gm(g, y, 'b') - rt5gm(g, y, 'a');
    return NUM({ q: 'Complete the TODO: compute both group means in one call, then report the contrast b − a (2 decimals).', v: code(`d <- data.frame(y = c(${rt5v(y)}),`, `                g = c(${rt5q(g)}))`, '# TODO: mu <- mean of y for each group', 'round(unname(mu["b"] - mu["a"]), 2)'), ans: v, tol: .006, fa: f2(v),
      h: '<code>tapply(values, groups, function)</code>.', s: ['<code>mu &lt;- tapply(d$y, ____, mean)</code>', SOL(`d <- data.frame(y = c(${rt5v(y)}), g = c(${rt5q(g)}))`, 'mu <- tapply(d$y, d$g, mean)', 'round(unname(mu["b"] - mu["a"]), 2)')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 3, f: () => { let a1, a2, right, wrong; do { a1 = rt5draws(10, 30, 70); a2 = rt5draws(10, 20, 60); right = rt5q7(a1.map((x, i) => x - a2[i]), .9); wrong = rt5q7(a1, .9) - rt5q7(a2, .9); } while (Math.abs(right - wrong) < .02 || Math.abs(right - 1) < .02);
    return NUM({ q: 'This should give the 90th percentile of the contrast a1 − a2 (10 joint draws), but it is wrong. Fix it: what should it print? Round to 2 decimals.', v: code(`a1 <- c(${rt5v(a1)})`, `a2 <- c(${rt5v(a2)})`, 'round(unname(quantile(a1, 0.9) - quantile(a2, 0.9)), 2)', `#> ${f2(wrong)}`), ans: right, tol: .006, fa: f2(right),
      h: 'Contrast first, summary second.', s: ['<code>quantile(a1 - a2, 0.9)</code>', SOL(`a1 <- c(${rt5v(a1)})`, `a2 <- c(${rt5v(a2)})`, 'round(unname(quantile(a1 - a2, 0.9)), 2)')], e: `<b>${f2(right)}</b>. A difference of quantiles is not a quantile of the difference.` }); } },
  { d: 2, f: () => { const ca = pick([.045, .05]), cw = pick([.03, .035]), P = pick([40, 50, 60]), v = P * (ca - cw);
    return NUM({ q: `Posterior samples of the conversion rates of app and web. Each conversion earns R$ ${P}. Complete the TODO and report the posterior mean (2 decimals).`, v: code('set.seed(1)', `app <- rnorm(1e4, ${ca}, 0.004)`, `web <- rnorm(1e4, ${cw}, 0.004)`, `P <- ${P}`, '# TODO: rev_diff <- posterior of revenue per visitor, app − web', 'round(mean(rev_diff), 2)'), ans: v, tol: .02, fa: f2(v),
      h: 'Revenue per visitor = price × conversion rate, computed draw by draw.', s: ['<code>rev_diff &lt;- P * (____ - ____)</code>', SOL('set.seed(1)', `app <- rnorm(1e4, ${ca}, 0.004)`, `web <- rnorm(1e4, ${cw}, 0.004)`, `P <- ${P}`, 'rev_diff <- P * (app - web)', 'round(mean(rev_diff), 2)')], e: `About <b>R$ ${f2(v)}</b> per visitor.` }); } },
  { d: 1, f: () => RMC({ q: '<code>post$a</code> is a matrix of samples, one column per region. Which line gives the posterior of the contrast region 1 − region 2?', a: 'diff_12 <- post$a[, 1] - post$a[, 2]', x: ['diff_12 <- mean(post$a[, 1]) - mean(post$a[, 2])', 'diff_12 <- post$a[1, ] - post$a[2, ]', 'diff_12 <- sd(post$a[, 1]) - sd(post$a[, 2])'],
      h: 'Columns are regions, rows are samples.', e: 'Row-wise differences keep the whole distribution. Then <code>quantile(diff_12, c(0.055, 0.945))</code>.' }) },
];

const BOSS5 = {
  white: () => { const c = STD5[0], k = pick([-1.5, 1, 2]), x = +(c.m + k * c.s).toFixed(2), b = -.9, v = b * 1.2 / 1.8;
    return { ref: 'Inspired by the opening of the chapter and practice problem 5E1', parts: [
      NUM({ q: `(a) A has mean ${c.m} and sd ${c.s}. z value of ${x}?`, ans: k, tol: .006, fa: String(k), h: '', s: [], e: `<b>${k}</b>.` }),
      NUM({ q: `(b) Raw slope −0.9 per year; sd(A) = 1.2, sd(D) = 1.8. Standardized slope? Round to 2 decimals.`, ans: v, tol: .006, h: '', s: [], e: `<b>${f2(v)}</b>.` }),
      MC({ q: '(c) Cities with more firefighters have more fire damage. Most plausible?', a: 'Larger fires bring more of both', x: ['Firefighters cause the damage', 'Damage leads cities to hire firefighters', 'The correlation is too strong to be spurious'], h: '', e: 'Bigger fires bring more firefighters and more damage.' })] }; },
  yellow: () => { const g = pick(DAGS5.slice(0, 5)), a = -.7, s = .7, c = .6, v = a * c / (a * a + s * s);
    return { ref: 'Inspired by practice problems 5M1–5M2', parts: [
      MC({ q: dagQ(g, '(a) Implied conditional independence?'), a: g.ci, x: shuffle(ciOpts(g)).slice(0, 3), h: '', e: `<b>${g.ci}</b>.` }),
      NUM({ q: `(b) Same DAG. How many paths connect ${g.pair[0]} and ${g.pair[1]}?`, ans: g.paths, h: '', s: [], e: `<b>${g.paths}</b>.` }),
      MC({ q: `(c) A ~ Normal(0, 1), M = ${a}A + Normal(0, ${s}), D = ${c}A + noise. M has no effect on D. The slope of D on M alone is…`, a: 'Negative, via the common cause A', x: ['Zero, since M has no arrow into D', 'Positive, like the A → D slope', `Negative and equal to ${a}`], h: '', e: `<b>Negative, via the common cause A</b>. A pushes M down (${a}) and D up (${c}), so M and D move in opposite directions: the slope is ${f2(v)} even though M does nothing to D.` })] }; },
  orange: () => { const c = corrSet(), v = bFromR(c), m = pick(MODELS5);
    return { ref: 'Inspired by practice problems 5E3–5E4 and 5M4', parts: [
      NUM({ q: `${modelBox(m)}(a) Number of parameters?`, ans: m.k, h: '', s: [], e: `<b>${m.k}</b>.` }),
      c5_bMQ(c5_cset(), '(b) ', true),
      MC({ q: '(c) β<sub>M</sub> moved from 0.35 to about 0 after adding A, while β<sub>A</sub> stayed near −0.6. Which DAG fits best?', a: 'M ← A → D', x: ['A ← M → D', 'A → D ← M', 'M → A → D'], h: '', e: 'The fork implies M ⊥ D | A.' })] }; },
  green: () => { const bAM = -.7, bA = -.6, bM = .1, dA = pick([1, 2]), v = dA * (bA + bAM * bM), b = -.7, A = 1.5, M = -.4;
    return { ref: 'Inspired by the predictor residual, posterior predictive and counterfactual plots', parts: [
      NUM({ q: `(a) M̂ = ${b}A. A state has A = ${A}, M = ${M}. Residual of M? Round to 2 decimals.`, ans: M - b * A, tol: .006, h: '', s: [], e: `<b>${f2(M - b * A)}</b>.` }),
      NUM({ q: `(b) M = ${bAM}A, μ<sub>D</sub> = ${bA}A + ${bM}M. Set A up by ${dA} sd. Change in expected D? Round to 2 decimals.`, ans: v, tol: .006, h: '', s: [], e: `<b>${f2(v)}</b>.` }),
      NUM({ q: `(c) Same model. Set M up by ${dA} sd by intervention. Change in expected D? Round to 2 decimals.`, ans: dA * bM, tol: .006, h: '', s: [], e: `<b>${f2(dA * bM)}</b>: do(M) leaves A alone.` })] }; },
  blue: () => { const bP = -1.2, bC = 1, r = .8, bs1 = .13, bs2 = -.28, rr = .75, v = (bs1 - rr * bs2) / (1 - rr * rr);
    return { ref: 'Inspired by practice problems 5M2 and 5H4, in a pricing setting', parts: [
      NUM({ q: `(a) β<sub>P</sub> = ${bP}, β<sub>C</sub> = ${bC}, cor(P, C) = ${r}. Simple slope of sales on own price? Round to 2 decimals.`, ans: bP + bC * r, tol: .006, h: '', s: [], e: `<b>${f2(bP + bC * r)}</b>.` }),
      c5_vifQ(r, '(b) Same predictors. The VIF of each coefficient is closest to…', true),
      c5_maskQ(bs1, bs2, rr, '(c) ', true)] }; },
  purple: () => { const k = rint(4, 7), sa = 20, sb = 15;
    return { ref: 'Inspired by practice problems 5E4 and 5H1', parts: [
      NUM({ q: `(a) ${k} categories with an intercept. Number of dummy columns?`, ans: k - 1, h: '', s: [], e: `<b>${k - 1}</b>.` }),
      c5_sumSdQ(sa, sb, `(b) α ~ Normal(178, ${sa}), β ~ Normal(0, ${sb}), independent. Prior sd of α + β?`, true),
      MC({ q: '(c) Which coding gives every category the same prior?', a: 'Index coding with one α per category', x: ['Dummy coding with a reference level', 'Treating the category code as a number', 'Effect coding with a sum-to-zero constraint'], h: '', e: 'Each category has its own α with the same prior.' })] }; },
  brown: () => { const k = rint(4, 6), z = pick([1, 2]), s = .5, m = z * s, s1 = .4, s2 = .5, rho = .5;
    return { ref: 'Inspired by the contrasts at the end of the chapter and practice problem 5H3', parts: [
      NUM({ q: `(a) Pairwise contrasts among ${k} regions?`, ans: k * (k - 1) / 2, h: '', s: [], e: `<b>${k * (k - 1) / 2}</b>.` }),
      c5_corrSdQ(s1, s2, rho, '−', '(b) ', true),
      c5_bandQ(`(c) Contrast ~ Normal(${m}, ${s}). Pr(contrast > 0) is…`, z, true)] }; },
};

// ---------- lessons ----------
const CH5_LESSONS = {
white: `
${kt([['Spurious association', 'Correlation without a causal link between the two', 'Waffle Houses and divorce'], ['Confounder', 'A common cause of predictor and outcome', 'region → both'], ['Standardize', 'Mean 0, sd 1', 'z = (x − x̄) / sd(x)'], ['Standardized slope', 'sd of y per sd of x; equals r with one predictor', 'b × sd(x) / sd(y)']])}
${panels([['Fork: A causes both', dagSvg({ n: TRI, e: [['A', 'M'], ['A', 'D']] })], ['Ice cream pricing', dagSvg({ n: { S: [100, 22], P: [40, 92], Q: [160, 92] }, e: [['S', 'P'], ['S', 'Q'], ['P', 'Q']] })]])}
<p class="terms">A = median age at marriage · M = marriage rate · D = divorce rate · S = season · P = price · Q = sales</p>
<p>Three reasons for more than one predictor: <b>confounders</b>, <b>multiple causes</b>, and <b>interactions</b>. On the z scale, sensible default priors are α ~ Normal(0, 0.2) and β ~ Normal(0, 0.5).</p>`,
yellow: `
${kt([['DAG', 'Directed acyclic graph: arrows are assumed causes', 'no loops'], ['Fork', 'X ← Z → Y', 'X ⊥ Y | Z'], ['Chain (pipe)', 'X → Z → Y', 'X ⊥ Y | Z'], ['Collider', 'X → Z ← Y', 'X ⊥ Y, but not given Z'], ['Testable implication', 'A conditional independence the DAG predicts', 'check with a regression']])}
${panels([['Fork', dagSvg({ n: TRI, e: [['A', 'M'], ['A', 'D']], w: 180 })], ['Chain', dagSvg({ n: { A: [30, 56], M: [90, 56], D: [150, 56] }, e: [['A', 'M'], ['M', 'D']], w: 180 })], ['Collider', dagSvg({ n: { A: [40, 22], M: [140, 22], D: [90, 92] }, e: [['A', 'D'], ['M', 'D']], w: 180 })]])}
<p class="terms">⊥ = is independent of · | = conditional on</p>
<p>A DAG is useful because it can be wrong: each missing arrow is a claim the data can contradict. DAGs with the same implications (Markov equivalent) cannot be separated by observational data.</p>`,
orange: `
${kt([['Multiple regression', 'The mean depends on several predictors', 'μ<sub>i</sub> = α + β<sub>M</sub>M<sub>i</sub> + β<sub>A</sub>A<sub>i</sub>'], ['Partial effect', 'Change in μ per unit of one predictor, others fixed', 'β<sub>M</sub>'], ['Design matrix', 'Columns: 1, then each predictor', 'μ = Xβ'], ['Coefficient comparison', 'Same coefficient across models', 'how it moves tells a causal story']])}
<div class="eq">D<sub>i</sub> ~ Normal(μ<sub>i</sub>, σ)&nbsp;·&nbsp; μ<sub>i</sub> = α + β<sub>M</sub>M<sub>i</sub> + β<sub>A</sub>A<sub>i</sub></div>
<p class="terms">D<sub>i</sub> = divorce rate of state i · M<sub>i</sub> = marriage rate · A<sub>i</sub> = median age at marriage (all standardized) · σ = residual sd</p>
${coefPlot([['βM · D ~ M', .35, .05, .65], ['βM · D ~ M + A', -.07, -.38, .24, 'var(--green)'], ['βA · D ~ A', -.57, -.8, -.34], ['βA · D ~ M + A', -.61, -.91, -.31, 'var(--green)']])}
<p>Adding A wipes out β<sub>M</sub> and leaves β<sub>A</sub> almost unchanged: once age at marriage is known, marriage rate adds little. With standardized data, β<sub>M</sub> = (r<sub>MD</sub> − r<sub>MA</sub>r<sub>AD</sub>) / (1 − r<sub>MA</sub>²).</p>`,
green: `
${kt([['Predictor residual plot', 'Outcome vs the part of a predictor the others cannot predict', 'D vs resid(lm(M ~ A))'], ['Frisch–Waugh–Lovell', 'That slope equals the multiple-regression coefficient', 'same β<sub>M</sub>'], ['Posterior predictive plot', 'Observed vs predicted, with a 45° line', 'where does the model miss?'], ['Counterfactual plot', 'Simulate an intervention through the DAG', 'do(A): A → M → D']])}
${xyPlot({ xr: [-2, 2], yr: [-2, 2], xt: [-2, 0, 2], yt: [-2, 0, 2], pts: [[-1.6, -1.2], [-1.1, -1.4], [-.7, -.3], [-.3, -.9], [0, .2], [.3, -.1], [.6, .9], [.9, .4], [1.3, 1.6], [1.7, .8], [-.9, .5], [.2, 1.1]], fns: [{ f: x => x, color: 'var(--muted)', wd: 1 }], xl: 'predicted D', yl: 'observed D', w: 240, h: 150, label: 'observed vs predicted divorce rate with a 45 degree line' })}
<div class="eq">ΔD under do(A) = Δ × (β<sub>A</sub> + b<sub>A→M</sub> × β<sub>M</sub>)&nbsp;·&nbsp; ΔD under do(M) = Δ × β<sub>M</sub></div>
<p class="terms">Δ = change imposed (in sd) · b<sub>A→M</sub> = slope of M on A · β<sub>A</sub>, β<sub>M</sub> = coefficients of the D model</p>
<p>Intervening on a variable removes the arrows into it; everything downstream is simulated in causal order.</p>`,
blue: `
${kt([['Masking (suppression)', 'Correlated predictors with opposite effects cancel in simple regressions', 'both look weak alone'], ['Omitted-variable bias', 'Simple slope = own effect + omitted effect × r', 'b = β<sub>1</sub> + β<sub>2</sub>r'], ['VIF', 'How much correlation inflates a coefficient’s variance', '1 / (1 − r²)'], ['Complete cases', 'Same rows in every compared model', 'complete.cases()']])}
${panels([['Milk energy', dagSvg({ n: { M: [100, 22], N: [40, 92], K: [160, 92] }, e: [['M', 'N'], ['M', 'K'], ['N', 'K']], w: 190 })], ['Own vs competitor price', coefPlot([['βP alone', -.24, -.5, .02], ['βP with C', -1.2, -1.6, -.8, 'var(--green)'], ['βC alone', .56, .3, .82], ['βC with P', 1, .6, 1.4, 'var(--green)']], [-2, 2], 250)]])}
<p class="terms">K = milk energy · N = neocortex share · M = log body mass · P = own price · C = competitor price</p>
<p>In pricing, own and competitor prices often move together. Leaving the competitor out pulls the own-price effect toward zero, so demand looks less elastic than it is.</p>`,
purple: `
${kt([['Dummy (indicator) variable', '0/1 column; the 0 group is the reference', 'μ = α + βm'], ['Index variable', 'One parameter per category', 'μ<sub>i</sub> = α<sub>cat[i]</sub>'], ['One-hot encoding', 'One 0/1 column per category', 'k columns, no intercept'], ['Dummy variable trap', 'Intercept + all k dummies are collinear', 'use k − 1 or drop the intercept']])}
${tbl(['Coding', 'Female mean', 'Male mean', 'Prior sd of male mean'], [['Dummy: α + βm', 'α', 'α + β', '√(20² + 10²) = 22.4'], ['Index: α<sub>sex[i]</sub>', 'α<sub>1</sub>', 'α<sub>2</sub>', '20']])}
<p class="terms">priors: α ~ Normal(178, 20), β ~ Normal(0, 10); index coding gives each α<sub>j</sub> ~ Normal(178, 20)</p>
<p style="margin-top:10px">Index coding treats categories symmetrically and scales to many levels. Codes are labels, never quantities.</p>`,
brown: `
${kt([['Contrast', 'Posterior of a difference between categories', 'post$a[, 1] − post$a[, 2]'], ['Pairwise contrasts', 'All pairs among k categories', 'k(k − 1) / 2'], ['Several categorical predictors', 'Add one index term per variable', 'α<sub>region[i]</sub> + β<sub>channel[i]</sub>']])}
${coefPlot([['Region 1', .9, .45, 1.35], ['Region 2', .25, -.2, .7], ['Contrast 1 − 2', .65, .05, 1.25, 'var(--green)']], [-1, 2])}
<div class="eq">Var(α<sub>1</sub> − α<sub>2</sub>) = Var(α<sub>1</sub>) + Var(α<sub>2</sub>) − 2 Cov(α<sub>1</sub>, α<sub>2</sub>)</div>
<p class="terms">Cov = posterior covariance of the two parameters (handled automatically when you subtract samples)</p>
<p>Overlapping intervals do not mean “no difference”. Compute the contrast and read its own interval.</p>`,
black: `<p>The grading mixes every belt of this module, with and without R.</p><ul><li>10 questions at Level 2 and 3.</li><li>No hints.</li><li>8 correct earns the black belt, and every belt you have not earned yet.</li></ul>
<p><b>Same idea, other names.</b> Predictor residual plot = added-variable plot = partial regression plot. Masked relationship = suppression effect. Index coding = cell-means coding. Dummy coding = indicator = treatment coding. Counterfactual plot = interventional prediction, do(·). Posterior predictive plot = observed vs fitted plot.</p>`,
};

const CH5_BELTS = [
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#C9CDCB', section: '5.1 Spurious association', skill: 'Confounding and standardization', blurb: 'Correlation that is not causation.', gens: m5White, rgens: m5rWhite, boss: BOSS5.white, rnote: ['d$A <- scale(d$A); d$M <- scale(d$M); d$D <- scale(d$D)', 'cor(d$D, d$M)                       # = slope of scaled D on scaled M', 'b <- rnorm(1e4, 0, 0.5)             # prior predictive: slopes on the z scale', 'mean(abs(b) > 1)'] },
  { id: 'yellow', name: 'Yellow', color: '#F5C842', edge: '#C99A12', section: '5.1 Spurious association', skill: 'Causal DAGs and conditional independence', blurb: 'Forks, chains and testable implications.', gens: m5Yellow, rgens: m5rYellow, boss: BOSS5.yellow, rnote: ['library(dagitty)', 'dag <- dagitty("dag{ A -> M; A -> D }")', 'impliedConditionalIndependencies(dag)   # M _||_ D | A', 'coef(lm(D ~ M + A, data = d))["M"]       # test: near 0?'] },
  { id: 'orange', name: 'Orange', color: '#F28C38', edge: '#C2620F', section: '5.1 Spurious association', skill: 'Multiple regression', blurb: 'Partial effects and coefficient comparison.', gens: m5Orange, rgens: m5rOrange, boss: BOSS5.orange, rnote: ['m_M  <- lm(D ~ M, data = d)', 'm_A  <- lm(D ~ A, data = d)', 'm_MA <- lm(D ~ M + A, data = d)', 'rbind(coef(m_M)["M"], coef(m_MA)["M"])   # how did βM move?', 'X <- model.matrix(~ M + A, d); X %*% coef(m_MA)'] },
  { id: 'green', name: 'Green', color: '#2E9E61', edge: '#1F7A4D', section: '5.1 Spurious association', skill: 'Residual, predictive and counterfactual plots', blurb: 'Three ways to read a multivariate model.', gens: m5Green, rgens: m5rGreen, boss: BOSS5.green, rnote: ['r_M <- resid(lm(M ~ A, data = d)); plot(r_M, d$D)     # predictor residual', 'plot(fitted(m_MA), d$D); abline(0, 1)                 # observed vs predicted', 'A_cf <- seq(-2, 2, length.out = 30)                   # counterfactual', 'M_cf <- b_AM * A_cf; D_cf <- bA * A_cf + bM * M_cf'] },
  { id: 'blue', name: 'Blue', color: '#3B82F6', edge: '#2563C9', section: '5.2 Masked relationship', skill: 'Masking and omitted-variable bias', blurb: 'Effects that cancel until both are in.', gens: m5Blue, rgens: m5rBlue, boss: BOSS5.blue, rnote: ['dcc <- d[complete.cases(d$K, d$N, d$M), ]', 'dcc$M <- scale(log(dcc$mass))', 'coef(lm(K ~ N, dcc)); coef(lm(K ~ M, dcc)); coef(lm(K ~ N + M, dcc))', 'r <- cor(dcc$N, dcc$M); 1 / (1 - r^2)                 # VIF'] },
  { id: 'purple', name: 'Purple', color: '#8B5CF6', edge: '#6B3FD6', section: '5.3 Categorical variables', skill: 'Dummy and index coding', blurb: 'One parameter per category.', gens: m5Purple, rgens: m5rPurple, boss: BOSS5.purple, rnote: ['d$sex <- ifelse(d$male == 1, 2, 1)       # index variable', 'mu <- a[d$sex]                            # index coding', 'lm(height ~ male, data = d)               # dummy: reference + difference', 'lm(height ~ 0 + factor(sex), data = d)    # index: one mean per group'] },
  { id: 'brown', name: 'Brown', color: '#8A5A34', edge: '#64401F', section: '5.3 Categorical variables', skill: 'Contrasts and many categories', blurb: 'Differences computed from samples.', gens: m5Brown, rgens: m5rBrown, boss: BOSS5.brown, rnote: ['diff_12 <- post$a[, 1] - post$a[, 2]', 'quantile(diff_12, c(0.055, 0.945))      # 89% interval of the contrast', 'mean(diff_12 > 0)', 'mu <- a[d$region] + b[d$channel]          # two categorical predictors'] },
  { id: 'black', name: 'Black', color: '#1C1F24', edge: '#000000', section: 'Module exam', skill: 'Grading', blurb: '10 mixed questions. Pass with 8.', gens: [], rgens: [], exam: true },
];

// ---------- Module 5 · context exercises (sports models, business, pricing) ----------
const x5s = x => (x < 0 ? `− ${fr(-x, 3)}` : `+ ${fr(x, 3)}`);
// standardization contexts: [variable, unit, mean, sd]
const x5Z = [['points per game of an NBA team', 'points', 112, 6], ['weekly sales of a SKU at R$ 49', 'units', 400, 50], ['goals per game of an NHL team', 'goals', 3.1, 0.4], ['monthly churn of a plan', '%', 4, 1.5]];

// ---------- White · confounding and standardization ----------
addCtx(CH5_BELTS, 'white', [
  { d: 1, f: () => { const [v, u, m, s] = pick(x5Z), k = pick([-2, -1.5, -1, -.5, .5, 1, 1.5, 2]), x = +(m + k * s).toFixed(2);
    return NUM({ q: `The ${v} has mean ${m} and standard deviation ${s} ${u}. What is the standardized (z) value of ${x}?`, ans: k, tol: .006, fa: f2(k),
      h: 'z = (x − mean) / sd.', s: [`(${x} − ${m}) / ${s}.`], e: `<b>${f2(k)}</b>: ${Math.abs(k)} standard deviations ${k > 0 ? 'above' : 'below'} the mean. z = (x − x̄) / s, with x = raw value, x̄ = mean, s = standard deviation.` }); } },
  cq(2, 'Teams with bigger payrolls draw bigger crowds and win more. A sponsor concludes that winning drives attendance. Which variable could create this association?', 'Market size, which raises payroll and crowds',
    ['Ticket price, which rises after a winning season', 'Star players, who are signed only after big wins', 'Stadium capacity, which is fixed by the league'],
    'Look for a common cause of winning and attendance.', 'A large market brings revenue (so payroll, so wins) and fans (so attendance). This fork creates an association even if winning had no effect on attendance.'),
  { d: 3, f: () => { const b = -pick([8, 10, 12, 15, 20]), sx = pick([1.5, 2, 2.5]), sy = pick([40, 50, 60]), z = b * sx / sy;
    return NUM({ q: `Sales fall ${-b} units for each R$ 1 of price. Price has sd R$ ${sx} and sales have sd ${sy} units. What is the standardized slope? Round to 2 decimals.`, ans: z, tol: .006, fa: f2(z),
      h: 'β<sub>std</sub> = β × sd(x) / sd(y).', s: [`${b} × ${sx} / ${sy}.`], e: `<b>${f2(z)}</b> sd of sales per sd of price. β = raw slope, sd(x) = sd of price, sd(y) = sd of sales.` }); } },
], []);

// ---------- Yellow · causal DAGs and conditional independence ----------
const x5HRM = { n: { H: [40, 30], R: [40, 92], M: [160, 61] }, e: [['H', 'M'], ['R', 'M']], label: 'home and rating difference both cause margin' };
const x5BTW = { n: { B: [30, 56], T: [100, 56], W: [170, 56] }, e: [['B', 'T'], ['T', 'W']], label: 'budget causes talent, talent causes wins' };
addCtx(CH5_BELTS, 'yellow', [
  { d: 1, f: () => MC({ q: 'An Elo-style model: playing at home (H) and the rating difference (R) both affect the margin of victory (M). Which conditional independence does this DAG imply?', v: dagSvg(x5HRM) + '<p class="note">H = home · R = rating difference · M = margin</p>',
      a: 'H ⊥ R', x: ['H ⊥ M | R', 'R ⊥ M | H', 'H ⊥ R | M'], h: 'H and R share no arrow and no common cause.', e: 'H ⊥ R: who plays at home does not depend on the rating gap. Conditioning on M (a collider) would make them dependent, so H ⊥ R | M is wrong.' }) },
  { d: 2, f: () => MC({ q: 'Budget (B) buys talent (T), and talent produces wins (W). There is no direct arrow from B to W. Which conditional independence does the DAG imply?', v: dagSvg(x5BTW) + '<p class="note">B = budget · T = talent · W = wins</p>',
      a: 'B ⊥ W | T', x: ['B ⊥ T | W', 'T ⊥ W | B', 'B ⊥ W (no conditioning)'], h: 'A chain B → T → W is blocked by conditioning on the middle.', e: 'B ⊥ W | T: once talent is known, budget says nothing more about wins. Without conditioning, B and W are associated.' }) },
  cq(3, 'The DAG is B → T → W (budget, talent, wins). In the data, budget and wins stay correlated after conditioning on talent (partial r = 0.3). What does this suggest?', 'A direct budget → wins path is missing',
    ['The data confirm the chain exactly as drawn', 'Talent is a collider on the path', 'Budget has no effect on talent'],
    'Which implication of the chain failed?', 'B ⊥ W | T fails, so the DAG is incomplete: budget may also buy coaching or facilities that affect wins directly.'),
], []);

// ---------- Orange · multiple regression ----------
addCtx(CH5_BELTS, 'orange', [
  { d: 1, f: () => { const a = pick([0, .5, -.3]), h = pick([2.2, 2.5, 3]), b = pick([.03, .035, .04]), dlt = pick([-100, -50, 50, 80, 120]), m = a + h + b * dlt;
    return NUM({ q: `Elo-style margin model: margin = ${a} + ${h} × home + ${b} × elo_diff. Predicted margin for the home team when elo_diff = ${dlt}? Round to 1 decimal.`, ans: m, tol: .06, fa: fx(m, 1),
      h: 'home = 1 for the home team.', s: [`${a} + ${h} + ${b} × ${dlt}.`], e: `<b>${fx(m, 1)}</b> points. home = 1 if playing at home, elo_diff = home rating − away rating.` }); } },
  { d: 2, f: () => { const bo = pick([-2.4, -2, -1.6]), bc = pick([.6, .8, 1.0]), dp = pick([2, 5]), ch = ((1 + dp / 100) ** (bo + bc) - 1) * 100,
      opt = v => `${v < 0 ? 'Fall' : 'Rise'} about ${fr(Math.abs(v), 1)}%`, a = opt((bo + bc) * dp);
    return MC({ q: `log(sales) = α ${x5s(bo)} log(own price) ${x5s(bc)} log(competitor price). Both prices rise ${dp}%. What happens to sales?`, a, x: [opt(bo * dp), opt((bo - bc) * dp), opt(bc * dp)],
      h: 'In a log-log model each coefficient is an elasticity, and the effects of the two prices add: %ΔQ ≈ (β<sub>own</sub> + β<sub>comp</sub>) × %ΔP.', s: [`β<sub>own</sub> + β<sub>comp</sub> = ${bo} + ${bc} = ${fr(bo + bc, 2)}.`],
      e: `<b>${a}</b>. β<sub>own</sub> = own-price elasticity, β<sub>comp</sub> = cross-price elasticity, %ΔP = common price change. The competitor’s rise gives back part of the loss from your own rise (the exact log-log value is ${fx(ch, 1)}%).` }); } },
  cq(3, 'In margin = α + β<sub>H</sub> × home + β<sub>R</sub> × elo_diff, the coefficient β<sub>H</sub> is…', 'The home edge in points at a fixed rating gap',
    ['The average margin of home teams in the data', 'The share of all matches that the home team won', 'The rating gap needed to offset playing away'],
    'A partial effect holds the other predictors fixed.', 'β<sub>H</sub> compares home and away at the same elo_diff. The raw average home margin also mixes in rating differences.'),
], []);

// ---------- Green · residual, predictive and counterfactual plots ----------
addCtx(CH5_BELTS, 'green', [
  { d: 2, f: () => { const a = pick([500, 600]), bp = -pick([25, 30, 35]), bc = pick([10, 12, 15]), p = pick([9, 10, 11]), pcv = pick([8, 10, 12]), y = a + bp * p + bc * pcv;
    return NUM({ q: `Sales = ${a} ${x5s(bp)} × price ${x5s(bc)} × competitor price. Counterfactual: own price ${p}, competitor price held at ${pcv}. Predicted sales?`, ans: y,
      h: 'Plug both prices in.', s: [`${a} ${x5s(bp * p)} ${x5s(bc * pcv)}.`], e: `<b>${y}</b> units. Raising own price by 1 while holding the competitor fixed changes sales by ${bp}.` }); } },
  cq(2, 'You regress points scored on pace (possessions per game) and keep the residuals. What do the residuals measure?', 'Scoring beyond what the team’s pace predicts',
    ['Scoring of the teams that play at the highest pace', 'The pace of each team, net of scoring', 'The error in the official pace statistic'],
    'A residual is outcome minus prediction.', 'Positive residuals are efficient offenses: more points than their pace alone predicts. This is the idea behind a predictor residual plot.'),
  cq(3, 'A posterior predictive plot of margins: the model underpredicts the best teams and overpredicts the worst. What is most likely?', 'The rating effect is too weak at the ends',
    ['The model fits every team equally well', 'Home advantage is estimated too precisely', 'The outcome should be standardized again'],
    'Predictions are pulled toward the middle at both ends.', 'Too much shrinkage, a missing predictor or a nonlinear rating effect. Standardizing does not change the fit.'),
], []);

// ---------- Blue · masking and omitted-variable bias ----------
addCtx(CH5_BELTS, 'blue', [
  cq(2, 'You match competitors’ prices, so your price and theirs move together. A regression of sales on your price alone gives an elasticity near zero. Why?', 'Competitor price rises with yours and masks it',
    ['Customers do not respond to price at all', 'The data have too few weeks to see an effect', 'Sales were measured in units, not in revenue terms'],
    'When you raise price, what else rises at the same time?', 'Your increase lowers sales; the competitor’s matching increase raises them. Leaving one out masks the other. Add both prices.'),
  { d: 3, f: () => { const bo = pick([-2.2, -2, -1.8]), bc = pick([1.2, 1.5]), dl = pick([.6, .8, .9]), s = bo + bc * dl;
    return NUM({ q: `True model: log q = α ${x5s(bo)} log p ${x5s(bc)} log p<sub>comp</sub>. The slope of log p<sub>comp</sub> on log p is ${dl}. What slope do you get regressing log q on log p alone? Round to 2 decimals.`, ans: s, tol: .006, fa: f2(s),
      h: 'Omitted-variable bias: β<sub>short</sub> = β<sub>own</sub> + β<sub>comp</sub> × δ.', s: [`${bo} + ${bc} × ${dl}.`], e: `<b>${f2(s)}</b>, much closer to 0 than ${bo}. β<sub>own</sub> = own elasticity, β<sub>comp</sub> = cross elasticity, δ = how much competitor price moves with yours.` }); } },
  { d: 2, f: () => { const bo = pick([.8, .9, 1]), bd = -pick([.6, .7, .8]), dl = pick([.4, .5, .6]), s = bo + bd * dl;
    return NUM({ q: `Wins = α ${x5s(bo)} × offense ${x5s(bd)} × points allowed. Good offenses also allow more points (slope of points allowed on offense = ${dl}). Slope of wins on offense alone? Round to 2 decimals.`, ans: s, tol: .006, fa: f2(s),
      h: 'β<sub>short</sub> = β<sub>off</sub> + β<sub>def</sub> × δ.', s: [`${bo} + (${bd}) × ${dl}.`], e: `<b>${f2(s)}</b>: offense looks weaker than it is (${bo}). Its effect is partly masked by the defense it trades away.` }); } },
], []);

// ---------- Purple · dummy and index coding ----------
const x5ATT = () => { const v = Array.from({ length: 4 }, () => rint(-10, 40) / 100); return v; };
addCtx(CH5_BELTS, 'purple', [
  { d: 1, f: () => { const a = pick([.028, .031, .035]), b = pick([.012, .008, -.006, -.009]), ch = pick(['app', 'store']);
    return NUM({ q: `Conversion rate with dummy coding (baseline = web): conv = ${a} ${x5s(b)} × ${ch}. Predicted conversion in the ${ch} channel? Round to 3 decimals.`, ans: a + b, tol: .0006, fa: f3(a + b),
      h: 'Baseline plus the channel shift.', s: [`${a} ${x5s(b)}.`], e: `<b>${f3(a + b)}</b>. The dummy coefficient is the difference from the web baseline.` }); } },
  { d: 2, f: () => { const k = pick([16, 18, 20, 30, 32]);
    return NUM({ q: `A goals model for ${k} teams: log λ = home + attack[team] − defense[opponent], with a sum-to-zero constraint on attack and on defense. How many free team parameters (attack and defense)?`, ans: 2 * (k - 1),
      h: 'Each constrained set of k values has k − 1 free values.', s: [`2 × (${k} − 1).`], e: `<b>${2 * (k - 1)}</b>. Without the constraints, adding a constant to every attack and defense would leave λ unchanged (not identified).` }); } },
  { d: 3, f: () => { const v = x5ATT(), j = rint(0, 3), m = sum(v) / 4, c = v[j] - m;
    return NUM({ q: `Raw attack ratings of four teams: ${v.join(', ')}. You center them to sum to zero. What is team ${j + 1}’s centered rating? Round to 3 decimals.`, ans: c, tol: .0006, fa: f3(c),
      h: 'Subtract the mean of the four ratings.', s: [`mean = ${fr(m, 4)}.`, `${v[j]} − ${fr(m, 4)}.`], e: `<b>${f3(c)}</b>. Centered ratings read as “above or below the league-average attack”.` }); } },
], []);

// ---------- Brown · contrasts and many categories ----------
addCtx(CH5_BELTS, 'brown', [
  { d: 1, f: () => { const a = pick([.32, .25, .41]), b = pick([.12, .05, .18]), s1 = pick([.08, .1]), s2 = pick([.06, .09]), sd = Math.sqrt(s1 * s1 + s2 * s2);
    return MC({ q: `Posterior attack ratings: team A ${a} (sd ${s1}), team B ${b} (sd ${s2}), uncorrelated. The posterior sd of the contrast A − B is…`, a: 'Larger than either sd', x: ['Smaller than either sd', 'Between the two sds', 'Equal to their difference'],
      h: 'For uncorrelated quantities, Var(A − B) = Var(A) + Var(B): uncertainty adds even when you subtract.', s: ['The variance of the contrast is larger than either variance.'], e: `<b>Larger than either sd</b>: about ${f3(sd)}, around a mean contrast of ${fr(a - b, 2)}.` }); } },
  cq(3, 'With 30 index-coded teams, why compare two teams with the posterior of their difference rather than by ranking posterior means?', 'Ranks ignore how uncertain each strength is',
    ['Posterior means cannot be ranked at all', 'Contrasts remove the home-advantage term', 'Index coding makes all posterior means equal'],
    'Two teams can be 5th and 8th and still be indistinguishable.', 'The contrast’s posterior shows how much of it is above 0. Observed rankings exaggerate gaps between teams with similar strength.'),
  { d: 2, f: () => { const P = pick([40, 50, 60]), ca = pick([.06, .05, .045]), cb = pick([.04, .035, .03]), d = P * (ca - cb);
    return NUM({ q: `At R$ ${P}, segment A converts ${pc(ca)} of visitors and segment B ${pc(cb)}. What is the contrast in revenue per visitor, A − B? Round to 2 decimals.`, ans: d, tol: .006, fa: f2(d),
      h: 'Revenue per visitor = price × conversion.', s: [`${P} × (${ca} − ${cb}).`], e: `<b>R$ ${f2(d)}</b> per visitor.` }); } },
], []);

// ---------- Module 5 · business exercises (elasticity, forecasting, pricing decisions) ----------
addCtx(CH5_BELTS, 'white', [
  { d: 1, f: () => { const m = rint(20, 40), s = pick([4, 5, 8]), p = m + s * pick([-2, -1, 1, 2, 1.5]), z = (p - m) / s;
    return NUM({ q: `Across stores, a SKU’s price has mean R$ ${m} and sd R$ ${s}. One store charges R$ ${p}. What is its standardized price (z-score)?`, ans: z, tol: .006, fa: fr(z, 2),
      h: 'z = (price − mean) / sd.', s: [`(${p} − ${m}) / ${s}.`], e: `<b>${fr(z, 2)}</b> sd from the average price.` }); } },
  cq(2, 'Across stores, higher prices go with <b>higher</b> unit sales of a premium coffee. What most plausibly explains this?', 'Neighborhood income raises both price and demand',
    ['Customers buy more of a product as it gets pricier', 'Higher prices cause stores to stock more shelves', 'The elasticity of coffee is positive in rich areas'],
    'Look for a common cause of price and sales.', 'Stores in richer areas set higher prices and also sell more. Income confounds the price–sales association; adjust for it before reading an elasticity.'),
], []);

addCtx(CH5_BELTS, 'yellow', [
  cq(1, 'DAG: season → price, season → demand, price → demand. Which path biases the naive estimate of the price effect?', 'price ← season → demand',
    ['price → demand ← season', 'season → price → demand', 'demand → season → price'],
    'A backdoor path starts with an arrow into the treatment.', 'price ← season → demand is a backdoor path (season is a fork). Adjusting for season closes it.'),
  { d: 2, f: () => { const [d1, d2, d3, ans, x] = pick([
      ['promotion', 'store traffic', 'sales', 'Promotion ⊥ Sales | Traffic', ['Promotion ⊥ Traffic | Sales', 'Traffic ⊥ Sales | Promotion']],
      ['price cut', 'basket size', 'revenue', 'Price cut ⊥ Revenue | Basket size', ['Price cut ⊥ Basket size | Revenue', 'Basket size ⊥ Revenue | Price cut']]]);
    return MC({ q: `In a chain ${d1} → ${d2} → ${d3}, which conditional independence does the DAG imply?`, a: ans, x: [...x, 'None: every pair stays dependent'],
      h: 'Conditioning on the middle of a chain blocks the path.', e: `${ans}. If the data violate it, the ${d1} also affects ${d3} through another path.` }); } },
], []);

addCtx(CH5_BELTS, 'orange', [
  { d: 1, f: () => { const ex = pick([.3, .5, .8, 1.2]), up = pick([5, 10, 20]);
    return NUM({ q: `log Q<sub>A</sub> = α + ε<sub>AA</sub> log P<sub>A</sub> + ε<sub>AB</sub> log P<sub>B</sub>, with cross elasticity ε<sub>AB</sub> = ${ex}. The competitor product B raises its price ${up}%. Approximately what % change in A’s quantity follows?`, ans: ex * up, tol: .06, fa: f1e(ex * up),
      h: '%ΔQ<sub>A</sub> ≈ ε<sub>AB</sub> × %ΔP<sub>B</sub>, where ε<sub>AB</sub> = cross elasticity of A’s quantity with respect to B’s price.', s: [`${ex} × ${up}.`], e: `<b>+${f1e(ex * up)}%</b>. A positive cross elasticity means the products are substitutes.` }); } },
  { d: 3, f: () => { const qa = pick([800, 1000, 1500]), qb = pick([2000, 3000]), eaa = pick([-1.5, -2, -2.5]), eba = pick([.3, .4, .5]), cut = 10, da = qa * (-eaa * cut / 100), db = qb * (eba * -cut / 100), net = da + db;
    return NUM({ q: `Product A sells ${qa} units and B sells ${qb}. A’s own elasticity is ${eaa}; B’s cross elasticity to A’s price is ${eba}. You cut A’s price 10%. What is the net change in total units (A + B)?`, ans: net, tol: .6, fa: String(Math.round(net)),
      h: 'ΔQ<sub>A</sub> = Q<sub>A</sub> × ε<sub>AA</sub> × %ΔP<sub>A</sub>; ΔQ<sub>B</sub> = Q<sub>B</sub> × ε<sub>BA</sub> × %ΔP<sub>A</sub>.', s: [`A: ${qa} × ${eaa} × (−0.10) = +${fr(da, 1)}.`, `B: ${qb} × ${eba} × (−0.10) = ${fr(db, 1)}.`], e: `<b>${Math.round(net)}</b> units. ${Math.round(-db)} of A’s gain is cannibalized from B.` }); } },
], []);

addCtx(CH5_BELTS, 'green', [
  { d: 1, f: () => { const q = pick([500, 800, 1200]), e = pick([-1.2, -1.5, -2, -2.5]), nq = q * Math.pow(0.9, e),
      opt = v => `About ${Math.round(v).toLocaleString('en-US')} units`, a = opt(q * (1 - .1 * e));
    return MC({ q: `A log-log model gives elasticity ${e}. Current sales are ${q} units a week. Counterfactual forecast: if the price is cut 10%, holding everything else fixed, weekly sales are closest to…`, a, x: [opt(q * (1 + .1 * e)), opt(q), opt(q * (1 - e))],
      h: 'Elasticity ε = %ΔQ / %ΔP, so %ΔQ ≈ ε × %ΔP for a small price change.', s: [`%ΔQ ≈ ${e} × (−10%) = +${fr(-10 * e, 1)}%.`],
      e: `<b>${a}</b>: ${q} × (1 + ${fr(-.1 * e, 2)}). The exact log-log forecast, ${q} × 0.9<sup>ε</sup>, is ${Math.round(nq)}, a bit higher because the curve bends upward.` }); } },
  cq(2, 'Residuals of a weekly sales model (price + promo) are positive every December, year after year. What does this suggest?', 'A missing holiday or seasonal term',
    ['The price elasticity is too negative', 'December data should be dropped', 'The residual sd is too small to matter'],
    'Residuals with a pattern mean the model misses a systematic effect.', 'A recurring positive residual in December is seasonality the model does not include. Add a holiday dummy or month effects, then re-forecast.'),
], []);

addCtx(CH5_BELTS, 'blue', [
  { d: 2, f: () => { const eo = pick([-2, -2.5, -3]), ec = pick([1, 1.5, 2]), b = pick([.6, .7, .8]), n = eo + ec * b;
    return NUM({ q: `True own elasticity ${eo}, cross elasticity to the competitor’s price ${ec}. The competitor matches us: b = ${b} (slope of its log price on ours). Regressing log Q on our log price alone gives what elasticity? Round to 2 decimals.`, ans: n, tol: .006, fa: f2(n),
      h: 'Omitted-variable bias: ε<sub>naive</sub> = ε<sub>own</sub> + ε<sub>cross</sub> × b, where b = slope of the competitor’s log price on our log price.', s: [`${eo} + ${ec} × ${b}.`], e: `<b>${f2(n)}</b>: masked toward zero, so you would underprice the risk of a price increase.` }); } },
  { d: 3, f: () => { const nv = -pick([.8, 1, 1.2]), ec = pick([1, 1.5]), b = pick([.6, .8]), eo = nv - ec * b;
    return NUM({ q: `A naive regression gives elasticity ${nv}. The competitor’s cross elasticity is ${ec} and it follows our price with slope b = ${b}. What is our true own elasticity? Round to 2 decimals.`, ans: eo, tol: .006, fa: f2(eo),
      h: 'Rearrange ε<sub>naive</sub> = ε<sub>own</sub> + ε<sub>cross</sub> × b.', s: [`ε<sub>own</sub> = ${nv} − ${ec} × ${b}.`], e: `<b>${f2(eo)}</b>. Demand is more elastic than the naive model says.` }); } },
], []);

addCtx(CH5_BELTS, 'purple', [
  { d: 1, f: () => { const a = [rint(300, 400), rint(450, 600), rint(200, 300)], h = rint(60, 150), j = rint(0, 2);
    return NUM({ q: `Index coding by store: baseline weekly sales α = ${a.join(', ')} for stores 1–3, plus a holiday effect of +${h}. What is the forecast for store ${j + 1} in a holiday week?`, ans: a[j] + h,
      h: 'Store intercept + holiday effect.', s: [`${a[j]} + ${h}.`], e: `<b>${a[j] + h}</b> units.` }); } },
  cq(2, 'A sales model has an intercept and a dummy for each of the 12 months. What goes wrong?', 'One dummy is redundant with the intercept',
    ['Twelve dummies are too few to capture seasonality', 'The intercept becomes the average December', 'Dummies cannot be combined with a price term'],
    'The 12 dummies always sum to 1, like the intercept.', 'The dummy-variable trap: drop one month (baseline) or drop the intercept (index coding).'),
], []);

addCtx(CH5_BELTS, 'brown', [
  { d: 3, f: () => { const ep = -pick([.7, .8, .9]), eb = -pick([1.8, 2.1, 2.4]), sp = pick([.15, .2]), sb = pick([.2, .25]), m = ep - eb, sd = Math.sqrt(sp * sp + sb * sb), p = pnorm5(m / sd);
    return MC({ q: `Posterior elasticities: premium segment Normal(${ep}, ${sp}), budget segment Normal(${eb}, ${sb}), independent. Pr(ε<sub>premium</sub> − ε<sub>budget</sub> > 0) is…`, a: 'Above 0.97', x: ['Between 0.84 and 0.97', 'Between 0.5 and 0.84', 'Below 0.5'],
      h: 'The contrast is Normal with mean = difference of means. Its sd is never more than the sum of the two sds.', s: [`Mean = ${ep} − (${eb}) = ${fr(m, 2)}; sd below ${sp} + ${sb} = ${fr(sp + sb, 2)}.`, 'So the mean is more than 2 sds above 0, and about 95% of a Normal lies within 2 sds of its mean.'],
      e: `<b>Above 0.97</b>: the exact sd is ${fr(sd, 3)}, so 0 sits ${fr(m / sd, 1)} sds below the mean and Pr = ${f3(p)}. Premium customers are credibly less price-sensitive.` }); } },
  { d: 1, f: () => { const [a, x] = [pick(['Premium (ε = −0.8)', 'Corporate (ε = −0.6)']), ['Budget (ε = −2.1)', 'Students (ε = −1.7)', 'Promo hunters (ε = −3.0)']];
    return MC({ q: 'In which segment does a small price increase raise revenue?', a, x,
      h: 'Revenue rises with price when |ε| < 1 (inelastic demand).', e: `${a}: a 1% price rise loses less than 1% of volume, so revenue P × Q goes up.` }); } },
], []);


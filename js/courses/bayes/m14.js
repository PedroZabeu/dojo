// ================= Module 14 · Varying Slopes, Instruments and Gaussian Processes =================
// running examples: stores with their own baseline demand (intercept) and price elasticity (slope), correlated;
// 2x2 covariance matrices of (intercept, elasticity); LKJ priors and Cholesky factors; supplier-cost instruments for price;
// promo -> store visits -> sales (front door), price changes in some stores (difference-in-differences), loyalty-tier cutoffs;
// referrals and trade flows between stores / firms, team attack and defense ratings (dyads); demand over distance and weeks (Gaussian processes)
const rn14 = () => { let s = 0; for (let i = 0; i < 6; i++) s += Math.random(); return (s - 3) * Math.SQRT2; };
const mean14 = a => sum(a) / a.length;
const cov14 = (a, b) => { const ma = mean14(a), mb = mean14(b); return sum(a.map((x, i) => (x - ma) * (b[i] - mb))) / (a.length - 1); };
const cor14 = (a, b) => cov14(a, b) / Math.sqrt(cov14(a, a) * cov14(b, b));
const ols14 = (x, y) => { const b = cov14(x, y) / cov14(x, x); return [mean14(y) - b * mean14(x), b]; };
const ols2_14 = (x1, x2, y) => { const s11 = cov14(x1, x1), s22 = cov14(x2, x2), s12 = cov14(x1, x2), s1y = cov14(x1, y), s2y = cov14(x2, y), D = s11 * s22 - s12 * s12, b1 = (s22 * s1y - s12 * s2y) / D, b2 = (s11 * s2y - s12 * s1y) / D; return [mean14(y) - b1 * mean14(x1) - b2 * mean14(x2), b1, b2]; };
const solve14 = (A, b) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } } return M.map((r, i) => r[n] / r[i]); };
const ker14 = (e2, r2, d) => e2 * Math.exp(-r2 * d * d);
const s14 = x => (x < 0 ? `− ${fr(-x, 3)}` : `+ ${fr(x, 3)}`);
const v14 = a => a.join(', ');
// ordered-range MC: labels keep their order
const band14 = o => { const m = MC({ ...o, a: o.B[o.k], x: o.B.filter((_, i) => i !== o.k) }); m.choices.sort((u, v) => o.B.indexOf(u.t) - o.B.indexOf(v.t)); return m; };
const SIGN14 = ['Positive', 'Negative', 'Zero'];
// (ρ + 1) / 2 ~ Beta(η, η) under a 2x2 LKJ(η): regularized incomplete beta by Simpson's rule (a, b ≥ 1)
const pb14 = (x, a, b) => { const f = t => t ** (a - 1) * (1 - t) ** (b - 1), I = (lo, hi) => { const n = 2000, h = (hi - lo) / n; let s = f(lo) + f(hi); for (let i = 1; i < n; i++) s += f(lo + i * h) * (i % 2 ? 4 : 2); return s * h / 3; }; return I(0, x) / I(0, 1); };
// P(home goals > away goals) for two independent Poisson counts
const pw14 = (lh, la) => { let s = 0; for (let i = 0; i <= 20; i++) for (let j = 0; j < i; j++) s += dpois(i, lh) * dpois(j, la); return s; };
// IV data: cost shifter z, log price p, log units q (8 weeks); unobserved demand shock raises both p and q
const iv14 = () => { for (;;) { const z = shuffle([1.8, 2.0, 2.2, 2.4, 2.6, 2.8, 3.0, 3.2]), u = z.map(() => rn14() * .15), b = pick([-1.5, -2, -2.5]);
  const p = z.map((v, i) => +(1 + .5 * v + u[i] + rn14() * .04).toFixed(2)), q = p.map((v, i) => +(6 + b * v + 3 * u[i] + rn14() * .04).toFixed(2));
  const iv = cov14(z, q) / cov14(z, p), ols = ols14(p, q)[1]; if (cor14(z, p) > .6 && ols - iv > .3 && iv < -1.2 && iv > -4) return { z, p, q, iv, ols, pi: ols14(z, p)[1] }; } };
// front-door data: promo intensity x, store visits v, sales s; unobserved local demand u drives x and s
const fd14 = () => { for (;;) { const u = Array.from({ length: 8 }, () => rn14()), x = u.map(w => +(2 + w + rn14() * .7).toFixed(1)), v = x.map(w => +(10 + 3 * w + rn14()).toFixed(1)), s = v.map((w, i) => +(5 + .5 * w + 2 * u[i] + rn14() * .5).toFixed(1));
  const a = ols14(x, v)[1], b = ols2_14(v, x, s)[1], bn = ols14(v, s)[1], naive = ols14(x, s)[1]; if (Math.abs(a * b - a * bn) > .3 && Math.abs(naive - a * b) > .3) return { x, v, s, a, b, bn, fd: a * b, naive }; } };
// dyads: 4 stores, y[i][j] = referrals from i to j (null on the diagonal)
const dy14 = () => { for (;;) { const g = [0, 0, 0, 0].map(() => rint(-3, 3)), r = [0, 0, 0, 0].map(() => rint(-3, 3)), y = [0, 1, 2, 3].map(() => Array(4).fill(null));
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const e = rint(-2, 2); y[i][j] = 10 + g[i] + r[j] + e + rint(-1, 1); y[j][i] = 10 + g[j] + r[i] + e + rint(-1, 1); }
  const P = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) P.push([y[i][j], y[j][i]]);
  const all = y.flat().filter(v => v !== null), gm = mean14(all), rm = y.map(row => mean14(row.filter(v => v !== null))), cm = [0, 1, 2, 3].map(j => mean14(y.map(row => row[j]).filter(v => v !== null)));
  const rec = cor14(P.map(p => p[0]), P.map(p => p[1])); if (isFinite(rec) && Math.abs(rec) > .1 && Math.abs(rm[1] - cm[1]) > .3) return { y, rec, g2: rm[1] - gm, r2: cm[1] - gm, R: `matrix(c(${y.map(row => row.map(v => v === null ? 'NA' : v).join(', ')).join(',\n            ')}), 4, byrow = TRUE)` }; } };
// GP posterior mean at t0 from observations (t, y): k' (K + s2 I)^-1 y
const gp14 = (e2, r2, s2, t, y, t0) => { const K = t.map((a, i) => t.map((b, j) => ker14(e2, r2, a - b) + (i === j ? s2 : 0))), k = t.map(a => ker14(e2, r2, t0 - a)), w = solve14(K, y); return sum(k.map((v, i) => v * w[i])); };

// ---------- White · 14.1 Varying slopes ----------
const ST14 = [
  ['Busy stores (high baseline demand) are less price-sensitive: their elasticities are closer to zero.', 0],
  ['Busy stores are more price-sensitive: their elasticities are more negative.', 1],
  ['Stores with the highest baseline sales lose the largest share of units when the price goes up.', 1],
  ['Customers who spend more at baseline also show a larger lift from the same coupon.', 0],
  ['Products with high baseline sales get a smaller lift from a promotion.', 1],
  ['Basketball teams that score more on the road gain less from playing at home.', 1],
  ['Football clubs with stronger attacks also gain more goals from playing at home.', 0],
  ['A store’s baseline demand tells you nothing about its price elasticity.', 2],
];
const m14White = [
  cq(1, 'A varying-slopes model of weekly demand across 40 stores gives each store…', 'Its own intercept and its own price slope',
    ['Its own intercept and one shared price slope', 'One shared intercept and its own price slope', 'Its own price slope and its own noise sd'],
    'Both the baseline and the response to price vary by store.', 'Each store j gets (α<sub>j</sub>, β<sub>j</sub>): baseline log demand and price elasticity. Both come from one population distribution, so stores borrow strength from each other on both parameters.'),
  cq(1, 'Why model store intercepts and slopes as draws from one two-dimensional distribution instead of two separate ones?', 'Each parameter then informs the other',
    ['It removes the prior on the two sds', 'It makes every store slope unbiased', 'It forces all stores onto one slope'],
    'Think about what a correlation between the two lets you do.', 'With a correlation ρ, a store’s intercept tells you something about its slope (and vice versa), so pooling works across both parameters together.'),
  { d: 1, f: () => { const bb = pick([-1.2, -1.5, -0.8, -2]), b = pick([-0.4, -0.3, 0.2, 0.3, 0.5]), e = bb + b;
    return NUM({ q: `Varying-slopes demand model: the average price elasticity is β̄ = ${bb}. Store 7 has slope offset b<sub>7</sub> = ${b}. What is store 7’s price elasticity? Round to 1 decimal.`, ans: e, tol: .06, fa: f1d(e),
      h: 'Store slope = average slope + store offset.', s: [`${bb} + (${b}).`], e: `<b>${f1d(e)}</b>: ${e > bb ? 'less' : 'more'} price-sensitive than the average store.` }); } },
  { d: 1, f: () => { const [t, k] = pick(ST14);
    return MC({ q: `Each unit has an intercept (its baseline level) and a slope (its response to price, a promo or playing at home). <b>${t}</b> What is the sign of the correlation between intercepts and slopes?`, a: SIGN14[k], x: SIGN14.filter((_, i) => i !== k),
      h: 'As the intercept rises, does the slope go up or down? An elasticity closer to zero is a larger (less negative) slope.', e: `<b>${SIGN14[k]}</b>. ${['High intercepts come with larger slopes.', 'High intercepts come with smaller (more negative) slopes.', 'Knowing the intercept says nothing about the slope.'][k]}` }); } },
  tq(1, 'A varying-slopes model with the correlation fixed at ρ = 0 is the same as independent varying intercepts plus independent varying slopes.', true,
    'With ρ = 0, does the 2D Normal split into two 1D Normals?', 'True. With ρ = 0 the multivariate Normal is the product of two Normals, so intercepts and slopes are pooled separately. Estimating ρ lets each one inform the other.'),
  { d: 2, f: () => { const k = rint(0, 2), sl = [0.25, -0.25, 0][k]; let a, b;
    for (;;) { a = Array.from({ length: 12 }, () => 3.6 + Math.random() * 2.8); b = a.map(x => -1.2 + sl * (x - 5) + rn14() * .07); const r = cor14(a, b); if (k === 2 ? Math.abs(r) < .2 : Math.abs(r) > .75) break; }
    const R = ['Clearly positive', 'Clearly negative', 'Close to zero'];
    return MC({ q: 'Posterior means for 12 stores: intercept α<sub>j</sub> (baseline log demand) on the x-axis, price elasticity β<sub>j</sub> on the y-axis. What is the correlation between intercepts and elasticities?',
      v: xyPlot({ xr: [3.5, 6.5], yr: [-1.8, -0.6], xt: [4, 5, 6], yt: [-1.8, -1.2, -0.6], pts: a.map((x, i) => [x, b[i]]), xl: 'α (intercept)', yl: 'β (elasticity)', w: 260, h: 160, label: 'scatter of store intercepts and elasticities' }),
      a: R[k], x: R.filter((_, i) => i !== k), h: 'Follow the cloud from left to right.', e: `<b>${R[k]}</b>: the sample correlation is ${f2(cor14(a, b))}. ${['Busy stores are less price-sensitive (elasticities closer to zero).', 'Busy stores are more price-sensitive.', 'Baseline demand tells you little about the elasticity.'][k]}` }); } },
  { d: 2, f: () => { const rho = pick([.6, -.6, .7, -.5]), up = Math.random() < .5, k = (rho > 0) === up ? 0 : 1;
    const R = ['Toward an elasticity closer to zero than average', 'Toward an elasticity more negative than average', 'Toward exactly the average elasticity', 'Away from the average, toward its raw slope'];
    return MC({ q: `The correlation between store intercepts and elasticities is ρ = ${rho}. A store has 52 weeks of sales, so its intercept is precise and well ${up ? 'above' : 'below'} average, but only two price changes, so its raw elasticity is noisy. Partial pooling pulls its elasticity…`, a: R[k], x: R.filter((_, i) => i !== k),
      h: 'The slope is pulled toward the value expected for a store with that intercept, not toward the plain average.', s: [`ρ ${rho > 0 ? '> 0' : '< 0'}: ${up ? 'a high' : 'a low'} intercept goes with ${k === 0 ? 'a larger (less negative)' : 'a smaller (more negative)'} slope.`],
      e: `<b>${R[k]}</b>. Pooling targets E[β | α] = β̄ + ρ (σ<sub>β</sub> / σ<sub>α</sub>)(α − ᾱ), which sits ${k === 0 ? 'above' : 'below'} β̄ here.` }); } },
  { d: 2, f: () => { const A = pick([200, 240, 180]), B = pick([-12, -10, -15]), a = pick([-30, 20, 40, -20]), b = pick([-3, 4, 2, -2]), p = pick([8, 11, 12, 13]), y = A + a + (B + b) * (p - 10);
    return NUM({ q: `Weekly units in store j: y = α<sub>j</sub> + β<sub>j</sub> × (price − 10). Averages: ᾱ = ${A} units, β̄ = ${B} units per R$. Store j has offsets a<sub>j</sub> = ${a} and b<sub>j</sub> = ${b}. What is the forecast of next week’s units in store j at price ${p}? Whole number.`, ans: y,
      h: 'Build the store’s own intercept and slope first.', s: [`α<sub>j</sub> = ${A + a}, β<sub>j</sub> = ${B + b}.`, `${A + a} + (${B + b}) × ${p - 10}.`], e: `<b>${y}</b> units.` }); } },
  { d: 2, f: () => { const J = pick([10, 15, 20, 25, 40]), c = Math.random() < .6, n = 2 * J + (c ? 6 : 5);
    return NUM({ q: `Demand index = α<sub>store</sub> + β<sub>store</sub> × price index, with ${J} stores. Store intercepts and slopes come from ${c ? 'a 2D Normal with means ᾱ, β̄, sds σ<sub>α</sub>, σ<sub>β</sub> and correlation ρ' : 'two independent Normals with means ᾱ, β̄ and sds σ<sub>α</sub>, σ<sub>β</sub>'}; the residual sd is σ. How many parameters does the model have? Whole number.`, ans: n,
      h: 'Count the store-level parameters, then the population ones, then σ.', s: [`${J} intercepts + ${J} slopes = ${2 * J}.`, `Population: ᾱ, β̄, σ<sub>α</sub>, σ<sub>β</sub>${c ? ', ρ' : ''} = ${c ? 5 : 4}; plus σ.`], e: `<b>${n}</b>. The effective number is smaller, because pooling shrinks the ${2 * J} store parameters.` }); } },
  cq(2, 'You add varying slopes for 20 stores, and the posterior of σ<sub>β</sub> sits near zero. The effective number of parameters (the WAIC or PSIS-LOO penalty) rises by…', 'Far fewer than the 20 new slopes',
    ['Exactly 20, one for each new slope', 'Exactly 21, counting the new σ<sub>β</sub> too', 'Exactly 40, two for every store'],
    'A slope shrunk all the way to the average is not a free parameter.', 'Strong pooling (small σ<sub>β</sub>) pulls every slope toward the average, so the new parameters add little flexibility. A varying-slopes model can even end up with fewer effective parameters than a simpler one.'),
  { d: 2, f: () => { const A = pick([104, 108, 110]), H = pick([2, 3, 4]), a = pick([4, -3, 6, -5]), h = pick([-1.5, 1.5, -1, 2]), y = A + a + H + h;
    return NUM({ q: `Basketball points model: each team has its own road scoring (intercept) and its own home advantage (slope on a home dummy). League averages: ${A} road points and +${H} at home. Team j has offsets ${a} on the intercept and ${h} on the home slope. How many points do you expect team j to score at home? Round to 1 decimal.`, ans: y, tol: .06, fa: f1d(y),
      h: 'Team intercept + team home slope.', s: [`(${A} + ${a}) + (${H} + ${h}).`], e: `<b>${f1d(y)}</b> points.` }); } },
  { d: 3, f: () => { const [sa, sb] = pick([[.4, .2], [.5, .25], [.2, .1], [.6, .3]]), rho = pick([.4, .6, -.4, -.6]), d = pick([.2, .4, -.4, .6, -.2]), e = -1.2 + rho * (sb / sa) * d;
    return NUM({ q: `Store intercepts and elasticities: means ᾱ = 5 and β̄ = −1.2, sds σ<sub>α</sub> = ${sa} and σ<sub>β</sub> = ${sb}, correlation ρ = ${rho}. A new store has intercept α<sub>j</sub> = ${fr(5 + d, 2)}. Before you see any of its price data, what elasticity do you expect for it? Round to 2 decimals.`, ans: e, tol: .006, fa: f2(e),
      h: 'Regress β on α: E[β | α] = β̄ + ρ (σ<sub>β</sub> / σ<sub>α</sub>)(α − ᾱ).', s: [`α − ᾱ = ${d}; σ<sub>β</sub> / σ<sub>α</sub> = 0.5.`, `−1.2 + ${rho} × 0.5 × ${d}.`], e: `<b>${f2(e)}</b>. The intercept alone already moves the expected elasticity.` }); } },
  cq(3, 'Stores A and B have the same raw price slope, each from 6 weeks of data. A’s intercept is far above average and B’s is average. With ρ = 0.7 between intercepts and elasticities, the posterior elasticities…', 'Differ, with A’s ending closer to zero than B’s',
    ['Are equal, since the raw slopes are equal', 'Differ, with A’s ending more negative than B’s', 'Differ, with only B’s shrunk toward average'],
    'The pull targets the slope expected for each store’s intercept.', 'ρ > 0: high intercepts go with larger (less negative) slopes. B is pulled toward β̄, A toward a value above β̄. Both are shrunk; they shrink toward different targets.'),
  cq(3, 'You fit varying slopes with ρ fixed at 0, but stores with high baseline demand really are less price-sensitive. What do you lose?', 'Information that intercepts carry about slopes',
    ['Pooling of slopes toward the average slope', 'Pooling of intercepts toward their average', 'Any store-specific slope estimate at all'],
    'Which part of pooling needs ρ?', 'Each parameter is still pooled toward its own mean. What disappears is the cross-pull: a precise intercept can no longer sharpen a noisy slope.'),
];
const m14rWhite = [
  { d: 1, f: () => RMC({ q: 'Columns <code>log_q</code>, <code>log_p</code> and <code>store</code>. Which lme4 formula gives each store its own intercept and price elasticity, with their correlation estimated?', a: 'lmer(log_q ~ log_p + (1 + log_p | store), data = d)', x: ['lmer(log_q ~ log_p + (1 | store) + (0 + log_p | store), data = d)', 'lmer(log_q ~ log_p + (1 | store), data = d)', 'lmer(log_q ~ log_p + (1 + store | log_p), data = d)'],
      h: 'Terms inside one (… | store) bar share one covariance matrix.', e: 'Two separate bars fit both varying effects but fix their correlation at 0. <code>(1 | store)</code> alone gives varying intercepts only.' }) },
  { d: 1, f: () => { const bb = pick([-1.2, -1.5, -0.9]), b = [pick([.2, -.1]), pick([-.3, .15]), pick([.25, -.35, .1]), pick([-.2, .3])], e = bb + b[2];
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`beta_bar <- ${bb}                # average price elasticity`, `b <- c(${v14(b)})     # store slope offsets`, '# TODO: elasticity of every store', 'elast[3]'), ans: e, tol: .006, fa: f2(e),
      h: 'Store slope = average + offset.', s: ['<code>elast &lt;- ____ + b</code>', SOL(`beta_bar <- ${bb}`, `b <- c(${v14(b)})`, 'elast <- beta_bar + b', 'elast[3]')], e: `<b>${f2(e)}</b>.` }); } },
  { d: 1, f: () => { const A = pick([200, 240]), B = pick([-12, -10]), a = [pick([-30, 20]), pick([40, -20, 15])], b = [pick([-3, 2]), pick([4, -2, 3])], p = pick([8, 11, 12]), y = A + a[1] + (B + b[1]) * (p - 10);
    return NUM({ q: 'Store demand forecast. Complete the TODO line. What does the last line print? Whole number.', v: code(`a_bar <- ${A}; b_bar <- ${B}        # units at price 10, units per R$`, `a <- c(${v14(a)}); b <- c(${v14(b)})   # offsets of stores 1 and 2`, `price <- ${p}`, '# TODO: forecast units y2 for store 2 at this price', 'y2'), ans: y,
      h: 'Store 2 uses its own intercept and its own slope.', s: ['<code>y2 &lt;- a_bar + a[2] + (____) * (price - 10)</code>', SOL(`a_bar <- ${A}; b_bar <- ${B}`, `a <- c(${v14(a)}); b <- c(${v14(b)})`, `price <- ${p}`, 'y2 <- a_bar + a[2] + (b_bar + b[2]) * (price - 10)', 'y2')], e: `<b>${y}</b> units.` }); } },
  { d: 2, f: () => { const a = Array.from({ length: 6 }, () => +(4 + Math.random() * 2).toFixed(2)), sl = pick([.3, -.3]), b = a.map(x => +(-1.2 + sl * (x - 5) + rn14() * .1).toFixed(2)), r = cor14(a, b);
    return NUM({ q: `Posterior mean intercepts a = (${v14(a)}) and elasticities b = (${v14(b)}) for six stores. Write code for the correlation between them. Round to 3 decimals.`, ans: r, tol: .0006, fa: f3(r),
      h: 'One base R function.', s: ['<code>cor(a, b)</code>', SOL(`a <- c(${v14(a)})`, `b <- c(${v14(b)})`, 'cor(a, b)')], e: `<b>${f3(r)}</b>. Correlations of shrunk estimates are only a rough guide to ρ.` }); } },
  { d: 2, f: () => { const sa = pick([.38, .45, .52]), sb = pick([.16, .22, .27]), rho = pick([.42, -.35, .58]), aj = pick([5.6, 4.7, 5.35]), e = -1.2 + rho * sb / sa * (aj - 5);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code('mu <- c(5, -1.2)                  # mean intercept, mean elasticity', `s <- c(${sa}, ${sb}); rho <- ${rho}`, `alpha_j <- ${aj}                   # a new store's intercept`, '# TODO: expected elasticity beta_j given alpha_j', 'beta_j'), ans: e, tol: .0006, fa: f3(e),
      h: 'The regression slope of β on α is ρ σ<sub>β</sub> / σ<sub>α</sub>.', s: ['<code>beta_j &lt;- mu[2] + ____ * (alpha_j - mu[1])</code>', SOL('mu <- c(5, -1.2)', `s <- c(${sa}, ${sb}); rho <- ${rho}`, `alpha_j <- ${aj}`, 'beta_j <- mu[2] + rho * s[2] / s[1] * (alpha_j - mu[1])', 'beta_j')], e: `<b>${f3(e)}</b>.` }); } },
  { d: 2, f: () => { const A = pick([104, 108]), H = pick([2.5, 3.2]), ao = [pick([4, -3]), pick([6, -2, 1]), pick([-5, 2])], ho = [pick([-1.5, 1]), pick([-1, 2.2, .5]), pick([1.8, -.6])], hp = ao.map((x, i) => A + x + H + ho[i]), m = Math.max(...hp);
    return NUM({ q: 'Each team has its own road scoring and its own home advantage. Complete the TODO line. What does the last line print? Round to 1 decimal.', v: code(`a <- ${A}; h <- ${H}                 # league road points, home advantage`, `a_off <- c(${v14(ao)})          # team intercept offsets`, `h_off <- c(${v14(ho)})       # team home-slope offsets`, '# TODO: expected home points of every team', 'max(home_pts)'), ans: m, tol: .06, fa: f1d(m),
      h: 'Each team: its intercept plus its home slope.', s: ['<code>home_pts &lt;- (a + a_off) + (____)</code>', SOL(`a <- ${A}; h <- ${H}`, `a_off <- c(${v14(ao)})`, `h_off <- c(${v14(ho)})`, 'home_pts <- (a + a_off) + (h + h_off)', 'max(home_pts)')], e: `<b>${f1d(m)}</b> points.` }); } },
  { d: 2, f: () => { const sa = pick([.412, .356, .468]), sb = pick([.187, .142, .215]), r = pick([.53, -.41, .36]), c = sa * sb * r;
    return NUM({ q: 'Output of <code>VarCorr(m)</code> for <code>lmer(log_q ~ log_p + (1 + log_p | store))</code>, fit to data you don\'t have. What is the covariance between store intercepts and store elasticities? Round to 4 decimals.', v: code('#>  Groups   Name        Std.Dev. Corr', `#>  store    (Intercept) ${fx(sa, 3)}`, `#>           log_p       ${fx(sb, 3)}    ${fx(r, 2)}`, '#>  Residual             0.210'), ans: c, tol: .00006, fa: f4(c),
      h: 'Covariance = correlation × sd × sd.', s: [`${r} × ${sa} × ${sb}.`, SOL(`${r} * ${sa} * ${sb}`)], e: `<b>${f4(c)}</b>.` }); } },
  { d: 2, f: () => { const fe = pick([-1.34, -1.18, -1.52]), re = [pick([.162, -.104]), pick([-.091, .133, -.215])], e = fe + re[1];
    return NUM({ q: 'Output from <code>lmer(log_q ~ log_p + (1 + log_p | store))</code> on data you don\'t have. What is store S12’s price elasticity? Round to 3 decimals.', v: code('#> fixef(m)', '#> (Intercept)       log_p', `#>       5.120      ${fx(fe, 3)}`, '#> ranef(m)$store[c("S07", "S12"), ]', '#>     (Intercept)   log_p', `#> S07       0.284   ${fx(re[0], 3)}`, `#> S12      -0.198   ${fx(re[1], 3)}`), ans: e, tol: .0006, fa: f3(e),
      h: 'ranef gives offsets from the fixed effect.', s: [`${fe} + (${re[1]}).`, SOL(`${fe} + (${re[1]})`)], e: `<b>${f3(e)}</b>.` }); } },
  { d: 3, f: () => { const fe = pick([-1.34, -1.22, -1.48]), re = pick([.162, -.118, .207]), pct = pick([5, 10]), bad = pct * re, ok = pct * (fe + re);
    return NUM({ q: `The code should give the % change in store S07’s units after a ${pct}% price rise (elasticity × ${pct}). It printed the value shown. Fix the bug: what should it print? Round to 1 decimal.`, v: code(`fe <- c(5.12, ${fe})        # fixed effects: intercept, log_p`, `re_s07 <- c(0.284, ${re})     # store S07 offsets`, `pct <- ${pct} * re_s07[2]`, 'pct', `#> [1] ${fx(bad, 3)}`), ans: ok, tol: .06, fa: f1d(ok),
      h: 'A store’s slope is the average slope plus its offset.', s: ['The offset alone is not the elasticity.', SOL(`fe <- c(5.12, ${fe})`, `re_s07 <- c(0.284, ${re})`, `pct <- ${pct} * (fe[2] + re_s07[2])`, 'pct')], e: `<b>${f1d(ok)}</b>: units fall by about ${f1d(-ok)}%.` }); } },
  { d: 3, f: () => { const a = Array.from({ length: 6 }, () => +(4 + Math.random() * 2).toFixed(2)), sl = pick([.25, -.25]), b = a.map(x => +(-1.2 + sl * (x - 5) + rn14() * .1).toFixed(2)), r = cor14(a, b), c = cov14(a, b);
    return NUM({ q: 'The code should give the correlation between the store intercepts and elasticities. It printed the value shown. Fix it: what should it print? Round to 3 decimals.', v: code(`a <- c(${v14(a)})`, `b <- c(${v14(b)})`, 'cov(a, b)', `#> [1] ${fx(c, 4)}`), ans: r, tol: .0006, fa: f3(r),
      h: 'Covariance is not on the −1 to 1 scale.', s: ['Divide by both sds, or call the right function.', SOL(`a <- c(${v14(a)})`, `b <- c(${v14(b)})`, 'cor(a, b)')], e: `<b>${f3(r)}</b>.` }); } },
  { d: 3, f: () => { const sa = pick([.45, .52]), sb = pick([.22, .18, .26]), r = pick([.48, .35, -.3]), bb = pick([-1.3, -1.12]), z = pick([2, -1, 1.5]), e = bb + r * sb * z;
    return NUM({ q: `brms summary of a varying-slopes demand model fit to data you don't have. A new store’s intercept is ${z} sds ${z > 0 ? 'above' : 'below'} the average. Using posterior means, what elasticity do you expect for it? Round to 3 decimals.`, v: code('#> Group-Level Effects: ~store (Number of levels: 40)', '#>                      Estimate Est.Error', `#> sd(Intercept)            ${fx(sa, 2)}      0.06`, `#> sd(log_p)                ${fx(sb, 2)}      0.04`, `#> cor(Intercept,log_p)     ${fx(r, 2)}      0.17`, '#> Population-Level Effects:', '#>           Estimate Est.Error', '#> Intercept     5.05      0.08', `#> log_p        ${fx(bb, 2)}      0.06`), ans: e, tol: .0006, fa: f3(e),
      h: 'E[β | α] = β̄ + ρ (σ<sub>β</sub> / σ<sub>α</sub>)(α − ᾱ), and α − ᾱ is a number of σ<sub>α</sub>.', s: [`(α − ᾱ) / σ<sub>α</sub> = ${z}, so the shift is ρ × σ<sub>β</sub> × ${z}.`, SOL(`${bb} + ${r} * ${sb} * ${z}`)], e: `<b>${f3(e)}</b>.` }); } },
];

// ---------- Yellow · 14.1 The covariance matrix ----------
const mat14 = (a, b, c, d) => `(${fr(a, 4)}, ${fr(b, 4)}; ${fr(c, 4)}, ${fr(d, 4)})`;
const m14Yellow = [
  { d: 1, f: () => { const sa = pick([.5, 1, 2, .4]), sb = pick([.2, .5, 1, .3]), r = pick([-.5, .3, .6, -.4, .5]), c = r * sa * sb;
    return NUM({ q: `Store intercepts have sd σ<sub>α</sub> = ${sa}, elasticities have sd σ<sub>β</sub> = ${sb}, and their correlation is ρ = ${r}. What is their covariance? Round to 3 decimals.`, ans: c, tol: .0006, fa: f3(c),
      h: 'Covariance = ρ σ<sub>α</sub> σ<sub>β</sub>.', s: [`${r} × ${sa} × ${sb}.`], e: `<b>${f3(c)}</b>: the off-diagonal entry of Σ.` }); } },
  { d: 1, f: () => { const sa = pick([.5, 2, .4]), sb = pick([.2, .5, 1]), r = pick([-.5, .3, .6, -.4, .8]), c = +(r * sa * sb).toFixed(4);
    return NUM({ q: `The covariance between store intercepts and elasticities is ${c}. Their sds are σ<sub>α</sub> = ${sa} and σ<sub>β</sub> = ${sb}. What is their correlation? Round to 2 decimals.`, ans: r, tol: .006, fa: f2(r),
      h: 'Divide the covariance by both sds.', s: [`${c} / (${sa} × ${sb}).`], e: `<b>${f2(r)}</b>.` }); } },
  { d: 1, f: () => { const [sa, sb] = pick([[2, 1], [3, .5], [.5, .2], [2, .2], [3, 1]]), r = pick([.3, -.4, .5]), v1 = sa * sa, v2 = sb * sb, c = r * sa * sb;
    const R = [mat14(v1, c, c, v2), mat14(sa, c, c, sb), mat14(v1, r, r, v2), mat14(v1, 2 * c, 2 * c, v2)];
    return MC({ q: `σ<sub>α</sub> = ${sa}, σ<sub>β</sub> = ${sb}, ρ = ${r}. Which is the covariance matrix Σ (written row 1; row 2)?`, a: R[0], x: R.slice(1),
      h: 'Variances on the diagonal, covariances off it.', s: [`Diagonal: ${sa}² and ${sb}². Off-diagonal: ${r} × ${sa} × ${sb}.`], e: `<b>${R[0]}</b>. Σ = diag(σ) R diag(σ).` }); } },
  tq(1, 'If ρ = 0, the covariance matrix of (α, β) is diagonal, and under a multivariate Normal the two are independent.', true,
    'Zero off-diagonal entries.', 'True. For a multivariate Normal, zero covariance means independence (not true for every distribution).'),
  { d: 1, f: () => { const s1 = pick([10, 12, 8]), s2 = pick([8, 6, 10]), r = pick([.25, -.5, .3, -.2]), c = r * s1 * s2;
    return NUM({ q: `Across NBA teams, points scored per game have sd ${s1} and points allowed have sd ${s2}, with correlation ${r}. What is their covariance? Round to 1 decimal.`, ans: c, tol: .06, fa: f1d(c),
      h: 'ρ × sd × sd.', s: [`${r} × ${s1} × ${s2}.`], e: `<b>${f1d(c)}</b>.` }); } },
  { d: 2, f: () => { const v1 = pick([.16, .25, .09]), v2 = pick([.04, .09, .01]), c = pick([-.03, .02, -.04, .05]), v = v1 + v2 + 2 * c;
    return NUM({ q: `A store’s demand index at price index 1 is α<sub>j</sub> + β<sub>j</sub>. Across stores, var(α) = ${v1}, var(β) = ${v2} and cov(α, β) = ${c}. What is the variance of α<sub>j</sub> + β<sub>j</sub> across stores? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'var(X + Y) = var(X) + var(Y) + 2 cov(X, Y).', s: [`${v1} + ${v2} + 2 × (${c}).`], e: `<b>${f2(v)}</b>. ${c < 0 ? 'A negative covariance makes stores more alike at that price.' : 'A positive covariance spreads stores out at that price.'}` }); } },
  { d: 2, f: () => { const [v1, s1] = pick([[4, 2], [.25, .5], [.09, .3], [1, 1]]), [v2, s2] = pick([[1, 1], [.04, .2], [.16, .4]]), r = pick([.5, -.3, .6, -.8]), c = +(r * s1 * s2).toFixed(4);
    return NUM({ q: `Σ = ${mat14(v1, c, c, v2)} (row 1; row 2) for (intercept, elasticity). What is the correlation ρ? Round to 2 decimals.`, ans: r, tol: .006, fa: f2(r),
      h: 'The sds are the square roots of the diagonal.', s: [`sds: ${s1} and ${s2}.`, `${c} / (${s1} × ${s2}).`], e: `<b>${f2(r)}</b>. In R: cov2cor(Sigma).` }); } },
  { d: 2, f: () => { const rho = pick([.6, -.6, .5, -.7]), up = Math.random() < .5, k = (rho > 0) === up ? 0 : 1;
    const R = ['Toward a baseline above the average baseline', 'Toward a baseline below the average baseline', 'Toward exactly the average baseline', 'Toward its own raw baseline, unchanged'];
    return MC({ q: `Correlation between store intercepts (baseline demand) and elasticities: ρ = ${rho}. A new store has run many price tests, so its elasticity is precise and well ${up ? 'above (closer to zero than)' : 'below (more negative than)'} the average. It has few weeks of data, so its raw baseline is noisy. Pooling pulls its baseline…`, a: R[k], x: R.filter((_, i) => i !== k),
      h: 'Information flows both ways through ρ: a precise slope informs the intercept.', s: [`ρ ${rho > 0 ? '> 0' : '< 0'}: a slope ${up ? 'above' : 'below'} average goes with an intercept ${k === 0 ? 'above' : 'below'} average.`], e: `<b>${R[k]}</b>: E[α | β] = ᾱ + ρ (σ<sub>α</sub> / σ<sub>β</sub>)(β − β̄).` }); } },
  { d: 2, f: () => { const mb = pick([-1, -1.2, -1.5]), [v2, s2] = pick([[.04, .2], [.09, .3], [.16, .4], [.25, .5]]), c = pick([.06, -.05, .03]);
    const R = [`Normal(${mb}, ${s2})`, `Normal(${mb}, ${v2})`, `Normal(${mb}, ${c})`, `Normal(5, ${s2})`];
    return MC({ q: `(α, β) ~ MVNormal((5, ${mb}), Σ) with Σ = ${mat14(.25, c, c, v2)}. What is the marginal distribution of the elasticity β, written Normal(mean, sd)?`, a: R[0], x: R.slice(1),
      h: 'A marginal of a multivariate Normal is Normal, with its own mean and the square root of its own variance.', s: [`Var(β) = ${v2}.`], e: `<b>${R[0]}</b>. The covariance matters only for joint or conditional statements.` }); } },
  { d: 2, f: () => { const s1 = pick([20, 30, 10]), s2 = pick([10, 20]), r = pick([-.5, .5, -.3, .2]), v = Math.round(s1 * s1 + s2 * s2 + 2 * r * s1 * s2);
    return NUM({ q: `Two substitute products. Their weekly forecast errors have sds ${s1} and ${s2} units and correlation ${r}. What is the variance of the forecast error of their total weekly units? Whole number.`, ans: v,
      h: 'var(X + Y) = var(X) + var(Y) + 2 ρ sd<sub>X</sub> sd<sub>Y</sub>.', s: [`${s1 * s1} + ${s2 * s2} + 2 × ${r} × ${s1} × ${s2}.`], e: `<b>${v}</b>. ${r < 0 ? 'Substitution makes the total easier to forecast than each product.' : 'Positively correlated errors add up.'}` }); } },
  { d: 2, f: () => { const s1 = pick([10, 12]), s2 = pick([8, 10]), r = pick([.2, .3, -.2]), v = Math.round(s1 * s1 + s2 * s2 + 2 * r * s1 * s2);
    return NUM({ q: `For an over/under line, the home team’s points have sd ${s1}, the away team’s ${s2}, and their correlation is ${r}. What is the variance of the total points? Whole number.`, ans: v,
      h: 'Variance of a sum.', s: [`${s1 * s1} + ${s2 * s2} + 2 × ${r} × ${s1} × ${s2}.`], e: `<b>${v}</b>. ${r > 0 ? 'Shootouts (both teams scoring) widen the total.' : 'A negative correlation narrows the total.'}` }); } },
  { d: 3, f: () => { const v1 = pick([.25, .16, .04]), k = pick([.2, -.2, .5, -.5]), c = +(k * v1).toFixed(4), dev = pick([.5, -.5, 1, -1]), e = -1.2 + k * dev;
    return NUM({ q: `(α, β) ~ MVNormal((5, −1.2), Σ) with var(α) = ${v1} and cov(α, β) = ${c}. A store has α = ${fr(5 + dev, 2)}. What is its expected elasticity E[β | α]? Round to 2 decimals.`, ans: e, tol: .006, fa: f2(e),
      h: 'E[β | α] = μ<sub>β</sub> + (cov / var(α)) × (α − μ<sub>α</sub>).', s: [`${c} / ${v1} = ${k}.`, `−1.2 + ${k} × ${dev}.`], e: `<b>${f2(e)}</b>.` }); } },
  { d: 3, f: () => { const [sa, sb, r] = pick([[2, 1, .6], [1, .5, .6], [2, .5, .8], [1, 1, .8], [.5, .5, .6]]), v1 = sa * sa, v2 = sb * sb, c = r * sa * sb, cv = v2 - c * c / v1;
    return NUM({ q: `Σ = ${mat14(v1, c, c, v2)} (row 1; row 2) for (α, β). What is the variance of β once α is known, var(β | α)? Round to 3 decimals.`, ans: cv, tol: .0006, fa: f3(cv),
      h: 'var(β | α) = var(β) − cov² / var(α).', s: [`${fr(v2, 3)} − ${fr(c, 3)}² / ${fr(v1, 3)}.`], e: `<b>${f3(cv)}</b> = σ<sub>β</sub>²(1 − ρ²) with ρ = ${r}: knowing α removes ${Math.round(r * r * 100)}% of the variance of β.` }); } },
  cq(3, 'As |ρ| between intercepts and slopes approaches 1, the cloud of (α<sub>j</sub>, β<sub>j</sub>) drawn from the multivariate Normal looks like…', 'A thin ellipse along a tilted line',
    ['A circle scaled by both of the sds', 'An ellipse aligned with the axes', 'Two separate clusters at ρ and −ρ'],
    'Picture ρ = 0 first, then squeeze.', 'At ρ = 0 the contours are axis-aligned ellipses (circles if the sds match). As |ρ| → 1 they collapse onto a line with the sign of ρ: one parameter almost fixes the other.'),
];
const m14rYellow = [
  { d: 1, f: () => RMC({ q: 'Which line builds the covariance matrix from the sd vector <code>s</code> and the correlation matrix <code>R</code>?', a: 'Sigma <- diag(s) %*% R %*% diag(s)', x: ['Sigma <- diag(s^2) %*% R %*% diag(s^2)', 'Sigma <- diag(s) * R * diag(s)', 'Sigma <- diag(s) %*% R %*% s'],
      h: 'Scale rows and columns by the sds with matrix products.', e: 'Using variances instead of sds squares every entry twice; elementwise <code>*</code> with diag() zeroes the off-diagonal; ending with <code>s</code> gives a vector, not a matrix.' }) },
  { d: 1, f: () => { const s = [pick([.4, .5, .6]), pick([.15, .2, .25])], r = pick([.35, -.4, .55]), c = r * s[0] * s[1];
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 4 decimals.', v: code(`s <- c(${v14(s)})                 # sds of intercepts and elasticities`, `R <- matrix(c(1, ${r}, ${r}, 1), 2)`, '# TODO: covariance matrix Sigma', 'Sigma[1, 2]'), ans: c, tol: .00006, fa: f4(c),
      h: 'Σ = diag(σ) R diag(σ).', s: ['<code>Sigma &lt;- diag(s) %*% ____ %*% diag(s)</code>', SOL(`s <- c(${v14(s)})`, `R <- matrix(c(1, ${r}, ${r}, 1), 2)`, 'Sigma <- diag(s) %*% R %*% diag(s)', 'Sigma[1, 2]')], e: `<b>${f4(c)}</b>.` }); } },
  { d: 1, f: () => { const v1 = pick([.1764, .2025, .1444]), v2 = pick([.0361, .0484, .0289]), c = pick([.031, -.024, .042]), r = c / Math.sqrt(v1 * v2);
    return NUM({ q: 'Complete the TODO line using a base R function. What does the last line print? Round to 3 decimals.', v: code(`Sigma <- matrix(c(${v1}, ${c}, ${c}, ${v2}), 2)`, '# TODO: correlation matrix Rm', 'Rm[1, 2]'), ans: r, tol: .0006, fa: f3(r),
      h: 'One base R function turns a covariance matrix into a correlation matrix.', s: ['<code>Rm &lt;- cov2cor(____)</code>', SOL(`Sigma <- matrix(c(${v1}, ${c}, ${c}, ${v2}), 2)`, 'Rm <- cov2cor(Sigma)', 'Rm[1, 2]')], e: `<b>${f3(r)}</b>.` }); } },
  { d: 2, f: () => { const s = [pick([18, 25, 32]), pick([12, 15, 20])], r = pick([-.45, .3, -.25]), sd = Math.sqrt(s[0] ** 2 + s[1] ** 2 + 2 * r * s[0] * s[1]);
    return NUM({ q: `Weekly forecast errors of two products have sds ${s[0]} and ${s[1]} units and correlation ${r}. Write code with a covariance matrix and a weight vector w = (1, 1) for the sd of the forecast error of their total. Round to 2 decimals.`, ans: sd, tol: .006, fa: f2(sd),
      h: 'var(wᵀx) = wᵀ Σ w.', s: ['<code>sqrt(t(w) %*% Sigma %*% w)</code>', SOL(`s <- c(${v14(s)}); r <- ${r}`, 'Sigma <- diag(s) %*% matrix(c(1, r, r, 1), 2) %*% diag(s)', 'w <- c(1, 1)', 'sqrt(t(w) %*% Sigma %*% w)')], e: `<b>${f2(sd)}</b> units.` }); } },
  { d: 2, f: () => { const v1 = pick([.1764, .2025]), c = pick([.0315, -.0288, .0402]), aj = pick([5.62, 4.71, 5.38]), e = -1.2 + c / v1 * (aj - 5);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code('mu <- c(5, -1.2)', `Sigma <- matrix(c(${v1}, ${c}, ${c}, 0.04), 2)`, `alpha_j <- ${aj}                   # a store's intercept`, '# TODO: E[beta | alpha = alpha_j]', 'cond'), ans: e, tol: .0006, fa: f3(e),
      h: 'Slope of β on α = cov / var(α).', s: ['<code>cond &lt;- mu[2] + Sigma[____] / Sigma[____] * (alpha_j - mu[1])</code>', SOL('mu <- c(5, -1.2)', `Sigma <- matrix(c(${v1}, ${c}, ${c}, 0.04), 2)`, `alpha_j <- ${aj}`, 'cond <- mu[2] + Sigma[2, 1] / Sigma[1, 1] * (alpha_j - mu[1])', 'cond')], e: `<b>${f3(e)}</b>.` }); } },
  { d: 2, f: () => { const sa = pick([.4, .5]), sb = pick([.2, .25]), r = pick([.5, -.4, .3]), x0 = pick([2, -1, 1.5]), sd = Math.sqrt(sa * sa + x0 * x0 * sb * sb + 2 * x0 * r * sa * sb);
    return NUM({ q: `Simulate 100 stores with <code>MASS::mvrnorm(100, mu = c(5, -1.2), Sigma, empirical = TRUE)</code>, where the sds are ${sa} and ${sb} and the correlation is ${r}. For each store compute the demand index at price index ${x0}, α + ${x0} × β. Write code for the sd of that index across stores. Round to 3 decimals.`, ans: sd, tol: .0006, fa: f3(sd),
      h: '<code>empirical = TRUE</code> makes the sample covariance match Σ exactly.', s: ['Build Sigma, simulate, then <code>sd(ab[, 1] + x0 * ab[, 2])</code>.', SOL(`s <- c(${sa}, ${sb}); r <- ${r}; x0 <- ${x0}`, 'Sigma <- diag(s) %*% matrix(c(1, r, r, 1), 2) %*% diag(s)', 'ab <- MASS::mvrnorm(100, mu = c(5, -1.2), Sigma = Sigma, empirical = TRUE)', 'sd(ab[, 1] + x0 * ab[, 2])')], e: `<b>${f3(sd)}</b> = √(σ<sub>α</sub>² + x0² σ<sub>β</sub>² + 2 x0 ρ σ<sub>α</sub> σ<sub>β</sub>).` }); } },
  { d: 2, f: () => { const sa = pick([.42, .35, .5]), sb = pick([.2, .15, .25]), r = pick([.4, -.32, .55]), v1 = +(sa * sa).toFixed(4), v2 = +(sb * sb).toFixed(4), c = +(r * sa * sb).toFixed(4), rr = c / Math.sqrt(v1 * v2);
    return NUM({ q: 'Output of <code>cov(est)</code> for store estimates you don\'t have. What is the correlation between intercepts and elasticities? Round to 3 decimals.', v: code('#>          alpha     beta', `#> alpha   ${fx(v1, 4)}   ${fx(c, 4)}`, `#> beta    ${fx(c, 4)}   ${fx(v2, 4)}`), ans: rr, tol: .0006, fa: f3(rr),
      h: 'Covariance over the product of the sds.', s: [`${c} / √(${v1} × ${v2}).`, SOL(`${c} / sqrt(${v1} * ${v2})`)], e: `<b>${f3(rr)}</b>.` }); } },
  { d: 3, f: () => { const s = [pick([.4, .5, .6]), pick([.15, .2, .3])], r = pick([.35, -.45, .6]), ok = r * s[0] * s[1], bad = r * s[0];
    return NUM({ q: 'The code should give the covariance between intercepts and elasticities. It printed the value shown. Fix it: what should it print? Round to 4 decimals.', v: code(`s <- c(${v14(s)})`, `R <- matrix(c(1, ${r}, ${r}, 1), 2)`, 'Sigma <- diag(s) %*% R', 'Sigma[1, 2]', `#> [1] ${fx(bad, 4)}`), ans: ok, tol: .00006, fa: f4(ok),
      h: 'How many times must the sds enter?', s: ['Scale the rows and the columns.', SOL(`s <- c(${v14(s)})`, `R <- matrix(c(1, ${r}, ${r}, 1), 2)`, 'Sigma <- diag(s) %*% R %*% diag(s)', 'Sigma[1, 2]')], e: `<b>${f4(ok)}</b>.` }); } },
  { d: 3, f: () => { const v1 = pick([.16, .2025, .25]), v2 = pick([.04, .0625]), c = pick([.048, -.036, .06]), ok = v2 - c * c / v1, bad = v2 - c / v1;
    return NUM({ q: 'The code should give var(β | α), the variance of a store’s elasticity once its intercept is known. It printed the value shown. Fix it: what should it print? Round to 4 decimals.', v: code(`Sigma <- matrix(c(${v1}, ${c}, ${c}, ${v2}), 2)`, 'Sigma[2, 2] - Sigma[1, 2] / Sigma[1, 1]', `#> [1] ${fx(bad, 4)}`), ans: ok, tol: .00006, fa: f4(ok),
      h: 'A variance cannot be negative, and the formula has a square.', s: ['var(β | α) = var(β) − cov² / var(α).', SOL(`Sigma <- matrix(c(${v1}, ${c}, ${c}, ${v2}), 2)`, 'Sigma[2, 2] - Sigma[1, 2]^2 / Sigma[1, 1]')], e: `<b>${f4(ok)}</b>.` }); } },
  { d: 3, f: () => { const s = [pick([20, 25]), pick([15, 18]), pick([10, 12])], r = [pick([-.3, -.2]), pick([.1, .2]), pick([-.4, .15])];
    const S = [[s[0] ** 2, r[0] * s[0] * s[1], r[1] * s[0] * s[2]], [0, s[1] ** 2, r[2] * s[1] * s[2]], [0, 0, s[2] ** 2]]; S[1][0] = S[0][1]; S[2][0] = S[0][2]; S[2][1] = S[1][2]; const sd = Math.sqrt(sum(S.flat()));
    return NUM({ q: `Three products in one category. Forecast-error sds: ${v14(s)} units. Correlations: r<sub>12</sub> = ${r[0]}, r<sub>13</sub> = ${r[1]}, r<sub>23</sub> = ${r[2]}. Write code for the sd of the forecast error of the category total. Round to 1 decimal.`, ans: sd, tol: .06, fa: f1d(sd),
      h: 'The variance of a sum is the sum of every entry of Σ.', s: ['Build R (3 × 3), then Σ = diag(s) R diag(s), then <code>sqrt(sum(Sigma))</code>.', SOL(`s <- c(${v14(s)})`, `R <- matrix(c(1, ${r[0]}, ${r[1]},`, `              ${r[0]}, 1, ${r[2]},`, `              ${r[1]}, ${r[2]}, 1), 3)`, 'Sigma <- diag(s) %*% R %*% diag(s)', 'sqrt(sum(Sigma))')], e: `<b>${f1d(sd)}</b> units, vs ${f1d(Math.sqrt(s[0] ** 2 + s[1] ** 2 + s[2] ** 2))} if the errors were uncorrelated.` }); } },
  { d: 2, f: () => { const s = [pick([11, 12]), pick([9, 10])], r = pick([.25, .35, -.1]), sd = Math.sqrt(s[0] ** 2 + s[1] ** 2 - 2 * r * s[0] * s[1]);
    return NUM({ q: 'Home and away points in a game. Complete the TODO line: the sd of the point margin (home − away). What does the last line print? Round to 2 decimals.', v: code(`s <- c(${v14(s)}); r <- ${r}            # sds of home and away points, correlation`, 'Sigma <- diag(s) %*% matrix(c(1, r, r, 1), 2) %*% diag(s)', 'w <- c(1, -1)', '# TODO: sd of the margin', 'sd_margin'), ans: sd, tol: .006, fa: f2(sd),
      h: 'var(wᵀx) = wᵀ Σ w with w = (1, −1).', s: ['<code>sd_margin &lt;- sqrt(t(w) %*% ____ %*% w)</code>', SOL(`s <- c(${v14(s)}); r <- ${r}`, 'Sigma <- diag(s) %*% matrix(c(1, r, r, 1), 2) %*% diag(s)', 'w <- c(1, -1)', 'sd_margin <- sqrt(t(w) %*% Sigma %*% w)', 'sd_margin')], e: `<b>${f2(sd)}</b> points. ${r > 0 ? 'A positive correlation makes the margin less variable than the total.' : 'A negative correlation widens the margin.'}` }); } },
];

// ---------- Orange · 14.2 Priors and parameterization for covariance ----------
const m14Orange = [
  cq(1, 'An LKJ prior with η = 1 on a 2 × 2 correlation matrix puts…', 'Equal density on all ρ in (−1, 1)',
    ['A Normal(0, 1) density on every ρ', 'Most of its mass close to ρ = ±1', 'All of its mass at exactly ρ = 0'],
    'η = 1 is the flat member of the family.', 'For a 2 × 2 matrix, LKJ(η) means (ρ + 1)/2 ~ Beta(η, η). η = 1 is uniform; η > 1 favors correlations near 0; η < 1 favors extremes.'),
  { d: 1, f: () => { const eta = pick([.5, 1, 2, 4, 10]), k = eta < 1 ? 0 : eta === 1 ? 1 : 2, R = ['U-shaped, with mass piled near ±1', 'Flat over the whole range −1 to 1', 'Hump-shaped, with mass near 0'];
    return MC({ q: `What shape does an LKJ(η = ${eta}) prior give the correlation ρ between store intercepts and slopes?`, a: R[k], x: R.filter((_, i) => i !== k),
      h: 'The density of ρ is proportional to (1 − ρ²)<sup>η − 1</sup>.', s: [`η − 1 = ${fr(eta - 1, 1)}: ${eta < 1 ? 'a negative power blows up near ±1' : eta === 1 ? 'the power is 0' : 'a positive power shrinks the density near ±1'}.`], e: `<b>${R[k]}</b>.` }); } },
  { d: 1, f: () => { const [e1, e2] = shuffle([1, 2, 4, 8]).slice(0, 2).sort((a, b) => a - b), R = [`LKJ(η = ${e2})`, `LKJ(η = ${e1})`, 'Both the same'];
    return MC({ q: 'Which prior puts less mass on correlations beyond ±0.8?', a: R[0], x: R.slice(1),
      h: 'Larger η is more skeptical of extreme correlations.', e: `<b>${R[0]}</b>: the density (1 − ρ²)<sup>η − 1</sup> is squeezed toward 0 more strongly as η grows.` }); } },
  tq(1, 'A half-normal or exponential prior on σ<sub>β</sub> puts no mass on negative standard deviations.', true,
    'What values can a standard deviation take?', 'True. Both live on [0, ∞). The exponential puts its peak at 0; the half-normal is flat-topped near 0 and drops faster in the tail.'),
  { d: 1, f: () => { const l = pick([1, 2, 4, 5, 10]), sp = Math.random() < .4;
    return NUM({ q: `${sp ? 'A league model gives each team its own home advantage, with sd σ<sub>home</sub>' : 'A demand model gives each store its own elasticity, with sd σ<sub>β</sub>'} ~ Exponential(${l}). What is the prior mean of that sd? Round to 2 decimals.`, ans: 1 / l, tol: .006, fa: f2(1 / l),
      h: 'Mean of Exponential(λ) = 1 / λ.', s: [`1 / ${l}.`], e: `<b>${f2(1 / l)}</b>.` }); } },
  cq(2, 'A centered varying-slopes model reports many divergent transitions when σ<sub>β</sub> is small. Why does a non-centered version help?', 'It samples standardized offsets z, not β<sub>j</sub>',
    ['It replaces the LKJ prior with a flat one', 'It drops the correlation between α and β', 'It fits a model with fewer stores in it'],
    'β<sub>j</sub> = β̄ + σ<sub>β</sub> z<sub>j</sub>.', 'The sampler moves through z, whose geometry does not depend on σ<sub>β</sub>, so the funnel between σ<sub>β</sub> and the offsets disappears. Same model, different parameterization.'),
  { d: 2, f: () => { const r = pick([.6, -.6, .8, -.8, 0]), l = Math.sqrt(1 - r * r);
    return NUM({ q: `R = (1, ${r}; ${r}, 1). Its lower-triangular Cholesky factor L satisfies R = L Lᵀ, with L<sub>11</sub> = 1, L<sub>12</sub> = 0 and L<sub>21</sub> = ${r}. What is L<sub>22</sub> (positive)? Round to 1 decimal.`, ans: l, tol: .06, fa: f1d(l),
      h: 'Row 2 of L has length 1: L<sub>21</sub>² + L<sub>22</sub>² = 1.', s: [`1 − ${r}² = ${fr(1 - r * r, 2)}.`], e: `<b>${f1d(l)}</b>.` }); } },
  cq(2, 'Only 5 stores, prior LKJ(2). The raw correlation of their separate (unpooled) estimates is 0.9. The posterior mean of ρ is most likely…', 'Well below 0.9, pulled toward 0',
    ['Close to 0.9, set by the data', 'Above 0.9, sharpened by pooling', 'Exactly 0, set by the prior'],
    'Five pairs carry little information about a correlation.', 'With few clusters the prior matters, and LKJ(2) leans toward 0. The raw correlation of noisy estimates is itself a poor guide.'),
  cq(2, 'Stan warns: "1,240 divergent transitions after warmup" for a centered varying-slopes model. The first fix to try is…', 'Switch to the non-centered parameterization',
    ['Drop every store with fewer than 10 weeks', 'Report the posterior means and move on', 'Replace the LKJ prior with a uniform one'],
    'Divergences point to hard geometry, not to bad data.', 'Rewrite β<sub>j</sub> = β̄ + σ z<sub>j</sub> (with a Cholesky factor for the correlation). Raising adapt_delta is a second, weaker option.'),
  { d: 2, f: () => { const [s, l, k] = pick([[1, 2, 0], [.5, 1, 1], [2, 1, 0], [.25, 2, 1]]), R = [`HalfNormal(0, ${s})`, `Exponential(${l})`, 'Both have the same mean'];
    return MC({ q: `Which prior on σ<sub>β</sub> expects store elasticities to spread more, that is, has the larger prior mean of σ<sub>β</sub>?`, a: R[k], x: R.filter((_, i) => i !== k),
      h: 'Mean of HalfNormal(0, s) ≈ 0.8 s; mean of Exponential(λ) = 1 / λ.', s: [`${fr(.8 * s, 2)} vs ${fr(1 / l, 2)}.`], e: `<b>${R[k]}</b>: prior means ${fr(.8 * s, 2)} vs ${fr(1 / l, 2)}.` }); } },
  { d: 2, f: () => { const r = pick([.6, .8, -.6]), R = [`${r}`, `${fr(r * r, 2)}`, `${fr(Math.sqrt(1 - r * r), 1)}`, '0'];
    return MC({ q: `z<sub>1</sub>, z<sub>2</sub> are independent standard Normals and L = (1, 0; ${r}, ${fr(Math.sqrt(1 - r * r), 1)}). What is the correlation of the two entries of x = L z?`, a: R[0], x: R.slice(1),
      h: 'cov(x) = L Lᵀ.', s: [`x<sub>1</sub> = z<sub>1</sub>, x<sub>2</sub> = ${r} z<sub>1</sub> + ${fr(Math.sqrt(1 - r * r), 1)} z<sub>2</sub>; both have variance 1.`], e: `<b>${r}</b>: L Lᵀ is the correlation matrix. That is how non-centered models build correlated offsets from independent ones.` }); } },
  { d: 3, f: () => { const bb = pick([-1.2, -1.5]), sb = pick([.5, .2]), [r, l] = pick([[.6, .8], [.8, .6]]), z1 = pick([1, -1, .5]), z2 = pick([.5, -.5, 1]), e = bb + sb * (r * z1 + l * z2);
    return NUM({ q: `Non-centered varying slopes: store j’s elasticity is β̄ + σ<sub>β</sub> (L<sub>21</sub> z<sub>1</sub> + L<sub>22</sub> z<sub>2</sub>), with L<sub>21</sub> = ${r}, L<sub>22</sub> = ${l}, β̄ = ${bb}, σ<sub>β</sub> = ${sb}, z<sub>1</sub> = ${z1} and z<sub>2</sub> = ${z2}. What is store j’s elasticity? Round to 2 decimals.`, ans: e, tol: .006, fa: f2(e),
      h: 'Combine the z’s with row 2 of L, scale by σ<sub>β</sub>, add β̄.', s: [`${r} × ${z1} + ${l} × ${z2} = ${fr(r * z1 + l * z2, 3)}.`, `${bb} + ${sb} × ${fr(r * z1 + l * z2, 3)}.`], e: `<b>${f2(e)}</b>.` }); } },
  cq(3, 'Data from 300 stores, each with 2 years of weekly sales, point to ρ ≈ 0.7. Changing the prior from LKJ(1) to LKJ(4) moves the posterior of ρ…', 'Only slightly toward 0',
    ['To about 0.2, as the prior dictates', 'Away from 0, to about 0.9', 'Not at all, since priors never matter'],
    'Compare the information in 300 clusters with the prior’s pull.', 'With many well-measured clusters the likelihood dominates; LKJ(4) nudges ρ toward 0 by a small amount.'),
  cq(3, 'brms summary: sd(log_p) has Rhat = 1.06 and Bulk_ESS = 38 (of 4,000 draws), with 85 divergent transitions. What does this say?', 'The chains have not converged for σ<sub>β</sub>',
    ['The estimate of σ<sub>β</sub> is very precise', 'The store slopes are all exactly equal', 'The 38 effective draws are plenty here'],
    'Rhat above about 1.01 and a tiny effective sample size are warnings.', 'Do not trust the summary. Re-fit non-centered, with tighter priors on σ, or more adaptation (adapt_delta).'),
];
const m14rOrange = [
  { d: 1, f: () => RMC({ q: 'Which brms prior sets an LKJ(2) prior on the correlation between store intercepts and slopes?', a: 'prior(lkj(2), class = cor)', x: ['prior(lkj(2), class = sd)', 'prior(normal(0, 2), class = cor)', 'prior(lkj(2), class = b)'],
      h: 'In brms, correlations of varying effects have class cor.', e: 'class = sd is for the varying-effect sds and class = b for population-level slopes.' }) },
  { d: 1, f: () => { const r = pick([.35, -.45, .7, .52]), l = Math.sqrt(1 - r * r);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`R <- matrix(c(1, ${r}, ${r}, 1), 2)`, '# TODO: lower-triangular Cholesky factor L (R = L %*% t(L))', 'L[2, 2]'), ans: l, tol: .0006, fa: f3(l),
      h: '<code>chol()</code> returns the upper-triangular factor.', s: ['<code>L &lt;- t(chol(____))</code>', SOL(`R <- matrix(c(1, ${r}, ${r}, 1), 2)`, 'L <- t(chol(R))', 'L[2, 2]')], e: `<b>${f3(l)}</b> = √(1 − ρ²).` }); } },
  { d: 1, f: () => { const l = pick([1, 2, 3, 5]), q = -Math.log(.05) / l;
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`rate <- ${l}                 # sigma_beta ~ Exponential(rate)`, '# TODO: 95th percentile of the prior on sigma_beta', 'q95'), ans: q, tol: .0006, fa: f3(q),
      h: 'Quantile function of the exponential.', s: ['<code>q95 &lt;- qexp(____, rate)</code>', SOL(`rate <- ${l}`, 'q95 <- qexp(0.95, rate)', 'q95')], e: `<b>${f3(q)}</b>: 95% of the prior mass is below it.` }); } },
  { d: 2, f: () => { const sb = pick([.2, .25, .3]), r = pick([.4, -.5, .65]), z = [pick([1.2, -.8]), pick([.5, -1.1])], o = sb * (r * z[0] + Math.sqrt(1 - r * r) * z[1]), e = -1.2 + o;
    return NUM({ q: 'Non-centered varying slopes for one store. Complete the two TODO lines. What does the last line print? Round to 3 decimals.', v: code(`mu <- c(5, -1.2); s <- c(0.4, ${sb})`, `R <- matrix(c(1, ${r}, ${r}, 1), 2)`, `z <- c(${v14(z)})                # standard Normal draws`, '# TODO: lower-triangular Cholesky factor L', '# TODO: offsets = diag(s) %*% L %*% z', 'mu[2] + offsets[2]'), ans: e, tol: .0006, fa: f3(e),
      h: 'L turns independent z into correlated z; diag(s) puts them on the sd scale.', s: ['<code>L &lt;- t(chol(R))</code>', SOL(`mu <- c(5, -1.2); s <- c(0.4, ${sb})`, `R <- matrix(c(1, ${r}, ${r}, 1), 2)`, `z <- c(${v14(z)})`, 'L <- t(chol(R))', 'offsets <- diag(s) %*% L %*% z', 'mu[2] + offsets[2]')], e: `<b>${f3(e)}</b>.` }); } },
  { d: 2, f: () => { const eta = pick([2, 3, 4]), c = pick([.5, .7, .8]), p = 2 * pb14((1 - c) / 2, eta, eta);
    return NUM({ q: `For a 2 × 2 correlation matrix, LKJ(η) means (ρ + 1)/2 ~ Beta(η, η). Write code for the prior probability that |ρ| > ${c} under LKJ(${eta}). Round to 3 decimals.`, ans: p, tol: .0006, fa: f3(p),
      h: 'P(ρ > c) = P(Beta < (1 − c)/2) by symmetry; double it for both tails.', s: ['<code>2 * pbeta((1 - c) / 2, eta, eta)</code>', SOL(`eta <- ${eta}; c <- ${c}`, '2 * pbeta((1 - c) / 2, eta, eta)')], e: `<b>${f3(p)}</b>, vs ${f3(1 - c)} under LKJ(1).` }); } },
  { d: 2, f: () => { const s = pick([.5, 1, .8]), m = s * 0.6744897501960817;
    return NUM({ q: `σ<sub>β</sub> ~ HalfNormal(0, ${s}), the absolute value of a Normal(0, ${s}). Write code for the prior median of σ<sub>β</sub>. Round to 3 decimals.`, ans: m, tol: .0006, fa: f3(m),
      h: 'P(|X| < m) = 0.5 means P(X < m) = 0.75.', s: ['<code>qnorm(0.75, 0, s)</code>', SOL(`s <- ${s}`, 'qnorm(0.75, 0, s)')], e: `<b>${f3(m)}</b>.` }); } },
  { d: 2, f: () => { const sb = pick([.22, .18, .27]), r = pick([.55, -.42, .68]), c = sb * Math.sqrt(1 - r * r);
    return NUM({ q: 'brms summary of store varying effects (data you don\'t have). Using posterior means, what is the sd of a store’s elasticity once its intercept is known? Round to 3 decimals.', v: code('#> Group-Level Effects: ~store', '#>                      Estimate Est.Error', '#> sd(Intercept)            0.44      0.05', `#> sd(log_p)                ${fx(sb, 2)}      0.04`, `#> cor(Intercept,log_p)     ${fx(r, 2)}      0.15`), ans: c, tol: .0006, fa: f3(c),
      h: 'Conditional sd = σ<sub>β</sub> √(1 − ρ²).', s: [SOL(`${sb} * sqrt(1 - (${r})^2)`)], e: `<b>${f3(c)}</b>, vs ${sb} without the intercept.` }); } },
  { d: 3, f: () => { const sb = pick([.2, .3]), r = pick([.5, -.6, .7]), z = [pick([1.3, -.9]), pick([.4, -1.2])], l = Math.sqrt(1 - r * r), ok = -1.2 + sb * (r * z[0] + l * z[1]), bad = -1.2 + sb * l * z[1];
    return NUM({ q: 'The code should give store j’s elasticity in a non-centered model. It printed the value shown. Fix the bug: what should it print? Round to 3 decimals.', v: code(`mu <- c(5, -1.2); s <- c(0.4, ${sb})`, `R <- matrix(c(1, ${r}, ${r}, 1), 2)`, `z <- c(${v14(z)})`, 'L <- t(chol(R))', 'offsets <- diag(s) %*% t(L) %*% z', 'mu[2] + offsets[2]', `#> [1] ${fx(bad, 4)}`), ans: ok, tol: .0006, fa: f3(ok),
      h: 'Which triangle of the factor must multiply z?', s: ['Use L, the lower-triangular factor: row 2 must mix z<sub>1</sub> and z<sub>2</sub>.', SOL(`mu <- c(5, -1.2); s <- c(0.4, ${sb})`, `R <- matrix(c(1, ${r}, ${r}, 1), 2)`, `z <- c(${v14(z)})`, 'L <- t(chol(R))', 'offsets <- diag(s) %*% L %*% z', 'mu[2] + offsets[2]')], e: `<b>${f3(ok)}</b>.` }); } },
  { d: 3, f: () => { const s = pick([.5, 1]), x = pick([.5, 1, 1.5]), ok = 2 * (1 - pnorm5(x / s)), bad = 1 - pnorm5(x / s);
    return NUM({ q: `σ ~ HalfNormal(0, ${s}). The code should give the prior probability that σ exceeds ${x}. It printed the value shown. Fix it: what should it print? Round to 3 decimals.`, v: code(`s <- ${s}; x <- ${x}`, 'pnorm(x / s, lower.tail = FALSE)', `#> [1] ${fx(bad, 4)}`), ans: ok, tol: .0006, fa: f3(ok),
      h: 'A half-normal folds the negative half onto the positive one.', s: ['Both tails of the Normal land above x.', SOL(`s <- ${s}; x <- ${x}`, '2 * pnorm(x / s, lower.tail = FALSE)')], e: `<b>${f3(ok)}</b>.` }); } },
  { d: 3, f: () => { const s1 = pick([.43, .38]), s2 = pick([.21, .17, .26]), l21 = pick([.52, -.36, .44]), c = s1 * s2 * l21;
    return NUM({ q: 'cmdstanr summary of a non-centered model (data you don\'t have). <code>L_Rho</code> is the Cholesky factor of the correlation matrix. Using posterior means, what covariance between intercepts and slopes does it imply? Round to 4 decimals.', v: code('#>  variable       mean    sd', `#>  sigma[1]      ${fx(s1, 2)}  0.05`, `#>  sigma[2]      ${fx(s2, 2)}  0.04`, `#>  L_Rho[2,1]    ${fx(l21, 2)}  0.15`, `#>  L_Rho[2,2]    ${fx(Math.sqrt(1 - l21 * l21), 2)}  0.08`), ans: c, tol: .00006, fa: f4(c),
      h: 'ρ = (L Lᵀ)<sub>21</sub> = L<sub>21</sub> × L<sub>11</sub>, and L<sub>11</sub> = 1.', s: [`ρ = ${l21}; covariance = ρ σ<sub>1</sub> σ<sub>2</sub>.`, SOL(`${l21} * ${s1} * ${s2}`)], e: `<b>${f4(c)}</b>.` }); } },
  { d: 3, f: () => { const c = pick([.5, .6]), eta = pick([3, 4]), p1 = 1 - c, p4 = 2 * pb14((1 - c) / 2, eta, eta), d = p1 - p4;
    return NUM({ q: `For a 2 × 2 correlation matrix, LKJ(η) means (ρ + 1)/2 ~ Beta(η, η). Write code for P(|ρ| > ${c}) under LKJ(1) minus the same probability under LKJ(${eta}). Round to 3 decimals.`, ans: d, tol: .0006, fa: f3(d),
      h: 'Use pbeta for both; LKJ(1) is Beta(1, 1).', s: ['<code>p &lt;- function(eta) 2 * pbeta((1 - c) / 2, eta, eta)</code>', SOL(`c <- ${c}`, 'p <- function(eta) 2 * pbeta((1 - c) / 2, eta, eta)', `p(1) - p(${eta})`)], e: `<b>${f3(d)}</b>: how much prior mass on strong correlations LKJ(${eta}) removes.` }); } },
  { d: 2, f: () => { const l = pick([2, 3, 4]), p = Math.exp(-.5 * l);
    return NUM({ q: 'Each team has its own home advantage, with sd σ<sub>home</sub> ~ Exponential(rate). Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`rate <- ${l}`, '# TODO: prior probability that sigma_home > 0.5 (goals)', 'p'), ans: p, tol: .0006, fa: f3(p),
      h: 'Upper tail of the exponential.', s: ['<code>p &lt;- pexp(0.5, rate, lower.tail = ____)</code>', SOL(`rate <- ${l}`, 'p <- pexp(0.5, rate, lower.tail = FALSE)', 'p')], e: `<b>${f3(p)}</b>.` }); } },
];

// ---------- Green · 14.3 Instrumental variables ----------
const IV14 = [
  ['Supplier cost changes, which move the shelf price but not what shoppers want', 0],
  ['The exchange rate, for an imported product whose buyers are all local residents', 0],
  ['A diesel-tax change that raises delivery costs and hence shelf prices', 0],
  ['A lottery that assigns random price discounts to some stores', 0],
  ['Local weather, which shifts both the prices managers set and foot traffic', 2],
  ['A competitor’s TV campaign that runs in the same weeks as your price changes', 2],
  ['Rival teams’ ticket prices, used for your own ticket price, since fans compare them', 2],
  ['The store manager’s shoe size', 1],
  ['The day of the month, when prices never change within a month', 1],
];
const IVL14 = ['Valid instrument', 'Fails relevance', 'Fails exclusion'];
const BS14 = [
  ['Managers raise prices in weeks they expect strong demand (holidays, local events).', 0],
  ['Promotions are scheduled in weeks when demand is already high.', 1],
  ['Clearance discounts happen when demand for the product is fading.', 0],
  ['Dynamic pricing raises fares when bookings surge.', 0],
  ['Retailers cut prices in weeks with heavy foot traffic to win market share.', 1],
];
const BSL14 = ['Less negative than the true elasticity', 'More negative than the true elasticity', 'Equal to the true elasticity'];
const m14Green = [
  cq(1, 'Price and weekly units are both pushed up by demand shocks the analyst does not see (holidays, local events). The OLS elasticity from these data is…', 'Biased toward zero, or even positive',
    ['Unbiased but with wider intervals', 'Biased away from zero, too negative', 'Unbiased once more weeks are added'],
    'High-demand weeks have both high prices and high sales.', 'The demand shock is a confounder of price and units. It adds a positive association to the true negative effect, so OLS understates price sensitivity. More data do not fix confounding.'),
  { d: 1, f: () => { const [t, k] = pick(IV14);
    return MC({ q: `You want the causal price elasticity of demand. Candidate instrument for price: <b>${t}</b>. Verdict?`, a: IVL14[k], x: IVL14.filter((_, i) => i !== k),
      h: 'Relevance: it moves price. Exclusion: it reaches demand only through price.', e: `<b>${IVL14[k]}</b>. ${['It moves price and has no other path to units sold.', 'It does not move price, so it carries no information about the price effect.', 'It moves price but also affects demand directly, so the IV estimate mixes two effects.'][k]}` }); } },
  { d: 1, f: () => { const c = pick([.2, .4, .5]), e = pick([-1.5, -2, -2.5, -.8]), cq_ = +(e * c).toFixed(2);
    return NUM({ q: `Z = supplier cost index; P and Q = price and units, both in logarithms. cov(Z, Q) = ${cq_} and cov(Z, P) = ${c}. What is the IV price elasticity? Round to 2 decimals.`, ans: e, tol: .006, fa: f2(e),
      h: 'IV (Wald) estimate = cov(Z, Q) / cov(Z, P).', s: [`${cq_} / ${c}.`], e: `<b>${f2(e)}</b>: only the price movement caused by Z is used.` }); } },
  tq(1, 'A valid instrument for price may affect units sold only through its effect on price.', true,
    'This is one of the two conditions.', 'True: the exclusion restriction. The other condition is relevance: the instrument must actually move the price.'),
  { d: 2, f: () => { const dp = pick([5, 8, 10, 4]), e = pick([-1.5, -2, -2.5, -1.2]), dq = Math.round(e * dp * 10) / 10;
    return NUM({ q: `An import tariff hit some stores and not others at random. Compared with untouched stores, tariff stores had prices ${dp}% higher and units ${Math.abs(dq)}% lower. The tariff affects units only through price. What is the IV (Wald) price elasticity? Round to 1 decimal.`, ans: e, tol: .06, fa: f1d(e),
      h: 'Wald ratio = effect of the instrument on units / effect of the instrument on price.', s: [`−${Math.abs(dq)}% / ${dp}%.`], e: `<b>${f1d(e)}</b>.` }); } },
  { d: 2, f: () => { const [t, k] = pick(BS14);
    return MC({ q: `<b>${t}</b> Compared with the true price elasticity, the OLS estimate from these observational data is…`, a: BSL14[k], x: BSL14.filter((_, i) => i !== k),
      h: 'Ask how the unseen demand shock moves price and how it moves units.', s: ['Shock raises units. If it also raises price, it adds a positive association; if it lowers price, a negative one.'], e: `<b>${BSL14[k]}</b>. ${k === 0 ? 'High-demand weeks get high prices, which masks the price effect.' : 'High-demand weeks get low prices, which exaggerates the price effect.'}` }); } },
  { d: 2, f: () => { const pi = pick([.4, .5, .8]), e = pick([-1.5, -2, -2.5]), g = +(e * pi).toFixed(2);
    return NUM({ q: `First stage: price on supplier cost, slope π = ${pi}. Reduced form: units on supplier cost, slope γ = ${g} (prices and units in logarithms). What is the IV price elasticity? Round to 2 decimals.`, ans: e, tol: .006, fa: f2(e),
      h: 'IV = reduced form / first stage.', s: [`${g} / ${pi}.`], e: `<b>${f2(e)}</b>, the same number two-stage least squares gives.` }); } },
  cq(2, 'In two-stage least squares, why does stage 2 regress units on the fitted price from stage 1 rather than on the observed price?', 'Fitted price moves only with the instrument',
    ['Fitted price carries no measurement error', 'Observed price sits on a different scale', 'Fitted price lets you skip the prior choice'],
    'What part of the price variation is left in the fitted values?', 'Stage 1 keeps only the part of price explained by the instrument, which is free of the demand shock. (Standard errors from a manual stage 2 are wrong; use a proper IV routine.)'),
  { d: 2, f: () => { const weak = Math.random() < .5, F = weak ? pick([1.8, 3.2, 4.5, 6.1]) : pick([35, 62, 120]);
    const R = ['Weak instrument: IV is noisy and biased toward OLS', 'Strong instrument: relevance is not the concern', 'Exclusion fails: the instrument affects demand', 'Over-identified: there are too many instruments'], k = weak ? 0 : 1;
    return MC({ q: `The first-stage F statistic of supplier cost on price is ${F}. Which statement fits?`, a: R[k], x: R.filter((_, i) => i !== k),
      h: 'A common rule of thumb flags first-stage F below about 10.', e: `<b>${R[k]}</b>. The F statistic speaks only to relevance; exclusion cannot be tested from the first stage.` }); } },
  { d: 2, f: () => { const c = pick([6, 10, 12, 20]), e = pick([-2, -3, -5, -1.5]), p = c * e / (1 + e);
    return NUM({ q: `The IV price elasticity of a product is ${e} and its unit cost is R$ ${c}. Using p* = c × ε / (1 + ε), what is the profit-maximizing price? Round to 2 decimals.`, ans: p, tol: .006, fa: f2(p),
      h: 'ε / (1 + ε) is the markup factor over cost.', s: [`${e} / (1 + ${e}) = ${fr(e / (1 + e), 3)}.`, `${c} × ${fr(e / (1 + e), 3)}.`], e: `<b>${f2(p)}</b>.` }); } },
  { d: 3, f: () => { const b = pick([-1.5, -2, -2.5]), vp = pick([.04, .05]), cu = pick([.01, .005]), g = pick([2, 3]), o = b + g * cu / vp;
    return NUM({ q: `True model: Q = ${b} × P + ${g} × U + noise, where U is an unseen demand shock (all variables in logarithms). In the data, var(P) = ${vp} and cov(P, U) = ${cu}. What slope will OLS of Q on P converge to? Round to 2 decimals.`, ans: o, tol: .006, fa: f2(o),
      h: 'OLS slope → β + γ cov(P, U) / var(P).', s: [`${g} × ${cu} / ${vp} = ${fr(g * cu / vp, 3)}.`, `${b} + ${fr(g * cu / vp, 3)}.`], e: `<b>${f2(o)}</b> vs the true ${b}: OLS is biased toward zero.` }); } },
  cq(3, 'You instrument price with the exchange rate, but a weak currency also brings more tourists who buy the product. The IV elasticity is…', 'Biased toward zero or even positive',
    ['Unbiased, since price still moves with Z', 'Biased toward a more negative value', 'Unbiased but less precise than OLS'],
    'A weak currency raises the import price and also raises demand.', 'The exclusion restriction fails: Z reaches units through tourists too. The extra demand shows up as if higher prices sold more, pulling the estimate up.'),
  cq(3, 'An IV estimate that uses supplier-cost shocks as the instrument describes the response of demand to…', 'Price changes like those cost shocks cause',
    ['Every possible price change in any store', 'Price changes managers choose to match demand', 'Demand shocks that also move the price'],
    'IV uses only the variation the instrument creates.', 'IV estimates a local effect: for the stores and price ranges the instrument moves. If cost shocks are small, extrapolating to a 30% price cut is risky.'),
  { d: 3, f: () => { const eo = pick([-.6, -.8, -.9]), ei = pick([-2, -2.5, -3]), m = ei / (1 + ei), m2 = Math.abs(eo) / (1 + Math.abs(eo));
    const R = ['There is no finite optimal price', `A price of ${fr(m, 2)} times the unit cost`, `A price of ${fr(m2, 2)} times the unit cost`, 'A price equal to the unit cost'];
    return MC({ q: `The IV elasticity is ${ei}; the confounded OLS elasticity is ${eo}. Plugging the OLS value into p* = c × ε / (1 + ε) gives…`, a: R[0], x: R.slice(1),
      h: 'Look at the sign of 1 + ε when ε is between −1 and 0.', s: [`1 + (${eo}) = ${fr(1 + eo, 1)} > 0, so ε / (1 + ε) is negative.`], e: `<b>${R[0]}</b>: with inelastic demand every price rise raises profit. The IV elasticity gives a markup factor of ${fr(m, 2)}.` }); } },
];
const m14rGreen = [
  { d: 1, f: () => RMC({ q: 'Stage 1 is <code>s1 &lt;- lm(log_p ~ cost, data = d)</code>. Which line is stage 2 of two-stage least squares?', a: 'lm(log_q ~ fitted(s1), data = d)', x: ['lm(log_q ~ resid(s1), data = d)', 'lm(log_q ~ log_p + cost, data = d)', 'lm(fitted(s1) ~ log_q, data = d)'],
      h: 'Stage 2 replaces price by the part of price the instrument explains.', e: 'Residuals are the confounded part; adding cost as a control is not IV; the last line swaps outcome and predictor.' }) },
  { d: 1, f: () => { const D = iv14();
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`z <- c(${v14(D.z)})      # supplier cost`, `p <- c(${v14(D.p)})      # log price`, `q <- c(${v14(D.q)})      # log units`, '# TODO: IV (Wald) price elasticity', 'iv'), ans: D.iv, tol: .0006, fa: f3(D.iv),
      h: 'Ratio of two covariances with the instrument.', s: ['<code>iv &lt;- cov(z, ____) / cov(z, ____)</code>', SOL(`z <- c(${v14(D.z)})`, `p <- c(${v14(D.p)})`, `q <- c(${v14(D.q)})`, 'iv <- cov(z, q) / cov(z, p)', 'iv')], e: `<b>${f3(D.iv)}</b>, vs OLS ${f3(D.ols)}.` }); } },
  { d: 1, f: () => { const D = iv14();
    return NUM({ q: 'Complete the TODO line (the first stage). What does the last line print? Round to 3 decimals.', v: code(`z <- c(${v14(D.z)})      # supplier cost`, `p <- c(${v14(D.p)})      # log price`, '# TODO: first stage s1, price on cost', 'coef(s1)[2]'), ans: D.pi, tol: .0006, fa: f3(D.pi),
      h: 'Regress the treatment on the instrument.', s: ['<code>s1 &lt;- lm(____ ~ ____)</code>', SOL(`z <- c(${v14(D.z)})`, `p <- c(${v14(D.p)})`, 's1 <- lm(p ~ z)', 'coef(s1)[2]')], e: `<b>${f3(D.pi)}</b>: log price rises this much per unit of cost.` }); } },
  { d: 2, f: () => { const D = iv14();
    return NUM({ q: 'Complete the two TODO lines (two-stage least squares). What does the last line print? Round to 3 decimals.', v: code(`z <- c(${v14(D.z)})      # supplier cost`, `p <- c(${v14(D.p)})      # log price`, `q <- c(${v14(D.q)})      # log units`, '# TODO: stage 1', '# TODO: stage 2 on the fitted price', 'coef(s2)[2]'), ans: D.iv, tol: .0006, fa: f3(D.iv),
      h: 'Stage 1: price on cost. Stage 2: units on fitted price.', s: ['<code>s1 &lt;- lm(p ~ z)</code>', SOL(`z <- c(${v14(D.z)})`, `p <- c(${v14(D.p)})`, `q <- c(${v14(D.q)})`, 's1 <- lm(p ~ z)', 's2 <- lm(q ~ fitted(s1))', 'coef(s2)[2]')], e: `<b>${f3(D.iv)}</b>, equal to cov(z, q) / cov(z, p).` }); } },
  { d: 2, f: () => { const D = iv14(), d = D.ols - D.iv;
    return NUM({ q: `Weekly data: supplier cost z = (${v14(D.z)}), log price p = (${v14(D.p)}), log units q = (${v14(D.q)}). Write code for the OLS elasticity minus the IV elasticity. Round to 3 decimals.`, ans: d, tol: .0006, fa: f3(d),
      h: 'OLS: slope of q on p. IV: cov(z, q) / cov(z, p).', s: ['<code>coef(lm(q ~ p))[2] - cov(z, q) / cov(z, p)</code>', SOL(`z <- c(${v14(D.z)})`, `p <- c(${v14(D.p)})`, `q <- c(${v14(D.q)})`, 'coef(lm(q ~ p))[2] - cov(z, q) / cov(z, p)')], e: `<b>${f3(d)}</b>: positive, so OLS is biased toward zero.` }); } },
  { d: 2, f: () => { const b = pick([-1.5, -2, -2.5]), o = b + 2 / 3;
    return NUM({ q: `Simulate n = 100,000 weeks: cost z, demand shock u and noise all independent standard Normal; log price p = z + u + noise; log units q = ${b} × p + 2u + noise. Write code with <code>set.seed(1)</code> and give the OLS slope of q on p. Round to 1 decimal.`, ans: o, tol: .06, fa: f1d(o),
      h: 'Theory: OLS → β + 2 cov(p, u) / var(p).', s: ['cov(p, u) = 1 and var(p) = 3, so the bias is about 2/3.', SOL('set.seed(1); n <- 1e5', 'z <- rnorm(n); u <- rnorm(n)', 'p <- z + u + rnorm(n)', `q <- ${b} * p + 2 * u + rnorm(n)`, 'coef(lm(q ~ p))[2]')], e: `<b>${f1d(o)}</b>, while the true elasticity is ${b}; cov(z, q) / cov(z, p) recovers it.` }); } },
  { d: 2, f: () => { const pi = pick([.48, .62, .35]), g = pick([-.96, -1.12, -.81]), e = g / pi;
    return NUM({ q: 'Two regressions on weekly data you don\'t have. What IV price elasticity do they imply? Round to 3 decimals.', v: code('#> lm(log_p ~ cost)', '#>             Estimate', '#> (Intercept)    1.020', `#> cost           ${fx(pi, 3)}`, '#> lm(log_q ~ cost)', '#>             Estimate', '#> (Intercept)    4.910', `#> cost          ${fx(g, 3)}`), ans: e, tol: .0006, fa: f3(e),
      h: 'Reduced form over first stage.', s: [SOL(`${g} / ${pi}`)], e: `<b>${f3(e)}</b>.` }); } },
  { d: 2, f: () => { const D = iv14(), c = pick([8, 10, 15]), p = c * D.iv / (1 + D.iv);
    return NUM({ q: `Supplier cost z = (${v14(D.z)}), log price p = (${v14(D.p)}), log units q = (${v14(D.q)}). Unit cost is R$ ${c}. Write code: the IV elasticity, then the profit-maximizing price c × ε / (1 + ε). Round to 2 decimals.`, ans: p, tol: .006, fa: f2(p),
      h: 'Elasticity first, then the markup rule.', s: ['<code>e &lt;- cov(z, q) / cov(z, p)</code>', SOL(`z <- c(${v14(D.z)})`, `p <- c(${v14(D.p)})`, `q <- c(${v14(D.q)})`, 'e <- cov(z, q) / cov(z, p)', `${c} * e / (1 + e)`)], e: `<b>${f2(p)}</b> (IV elasticity ${f3(D.iv)}).` }); } },
  { d: 3, f: () => { const D = iv14();
    return NUM({ q: 'The code should give the 2SLS price elasticity. It printed the value shown. Fix the bug: what should it print? Round to 3 decimals.', v: code(`z <- c(${v14(D.z)})`, `p <- c(${v14(D.p)})`, `q <- c(${v14(D.q)})`, 's1 <- lm(p ~ z)', 's2 <- lm(q ~ p)', 'coef(s2)[2]', `#> [1] ${fx(D.ols, 4)}`), ans: D.iv, tol: .0006, fa: f3(D.iv),
      h: 'Stage 1 is fit but never used.', s: ['Stage 2 must use the fitted price.', SOL(`z <- c(${v14(D.z)})`, `p <- c(${v14(D.p)})`, `q <- c(${v14(D.q)})`, 's1 <- lm(p ~ z)', 's2 <- lm(q ~ fitted(s1))', 'coef(s2)[2]')], e: `<b>${f3(D.iv)}</b>; the printed value is plain OLS.` }); } },
  { d: 3, f: () => { const D = iv14();
    return NUM({ q: 'The code should give the IV (Wald) price elasticity. It printed the value shown. Fix it: what should it print? Round to 3 decimals.', v: code(`z <- c(${v14(D.z)})`, `p <- c(${v14(D.p)})`, `q <- c(${v14(D.q)})`, 'cov(z, p) / cov(z, q)', `#> [1] ${fx(1 / D.iv, 4)}`), ans: D.iv, tol: .0006, fa: f3(D.iv),
      h: 'Which covariance belongs in the numerator?', s: ['Effect of z on units over effect of z on price.', SOL(`z <- c(${v14(D.z)})`, `p <- c(${v14(D.p)})`, `q <- c(${v14(D.q)})`, 'cov(z, q) / cov(z, p)')], e: `<b>${f3(D.iv)}</b>.` }); } },
  { d: 3, f: () => { const e = pick([-1.684, -2.215, -1.372]), cut = pick([5, 10]), r = (1 + e) * -cut;
    return NUM({ q: `IV output on weekly data you don't have. Revenue change ≈ (1 + ε) × % price change. By what percent does revenue change after a ${cut}% price cut? Round to 1 decimal.`, v: code('#> ivreg(log_q ~ log_p | cost, data = d)', '#>             Estimate Std. Error', '#> (Intercept)    7.412      0.380', `#> log_p         ${fx(e, 3)}      0.214`), ans: r, tol: .06, fa: f1d(r),
      h: 'The log_p coefficient is the elasticity ε.', s: [SOL(`(1 + (${e})) * -${cut}`)], e: `<b>${f1d(r)}%</b>: elastic demand, so a price cut raises revenue.` }); } },
];

// ---------- Blue · 14.3 Other causal designs ----------
const DGL14 = ['Adjust for the observed common cause', 'Use the variable Z as an instrument', 'Use the front-door path through V', 'Not identified with these variables'];
const PRO14 = 'P = promotion · V = store visits · S = sales · U = unobserved local demand';
const DG14 = [
  { n: { C: [110, 20], P: [40, 96], S: [180, 96] }, e: [['C', 'P'], ['C', 'S'], ['P', 'S']], k: 0, leg: 'C = season (observed) · P = price · S = sales', d: 1 },
  { n: { Z: [25, 96], P: [95, 96], S: [190, 96], U: [145, 22] }, e: [['Z', 'P'], ['P', 'S'], ['U', 'P'], ['U', 'S']], lat: ['U'], k: 1, leg: 'Z = supplier cost · P = price · S = sales · U = unobserved demand shocks', d: 1 },
  { n: { P: [25, 96], V: [110, 96], S: [195, 96], U: [110, 22] }, e: [['P', 'V'], ['V', 'S'], ['U', 'P'], ['U', 'S']], lat: ['U'], k: 2, leg: PRO14, d: 2 },
  { n: { P: [40, 96], S: [180, 96], U: [110, 22] }, e: [['P', 'S'], ['U', 'P'], ['U', 'S']], lat: ['U'], k: 3, leg: 'P = price · S = sales · U = unobserved demand shocks', d: 2 },
  { n: { C: [60, 20], P: [40, 96], S: [180, 96], U: [160, 22] }, e: [['C', 'P'], ['C', 'S'], ['P', 'S'], ['U', 'S']], lat: ['U'], k: 0, leg: 'C = season (observed) · P = price · S = sales · U = unobserved shocks', d: 2 },
  { n: { P: [25, 96], V: [110, 96], S: [195, 96], U: [110, 22] }, e: [['P', 'V'], ['V', 'S'], ['P', 'S'], ['U', 'P'], ['U', 'S']], lat: ['U'], k: 3, leg: PRO14, d: 3 },
  { n: { Z: [25, 96], P: [95, 96], S: [190, 96], U: [145, 22] }, e: [['Z', 'P'], ['Z', 'S'], ['P', 'S'], ['U', 'P'], ['U', 'S']], lat: ['U'], k: 3, leg: 'Z = rival’s price · P = your price · S = your sales · U = unobserved demand shocks', d: 3 },
  { n: { P: [25, 96], V: [110, 96], S: [195, 96], U: [60, 22] }, e: [['P', 'V'], ['V', 'S'], ['U', 'P'], ['U', 'V']], lat: ['U'], k: 3, leg: PRO14, d: 3 },
];
const dagMC14 = d => () => { const g = pick(DG14.filter(x => x.d === d));
  return MC({ q: `Dashed circle = unobserved. You want the causal effect of P on S. Which strategy identifies it?${dagSvg({ ...g, w: 220, h: 116 })}<p class="terms">${g.leg}</p>`, a: DGL14[g.k], x: DGL14.filter((_, i) => i !== g.k),
    h: 'List the backdoor paths from P to S. Can an observed variable block them, does an instrument touch S only through P, or does a mediator carry all of P’s effect without its own confounding?',
    e: `<b>${DGL14[g.k]}</b>. ${['Conditioning on C closes the only backdoor path.', 'Z moves P and has no other path to S, so the Z-driven part of P is free of U.', 'P → V is unconfounded, V → S is identified by conditioning on P, and V carries all of P’s effect.', 'Some path through the unobserved U stays open, or the instrument or mediator conditions fail.'][g.k]}` }); };
const DS14 = [
  ['A city raises the tax on sugary drinks; you compare drink sales there and in a similar city, before and after.', 0],
  ['Customers who spend at least R$ 500 in a quarter get gold status; you compare customers just above and just below R$ 500.', 1],
  ['Supplier cost shocks move your shelf price; you use them to isolate the price effect on units sold.', 2],
  ['A league changes its offside rule while a comparable league does not; you compare goals per match before and after.', 0],
  ['Clubs that finished just inside versus just outside the playoff line are compared on next season’s ticket sales.', 1],
  ['A promotion raises sales only through extra store visits, and visits share no hidden cause with sales.', 3],
  ['A port strike delays shipments to some stores, which raises their prices for a month; you use the strike to study price effects.', 2],
];
const DSL14 = ['Difference-in-differences', 'Regression discontinuity', 'Instrumental variable', 'Front-door adjustment'];
const m14Blue = [
  { d: 1, f: dagMC14(1) },
  cq(1, 'The front-door criterion identifies the effect of P on S when…', 'A mediator carries all of P’s effect',
    ['An observed variable causes P but not S', 'Treated and control groups share trends', 'Treatment jumps at a known cutoff value'],
    'The name refers to entering through the causal path, not the back door.', 'Conditions: V intercepts every path P → S, nothing unobserved confounds P and V, and every backdoor from V to S is blocked by P. Then effect = (P → V) × (V → S | P).'),
  cq(1, 'The key assumption of difference-in-differences is…', 'Parallel trends without the treatment',
    ['Random assignment of the treatment', 'No change in the control group', 'An instrument that moves only price'],
    'What would the treated group have done without treatment?', 'The control group’s change stands in for the treated group’s counterfactual change. Levels may differ; trends must not.'),
  { d: 1, f: () => { const T0 = pick([120, 100, 140]), C0 = pick([90, 110]), tr = pick([5, 10, -5]), ef = pick([-12, -8, 15, -20]), T1 = T0 + tr + ef, C1 = C0 + tr;
    return NUM({ q: `Stores that raised prices: weekly units ${T0} before, ${T1} after. Comparable stores that did not: ${C0} before, ${C1} after. What is the difference-in-differences estimate of the effect on weekly units? Whole number.`, ans: ef,
      h: '(Treated after − before) − (control after − before).', s: [`(${T1} − ${T0}) − (${C1} − ${C0}).`], e: `<b>${ef}</b> units per week.` }); } },
  cq(1, 'A regression discontinuity at a loyalty-tier cutoff estimates the effect…', 'For customers near the cutoff',
    ['For every customer in the program', 'For customers far above the cutoff', 'Averaged over the whole spend range'],
    'Where are treated and untreated customers comparable?', 'Just above and just below the cutoff, customers are nearly identical, so the jump there is causal. Far from it you are extrapolating.'),
  { d: 2, f: dagMC14(2) },
  { d: 2, f: () => { const a = pick([120, 80, 200]), b = pick([.25, .1, .05]), e = a * b;
    return NUM({ q: `Front door: a promotion adds ${a} store visits per week (P → V, unconfounded). Holding the promotion fixed, each visit adds ${b} units of sales (V → S). What is the front-door estimate of the promotion’s effect on weekly units? Round to 1 decimal.`, ans: e, tol: .06, fa: f1d(e),
      h: 'Chain the two effects.', s: [`${a} × ${b}.`], e: `<b>${f1d(e)}</b> units per week.` }); } },
  { d: 2, f: () => { const T0 = pick([200, 300, 150]), g = pick([5, 10, -5, 20]), f = Math.round(T0 * (1 + g / 100));
    return NUM({ q: `Treated stores sold ${T0} units a week before a price change. Over the same period, untreated stores’ units changed by ${g > 0 ? '+' : ''}${g}%. Assuming parallel trends in relative terms, what is the forecast of treated stores’ weekly units had they not changed price? Whole number.`, ans: f,
      h: 'The control group’s change is the counterfactual change.', s: [`${T0} × (1 ${g > 0 ? '+' : '−'} ${Math.abs(g) / 100}).`], e: `<b>${f}</b>. The effect is observed sales minus this forecast.` }); } },
  { d: 2, f: () => { const cut = pick([200, 400, 500]), b1 = pick([.02, .01]), b2 = pick([.015, .01, .03]), a1 = pick([20, 15]), j = pick([3, 4, 5, -2]), a2 = +(a1 + j + (b1 - b2) * cut).toFixed(2);
    return NUM({ q: `Gold status starts at R$ ${cut} of quarterly spend x. Fitted next-quarter purchases: below the cutoff y = ${a1} + ${b1} x; above it y = ${a2} + ${b2} x. What is the regression-discontinuity estimate of the effect of gold status? Round to 1 decimal.`, ans: j, tol: .06, fa: f1d(j),
      h: 'Evaluate both lines at the cutoff and subtract.', s: [`Above: ${a2} + ${b2} × ${cut} = ${fr(a2 + b2 * cut, 2)}. Below: ${a1} + ${b1} × ${cut} = ${fr(a1 + b1 * cut, 2)}.`], e: `<b>${f1d(j)}</b> purchases.` }); } },
  { d: 2, f: () => { const [t, k] = pick(DS14);
    return MC({ q: `<b>${t}</b> Which design is this?`, a: DSL14[k], x: DSL14.filter((_, i) => i !== k),
      h: 'Before/after with a comparison group; a cutoff; an outside shock to the treatment; or a mediator.', e: `<b>${DSL14[k]}</b>.` }); } },
  tq(2, 'In P → V → S with an unobserved U → P and U → S, the coefficient on P from regressing S on P and V is the total effect of P on S.', false,
    'What does conditioning on the mediator V do to the path P → V → S?', 'False. Conditioning on V blocks the only causal path, and the P coefficient then picks up the backdoor through U. The front-door estimate combines two separate regressions instead.'),
  cq(3, 'You regress units on price and also add the cost instrument Z as a control. Compared with units on price alone, the confounding bias in the price coefficient…', 'Tends to get larger',
    ['Disappears entirely', 'Stays the same size', 'Flips its sign always'],
    'What variation in price is left once Z is held fixed?', 'Holding Z fixed removes the clean, cost-driven variation and leaves mostly the confounded part (bias amplification). Instruments belong in a first stage, not as controls.'),
  { d: 3, f: () => { const T = [100, pick([103, 104, 105])], C = [100, pick([100, 101])], ef = pick([4, 6, 8]), gap = (T[1] - T[0]) - (C[1] - C[0]), C2 = C[1] + pick([2, 3]), T2 = T[1] + (C2 - C[1]) + gap + ef;
    return NUM({ q: `Weekly units in three quarters (Q1, Q2 before; Q3 after a price change). Treated: ${T[0]}, ${T[1]}, ${T2}. Control: ${C[0]}, ${C[1]}, ${C2}. Before the change the treated stores already grew faster. What is the trend-adjusted estimate: the Q2→Q3 difference-in-differences minus the Q1→Q2 gap in growth? Whole number.`, ans: ef,
      h: 'Compute the post-period DiD, then subtract the pre-period difference in growth.', s: [`DiD: (${T2} − ${T[1]}) − (${C2} − ${C[1]}) = ${ef + gap}.`, `Pre-trend gap: (${T[1]} − ${T[0]}) − (${C[1]} − ${C[0]}) = ${gap}.`], e: `<b>${ef}</b>. A plain DiD of ${ef + gap} would credit the pre-existing trend to the price change.` }); } },
  { d: 3, f: dagMC14(3) },
];
const m14rBlue = [
  { d: 1, f: () => RMC({ q: 'Columns <code>sales</code>, <code>treated</code> (0/1) and <code>post</code> (0/1). Which call puts the difference-in-differences estimate in one coefficient?', a: 'lm(sales ~ treated * post, data = d)', x: ['lm(sales ~ treated + post, data = d)', 'lm(sales ~ post, data = d[d$treated == 1, ])', 'lm(sales ~ treated, data = d[d$post == 1, ])'],
      h: 'The DiD is an interaction.', e: 'The coefficient on <code>treated:post</code> is the DiD. Without the interaction, the treatment effect is absorbed elsewhere.' }) },
  { d: 1, f: () => { const m = [+(100 + rint(0, 40) + Math.random()).toFixed(1), 0, +(90 + rint(0, 30) + Math.random()).toFixed(1), 0]; m[1] = +(m[0] + rint(-15, 15) + Math.random()).toFixed(1); m[3] = +(m[2] + rint(-8, 8) + Math.random()).toFixed(1); const did = (m[1] - m[0]) - (m[3] - m[2]);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 1 decimal.', v: code(`m <- c(T0 = ${m[0]}, T1 = ${m[1]}, C0 = ${m[2]}, C1 = ${m[3]})   # mean weekly units`, '# TODO: difference-in-differences', 'did'), ans: did, tol: .06, fa: f1d(did),
      h: 'Change in treated minus change in control.', s: ['<code>did &lt;- (m["T1"] - m["T0"]) - (____)</code>', SOL(`m <- c(T0 = ${m[0]}, T1 = ${m[1]}, C0 = ${m[2]}, C1 = ${m[3]})`, 'did <- (m["T1"] - m["T0"]) - (m["C1"] - m["C0"])', 'did')], e: `<b>${f1d(did)}</b>.` }); } },
  { d: 1, f: () => { const a = pick([118.4, 86.2, 143.7]), b = pick([.231, .108, .074]), fd = a * b;
    return NUM({ q: 'Front-door estimate. Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`a <- ${a}      # promo -> visits (per week)`, `b <- ${b}      # visits -> sales, holding the promo fixed`, '# TODO: effect of the promo on sales', 'fd'), ans: fd, tol: .006, fa: f2(fd),
      h: 'Chain the two arrows.', s: ['<code>fd &lt;- ____ * ____</code>', SOL(`a <- ${a}`, `b <- ${b}`, 'fd <- a * b', 'fd')], e: `<b>${f2(fd)}</b> units per week.` }); } },
  { d: 2, f: () => { const y = [0, 1, 2, 3].map(() => Array.from({ length: 4 }, () => rint(80, 130))), mm = y.map(mean14), did = (mm[1] - mm[0]) - (mm[3] - mm[2]);
    const sales = [...y[0], ...y[1], ...y[2], ...y[3]], tr = [1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0], po = [0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1];
    return NUM({ q: `Write code: put these vectors in a data frame, fit the difference-in-differences regression and print the interaction coefficient. Round to 2 decimals.`, v: code(`sales   <- c(${v14(sales)})`, `treated <- c(${v14(tr)})`, `post    <- c(${v14(po)})`), ans: did, tol: .006, fa: f2(did),
      h: 'Interaction of treated and post.', s: ['<code>coef(lm(sales ~ treated * post))["treated:post"]</code>', SOL(`sales   <- c(${v14(sales)})`, `treated <- c(${v14(tr)})`, `post    <- c(${v14(po)})`, 'd <- data.frame(sales, treated, post)', 'coef(lm(sales ~ treated * post, data = d))["treated:post"]')], e: `<b>${f2(did)}</b>, equal to the DiD of the four cell means.` }); } },
  { d: 2, f: () => { const xs = [-4, -3, -2, -1, 0, 1, 2, 3], a0 = pick([20, 25]), jp = pick([3, 4, 6]), bl = pick([1, 1.5]), br = pick([.5, 2]), y = xs.map(x => +((x < 0 ? a0 + bl * x : a0 + jp + br * x) + rn14() * .8).toFixed(1));
    const L = ols14(xs.slice(0, 4), y.slice(0, 4)), R = ols14(xs.slice(4), y.slice(4)), j = R[0] - L[0];
    return NUM({ q: 'Gold status starts at the cutoff; x is spend minus the cutoff (R$ 100s). Complete the two TODO lines. What does the last line print? Round to 2 decimals.', v: code(`x <- c(${v14(xs)})`, `y <- c(${v14(y)})      # next-quarter purchases`, '# TODO: line fit below the cutoff (x < 0), named left', '# TODO: line fit at or above the cutoff, named right', 'coef(right)[1] - coef(left)[1]'), ans: j, tol: .006, fa: f2(j),
      h: 'Fit each side separately; with x centered at the cutoff, each intercept is the prediction at the cutoff.', s: ['<code>left &lt;- lm(y ~ x, subset = x &lt; 0)</code>', SOL(`x <- c(${v14(xs)})`, `y <- c(${v14(y)})`, 'left <- lm(y ~ x, subset = x < 0)', 'right <- lm(y ~ x, subset = x >= 0)', 'coef(right)[1] - coef(left)[1]')], e: `<b>${f2(j)}</b> purchases at the cutoff.` }); } },
  { d: 2, f: () => { const b = pick([-.0834, .0612, -.1127]), p = (Math.exp(b) - 1) * 100;
    return NUM({ q: 'Output of <code>lm(log(units) ~ treated * post)</code> on store data you don\'t have. By what percent did the price change move treated stores’ units? Round to 1 decimal.', v: code('#>               Estimate Std. Error', '#> (Intercept)     4.6120     0.0210', '#> treated         0.1350     0.0300', '#> post            0.0410     0.0300', `#> treated:post   ${b < 0 ? '' : ' '}${fx(b, 4)}     0.0420`), ans: p, tol: .06, fa: f1d(p),
      h: 'With a log outcome, a coefficient b is a factor e<sup>b</sup>.', s: [SOL(`(exp(${b}) - 1) * 100`)], e: `<b>${f1d(p)}%</b>.` }); } },
  { d: 3, f: () => { const D = fd14();
    return NUM({ q: `Write code for the front-door estimate: a = slope of visits v on promo intensity x; b = coefficient of v in lm(s ~ v + x); effect = a × b. Round to 3 decimals.`, v: code(`x <- c(${v14(D.x)})     # promo intensity`, `v <- c(${v14(D.v)})     # store visits`, `s <- c(${v14(D.s)})     # sales`), ans: D.fd, tol: .0006, fa: f3(D.fd),
      h: 'Two regressions, then multiply.', s: ['<code>a &lt;- coef(lm(v ~ x))["x"]</code>', SOL(`x <- c(${v14(D.x)})`, `v <- c(${v14(D.v)})`, `s <- c(${v14(D.s)})`, 'a <- coef(lm(v ~ x))["x"]', 'b <- coef(lm(s ~ v + x))["v"]', 'a * b')], e: `<b>${f3(D.fd)}</b>, vs a naive slope of s on x of ${f3(D.naive)}.` }); } },
  { d: 3, f: () => { const m = [pick([112.4, 98.6]), 0, pick([95.2, 104.8]), 0]; m[1] = +(m[0] + pick([-6.3, 8.1, 4.7])).toFixed(1); m[3] = +(m[2] + pick([3.2, -2.4, 5.5])).toFixed(1); const ok = (m[1] - m[0]) - (m[3] - m[2]), bad = m[1] - m[3];
    return NUM({ q: 'The code should give the difference-in-differences estimate. It printed the value shown. Fix it: what should it print? Round to 1 decimal.', v: code(`m <- c(T0 = ${m[0]}, T1 = ${m[1]}, C0 = ${m[2]}, C1 = ${m[3]})`, 'did <- m["T1"] - m["C1"]', 'did', `#> ${fx(bad, 1)}`), ans: ok, tol: .06, fa: f1d(ok),
      h: 'A post-period gap mixes the effect with the pre-existing level difference.', s: ['Subtract the before-period gap too.', SOL(`m <- c(T0 = ${m[0]}, T1 = ${m[1]}, C0 = ${m[2]}, C1 = ${m[3]})`, 'did <- (m["T1"] - m["T0"]) - (m["C1"] - m["C0"])', 'did')], e: `<b>${f1d(ok)}</b>.` }); } },
  { d: 3, f: () => { const a = pick([41.2, 36.5, 52.8]), j = pick([6.3, 4.1, 7.9]), p = j / a * 100;
    return NUM({ q: 'Regression-discontinuity output: <code>xc</code> is spend minus the gold cutoff, <code>above</code> is 1 at or above it. By what percent does gold status raise purchases relative to the level just below the cutoff? Round to 1 decimal.', v: code('#> lm(purchases ~ above * xc)', '#>             Estimate', `#> (Intercept)   ${fx(a, 2)}`, `#> above          ${fx(j, 2)}`, '#> xc             1.90', '#> above:xc      -0.40'), ans: p, tol: .06, fa: f1d(p),
      h: 'At xc = 0 the level below is the intercept; the jump is the coefficient on above.', s: [SOL(`${j} / ${a} * 100`)], e: `<b>${f1d(p)}%</b>.` }); } },
  { d: 3, f: () => { const D = fd14();
    return NUM({ q: 'The code should give the front-door effect of promo intensity x on sales s through visits v. It printed the value shown. Fix the bug: what should it print? Round to 3 decimals.', v: code(`x <- c(${v14(D.x)})`, `v <- c(${v14(D.v)})`, `s <- c(${v14(D.s)})`, 'a <- coef(lm(v ~ x))["x"]', 'b <- coef(lm(s ~ v))["v"]', 'a * b', `#> ${fx(D.a * D.bn, 4)}`), ans: D.fd, tol: .0006, fa: f3(D.fd),
      h: 'The V → S step has a backdoor: V ← P ← U → S.', s: ['Hold x fixed when estimating the effect of v on s.', SOL(`x <- c(${v14(D.x)})`, `v <- c(${v14(D.v)})`, `s <- c(${v14(D.s)})`, 'a <- coef(lm(v ~ x))["x"]', 'b <- coef(lm(s ~ v + x))["v"]', 'a * b')], e: `<b>${f3(D.fd)}</b>.` }); } },
  { d: 2, f: () => { const m = [pick([2.61, 2.74]), 0, pick([2.55, 2.68]), 0]; m[1] = +(m[0] + pick([.42, .31, -.18])).toFixed(2); m[3] = +(m[2] + pick([.05, -.08, .12])).toFixed(2); const did = (m[1] - m[0]) - (m[3] - m[2]);
    return NUM({ q: 'League A changed its offside rule; league B did not. Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`goals <- c(A_before = ${m[0]}, A_after = ${m[1]}, B_before = ${m[2]}, B_after = ${m[3]})   # per match`, '# TODO: difference-in-differences effect of the rule', 'did'), ans: did, tol: .006, fa: f2(did),
      h: 'League B’s change is league A’s counterfactual change.', s: ['<code>did &lt;- (goals["A_after"] - goals["A_before"]) - (____)</code>', SOL(`goals <- c(A_before = ${m[0]}, A_after = ${m[1]}, B_before = ${m[2]}, B_after = ${m[3]})`, 'did <- (goals["A_after"] - goals["A_before"]) - (goals["B_after"] - goals["B_before"])', 'did')], e: `<b>${f2(did)}</b> goals per match.` }); } },
  { d: 2, f: () => { const t0 = Array.from({ length: 4 }, () => rint(150, 220)), c0 = Array.from({ length: 4 }, () => rint(120, 180)), c1 = c0.map(v => v + rint(-5, 20)), f = mean14(t0) + mean14(c1) - mean14(c0);
    return NUM({ q: `Treated stores before the change: ${v14(t0)} units. Control stores before: ${v14(c0)}; after: ${v14(c1)}. Write code for the forecast of the treated stores’ mean weekly units after the change, had they not been treated (parallel trends). Round to 1 decimal.`, ans: f, tol: .06, fa: f1d(f),
      h: 'Treated before + control change.', s: ['<code>mean(t0) + mean(c1) - mean(c0)</code>', SOL(`t0 <- c(${v14(t0)})`, `c0 <- c(${v14(c0)}); c1 <- c(${v14(c1)})`, 'mean(t0) + mean(c1) - mean(c0)')], e: `<b>${f1d(f)}</b> units.` }); } },
];

// ---------- Purple · 14.4 Correlated varying effects in dyads ----------
const GR14 = [
  ['Stores that send many referrals to other stores also receive many.', 0],
  ['Large wholesalers sell to many firms but buy from few.', 1],
  ['Households that give many gifts also receive many gifts.', 0],
  ['Firms that buy a lot from the others sell little to them.', 1],
  ['How much a firm sells to the others tells you nothing about how much it buys.', 2],
  ['Clubs that loan many players to other clubs also take many on loan.', 0],
];
const PROF14 = ['Sends many referrals, receives few', 'Sends few referrals, receives many', 'Sends many referrals, receives many', 'Sends few referrals, receives few'];
const m14Purple = [
  cq(1, 'Flows between pairs of firms: y<sub>A→B</sub> = μ + g<sub>A</sub> + r<sub>B</sub> + d<sub>AB</sub>. The term g<sub>A</sub> is…', 'How much A sends to everyone, on average',
    ['How much A receives from everyone, on average', 'The extra flow specific to the pair A and B', 'The average flow over all pairs of firms'],
    'g for giving (sending), r for receiving, d for the dyad.', 'g<sub>A</sub> is A’s sender effect, r<sub>B</sub> is B’s receiver effect, and d<sub>AB</sub> is what is left for that ordered pair.'),
  { d: 1, f: () => { const mu = pick([20, 30]), g = pick([4, -3, 6]), r = pick([-2, 5, 3]), dd = pick([1.5, -1, 2]), y = mu + g + r + dd;
    return NUM({ q: `Monthly cross-promotion referrals from store A to store B: y<sub>A→B</sub> = μ + g<sub>A</sub> + r<sub>B</sub> + d<sub>AB</sub>, with μ = ${mu}, A’s sender effect g<sub>A</sub> = ${g}, B’s receiver effect r<sub>B</sub> = ${r} and pair effect d<sub>AB</sub> = ${dd}. How many referrals do you expect from A to B? Round to 1 decimal.`, ans: y, tol: .06, fa: f1d(y),
      h: 'Add the four pieces.', s: [`${mu} + ${g} + ${r} + ${dd}.`], e: `<b>${f1d(y)}</b>.` }); } },
  { d: 1, f: () => { const [t, k] = pick(GR14);
    return MC({ q: `<b>${t}</b> What is the sign of the correlation between sender (giving) and receiver effects across firms?`, a: SIGN14[k], x: SIGN14.filter((_, i) => i !== k),
      h: 'Compare each unit’s sending with its receiving.', e: `<b>${SIGN14[k]}</b>.` }); } },
  tq(1, 'In a dyad model, reciprocity is the correlation between d<sub>AB</sub> and d<sub>BA</sub>, the two pair effects of the same pair.', true,
    'Reciprocity is about a specific pair, beyond each member’s general tendencies.', 'True. If A sends B more than A’s and B’s general effects predict, does B send A more too? Sender–receiver correlation is a separate, unit-level quantity.'),
  { d: 1, f: () => { const mu = pick([100, 105]), h = pick([3, 2.5]), a = pick([4, -2, 6]), df = pick([3, -1, 5]), y = mu + h + a - df;
    return NUM({ q: `Basketball ratings: expected points of team A at home against B = μ + home + attack<sub>A</sub> − defense<sub>B</sub>, with μ = ${mu}, home = ${h}, attack<sub>A</sub> = ${a} and defense<sub>B</sub> = ${df} (higher defense means fewer points allowed). How many points do you expect A to score? Round to 1 decimal.`, ans: y, tol: .06, fa: f1d(y),
      h: 'Attack adds; the opponent’s defense subtracts.', s: [`${mu} + ${h} + ${a} − ${df}.`], e: `<b>${f1d(y)}</b> points.` }); } },
  { d: 2, f: () => { const prev = Math.random() < .5, k = prev ? 0 : 1;
    return MC({ q: `Each team has an attack rating and a defense rating, modeled as correlated varying effects. Defense is measured as ${prev ? 'goals prevented (higher = better defense)' : 'goals conceded (higher = worse defense)'}. Strong teams tend to be good at both. What is the sign of the correlation between attack and defense ratings?`, a: SIGN14[k], x: SIGN14.filter((_, i) => i !== k),
      h: 'Strong team: high attack and a good defense. How is a good defense coded here?', e: `<b>${SIGN14[k]}</b>. The sign of ρ depends on how the variable is coded; always check before reading a correlation.` }); } },
  { d: 2, f: () => { const N = pick([5, 6, 8, 10, 12]), n = 2 * N + N * (N - 1);
    return NUM({ q: `${N} firms, and every ordered pair’s trade flow is observed. Varying effects: one sender and one receiver effect per firm, plus one dyad effect for each direction of every pair. How many varying effects is that? Whole number.`, ans: n,
      h: 'Firms × 2, plus ordered pairs.', s: [`2 × ${N} = ${2 * N}; ordered pairs = ${N} × ${N - 1} = ${N * (N - 1)}.`], e: `<b>${n}</b>, more than the ${N * (N - 1)} observations. Only pooling makes this work: the effective number of parameters is far smaller.` }); } },
  { d: 2, f: () => { const sg = pick([1, 2, .5]), sr = pick([1, .5, 2]), sd = pick([1, .5, 2]), v = sg * sg + sr * sr + sd * sd;
    return NUM({ q: `Dyad model y<sub>A→B</sub> = μ + g<sub>A</sub> + r<sub>B</sub> + d<sub>AB</sub>, with sd(g) = ${sg}, sd(r) = ${sr}, sd(d) = ${sd}. A and B are different firms, so g<sub>A</sub>, r<sub>B</sub> and d<sub>AB</sub> are independent. What is the variance of one flow y<sub>A→B</sub>? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Variances of independent terms add.', s: [`${sg}² + ${sr}² + ${sd}².`], e: `<b>${f2(v)}</b>.` }); } },
  cq(2, 'Why does a dyad model give each firm both a sender and a receiver effect, rather than one "size" effect?', 'A firm can be a big seller and a small buyer',
    ['Pairs differ in how much they trade together', 'Each pair needs its own reciprocity term', 'The flows are counts, not Normal outcomes'],
    'Think of a wholesaler.', 'Sending and receiving are different tendencies. Their correlation is estimated, not assumed: it can be positive, negative or zero.'),
  cq(2, 'The dyad effects (d<sub>AB</sub>, d<sub>BA</sub>) get one shared sd, not two. Why?', 'Which firm is called A is arbitrary',
    ['The two flows are always equal in size', 'A shared sd makes the model non-centered', 'Dyad effects have no correlation at all'],
    'Would anything change if you swapped who is called A?', 'Pairs are unordered, so the model must be symmetric: one variance and one correlation (reciprocity) for the 2 × 2 dyad covariance matrix.'),
  { d: 2, f: () => { const k = rint(0, 3), g = [.8, -.6, .7, -.5][k], r = [-.6, .8, .5, -.7][k];
    return MC({ q: `Posterior mean effects for store 3 in a referral network: sender g<sub>3</sub> = ${g}, receiver r<sub>3</sub> = ${r} (the average store has 0 on both). Which description fits store 3?`, a: PROF14[k], x: PROF14.filter((_, i) => i !== k),
      h: 'Sender effect = referrals out; receiver effect = referrals in.', e: `<b>${PROF14[k]}</b>.` }); } },
  { d: 3, f: () => { const s = pick([1, 2]), rg = pick([.5, -.5, .3]), sd = pick([1, 2]), rd = pick([.6, .8]), c = 2 * rg * s * s + rd * sd * sd;
    return NUM({ q: `y<sub>A→B</sub> = g<sub>A</sub> + r<sub>B</sub> + d<sub>AB</sub> and y<sub>B→A</sub> = g<sub>B</sub> + r<sub>A</sub> + d<sub>BA</sub>. sd(g) = sd(r) = ${s}, corr(g, r) within a firm = ${rg}; sd(d) = ${sd}, corr(d<sub>AB</sub>, d<sub>BA</sub>) = ${rd}. What is cov(y<sub>A→B</sub>, y<sub>B→A</sub>)? Round to 2 decimals.`, ans: c, tol: .006, fa: f2(c),
      h: 'Only terms that belong to the same firm or the same pair covary.', s: [`cov(g<sub>A</sub>, r<sub>A</sub>) + cov(r<sub>B</sub>, g<sub>B</sub>) = 2 × ${rg} × ${s}².`, `cov(d<sub>AB</sub>, d<sub>BA</sub>) = ${rd} × ${sd}².`], e: `<b>${f2(c)}</b>: sender–receiver correlation and reciprocity both make flows in a pair move together.` }); } },
  cq(3, 'Trade flows among 30 firms. With each firm’s sender and receiver effects in the model, the dyad correlation is 0.8. What does it mean?', 'Pairs that trade a lot one way also trade a lot back',
    ['Firms that sell a lot also buy a lot from everyone', 'Flows from A to B are measured with little noise', 'Every pair of firms trades the same amount'],
    'Dyad effects are what is left after the firm-level effects.', 'Strong reciprocity: a pair-specific relationship (contracts, proximity) beyond each firm’s general size.'),
  { d: 3, f: () => { const h = pick([3, 2.5]), aA = pick([4, -2, 6]), aB = pick([1, -3, 2]), dA = pick([2, -1, 3]), dB = pick([-2, 1, 4]), m = h + (aA - aB) + (dA - dB);
    return NUM({ q: `Points of team X against Y = μ + attack<sub>X</sub> − defense<sub>Y</sub>, plus home = ${h} for the home team (higher defense = fewer points allowed). Home team A: attack ${aA}, defense ${dA}. Away team B: attack ${aB}, defense ${dB}. What is the expected point margin, A minus B? Round to 1 decimal.`, ans: m, tol: .06, fa: f1d(m),
      h: 'Write both teams’ expected points; μ cancels.', s: [`A: μ + ${h} + ${aA} − (${dB}). B: μ + ${aB} − (${dA}).`], e: `<b>${f1d(m)}</b> points: a fair point spread for the game.` }); } },
];
const m14rPurple = [
  { d: 1, f: () => RMC({ q: 'Dyad effects share one sd <code>s</code> and have reciprocity correlation <code>r</code>. Which line builds their 2 × 2 covariance matrix?', a: 'matrix(c(s^2, r * s^2, r * s^2, s^2), 2)', x: ['matrix(c(s^2, r * s, r * s, s^2), 2)', 'matrix(c(1, r * s^2, r * s^2, 1), 2)', 'matrix(c(s, r * s^2, r * s^2, s), 2)'],
      h: 'Variances on the diagonal; covariance = r × s × s.', e: 'The others mix sds, variances and correlations on the wrong entries.' }) },
  { d: 1, f: () => { const g = [pick([1.2, -.8]), pick([2.1, -1.4]), pick([.6, -2.2])], r = [pick([-.9, 1.5]), pick([.4, -1.1]), pick([1.8, -.3])], mu = pick([12, 15]), dd = pick([.7, -1.3]), y = mu + g[0] + r[2] + dd;
    return NUM({ q: 'Referrals between stores. Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`mu <- ${mu}`, `g <- c(${v14(g)})       # sender effects, stores 1-3`, `r <- c(${v14(r)})       # receiver effects, stores 1-3`, `d_13 <- ${dd}                 # pair effect, store 1 -> store 3`, '# TODO: expected referrals from store 1 to store 3', 'y13'), ans: y, tol: .006, fa: f2(y),
      h: 'Sender effect of the sender, receiver effect of the receiver.', s: ['<code>y13 &lt;- mu + g[____] + r[____] + d_13</code>', SOL(`mu <- ${mu}`, `g <- c(${v14(g)})`, `r <- c(${v14(r)})`, `d_13 <- ${dd}`, 'y13 <- mu + g[1] + r[3] + d_13', 'y13')], e: `<b>${f2(y)}</b>.` }); } },
  { d: 1, f: () => { const sg = pick([.62, .48, .71]), sr = pick([.38, .55]), r = pick([.35, -.42, .28]), c = r * sg * sr;
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 4 decimals.', v: code(`s_g <- ${sg}; s_r <- ${sr}       # sds of sender and receiver effects`, `rho_gr <- ${r}`, '# TODO: covariance of a firm’s sender and receiver effects', 'cov_gr'), ans: c, tol: .00006, fa: f4(c),
      h: 'ρ × sd × sd.', s: ['<code>cov_gr &lt;- rho_gr * ____ * ____</code>', SOL(`s_g <- ${sg}; s_r <- ${sr}`, `rho_gr <- ${r}`, 'cov_gr <- rho_gr * s_g * s_r', 'cov_gr')], e: `<b>${f4(c)}</b>.` }); } },
  { d: 2, f: () => { const D = dy14();
    return NUM({ q: 'Referrals among 4 stores (row = sender, column = receiver). Write code for the raw reciprocity: the correlation between y[i, j] and y[j, i] over the 6 pairs. Round to 3 decimals.', v: code(`y <- ${D.R}`), ans: D.rec, tol: .0006, fa: f3(D.rec),
      h: 'Take each pair once from the upper triangle and match it with its mirror.', s: ['<code>i &lt;- which(upper.tri(y), arr.ind = TRUE)</code>; then <code>y[i]</code> and <code>y[i[, 2:1]]</code>.', SOL(`y <- ${D.R}`, 'i <- which(upper.tri(y), arr.ind = TRUE)', 'cor(y[i], y[i[, 2:1]])')], e: `<b>${f3(D.rec)}</b>. Raw reciprocity also contains sender–receiver effects; the dyad model separates them.` }); } },
  { d: 2, f: () => { const D = dy14();
    return NUM({ q: 'Referrals among 4 stores (row = sender, column = receiver). Write code for a rough sender effect of store 2: its row mean minus the grand mean of all off-diagonal flows. Round to 2 decimals.', v: code(`y <- ${D.R}`), ans: D.g2, tol: .006, fa: f2(D.g2),
      h: 'Skip the NA diagonal.', s: ['<code>rowMeans(y, na.rm = TRUE)[2]</code>', SOL(`y <- ${D.R}`, 'rowMeans(y, na.rm = TRUE)[2] - mean(y, na.rm = TRUE)')], e: `<b>${f2(D.g2)}</b> referrals above the average flow.` }); } },
  { d: 2, f: () => { const sg = pick([.62, .55]), sr = pick([.48, .4]), rg = pick([.35, -.25]), sd = pick([.81, .7]), rd = pick([.72, .6]), c = 2 * rg * sg * sr + rd * sd * sd;
    return NUM({ q: 'Posterior means from a dyad (social relations) model of trade between firms, fit to data you don\'t have. What covariance between the two flows of a pair, y<sub>A→B</sub> and y<sub>B→A</sub>, do they imply? Round to 3 decimals.', v: code('#>            mean', `#> sigma_g    ${fx(sg, 2)}      # sender effects`, `#> sigma_r    ${fx(sr, 2)}      # receiver effects`, `#> rho_gr     ${fx(rg, 2)}`, `#> sigma_d    ${fx(sd, 2)}      # dyad effects`, `#> rho_d      ${fx(rd, 2)}      # reciprocity`), ans: c, tol: .0006, fa: f3(c),
      h: 'Shared terms: each firm’s own g and r (twice), and the dyad pair.', s: ['2 ρ<sub>gr</sub> σ<sub>g</sub> σ<sub>r</sub> + ρ<sub>d</sub> σ<sub>d</sub>².', SOL(`2 * ${rg} * ${sg} * ${sr} + ${rd} * ${sd}^2`)], e: `<b>${f3(c)}</b>.` }); } },
  { d: 2, f: () => { const mu = pick([.1, .2]), h = pick([.25, .3]), at = [pick([.32, -.15]), pick([.08, -.21])], df = [pick([.12, -.05]), pick([.27, -.1])], l = Math.exp(mu + h + at[0] - df[1]);
    return NUM({ q: 'Goals model: log(expected goals) = mu + home + attack of the scorer − defense of the opponent. Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`mu <- ${mu}; home <- ${h}`, `att <- c(A = ${at[0]}, B = ${at[1]}); def <- c(A = ${df[0]}, B = ${df[1]})`, '# TODO: expected goals of A at home against B', 'lam_A'), ans: l, tol: .006, fa: f2(l),
      h: 'Log link: build the linear predictor, then exponentiate.', s: ['<code>lam_A &lt;- exp(mu + home + att["A"] - ____)</code>', SOL(`mu <- ${mu}; home <- ${h}`, `att <- c(A = ${at[0]}, B = ${at[1]}); def <- c(A = ${df[0]}, B = ${df[1]})`, 'lam_A <- exp(mu + home + att["A"] - def["B"])', 'lam_A')], e: `<b>${f2(l)}</b> goals.` }); } },
  { d: 3, f: () => { const D = dy14();
    return NUM({ q: 'The code should give a rough sender effect for store 2 (row = sender). It printed the value shown. Fix it: what should it print? Round to 2 decimals.', v: code(`y <- ${D.R}`, 'colMeans(y, na.rm = TRUE)[2] - mean(y, na.rm = TRUE)', `#> [1] ${fx(D.r2, 4)}`), ans: D.g2, tol: .006, fa: f2(D.g2),
      h: 'Which margin holds what store 2 sends?', s: ['Rows are senders.', SOL(`y <- ${D.R}`, 'rowMeans(y, na.rm = TRUE)[2] - mean(y, na.rm = TRUE)')], e: `<b>${f2(D.g2)}</b>; the printed value is store 2’s receiver effect.` }); } },
  { d: 3, f: () => { const lh = pick([1.6, 1.45, 1.8]), la = pick([1.1, 1.25, .95]), p = pw14(lh, la);
    return NUM({ q: `A team-ratings model gives expected goals ${lh} for the home team and ${la} for the away team, as independent Poisson counts. Write code for P(home win), summing over 0 to 20 goals each. Round to 3 decimals.`, ans: p, tol: .0006, fa: f3(p),
      h: 'Build the joint table of scores and add the cells where home > away.', s: ['<code>p &lt;- outer(dpois(0:20, lh), dpois(0:20, la))</code>', SOL(`lh <- ${lh}; la <- ${la}`, 'p <- outer(dpois(0:20, lh), dpois(0:20, la))', 'sum(p[lower.tri(p)])')], e: `<b>${f3(p)}</b>. Fair decimal odds: ${f2(1 / p)}.` }); } },
  { d: 3, f: () => { const mu = pick([.12, .18]), h = pick([.22, .28]), aA = pick([.31, .19]), dA = pick([.14, -.06]), aB = pick([-.08, .11]), dB = pick([.2, .05]), d = Math.exp(mu + h + aA - dB) - Math.exp(mu + aB - dA);
    return NUM({ q: 'Posterior means of a Poisson team-ratings model (data you don\'t have). log(expected goals) = intercept + home + attack of the scorer − defense of the opponent. Team A is at home against B. What is the expected goal difference, A minus B? Round to 2 decimals.', v: code('#>              mean', `#> intercept    ${fx(mu, 2)}`, `#> home         ${fx(h, 2)}`, `#> attack[A]    ${fx(aA, 2)}`, `#> defense[A]   ${fx(dA, 2)}`, `#> attack[B]    ${fx(aB, 2)}`, `#> defense[B]   ${fx(dB, 2)}`), ans: d, tol: .006, fa: f2(d),
      h: 'Two expected-goal rates, each on the log scale; only the home team gets the home term.', s: [`λ<sub>A</sub> = e<sup>${mu} + ${h} + ${aA} − ${dB}</sup>, λ<sub>B</sub> = e<sup>${mu} + ${aB} − ${dA}</sup>.`, SOL(`exp(${mu} + ${h} + ${aA} - ${dB}) - exp(${mu} + ${aB} - (${dA}))`)], e: `<b>${f2(d)}</b> goals.` }); } },
  { d: 2, f: () => { const sg = pick([.6, .5]), sr = pick([.45, .4]), rg = pick([.3, -.2]), sd = pick([.8, .7]), rd = pick([.7, .5]), v = 2 * (sg * sg + sr * sr + sd * sd) + 2 * (2 * rg * sg * sr + rd * sd * sd);
    return NUM({ q: `Dyad model with sd(g) = ${sg}, sd(r) = ${sr}, corr(g, r) = ${rg}, sd(d) = ${sd}, reciprocity corr(d<sub>AB</sub>, d<sub>BA</sub>) = ${rd}. Write code for the variance of the total flow in a pair, y<sub>A→B</sub> + y<sub>B→A</sub>. Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'var(X + Y) = var(X) + var(Y) + 2 cov(X, Y).', s: ['var of one flow = s_g² + s_r² + s_d²; cov of the pair = 2 ρ<sub>gr</sub> s_g s_r + ρ<sub>d</sub> s_d².', SOL(`s_g <- ${sg}; s_r <- ${sr}; r_gr <- ${rg}; s_d <- ${sd}; r_d <- ${rd}`, 'v1 <- s_g^2 + s_r^2 + s_d^2', 'cv <- 2 * r_gr * s_g * s_r + r_d * s_d^2', '2 * v1 + 2 * cv')], e: `<b>${f3(v)}</b>.` }); } },
];

// ---------- Brown · 14.5 Gaussian processes ----------
const PAIR14 = [['stores', 'km'], ['weeks', 'weeks'], ['matches of one player', 'days']];
const m14Brown = [
  cq(1, 'In a Gaussian process over store locations, two stores close together have…', 'More similar store effects, on average',
    ['Exactly the same store effect always', 'Store effects that are independent', 'Store effects that have opposite signs'],
    'Covariance falls with distance.', 'K<sub>ij</sub> = η² exp(−ρ² D<sub>ij</sub>²): at D = 0 the correlation is 1, and it decays smoothly toward 0. Close stores share local factors (income, competition).'),
  { d: 1, f: () => { const [w, u] = pick(PAIR14), [d1, d2] = shuffle([1, 2, 3, 5, 7, 9]).slice(0, 2), R = ['Pair A–B', 'Pair C–D', 'Both pairs equally'], k = d1 < d2 ? 0 : 1;
    return MC({ q: `A Gaussian process with a squared-exponential kernel over ${w}. A and B are ${d1} ${u} apart; C and D are ${d2} ${u} apart. Which pair has more strongly correlated effects?`, a: R[k], x: R.filter((_, i) => i !== k),
      h: 'The kernel decreases with distance.', e: `<b>${R[k]}</b>: ${Math.min(d1, d2)} ${u} is closer than ${Math.max(d1, d2)} ${u}.` }); } },
  { d: 1, f: () => { const e = pick([.5, 2, 1.5, .3, 1.2]);
    return NUM({ q: `GP kernel K<sub>ij</sub> = η² × f(D<sub>ij</sub>), where f(0) = 1 and f falls with distance. With η = ${e}, what is the prior variance of a single store’s effect (D = 0)? Round to 2 decimals.`, ans: e * e, tol: .006, fa: f2(e * e),
      h: 'At D = 0 the kernel is η².', s: [`${e}².`], e: `<b>${f2(e * e)}</b>: η² sets the overall size of the GP effects.` }); } },
  tq(1, 'In K = η² exp(−ρ² D²), a larger ρ makes the correlation fall off faster with distance.', true,
    'ρ multiplies the distance inside the exponent.', 'True. Larger ρ means a shorter length scale: only very close neighbors are similar. (brms and other software use a length scale ℓ, with ρ² = 1 / (2ℓ²).)'),
  { d: 2, f: () => { const k = rint(0, 3), R = ['Covariance rises at every distance', 'Covariance falls at every distance', 'Correlation decays faster with distance', 'Correlation decays slower with distance'];
    return MC({ q: `Kernel K = η² exp(−ρ² D²). You ${['double η', 'halve η', 'double ρ', 'halve ρ'][k]} and keep the other parameter fixed. What happens?`, a: R[k], x: R.filter((_, i) => i !== k),
      h: 'η² scales the whole curve; ρ controls how fast it decays.', e: `<b>${R[k]}</b>. ${k < 2 ? 'Correlations (K / η²) do not change at all.' : 'The value at D = 0 stays η².'}` }); } },
  { d: 2, f: () => { const [r, D, x] = pick([[.1, 2, .04], [.15, 2, .09], [.3, 2, .36], [.4, 2, .64], [.5, 2, 1], [.6, 2, 1.44], [.5, 4, 4], [1, 2, 4]]), c = Math.exp(-x), B = ['Below 0.1', 'Between 0.1 and 0.4', 'Between 0.4 and 0.8', 'Above 0.8'], k = c < .1 ? 0 : c < .4 ? 1 : c < .8 ? 2 : 3;
    return band14({ B, k, q: `Correlation between two stores D km apart = exp(−ρ² D²), with ρ = ${r} per km. In which range is the correlation of two stores ${D} km apart?`,
      h: 'Compute the exponent ρ² D² first.', s: [`ρ² D² = ${fr(r * r, 4)} × ${D * D} = ${fr(x, 2)}. Anchors: exp(−0.2) ≈ 0.8, exp(−0.9) ≈ 0.4, exp(−2.3) ≈ 0.1.`], e: `<b>${B[k]}</b>: exp(−${fr(x, 2)}) = ${f3(c)}.` }); } },
  { d: 2, f: () => { const r = pick([.5, .25, .2, 2]), R = [fr(1 / r, 2), fr(1 / (r * r), 2), fr(r, 2), fr(r / 2, 3)].map(v => `${v} km`);
    return MC({ q: `Correlation between stores D km apart = exp(−ρ² D²), with ρ = ${r} per km. At what distance has the correlation fallen to about 0.37 (one over e)?`, a: R[0], x: R.slice(1),
      h: 'The correlation is 1/e when the exponent is 1.', s: ['ρ² D² = 1, so D = 1 / ρ.'], e: `<b>${R[0]}</b>: a natural length scale for the GP.` }); } },
  cq(2, 'Weekly demand gets a Gaussian process over weeks instead of an unordered varying intercept per week. What does that add?', 'Nearby weeks share information by distance',
    ['Weeks become exchangeable with each other', 'Every week gets one identical intercept', 'Weeks no longer need any prior at all'],
    'An unordered varying intercept treats week 3 and week 40 as equally similar to week 4.', 'A GP turns a continuous category (time, distance, age) into a covariance: the closer two weeks, the more their effects are pooled toward each other.'),
  { d: 2, f: () => { const [ra, rb] = shuffle([.3, .8]), asks = Math.random() < .5, k = asks ? (ra > rb ? 0 : 1) : 2, R = ['The black curve, A', 'The green curve, B', 'Neither of the two'];
    return MC({ q: `Two GP kernels with the same η² = 1, drawn as covariance against distance (black: A, green: B). ${asks ? 'Which curve has the larger ρ?' : 'Which curve has the larger η²?'}`,
      v: xyPlot({ xr: [0, 6], yr: [0, 1], xt: [0, 2, 4, 6], yt: [0, .5, 1], fns: [{ f: d => ker14(1, ra * ra, d) }, { f: d => ker14(1, rb * rb, d), color: 'var(--green)' }], xl: 'distance', yl: 'K', w: 260, h: 150, label: 'two covariance decay curves' }),
      a: R[k], x: R.filter((_, i) => i !== k), h: 'η² is the height at distance 0; ρ sets how fast the curve drops.', e: `<b>${R[k]}</b>. ρ<sub>A</sub> = ${ra}, ρ<sub>B</sub> = ${rb}; both start at η² = 1.` }); } },
  { d: 2, f: () => { const e2 = pick([1, .5, 2]), f = pick([.6, .3, .8]), K = +(e2 * f).toFixed(2), v = 2 * (e2 - K);
    return NUM({ q: `GP over store locations with η² = ${e2}. Two stores have covariance K<sub>ij</sub> = ${K}. What is the prior variance of the difference between their effects? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'var(k<sub>i</sub> − k<sub>j</sub>) = var(k<sub>i</sub>) + var(k<sub>j</sub>) − 2 cov.', s: [`${e2} + ${e2} − 2 × ${K}.`], e: `<b>${f2(v)}</b>: closer stores (larger K) are expected to differ less.` }); } },
  { d: 3, f: () => { const L = pick([6, 8, 10]), H = pick([20, 26, 30]);
    return MC({ q: `Weekly demand = trend + seasonality + a GP over weeks whose correlation falls to about 0.05 at ${L} weeks apart. You forecast ${H} weeks past the last observed week. The GP part of that forecast…`, a: 'Goes back to its prior mean of zero', x: ['Stays at the last observed deviation', 'Keeps the recent slope of the data', 'Swings with the same seasonal pattern'],
      h: `How correlated is a week ${H} weeks ahead with the observed weeks?`, e: '<b>Goes back to its prior mean of zero</b>: beyond the correlation range the GP carries no information, so long-range forecasts come from the trend and seasonal terms. A periodic kernel would be needed to repeat a pattern.' }); } },
  { d: 3, f: () => { const [e2, s2] = pick([[.8, .2], [.6, .4], [1.5, .5], [.7, .3]]), f = pick([.5, .25]), c = e2 * f / (e2 + s2);
    return NUM({ q: `GP over stores with η² = ${e2} plus independent store noise σ² = ${s2} on the diagonal. For two stores the decay factor is ${f}, so their covariance is ${fr(e2 * f, 3)}. What is the correlation between the two stores’ outcomes? Round to 2 decimals.`, ans: c, tol: .006, fa: f2(c),
      h: 'Each store’s total variance is η² + σ².', s: [`${fr(e2 * f, 3)} / (${e2} + ${s2}).`], e: `<b>${f2(c)}</b>, below the decay factor ${f}: noise dilutes the spatial correlation.` }); } },
  cq(3, 'A GP over store locations returns a posterior η² near 0. What does it say?', 'Distance explains little of how stores differ',
    ['Nearby stores have nearly identical effects', 'The correlation decays very slowly with distance', 'Store effects are exactly zero everywhere'],
    'η² is the size of the spatial effect.', 'With η² ≈ 0 the GP adds almost nothing, whatever ρ is (ρ is then poorly identified). Store differences, if any, come from other terms.'),
  { d: 3, f: () => { const f = pick([.9, .8]), q2 = +(f * f).toFixed(2), R = [`Below ${q2}`, `Exactly ${q2}`, `Between ${q2} and ${f}`, `Exactly ${fr(2 * f - 1, 2)}`];
    return MC({ q: `Squared-exponential kernel: the correlation between stores 1 km apart is ${f}. The correlation between stores 2 km apart is…`, a: R[0], x: R.slice(1),
      h: 'Distance enters squared: exp(−ρ² × 4) = (exp(−ρ²))<sup>4</sup>.', s: [`It is ${f} to the 4th power, not the 2nd.`], e: `<b>${R[0]}</b>: ${f}<sup>4</sup> = ${f3(f ** 4)}. Under an exponential (Ornstein–Uhlenbeck) kernel it would be exactly ${q2}.` }); } },
];
const m14rBrown = [
  { d: 1, f: () => RMC({ q: '<code>D</code> is a distance matrix. Which line gives the squared-exponential (Gaussian) kernel with parameters <code>eta2</code> and <code>rho2</code>?', a: 'K <- eta2 * exp(-rho2 * D^2)', x: ['K <- eta2 * exp(-rho2 * D)', 'K <- eta2 * exp(-rho2 / D^2)', 'K <- eta2 * exp(rho2 * D^2)'],
      h: 'Squared distance, negative sign.', e: '<code>exp(-rho2 * D)</code> is the exponential (Ornstein–Uhlenbeck) kernel; a positive exponent grows with distance.' }) },
  { d: 1, f: () => { const e2 = pick([.5, .8, 1.2]), r2 = pick([.1, .25, .4]), d = [pick([1.5, 2.2]), pick([3.1, 4]), pick([1.8, 2.6])], k = ker14(e2, r2, d[0]);
    return NUM({ q: 'Distances between three stores in km. Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`D <- matrix(c(0, ${d[0]}, ${d[1]},`, `              ${d[0]}, 0, ${d[2]},`, `              ${d[1]}, ${d[2]}, 0), 3)`, `eta2 <- ${e2}; rho2 <- ${r2}`, '# TODO: squared-exponential covariance matrix K', 'K[1, 2]'), ans: k, tol: .0006, fa: f3(k),
      h: 'Elementwise on the distance matrix.', s: ['<code>K &lt;- eta2 * exp(-rho2 * ____)</code>', SOL(`D <- matrix(c(0, ${d[0]}, ${d[1]}, ${d[0]}, 0, ${d[2]}, ${d[1]}, ${d[2]}, 0), 3)`, `eta2 <- ${e2}; rho2 <- ${r2}`, 'K <- eta2 * exp(-rho2 * D^2)', 'K[1, 2]')], e: `<b>${f3(k)}</b>.` }); } },
  { d: 1, f: () => { const x = [0, pick([2, 3]), pick([1, 4])], y = [0, pick([1, 4]), pick([5, 3])], d = Math.hypot(x[2] - x[0], y[2] - y[0]);
    return NUM({ q: 'Store coordinates in km. Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`xy <- cbind(x = c(${v14(x)}), y = c(${v14(y)}))`, '# TODO: matrix D of Euclidean distances between stores', 'D[1, 3]'), ans: d, tol: .0006, fa: f3(d),
      h: 'dist() returns a compact object; convert it.', s: ['<code>D &lt;- as.matrix(dist(____))</code>', SOL(`xy <- cbind(x = c(${v14(x)}), y = c(${v14(y)}))`, 'D <- as.matrix(dist(xy))', 'D[1, 3]')], e: `<b>${f3(d)}</b> km.` }); } },
  { d: 2, f: () => { const e2 = pick([.6, .9]), r2 = pick([.2, .3]), D = pick([1.5, 2]), s2 = pick([.15, .3]), c = ker14(e2, r2, D) / (e2 + s2);
    return NUM({ q: `Two stores ${D} km apart. GP with η² = ${e2}, ρ² = ${r2}, plus independent noise σ² = ${s2} on the diagonal. Write code with cov2cor for the correlation between the two stores’ outcomes. Round to 3 decimals.`, ans: c, tol: .0006, fa: f3(c),
      h: 'Build K for two points, add σ² on the diagonal, convert.', s: ['<code>K &lt;- eta2 * exp(-rho2 * D^2) + diag(s2, 2)</code>', SOL(`D <- matrix(c(0, ${D}, ${D}, 0), 2)`, `eta2 <- ${e2}; rho2 <- ${r2}; s2 <- ${s2}`, 'K <- eta2 * exp(-rho2 * D^2) + diag(s2, 2)', 'cov2cor(K)[1, 2]')], e: `<b>${f3(c)}</b>.` }); } },
  { d: 2, f: () => { const e2 = pick([.5, .8]), r2 = pick([.3, .5]), s2 = pick([.1, .05]), y = [pick([.4, -.3]), pick([.7, -.5, .2])], t0 = pick([3, 4]), f = gp14(e2, r2, s2, [1, 2], y, t0);
    return NUM({ q: 'GP forecast of the demand deviation in a future week. Complete the two TODO lines. What does the last line print? Round to 3 decimals.', v: code(`eta2 <- ${e2}; rho2 <- ${r2}; s2 <- ${s2}`, `t <- c(1, 2); y <- c(${v14(y)})     # observed weeks and deviations`, `t_new <- ${t0}`, 'K <- eta2 * exp(-rho2 * outer(t, t, "-")^2) + diag(s2, 2)', '# TODO: covariance k between t_new and each observed week', '# TODO: forecast mean f = k^T K^-1 y', 'f'), ans: f, tol: .0006, fa: f3(f),
      h: 'The GP posterior mean weights the observations by K⁻¹ k.', s: ['<code>k &lt;- eta2 * exp(-rho2 * (t_new - t)^2)</code>', SOL(`eta2 <- ${e2}; rho2 <- ${r2}; s2 <- ${s2}`, `t <- c(1, 2); y <- c(${v14(y)})`, `t_new <- ${t0}`, 'K <- eta2 * exp(-rho2 * outer(t, t, "-")^2) + diag(s2, 2)', 'k <- eta2 * exp(-rho2 * (t_new - t)^2)', 'f <- sum(k * solve(K, y))', 'f')], e: `<b>${f3(f)}</b>, pulled toward 0 as t_new moves away.` }); } },
  { d: 2, f: () => { const r2 = pick([.1, .25, .5, .04]), d = Math.sqrt(Math.log(2) / r2);
    return NUM({ q: `Correlation between stores D km apart = exp(−ρ² D²), with ρ² = ${r2}. Write code for the distance at which the correlation falls to 0.5. Round to 2 decimals.`, ans: d, tol: .006, fa: f2(d),
      h: 'Solve exp(−ρ² D²) = 0.5 for D.', s: ['ρ² D² = log 2.', SOL(`rho2 <- ${r2}`, 'sqrt(log(2) / rho2)')], e: `<b>${f2(d)}</b> km.` }); } },
  { d: 2, f: () => { const sg = pick([.42, .35]), l = pick([3.1, 2.4, 4.2]), d = pick([4, 3, 6]), c = Math.exp(-d * d / (2 * l * l));
    return NUM({ q: `brms output for <code>gp(week)</code> on demand data you don't have. brms uses k(d) = sdgp² exp(−d² / (2 lscale²)). Using posterior means, what is the correlation between two weeks ${d} weeks apart? Round to 3 decimals.`, v: code('#> Gaussian Process Terms:', '#>                Estimate Est.Error', `#> sdgp(gpweek)       ${fx(sg, 2)}      0.09`, `#> lscale(gpweek)     ${fx(l, 2)}      0.70`), ans: c, tol: .0006, fa: f3(c),
      h: 'Correlation = k(d) / k(0); sdgp² cancels.', s: [SOL(`exp(-${d}^2 / (2 * ${l}^2))`)], e: `<b>${f3(c)}</b>. In ρ form: ρ² = 1 / (2 × ${l}²) = ${f3(1 / (2 * l * l))}.` }); } },
  { d: 3, f: () => { const e2 = pick([.6, 1]), r2 = pick([.2, .3]), D = pick([1.6, 2.5, 3]), ok = ker14(e2, r2, D), bad = e2 * Math.exp(-r2 * D);
    return NUM({ q: 'The code should give the squared-exponential covariance between two stores. It printed the value shown. Fix the bug: what should it print? Round to 3 decimals.', v: code(`eta2 <- ${e2}; rho2 <- ${r2}; D <- ${D}`, 'eta2 * exp(-rho2 * D)', `#> [1] ${fx(bad, 4)}`), ans: ok, tol: .0006, fa: f3(ok),
      h: 'This kernel uses squared distance.', s: ['The printed line is the exponential kernel.', SOL(`eta2 <- ${e2}; rho2 <- ${r2}; D <- ${D}`, 'eta2 * exp(-rho2 * D^2)')], e: `<b>${f3(ok)}</b>.` }); } },
  { d: 3, f: () => { const e = pick([.6, .7, 1.4]), r2 = pick([.15, .25]), D = pick([1.5, 2]), ok = ker14(e * e, r2, D), bad = e * Math.exp(-r2 * D * D);
    return NUM({ q: 'The model states K = η² exp(−ρ² D²). The code should give the covariance of two stores. It printed the value shown. Fix it: what should it print? Round to 3 decimals.', v: code(`eta <- ${e}; rho2 <- ${r2}; D <- ${D}`, 'eta * exp(-rho2 * D^2)', `#> [1] ${fx(bad, 4)}`), ans: ok, tol: .0006, fa: f3(ok),
      h: 'Is the code using η or η²?', s: ['Square eta.', SOL(`eta <- ${e}; rho2 <- ${r2}; D <- ${D}`, 'eta^2 * exp(-rho2 * D^2)')], e: `<b>${f3(ok)}</b>.` }); } },
  { d: 3, f: () => { const e2 = pick([.5, .8]), r2 = pick([.2, .35]), s2 = pick([.1, .2]), t = [1, 2, 4], y = [pick([.3, -.2]), pick([.5, .1]), pick([-.4, .6])], t0 = pick([5, 6]), f = gp14(e2, r2, s2, t, y, t0);
    return NUM({ q: `Demand deviations were ${v14(y)} in weeks ${v14(t)}. Squared-exponential GP with η² = ${e2}, ρ² = ${r2} and noise σ² = ${s2}. Write code for the GP forecast (posterior mean) of the deviation in week ${t0}. Round to 3 decimals.`, ans: f, tol: .0006, fa: f3(f),
      h: 'Mean = kᵀ (K + σ² I)⁻¹ y.', s: ['<code>K &lt;- eta2 * exp(-rho2 * outer(t, t, "-")^2) + diag(s2, 3)</code>', SOL(`eta2 <- ${e2}; rho2 <- ${r2}; s2 <- ${s2}`, `t <- c(${v14(t)}); y <- c(${v14(y)})`, 'K <- eta2 * exp(-rho2 * outer(t, t, "-")^2) + diag(s2, 3)', `k <- eta2 * exp(-rho2 * (${t0} - t)^2)`, 'sum(k * solve(K, y))')], e: `<b>${f3(f)}</b>.` }); } },
  { d: 2, f: () => { const r2 = pick([.02, .04, .03]), dd = [0, pick([3, 4]), pick([7, 10])], c = Math.exp(-r2 * (dd[2] - dd[1]) ** 2);
    return NUM({ q: 'A player’s form is a GP over match days. Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`day <- c(${v14(dd)})            # days of three matches`, `rho2 <- ${r2}`, '# TODO: correlation matrix Rho of form across the matches', 'Rho[2, 3]'), ans: c, tol: .0006, fa: f3(c),
      h: 'Squared-exponential correlation of the day gaps.', s: ['<code>Rho &lt;- exp(-rho2 * outer(day, day, "-")^2)</code>', SOL(`day <- c(${v14(dd)})`, `rho2 <- ${r2}`, 'Rho <- exp(-rho2 * outer(day, day, "-")^2)', 'Rho[2, 3]')], e: `<b>${f3(c)}</b>.` }); } },
  { d: 2, f: () => { const e2 = pick([.5, .9]), r2 = pick([.1, .2]), D = pick([2, 3.5]), v = 2 * e2 * (1 - Math.exp(-r2 * D * D));
    return NUM({ q: `GP over stores with η² = ${e2}, ρ² = ${r2}. Write code for the prior variance of the difference between two store effects ${D} km apart. Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'var(k<sub>i</sub> − k<sub>j</sub>) = 2η² − 2K<sub>ij</sub>.', s: ['<code>2 * eta2 * (1 - exp(-rho2 * D^2))</code>', SOL(`eta2 <- ${e2}; rho2 <- ${r2}; D <- ${D}`, '2 * eta2 * (1 - exp(-rho2 * D^2))')], e: `<b>${f3(v)}</b>.` }); } },
];

// ---------- stripe challenges ----------
const BOSS14 = {
  white: () => { const J = pick([12, 20, 30]), n = 2 * J + 6;
    return { ref: 'Inspired by practice problems 14E1, 14E2 and 14E3 (adding varying slopes, correlated intercepts and slopes, effective parameters)', parts: [
      MC({ q: '(a) The model log Q<sub>i</sub> = α<sub>store[i]</sub> + β log P<sub>i</sub> has varying intercepts only. Which change gives each store its own elasticity, correlated with its intercept?', a: 'β<sub>store[i]</sub>, with (α<sub>j</sub>, β<sub>j</sub>) ~ MVNormal((ᾱ, β̄), Σ)', x: ['β<sub>store[i]</sub>, with each β<sub>j</sub> ~ Normal(0, 10) separately', 'β, with β ~ Normal(β̄, σ<sub>β</sub>) shared by all stores', 'α<sub>store[i]</sub>, with α<sub>j</sub> ~ MVNormal((ᾱ, β̄), Σ) alone'], h: '', e: 'The slope gets a store index, and intercept and slope share one 2D prior with a covariance matrix.' }),
      NUM({ q: `(b) That model with ${J} stores: store intercepts and slopes, ᾱ, β̄, σ<sub>α</sub>, σ<sub>β</sub>, ρ and the residual σ. How many parameters? Whole number.`, ans: n, h: '', s: [], e: `<b>${n}</b> = 2 × ${J} + 6.` }),
      MC({ q: '(c) After fitting, σ<sub>β</sub> is close to 0. The model’s effective number of parameters is closest to that of…', a: 'Varying intercepts with one shared slope', x: ['A separate unpooled slope for each store', 'A model with no store intercepts at all', 'Varying slopes with ρ fixed at exactly 1'], h: '', e: 'With σ<sub>β</sub> ≈ 0 every slope is shrunk to β̄, so the slopes add almost no effective parameters.' })] }; },
  yellow: () => { const [sa, sb] = pick([[.5, .2], [2, 1], [.4, .5]]), r = pick([.5, -.4, .6]), c = r * sa * sb, v = sa * sa + sb * sb + 2 * c;
    return { ref: 'Inspired by practice problem 14M1 (the role of the correlation in simulated varying slopes)', parts: [
      NUM({ q: `(a) σ<sub>α</sub> = ${sa}, σ<sub>β</sub> = ${sb}, ρ = ${r}. Covariance of α and β? Round to 3 decimals.`, ans: c, tol: .0006, fa: f3(c), h: '', s: [], e: `<b>${f3(c)}</b>.` }),
      NUM({ q: `(b) Same values. Variance of α + β across stores? Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v), h: '', s: [], e: `<b>${f3(v)}</b> = ${fr(sa * sa, 3)} + ${fr(sb * sb, 3)} + 2 × (${fr(c, 3)}).` }),
      MC({ q: '(c) You simulate 50 stores with ρ = 0 and fit the varying-slopes model with an LKJ(2) prior. The posterior of ρ is most likely…', a: 'Centered near 0, with a wide spread', x: ['Centered near 1, with a narrow spread', 'Centered near −1, with a narrow spread', 'Exactly 0, with no spread at all'], h: '', e: 'The data show no correlation and the prior leans toward 0, so ρ is centered near 0; with 50 stores it stays uncertain.' })] }; },
  orange: () => { const eta = pick([.5, 4]), l = pick([2, 4, 5]), R = ['U-shaped, with mass piled near ±1', 'Flat over the whole range −1 to 1', 'Hump-shaped, with mass near 0'], k = eta < 1 ? 0 : 2;
    return { ref: 'Inspired by practice problems 14M2 and 14M3 (priors on correlations, non-centered varying slopes)', parts: [
      MC({ q: `(a) What shape does LKJ(η = ${eta}) give a single correlation ρ?`, a: R[k], x: R.filter((_, i) => i !== k), h: '', e: `<b>${R[k]}</b>: density ∝ (1 − ρ²)<sup>η − 1</sup>.` }),
      NUM({ q: `(b) σ<sub>β</sub> ~ Exponential(${l}). Prior mean of σ<sub>β</sub>? Round to 2 decimals.`, ans: 1 / l, tol: .006, fa: f2(1 / l), h: '', s: [], e: `<b>${f2(1 / l)}</b> = 1 / ${l}.` }),
      MC({ q: '(c) The centered version of the model has many divergent transitions. The non-centered version samples…', a: 'Standard Normal z’s mixed by L', x: ['The store slopes β<sub>j</sub> directly, as before', 'Only the population means ᾱ and β̄', 'Correlations drawn from a flat prior'], h: '', e: 'β = β̄ + diag(σ) L z: the same model, with a geometry that does not depend on σ.' })] }; },
  green: () => { const c = pick([.4, .5]), e = pick([-2, -1.5, -2.5]), g = +(e * c).toFixed(2), uc = pick([6, 10]), p = uc * e / (1 + e), [t, k] = pick(BS14);
    return { ref: 'Inspired by practice problem 14M6 (instruments with simulated data and their bias)', parts: [
      NUM({ q: `(a) Prices and units in logarithms; cost instrument Z. cov(Z, Q) = ${g}, cov(Z, P) = ${c}. IV elasticity? Round to 2 decimals.`, ans: e, tol: .006, fa: f2(e), h: '', s: [], e: `<b>${f2(e)}</b>.` }),
      MC({ q: `(b) <b>${t}</b> The OLS elasticity is…`, a: BSL14[k], x: BSL14.filter((_, i) => i !== k), h: '', e: `<b>${BSL14[k]}</b>.` }),
      NUM({ q: `(c) Unit cost R$ ${uc}, IV elasticity ${e}. Profit-maximizing price c × ε / (1 + ε)? Round to 2 decimals.`, ans: p, tol: .006, fa: f2(p), h: '', s: [], e: `<b>${f2(p)}</b>.` })] }; },
  blue: () => { const g = pick(DG14.filter(x => x.d >= 2)), T0 = pick([100, 120]), C0 = pick([90, 110]), tr = pick([4, -6]), ef = pick([-10, 12, -7]), a = pick([80, 120]), b = pick([.25, .1]);
    return { ref: 'Inspired by section 14.3 and practice problem 14M6 (when instruments, front doors and natural experiments identify an effect)', parts: [
      MC({ q: `(a) Dashed circle = unobserved. Which strategy identifies the effect of P on S?${dagSvg({ ...g, w: 220, h: 116 })}<p class="terms">${g.leg}</p>`, a: DGL14[g.k], x: DGL14.filter((_, i) => i !== g.k), h: '', e: `<b>${DGL14[g.k]}</b>.` }),
      NUM({ q: `(b) Treated stores: ${T0} units before, ${T0 + tr + ef} after. Control stores: ${C0} before, ${C0 + tr} after. Difference-in-differences effect? Whole number.`, ans: ef, h: '', s: [], e: `<b>${ef}</b>.` }),
      NUM({ q: `(c) A promotion adds ${a} visits (unconfounded); each visit adds ${b} units, holding the promotion fixed. Front-door effect on units? Round to 1 decimal.`, ans: a * b, tol: .06, fa: f1d(a * b), h: '', s: [], e: `<b>${f1d(a * b)}</b>.` })] }; },
  purple: () => { const N = pick([6, 8, 10]), n = 2 * N + N * (N - 1), mu = pick([20, 25]), g = pick([3, -2]), r = pick([4, -1]), dd = pick([1.5, -2.5]);
    return { ref: 'Inspired by section 14.4 and practice problem 14E3 (dyad models and their many parameters)', parts: [
      NUM({ q: `(a) ${N} firms, all ordered pairs observed. Sender and receiver effects per firm plus one dyad effect per direction of each pair. How many varying effects? Whole number.`, ans: n, h: '', s: [], e: `<b>${n}</b> = 2 × ${N} + ${N} × ${N - 1}.` }),
      NUM({ q: `(b) μ = ${mu}, g<sub>A</sub> = ${g}, r<sub>B</sub> = ${r}, d<sub>AB</sub> = ${dd}. Expected flow from A to B? Round to 1 decimal.`, ans: mu + g + r + dd, tol: .06, fa: f1d(mu + g + r + dd), h: '', s: [], e: `<b>${f1d(mu + g + r + dd)}</b>.` }),
      MC({ q: '(c) The dyad correlation corr(d<sub>AB</sub>, d<sub>BA</sub>) is near 0, while corr(g, r) is 0.7. What does that say?', a: 'Big senders receive a lot, with no pair reciprocity', x: ['Pairs that trade a lot one way trade a lot back', 'Big senders receive little, with strong reciprocity', 'Flows are pure noise, with no structure at all'], h: '', e: 'The correlation lives at the firm level (sender–receiver), not at the pair level.' })] }; },
  brown: () => { const [d1, d2] = shuffle([1, 3, 5, 8]).slice(0, 2), R0 = ['Pair A–B', 'Pair C–D', 'Both pairs equally'], k = d1 < d2 ? 0 : 1, r = pick([.5, .25, 2]), R1 = [fr(1 / r, 2), fr(1 / (r * r), 2), fr(r, 2), fr(r / 2, 3)].map(v => `${v} km`);
    return { ref: 'Inspired by practice problems 14M4 and 14M5 (distance kernels in Gaussian processes)', parts: [
      MC({ q: `(a) Squared-exponential GP over store locations. A–B are ${d1} km apart, C–D ${d2} km. Which pair is more correlated?`, a: R0[k], x: R0.filter((_, i) => i !== k), h: '', e: `<b>${R0[k]}</b>.` }),
      MC({ q: `(b) Correlation = exp(−ρ² D²) with ρ = ${r} per km. Distance where it falls to about 0.37 (one over e)?`, a: R1[0], x: R1.slice(1), h: '', e: `<b>${R1[0]}</b> = 1 / ρ.` }),
      MC({ q: '(c) A GP over weeks with a short length scale. The GP part of a forecast far beyond the data…', a: 'Goes back to its prior mean of zero', x: ['Stays at the last observed deviation', 'Keeps the recent slope of the data', 'Swings with the same seasonal pattern'], h: '', e: 'Beyond the correlation range the GP carries no information.' })] }; },
};

// ---------- lessons ----------
const PTS14 = [[3.8, -1.55], [4.1, -1.42], [4.4, -1.5], [4.7, -1.3], [4.9, -1.36], [5.1, -1.2], [5.3, -1.24], [5.5, -1.08], [5.8, -1.12], [6, -0.95], [6.2, -1.0], [4.6, -1.21]];
const CH14_LESSONS = {
white: `
${kt([['Varying intercepts', 'Each cluster has its own baseline', 'α<sub>j</sub> = ᾱ + a<sub>j</sub>'], ['Varying slopes', 'Each cluster has its own effect of a predictor', 'β<sub>j</sub> = β̄ + b<sub>j</sub>'], ['Intercept–slope correlation', 'Do high baselines go with large or small slopes?', 'ρ = corr(α<sub>j</sub>, β<sub>j</sub>)'], ['Joint partial pooling', 'Each parameter is shrunk toward the value the other one predicts', 'E[β | α] = β̄ + ρ (σ<sub>β</sub>/σ<sub>α</sub>)(α − ᾱ)'], ['Effective parameters', 'What pooling leaves of the 2J store parameters', 'WAIC / PSIS-LOO penalty']])}
<div class="eq">log Q<sub>i</sub> = α<sub>store[i]</sub> + β<sub>store[i]</sub> log P<sub>i</sub>,&nbsp;&nbsp; (α<sub>j</sub>, β<sub>j</sub>) ~ MVNormal((ᾱ, β̄), Σ)</div>
<p class="terms">Q = weekly units · P = price · α<sub>j</sub> = store j’s baseline log demand · β<sub>j</sub> = store j’s price elasticity · ᾱ, β̄ = averages across stores · Σ = 2 × 2 covariance matrix of (α, β)</p>
${xyPlot({ xr: [3.5, 6.5], yr: [-1.8, -0.6], xt: [4, 5, 6], yt: [-1.8, -1.2, -0.6], pts: PTS14, fns: [{ f: a => -1.2 + .25 * (a - 5), color: 'var(--green)', wd: 1.5 }], xl: 'α (intercept)', yl: 'β (elasticity)', w: 280, h: 160, label: 'store intercepts against store elasticities, positive correlation' })}
<p class="terms">Dots: 12 stores · green line: E[β | α], the slope each intercept predicts</p>
<p>Here busy stores are less price-sensitive (ρ ≈ 0.9). With ᾱ = 5, β̄ = −1.2, σ<sub>α</sub> = 0.4, σ<sub>β</sub> = 0.2 and ρ = 0.6, a store with α = 5.4 is expected to have β = −1.2 + 0.6 × 0.5 × 0.4 = −1.08 before any of its price data arrive. Its noisy raw slope is pulled toward −1.08, not toward −1.2.</p>`,
yellow: `
${kt([['Variance', 'Spread of one parameter', 'σ²'], ['Covariance', 'How two parameters move together', 'ρ σ<sub>α</sub> σ<sub>β</sub>'], ['Correlation matrix R', '1s on the diagonal, ρ off it', 'cov2cor(Σ)'], ['Covariance matrix Σ', 'Variances on the diagonal, covariances off it', 'diag(σ) R diag(σ)'], ['Multivariate Normal', 'Joint Normal with mean vector and Σ', 'MASS::mvrnorm(n, mu, Sigma)'], ['Conditional mean', 'Best guess of β given α', 'μ<sub>β</sub> + (Σ<sub>12</sub> / Σ<sub>11</sub>)(α − μ<sub>α</sub>)']])}
<div class="eq">Σ = diag(σ) · R · diag(σ) = ( σ<sub>α</sub>², ρσ<sub>α</sub>σ<sub>β</sub> ; ρσ<sub>α</sub>σ<sub>β</sub>, σ<sub>β</sub>² )</div>
<p class="terms">σ = (σ<sub>α</sub>, σ<sub>β</sub>), the sds of intercepts and slopes · R = correlation matrix with off-diagonal ρ · diag(σ) = diagonal matrix of the sds</p>
${tbl(['', 'α', 'β'], [['α', '0.25 = 0.5²', '0.03 = 0.3 × 0.5 × 0.2'], ['β', '0.03', '0.04 = 0.2²']])}
<p class="terms">σ<sub>α</sub> = 0.5, σ<sub>β</sub> = 0.2, ρ = 0.3</p>
<p>From this Σ: var(α + β) = 0.25 + 0.04 + 2 × 0.03 = 0.35, and var(β | α) = 0.04 − 0.03² / 0.25 = 0.0364, so knowing α removes ρ² = 9% of the variance of β. The sign of ρ sets the direction in which a precise intercept pulls a noisy slope.</p>`,
orange: `
${kt([['LKJ(η) prior', 'Prior on whole correlation matrices', 'η = 1 flat; η > 1 favors ρ near 0; η < 1 favors extremes'], ['2 × 2 case', 'One correlation ρ', '(ρ + 1)/2 ~ Beta(η, η)'], ['Prior on sds', 'Positive, weakly informative', 'Exponential(λ), mean 1/λ; half-Normal(0, s)'], ['Cholesky factor L', 'Lower-triangular, R = L Lᵀ', 't(chol(R)) in R'], ['Non-centered parameterization', 'Sample z ~ Normal(0, 1), then transform', 'β = β̄ + diag(σ) L z']])}
<div class="eq">(α<sub>j</sub>, β<sub>j</sub>)ᵀ = (ᾱ, β̄)ᵀ + diag(σ) L z<sub>j</sub>,&nbsp;&nbsp; z<sub>j</sub> ~ Normal(0, I),&nbsp;&nbsp; R ~ LKJ(η)</div>
<p class="terms">z<sub>j</sub> = two independent standard Normal draws for store j · L = Cholesky factor of R · σ = sds of intercepts and slopes, each with an Exponential or half-Normal prior · η = LKJ concentration</p>
${xyPlot({ xr: [-1, 1], yr: [0, 1.2], xt: [-1, -0.5, 0, 0.5, 1], yt: [0, .5, 1], fns: [{ f: () => .5 }, { f: r => .75 * (1 - r * r), color: 'var(--green)' }, { f: r => 35 / 32 * (1 - r * r) ** 3, color: 'var(--water-ink)' }], xl: 'ρ', yl: 'density', w: 280, h: 160, label: 'LKJ prior densities of rho for eta 1, 2 and 4' })}
<p class="terms">Black: η = 1 (flat) · green: η = 2 · blue: η = 4</p>
<p>With ρ = 0.6, L = (1, 0; 0.6, 0.8). For z = (1, −0.5) and σ<sub>β</sub> = 0.5, a store’s slope offset is 0.5 × (0.6 × 1 + 0.8 × (−0.5)) = 0.1, so β<sub>j</sub> = −1.2 + 0.1 = −1.1. The sampler only sees z, which avoids the funnel when σ is small.</p>`,
green: `
${kt([['Confounded price', 'Unseen demand shocks move price and units', 'OLS elasticity biased toward 0'], ['Instrument Z', 'Moves price, reaches demand only through price', 'cost shifter, exchange rate, supplier cost'], ['Relevance', 'Z really moves P', 'first-stage F ≳ 10'], ['Exclusion', 'No path Z → Q except through P', 'argued, not tested'], ['Wald / IV estimate', 'Ratio of two effects of Z', 'cov(Z, Q) / cov(Z, P)'], ['2SLS', 'Stage 1: P on Z; stage 2: Q on fitted P', 'same number as the Wald ratio']])}
<div class="eq">ε<sub>IV</sub> = cov(Z, log Q) / cov(Z, log P) = γ / π</div>
<p class="terms">ε<sub>IV</sub> = IV price elasticity · Z = instrument (supplier cost) · Q = units · P = price · π = first-stage slope of log P on Z · γ = reduced-form slope of log Q on Z</p>
${dagSvg({ n: { Z: [25, 96], P: [95, 96], Q: [190, 96], U: [145, 22] }, e: [['Z', 'P'], ['P', 'Q'], ['U', 'P'], ['U', 'Q']], lat: ['U'], w: 220, h: 116 })}
<p class="terms">Z = supplier cost · P = price · Q = units · U = unobserved demand shocks (dashed)</p>
<p>A cost shock raises log price by π = 0.5 and lowers log units by γ = −1.0, so ε<sub>IV</sub> = −2. OLS on the same weeks might say −1.2. With unit cost 10, ε = −2 gives p* = 10 × 2 = 20; ε = −1.2 would give 60, and any ε between −1 and 0 says to keep raising the price forever.</p>`,
blue: `
${kt([['Back-door adjustment', 'Condition on observed common causes', 'C → P, C → S'], ['Front-door criterion', 'A mediator carries all of P’s effect, unconfounded from P', '(P → V) × (V → S | P)'], ['Natural experiment', 'An outside shock moves the treatment as if at random', 'strikes, tax changes, rule changes'], ['Difference-in-differences', 'Change in treated minus change in control', 'parallel trends'], ['Regression discontinuity', 'Jump in the outcome at a treatment cutoff', 'valid near the cutoff']])}
<div class="eq">DiD = (T<sub>after</sub> − T<sub>before</sub>) − (C<sub>after</sub> − C<sub>before</sub>),&nbsp;&nbsp; front door = a × b</div>
<p class="terms">T, C = mean outcome of treated and control groups · a = effect of P on the mediator V · b = effect of V on S, holding P fixed</p>
${tbl(['Group', 'Before', 'After', 'Change'], [['Price rise stores', '120', '113', '−7'], ['Other stores', '100', '105', '+5'], ['DiD', '', '', '−12']], 2)}
<p>The control stores say the treated stores would have gained 5 units anyway (forecast 125), so the price rise cost 12 units a week. For the front door: a promotion adds 120 visits and each visit adds 0.25 units, so 30 units. An RD at a R$ 500 loyalty cutoff compares customers spending R$ 490 with R$ 510.</p>`,
purple: `
${kt([['Dyad', 'An ordered pair: A → B is not B → A', 'gifts, referrals, trade, matches'], ['Sender (giving) effect g', 'How much a unit sends to everyone', 'row tendency'], ['Receiver effect r', 'How much a unit receives from everyone', 'column tendency'], ['Sender–receiver correlation', 'Do big senders also receive a lot?', 'corr(g<sub>i</sub>, r<sub>i</sub>)'], ['Dyad effect and reciprocity', 'Pair-specific flow; does it go both ways?', 'corr(d<sub>AB</sub>, d<sub>BA</sub>)'], ['Attack / defense ratings', 'Sports version: scoring and conceding effects', 'correlated varying effects']])}
<div class="eq">y<sub>A→B</sub> = μ + g<sub>A</sub> + r<sub>B</sub> + d<sub>AB</sub>,&nbsp;&nbsp; (g<sub>i</sub>, r<sub>i</sub>) ~ MVNormal(0, Σ<sub>gr</sub>),&nbsp;&nbsp; (d<sub>AB</sub>, d<sub>BA</sub>) ~ MVNormal(0, Σ<sub>d</sub>)</div>
<p class="terms">y = flow from A to B · μ = average flow · g = sender effect · r = receiver effect · d = dyad effect · Σ<sub>gr</sub> = 2 × 2 covariance of each unit’s (g, r) · Σ<sub>d</sub> = covariance with one shared variance and reciprocity correlation</p>
${tbl(['Sender \\ receiver', 'Store 1', 'Store 2', 'Store 3'], [['Store 1', '·', '14', '11'], ['Store 2', '9', '·', '7'], ['Store 3', '12', '8', '·']])}
<p>Store 1’s row mean (12.5) is above the grand mean (10.2): a big sender. With sd(g) = sd(r) = 1, corr(g, r) = 0.5, sd(d) = 1 and reciprocity 0.6, the two flows of a pair have covariance 2 × 0.5 + 0.6 = 1.6. Sports: goals of A vs B = μ + home + attack<sub>A</sub> − defense<sub>B</sub>, with attack and defense as one unit’s correlated pair.</p>`,
brown: `
${kt([['Gaussian process (GP)', 'Varying effects whose covariance depends on distance', 'continuous categories'], ['Squared-exponential kernel', 'Covariance decays smoothly with distance', 'K = η² exp(−ρ² D²)'], ['η²', 'Maximum covariance (at D = 0)', 'size of the effects'], ['ρ', 'Decay rate; 1/ρ is a length scale', 'brms: ρ² = 1 / (2 lscale²)'], ['Noise σ²', 'Independent part on the diagonal', 'K + σ² I'], ['GP forecast', 'Posterior mean at a new point', 'kᵀ (K + σ² I)⁻¹ y']])}
<div class="eq">k ~ MVNormal(0, K),&nbsp;&nbsp; K<sub>ij</sub> = η² exp(−ρ² D<sub>ij</sub>²) + δ<sub>ij</sub> σ²</div>
<p class="terms">k = vector of store (or week) effects · D<sub>ij</sub> = distance between i and j (km, weeks) · η² = maximum covariance · ρ = decay rate · δ<sub>ij</sub> = 1 if i = j, else 0 · σ² = independent noise</p>
${xyPlot({ xr: [0, 6], yr: [0, 1], xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, .5, 1], fns: [{ f: d => Math.exp(-.25 * d * d) }, { f: d => Math.exp(-d * d), color: 'var(--green)' }], xl: 'distance D', yl: 'K / η²', w: 280, h: 160, label: 'correlation decay for rho 0.5 and rho 1' })}
<p class="terms">Black: ρ = 0.5 · green: ρ = 1</p>
<p>With ρ = 0.5 per km, stores 2 km apart have correlation exp(−1) ≈ 0.37 and stores 4 km apart exp(−4) ≈ 0.02. Over weeks, the same kernel makes demand deviations smooth: next week’s forecast leans on the last few weeks, and forecasts far ahead fall back to the trend.</p>`,
black: `<p>The grading mixes every belt of this module, with and without R.</p><ul><li>10 questions at Level 2 and 3.</li><li>No hints.</li><li>8 correct earns the black belt, and every belt you have not earned yet.</li></ul>
<p><b>Same idea, other names.</b> Varying intercepts and slopes are random intercepts and random slopes in a mixed (multilevel, hierarchical) model, written <code>(1 + x | group)</code> in lme4 and brms; pooling both together through their correlation is a multivariate (correlated) random-effects prior. The covariance matrix of random effects is the G matrix in mixed-model texts. LKJ is the Lewandowski–Kurowicka–Joe prior; the non-centered parameterization is also called the Matt trick or the Cholesky (reparameterization) trick. Instrumental variables with two-stage least squares are the econometric IV/2SLS; the single-instrument ratio is the Wald estimator, and the result is a local average treatment effect (LATE). The front-door criterion is Pearl’s front-door adjustment. The dyad model with giving and receiving effects is the social relations model (round-robin design), close to the gravity model of trade and to Bradley–Terry / attack–defense rating models in sports. Gaussian processes over distance are kriging in spatial statistics; the squared-exponential kernel is also the RBF or Gaussian kernel, and with phylogenetic distances the same idea is phylogenetic generalized least squares (PGLS).</p>`
};

const CH14_BELTS = [
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#C9CDCB', section: '14.1 Varying slopes', skill: 'Varying intercepts and slopes', blurb: 'Store baselines and elasticities, pooled together.', gens: m14White, rgens: m14rWhite, boss: BOSS14.white, rnote: ['m <- lme4::lmer(log_q ~ log_p + (1 + log_p | store), data = d)', 'VarCorr(m)                                   # sds and correlation', 'fixef(m)["log_p"] + ranef(m)$store[, "log_p"]  # store elasticities', 'cor(a_hat, b_hat)                            # rough look at rho'] },
  { id: 'yellow', name: 'Yellow', color: '#F5C842', edge: '#C99A12', section: '14.1 The covariance matrix', skill: 'Covariance matrices', blurb: 'Σ = diag(σ) R diag(σ) and the multivariate Normal.', gens: m14Yellow, rgens: m14rYellow, boss: BOSS14.yellow, rnote: ['R <- matrix(c(1, rho, rho, 1), 2)', 'Sigma <- diag(s) %*% R %*% diag(s)', 'cov2cor(Sigma)', 'MASS::mvrnorm(50, mu, Sigma)', 't(w) %*% Sigma %*% w                         # variance of a weighted sum'] },
  { id: 'orange', name: 'Orange', color: '#F28C38', edge: '#C2620F', section: '14.2 Priors and parameterization for covariance', skill: 'LKJ priors and non-centered slopes', blurb: 'Priors on correlations and sds, Cholesky factors.', gens: m14Orange, rgens: m14rOrange, boss: BOSS14.orange, rnote: ['prior(lkj(2), class = cor)                   # brms', 'prior(exponential(1), class = sd)', 'L <- t(chol(R))                              # R = L %*% t(L)', 'offsets <- diag(s) %*% L %*% z                # non-centered'] },
  { id: 'green', name: 'Green', color: '#2E9E61', edge: '#1F7A4D', section: '14.3 Instrumental variables', skill: 'Instrumental variables', blurb: 'Cost shifters, 2SLS and unbiased elasticities.', gens: m14Green, rgens: m14rGreen, boss: BOSS14.green, rnote: ['s1 <- lm(log_p ~ cost, data = d)              # first stage', 's2 <- lm(log_q ~ fitted(s1), data = d)        # second stage', 'cov(d$cost, d$log_q) / cov(d$cost, d$log_p)   # Wald ratio', 'AER::ivreg(log_q ~ log_p | cost, data = d)     # correct standard errors'] },
  { id: 'blue', name: 'Blue', color: '#3B82F6', edge: '#2563C9', section: '14.3 Other causal designs', skill: 'Front door, DiD and RD', blurb: 'Which design identifies the effect?', gens: m14Blue, rgens: m14rBlue, boss: BOSS14.blue, rnote: ['lm(sales ~ treated * post, data = d)          # DiD: treated:post', 'coef(lm(v ~ x))["x"] * coef(lm(s ~ v + x))["v"]   # front door (linear)', 'lm(y ~ above * xc, data = d)                  # RD: coefficient on above', 'dagitty::adjustmentSets(g, "P", "S")'] },
  { id: 'purple', name: 'Purple', color: '#8B5CF6', edge: '#6B3FD6', section: '14.4 Correlated varying effects in dyads (social relations model)', skill: 'Dyad models', blurb: 'Senders, receivers, reciprocity and team ratings.', gens: m14Purple, rgens: m14rPurple, boss: BOSS14.purple, rnote: ['rowMeans(y, na.rm = TRUE) - mean(y, na.rm = TRUE)   # rough sender effects', 'colMeans(y, na.rm = TRUE) - mean(y, na.rm = TRUE)   # rough receiver effects', 'matrix(c(s^2, r * s^2, r * s^2, s^2), 2)      # dyad covariance', 'exp(mu + home + att[A] - def[B])               # expected goals'] },
  { id: 'brown', name: 'Brown', color: '#8A5A34', edge: '#64401F', section: '14.5 Gaussian processes', skill: 'Gaussian processes', blurb: 'Covariance that decays with distance and time.', gens: m14Brown, rgens: m14rBrown, boss: BOSS14.brown, rnote: ['D <- as.matrix(dist(xy))', 'K <- eta2 * exp(-rho2 * D^2) + diag(s2, nrow(D))', 'cov2cor(K)', 'k <- eta2 * exp(-rho2 * (t_new - t)^2); sum(k * solve(K, y))   # GP mean', 'brms::brm(y ~ gp(week), data = d)'] },
  { id: 'black', name: 'Black', color: '#1C1F24', edge: '#000000', section: 'Module exam', skill: 'Grading', blurb: '10 mixed questions. Pass with 8.', gens: [], rgens: [], exam: true },
];



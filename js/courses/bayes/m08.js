// ================= Module 8 · Interactions and Effect Modification =================
// running examples: terrain ruggedness × continent → log GDP; price elasticity by channel; tulips (water × shade); discount × temperature
const f1e = x => fx(x, 1);
const c8pct = x => `${x < 0 ? '−' : '+'}${fx(Math.abs(x), 1)}%`;
const c8se = (k, se) => { const z = k + .2 + .6 * Math.random(), d = +(z * se).toFixed(1); return { d, z: d / se, k }; };
const C8SE = ['Between 0 and 1 SE', 'Between 1 and 2 SE', 'Between 2 and 3 SE', 'Between 3 and 4 SE'];
const s8 = x => (x < 0 ? `− ${fr(-x, 3)}` : `+ ${fr(x, 3)}`);
// two groups with crossing lines: alpha, beta per group (index coding)
const GRP8 = () => { const a1 = rint(80, 95) / 100, a2 = rint(100, 115) / 100, b1 = rint(8, 25) / 100, b2 = -rint(8, 25) / 100; return { a1, a2, b1, b2 }; };
// price elasticity by channel (log-log): beta per channel
const EL8 = [[-2.1, -1.3], [-1.8, -0.9], [-2.4, -1.5], [-1.6, -0.7], [-2.8, -1.2]];
// tulips-style continuous interaction, predictors centered on −1, 0, 1
const TUL8 = () => ({ a: rint(30, 40) / 100, bw: rint(15, 25) / 100, bs: -rint(5, 15) / 100, bws: -rint(8, 16) / 100 });
const mu8 = (t, w, s) => t.a + t.bw * w + t.bs * s + t.bws * w * s;
const IE8 = [
  ['Yeast makes bread dough rise. Which variable most plausibly <b>modifies</b> the effect of yeast?', 'Dough temperature', ['Brand of the flour', 'Shape of the baking pan', 'Time of day it is baked']],
  ['A 20% discount lifts weekly sales. Which variable most plausibly modifies the size of the lift?', 'Whether the discount is advertised', ['The number printed on the receipt', 'The store manager’s first name', 'The year the store was opened']],
  ['Fertilizer increases tulip blooms. Which variable most plausibly modifies the effect of fertilizer?', 'Amount of water', ['Color of the pot', 'Age of the gardener', 'Time of the photo']],
  ['Gasoline makes a car go. Which variable most plausibly modifies the effect of gasoline?', 'Whether the spark plugs work', ['The color of the car’s paint', 'The number on the license plate', 'The station playing on the radio']],
  ['A price cut raises sales. Which variable most plausibly modifies the size of the effect?', 'Whether competitors match the cut', ['The number printed on the invoice', 'The font used on the shelf tags', 'The zip code of the head office']],
];

// ---------- White · 8.1 Interactions and effect modification ----------
const m8White = [
  cq(1, 'An <b>interaction</b> between x and z means…', 'The effect of x depends on the level of z', ['The level of x depends on the level of z', 'x and z both affect the outcome on their own', 'The effect of x is the same at every z'],
    'Ask: does the slope of x change when z changes?', 'Interaction = effect modification = heterogeneous effect: the slope of x is a function of z. Correlation between x and z is a different thing.'),
  cq(1, 'In the additive model μ = α + β x + γ A (A = 1 for Africa, 0 otherwise), the regression lines for the two groups are…', 'Same slope, different intercepts', ['Same intercept, different slopes', 'Different slopes and intercepts', 'Same slope and same intercept'],
    'Write μ for A = 0 and A = 1 and compare the coefficient on x.', 'A shifts the line up or down by γ, but the slope β is shared. To let the slope differ by group you need an interaction.'),
  { d: 1, f: () => { const a = rint(70, 110) / 100, b = rint(-20, 20) / 100 || .1, g = -rint(30, 70) / 100, x = pick([.2, .5, .8]), mu = a + b * x + g;
    return NUM({ q: `Additive model: μ = ${a} ${s8(b)} × x ${s8(g)} × A. What is μ for a country with A = 1 and x = ${x}? Round to 3 decimals.`, ans: mu, tol: .0006, fa: f3(mu),
      h: 'Plug in A = 1 and x.', s: [`${a} ${s8(b)} × ${x} ${s8(g)}.`], e: `<b>${f3(mu)}</b>. For A = 0 it is ${f3(mu - g)}: the gap is ${g} at every x.` }); } },
  { d: 1, f: () => { const [q, a, x] = pick(IE8); return MC({ q, a, x, h: 'Which variable changes <i>how much</i> the cause matters, rather than adding its own effect?', e: `${a}: the effect of the cause depends on it. That is an interaction.` }); } },
  tq(2, 'Splitting the data by group and fitting a separate regression to each is equivalent, in every respect, to one model with an interaction.', false,
    'Think about σ, priors, the group difference and model comparison.', 'False. Splitting cannot share information across groups (e.g. one σ), gives no direct posterior for the group difference, and leaves no single model to compare with the additive one using information criteria.'),
  cq(2, 'Which is <b>not</b> a reason to prefer one interaction model over splitting the data?', 'Splitting always biases the slopes', ['One model can share parameters such as σ across groups', 'One model gives the posterior of the slope difference directly', 'One model can be compared with the additive model using WAIC or PSIS-LOO'],
    'Three of these are real advantages of the joint model.', 'Splitting does not bias each slope. The problems are efficiency, direct uncertainty on the difference and model comparison.'),
  cq(3, 'A causal graph has R → G ← C (C = continent). Can the graph tell you whether C modifies the effect of R on G?', 'No, a DAG does not specify functional form', ['Yes, two arrows into G imply an interaction', 'Yes, a collider at G implies an interaction', 'Only if C also has an arrow into R'],
    'DAGs are nonparametric.', 'G = f(R, C) is compatible with additive or interactive forms. The functional form, interaction included, comes from science or data, not from the graph.'),
  { d: 3, f: () => { const o = GRP8(), xc = (o.a2 - o.a1) / (o.b1 - o.b2);
    return NUM({ q: `Group 1: μ = ${o.a1} ${s8(o.b1)} x. Group 2: μ = ${o.a2} ${s8(o.b2)} x. At what x do the two lines cross? Round to 2 decimals.`, ans: xc, tol: .006, fa: f2(xc),
      h: 'Set the two lines equal and solve for x.', s: [`${o.a1} ${s8(o.b1)} x = ${o.a2} ${s8(o.b2)} x.`, `x = (${o.a2} − ${o.a1}) / (${o.b1} − (${o.b2})).`], e: `<b>${f2(xc)}</b>. Below it group 2 is higher, above it group 1 is. Parallel lines never cross.` }); } },
];
// ---------- Module 8 · R track: complete the code, write it yourself, find the bug, read the output ----------
// least squares with covariance, so the answers match what lm() prints for the data shown
const r8_ols = (X, y) => {
  const k = X[0].length, n = X.length, A = Array.from({ length: k }, (_, i) => Array.from({ length: 2 * k }, (_, j) => j < k ? sum(X.map(r => r[i] * r[j])) : +(j - k === i)));
  for (let c = 0; c < k; c++) { let p = c; for (let r = c + 1; r < k; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]];
    const v = A[c][c]; A[c] = A[c].map(z => z / v); for (let r = 0; r < k; r++) if (r !== c) { const f = A[r][c]; A[r] = A[r].map((z, j) => z - f * A[c][j]); } }
  const inv = A.map(r => r.slice(k)), Xty = Array.from({ length: k }, (_, i) => sum(X.map((r, t) => r[i] * y[t]))), b = inv.map(r => sum(r.map((z, j) => z * Xty[j])));
  const rss = sum(y.map((v, t) => (v - sum(X[t].map((z, j) => z * b[j]))) ** 2)), s2 = rss / (n - k), my = sum(y) / n;
  return { b, cov: inv.map(r => r.map(z => z * s2)), rss, n, k, r2: 1 - rss / sum(y.map(v => (v - my) ** 2)), aic: n * (Math.log(2 * Math.PI) + Math.log(rss / n) + 1) + 2 * (k + 1) };
};
const r8_vec = v => `c(${v.join(', ')})`;
const r8_E = [.3, -.2, -.1, .2, -.3, .1, .2, -.2, .1];
// two groups (A, B), x = 1..4 in each: y = a_g + b_g x + noise
const r8_two = () => {
  const aA = rint(10, 30) / 10, bA = rint(4, 12) / 10, aB = aA + rint(5, 15) / 10 * pick([-1, 1]), bB = bA + rint(4, 9) / 10 * pick([-1, 1]), e = shuffle(r8_E).slice(0, 8);
  const x = [1, 2, 3, 4, 1, 2, 3, 4], g = ['A', 'A', 'A', 'A', 'B', 'B', 'B', 'B'], y = x.map((v, i) => +((g[i] === 'A' ? aA + bA * v : aB + bB * v) + e[i]).toFixed(1));
  const gB = g.map(z => +(z === 'B')), int = r8_ols(x.map((v, i) => [1, v, gB[i], v * gB[i]]), y), add = r8_ols(x.map((v, i) => [1, v, gB[i]]), y);
  const fit = h => r8_ols([0, 1, 2, 3].map(i => [1, x[h + i]]), y.slice(h, h + 4)).b;
  const [fA, fB] = [fit(0), fit(4)];
  return { x, g, y, int, add, aA: fA[0], bA: fA[1], aB: fB[0], bB: fB[1], data: `d <- data.frame(x = rep(1:4, 2), g = rep(c("A", "B"), each = 4),\n                y = ${r8_vec(y)})` };
};
// 3 × 3 grid of centered water (w) and shade (s): blooms = a + bw w + bs s + bws w s + noise
const r8_grid = () => {
  const a = rint(30, 40) / 100, bw = rint(15, 25) / 100, bs = -rint(5, 15) / 100, bws = -rint(8, 16) / 100, e = shuffle(r8_E).map(v => v / 10);
  const w = [-1, 0, 1, -1, 0, 1, -1, 0, 1], s = [-1, -1, -1, 0, 0, 0, 1, 1, 1], y = w.map((v, i) => +(a + bw * v + bs * s[i] + bws * v * s[i] + e[i]).toFixed(2));
  const m = r8_ols(w.map((v, i) => [1, v, s[i], v * s[i]]), y);
  return { w, s, y, m, b: m.b, data: `d <- expand.grid(w = -1:1, s = -1:1)        # water and shade, centered\nd$blooms <- ${r8_vec(y)}` };
};
// log-log demand by channel: q = exp(a_c) p^e_c, rounded to whole units
const r8_chan = () => {
  const e1 = -rint(18, 26) / 10, e2 = -rint(8, 14) / 10, p = [8, 10, 12, 14], nz = shuffle([.03, -.02, .01, -.03, .02, -.01, .02, -.02]);
  const q = [...p.map((v, i) => Math.round(Math.exp(8 + e1 * Math.log(v) + nz[i]))), ...p.map((v, i) => Math.round(Math.exp(7 + e2 * Math.log(v) + nz[i + 4])))];
  const fit = h => r8_ols(p.map(v => [1, Math.log(v)]), q.slice(h, h + 4).map(Math.log)).b[1];
  return { p, q, eOn: fit(0), eSt: fit(4), data: `d <- data.frame(ch = rep(c("online", "store"), each = 4), p = rep(${r8_vec(p)}, 2),\n                q = ${r8_vec(q)})` };
};
const r8_logit = x => 1 / (1 + Math.exp(-x)), r8_qlogis = p => Math.log(p / (1 - p));
const r8_noPaste = 'Pasting the code as it is does not run: m is never fitted.';

// ---------- White · interactions and effect modification ----------
const m8rWhite = [
  { d: 1, f: () => { const o = r8_two();
    return NUM({ q: 'Complete the code. What is the slope of <code>x</code> for group B? Round to 2 decimals.', v: code(o.data, '# TODO: fit m so that the slope of x can differ by group (baseline A)', 'b <- coef(m)', 'b["x"] + b["x:gB"]'), ans: o.bB, tol: .006, fa: f2(o.bB),
      h: 'The model needs main effects plus their product.', s: ['m <- lm(y ~ x ____ g, data = d)', SOL(o.data, 'm <- lm(y ~ x * g, data = d)', 'b <- coef(m)', 'b["x"] + b["x:gB"]')], e: `<b>${f2(o.bB)}</b>: baseline slope plus the slope shift for B, the same as fitting group B alone.` }); } },
  { d: 1, f: () => { const o = r8_two(), v = o.add.b[2];
    return NUM({ q: 'Complete the code with the model that forces <b>parallel</b> lines. What does the last line print? Round to 2 decimals.', v: code(o.data, '# TODO: fit m with one common slope and a separate intercept per group', 'coef(m)["gB"]'), ans: v, tol: .006, fa: f2(v),
      h: 'Parallel lines: a group shift, no product term.', s: ['m <- lm(y ~ x ____ g, data = d)', SOL(o.data, 'm <- lm(y ~ x + g, data = d)', 'coef(m)["gB"]')], e: `<b>${f2(v)}</b>: the vertical gap between the parallel lines, the same at every x.` }); } },
  { d: 2, f: () => { const o = r8_two(), xc = (o.aB - o.aA) / (o.bA - o.bB);
    return NUM({ q: 'Fit one regression per group, then find where the two lines cross. What does the last line print? Round to 2 decimals.', v: code(o.data, '# TODO: mA = regression of y on x for group A only', '# TODO: mB = the same for group B', 'unname((coef(mB)[1] - coef(mA)[1]) / (coef(mA)[2] - coef(mB)[2]))'), ans: xc, tol: .006, fa: f2(xc),
      h: 'Subset the rows by g inside lm().', s: ['mA <- lm(y ~ x, data = d[d$g == "A", ])', SOL(o.data, 'mA <- lm(y ~ x, data = d[d$g == "A", ])', 'mB <- lm(y ~ x, data = d[d$g == "B", ])', 'unname((coef(mB)[1] - coef(mA)[1]) / (coef(mA)[2] - coef(mB)[2]))')], e: `<b>${f2(xc)}</b>: set a<sub>A</sub> + b<sub>A</sub>x = a<sub>B</sub> + b<sub>B</sub>x and solve for x.` }); } },
  { d: 2, f: () => { const o = r8_two(), v = o.add.aic - o.int.aic;
    return NUM({ q: 'Fit both models and compare them. What does the last line print? Round to 1 decimal.', v: code(o.data, '# TODO: m_add = parallel lines; m_int = slope differs by group', 'AIC(m_add) - AIC(m_int)'), ans: v, tol: .06, fa: f1e(v),
      h: 'AIC is lower for the model expected to predict better.', s: ['m_add <- lm(y ~ x + g, data = d); m_int <- lm(y ~ ____, data = d)', SOL(o.data, 'm_add <- lm(y ~ x + g, data = d)', 'm_int <- lm(y ~ x * g, data = d)', 'AIC(m_add) - AIC(m_int)')], e: `<b>${f1e(v)}</b>. ${v > 0 ? 'Positive: the interaction model is expected to predict better.' : 'Negative: the extra slope does not pay for itself.'}` }); } },
  { d: 2, f: () => { const o = r8_two(), v = o.int.r2 - o.add.r2;
    return NUM({ q: 'Write the code yourself: how much larger is the in-sample R² of the interaction model than that of the additive model? Round to 3 decimals.', v: code(o.data), ans: v, tol: .0006, fa: f3(v),
      h: 'summary(m)$r.squared gives R².', s: ['Fit lm(y ~ x + g) and lm(y ~ x * g), then subtract their r.squared.', SOL(o.data, 'r2 <- function(m) summary(m)$r.squared', 'r2(lm(y ~ x * g, data = d)) - r2(lm(y ~ x + g, data = d))')], e: `<b>${f3(v)}</b>. In-sample R² can only go up when you add a term; it says nothing about out-of-sample prediction.` }); } },
  { d: 3, f: () => { const o = r8_two(), v = o.aB + o.bB * 5;
    return NUM({ q: 'Write the code yourself: with the interaction model, what is the predicted y for group B at x = 5? Round to 2 decimals.', v: code(o.data), ans: v, tol: .006, fa: f2(v),
      h: 'Fit lm(y ~ x * g) and use predict() with a one-row data frame.', s: ['predict(m, data.frame(x = 5, g = ____))', SOL(o.data, 'm <- lm(y ~ x * g, data = d)', 'predict(m, data.frame(x = 5, g = "B"))')], e: `<b>${f2(v)}</b>: group B’s own line, extended one step beyond the data.` }); } },
  { d: 3, f: () => { const o = r8_two(), wrong = o.int.b[3];
    return NUM({ q: 'The goal is the slope of <code>x</code> for group B, but the code prints a different quantity. What should the correct value be? Round to 2 decimals.', v: code(o.data, 'm <- lm(y ~ x * g, data = d)', 'coef(m)["x:gB"]', `#>  x:gB`, `#> ${fr(wrong, 4)}`), ans: o.bB, tol: .006, fa: f2(o.bB),
      h: 'x:gB is a difference between slopes, not a slope.', s: ['Add the baseline slope to it.', SOL(o.data, 'm <- lm(y ~ x * g, data = d)', 'coef(m)["x"] + coef(m)["x:gB"]')], e: `<b>${f2(o.bB)}</b> = slope of A (${f2(o.bA)}) + shift (${f2(wrong)}).` }); } },
  { d: 1, f: () => { const a = rint(100, 140), bp = -rint(4, 9), bm = rint(5, 20), bi = rint(1, 4), v = bp + bi;
    return NUM({ q: 'Read the output of a model fitted on data you don’t have. What is the slope of price in promo weeks (promo = 1)?', v: code('m <- lm(sales ~ price * promo, data = weekly)', 'coef(m)', '#> (Intercept)       price       promo price:promo', `#>  ${a}  ${bp}  ${bm}  ${bi}`), ans: v,
      h: 'With promo = 1, collect every term multiplied by price.', s: ['price + price:promo.', SOL(`${bp} + ${bi}`)], e: `<b>${v}</b> units per R$ 1: promo weeks are less price-sensitive.` }); } },
  { d: 2, f: () => { const A1 = rint(1200, 1300) / 10, dl = rint(10, 80) / 10, w = 1 / (1 + Math.exp(-dl / 2));
    return NUM({ q: 'Read the output. What is the Akaike weight of the interaction model? Round to 2 decimals.', v: code('AIC(m_add, m_int)', '#>       df   AIC', `#> m_add  4 ${fx(A1 + dl, 1)}`, `#> m_int  5 ${fx(A1, 1)}`), ans: w, tol: .006, fa: f2(w),
      h: 'w = exp(−Δ/2) / Σ exp(−Δ/2), with Δ = AIC − min(AIC).', s: [`Δ for m_add = ${fx(dl, 1)}.`, SOL(`aic <- c(${fx(A1 + dl, 1)}, ${fx(A1, 1)})`, 'w <- exp(-(aic - min(aic)) / 2)', 'w[2] / sum(w)')], e: `<b>${f2(w)}</b>.` }); } },
  { d: 1, f: () => RMC({ q: 'Which call lets the home advantage change with arena altitude?', a: 'lm(margin ~ home * altitude, data = d)', x: ['lm(margin ~ home + altitude, data = d)', 'lm(margin ~ home:altitude, data = d)', 'lm(margin ~ I(home + altitude), data = d)'],
      h: 'You need both main effects and the product.', e: '<code>home * altitude</code> expands to <code>home + altitude + home:altitude</code>.' }) },
];

// ---------- Yellow · index and dummy coding ----------

// ---------- Yellow · 8.1 Categorical moderators: index and dummy coding ----------
const m8Yellow = [
  { d: 1, f: () => { const o = GRP8(), x = pick([-.1, .1, .2, .3]), mu = o.a1 + o.b1 * x;
    return NUM({ q: `Index model: μ<sub>i</sub> = α[g<sub>i</sub>] + β[g<sub>i</sub>](x<sub>i</sub> − x̄), with α[1] = ${o.a1}, β[1] = ${o.b1}, α[2] = ${o.a2}, β[2] = ${o.b2}. What is μ for group 1 at x − x̄ = ${x}? Round to 3 decimals.`, ans: mu, tol: .0006, fa: f3(mu),
      h: 'Use only group 1’s intercept and slope.', s: [`${o.a1} ${s8(o.b1)} × ${x}.`], e: `<b>${f3(mu)}</b>.` }); } },
  { d: 1, f: () => { const b = rint(-20, -5) / 100, dl = rint(10, 40) / 100;
    return NUM({ q: `Dummy form: μ = α + γA + βx + δ(A × x), with β = ${b} and δ = ${dl}. What is the slope of x for the group with A = 1?`, ans: b + dl, tol: .0006, fa: fr(b + dl, 3),
      h: 'Collect every term multiplied by x when A = 1.', s: [`β + δ = ${b} + ${dl}.`], e: `<b>${fr(b + dl, 3)}</b>. For A = 0 the slope is just ${b}.` }); } },
  cq(1, 'Why is index coding (one α and one β per group) often preferred to dummy coding for an interaction?', 'Every group’s slope gets the same prior', ['It always fits the data better than dummies', 'It needs fewer parameters per group', 'It removes the need for slope priors'],
    'In dummy form the non-baseline slope is β + δ: two parameters.', 'With a dummy, the non-baseline slope carries the uncertainty of both β and δ. Index coding treats the groups symmetrically; both parameterizations fit the same lines.'),
  { d: 2, f: () => { const o = GRP8(), dl = o.b1 - o.b2;
    return NUM({ q: `Index model: β[1] = ${o.b1} (A = 1) and β[2] = ${o.b2} (A = 0). In the equivalent dummy form μ = α + γA + βx + δ(A × x), what is δ?`, ans: dl, tol: .0006, fa: fr(dl, 3),
      h: 'δ is how much the slope changes when A goes from 0 to 1.', s: [`δ = β[1] − β[2] = ${o.b1} − (${o.b2}).`], e: `<b>${fr(dl, 3)}</b>. The dummy coefficient is a <i>difference</i> of slopes.` }); } },
  tq(2, 'In μ = α + γA + βx + δ(A × x), δ is the slope of x for the group with A = 1.', false,
    'What is the full slope when A = 1?', 'False. The slope for A = 1 is β + δ. δ is the difference between the two slopes.'),
  { d: 2, f: () => { const [b1, b2] = pick(EL8), pp = pick([2, 3]), a = `About ${c8pct(b1 * pp)}`;
    return MC({ q: `log(sales) = α[c] + β[c] log(price), with elasticity β[online] = ${b1} and β[store] = ${b2}. Approximately how much do <b>online</b> sales change after a ${pp}% price increase?`, a, x: [...new Set([b2 * pp, -b1 * pp, b1, (b1 - b2) * pp].map(v => `About ${c8pct(v)}`))].filter(t => t !== a).slice(0, 3),
      h: 'In a log-log model the slope is an elasticity: %Δsales ≈ β × %Δprice for small price moves.', s: [`Use the online elasticity, ${b1}, and multiply by ${pp}.`],
      e: `<b>${a}</b>: ${b1} × ${pp}%. In the store it would be about ${c8pct(b2 * pp)}: same price move, different response by channel. The approximation works because the move is small; for large moves use price ratio<sup>β</sup> (the R track).` }); } },
  cq(3, 'You center x at its sample mean before fitting μ = α[g] + β[g](x − x̄). Compared with using raw x, this changes…', 'Only the meaning of the intercepts', ['Only the values of the slopes', 'Which group has the larger slope', 'Nothing, not even the intercepts'],
    'Shifting x moves where "x = 0" sits, not how steep the lines are.', 'Centering only moves the reference point. It makes intercepts interpretable and their priors easier to set.'),
  { d: 3, f: () => { const sb = pick([.2, .25, .3, .5]), sd = pick([.2, .25, .3, .5]), a = 'Wider than the A = 0 slope’s prior';
    return MC({ q: `Dummy form μ = α + γA + βx + δ(A × x), with priors β ~ Normal(0, ${sb}) and δ ~ Normal(0, ${sd}), independent. The A = 0 group’s slope is β; the A = 1 group’s slope is β + δ. How does the prior on the A = 1 slope compare?`, a, x: ['The same as the A = 0 slope’s prior', 'Narrower than the A = 0 slope’s prior', 'Wider only when δ’s prior is wider than β’s'],
      h: 'For independent terms, variances add: var(β + δ) = var(β) + var(δ).', s: [`var(β + δ) = ${sb}² + ${sd}², which is larger than ${sb}² for any δ prior.`],
      e: `<b>${a}</b>: its sd is √(${sb}² + ${sd}²), above ${sb} for any δ prior. Dummy coding quietly makes the A = 1 group more uncertain a priori. Index coding (one slope per group, same prior) avoids this asymmetry.` }); } },
];
const m8rYellow = [
  { d: 1, f: () => { const o = r8_two();
    return NUM({ q: 'Complete the code with <b>index coding</b>: one intercept and one slope per group, no global intercept. What does the last line print? Round to 2 decimals.', v: code(o.data, '# TODO: fit m with index coding', 'coef(m)["gB:x"]'), ans: o.bB, tol: .006, fa: f2(o.bB),
      h: 'Drop the global intercept with 0 +, then give x one slope per level of g.', s: ['m <- lm(y ~ 0 + g + ____, data = d)', SOL(o.data, 'm <- lm(y ~ 0 + g + g:x, data = d)', 'coef(m)["gB:x"]')], e: `<b>${f2(o.bB)}</b>: in index coding each coefficient is a group’s own slope.` }); } },
  { d: 1, f: () => { const o = r8_two(), v = o.bB - o.bA;
    return NUM({ q: 'Complete the code: compute the dummy-coded interaction δ from the index-coded slopes. What does it print? Round to 2 decimals.', v: code(o.data, 'm <- lm(y ~ 0 + g + g:x, data = d)', 'b <- coef(m)', '# TODO: delta = how much the slope changes from A to B', 'delta'), ans: v, tol: .006, fa: f2(v),
      h: 'δ is a difference of slopes.', s: ['delta <- b["gB:x"] - ____', SOL(o.data, 'm <- lm(y ~ 0 + g + g:x, data = d)', 'b <- coef(m)', 'delta <- b["gB:x"] - b["gA:x"]', 'delta')], e: `<b>${f2(v)}</b>, the same number as x:gB in lm(y ~ x * g).` }); } },
  { d: 2, f: () => { const o = r8_two(), v = o.aA + o.bA * 2.5;
    return NUM({ q: 'Complete the code: center x at its overall mean, then refit with index coding. What does the last line print? Round to 2 decimals.', v: code(o.data, '# TODO: create d$x_c, x centered at its mean', '# TODO: refit m with index coding on x_c', 'coef(m)["gA"]'), ans: v, tol: .006, fa: f2(v),
      h: 'After centering, each intercept is the group’s expected y at the average x.', s: ['d$x_c <- d$x - mean(d$x); m <- lm(y ~ 0 + g + g:x_c, data = d)', SOL(o.data, 'd$x_c <- d$x - mean(d$x)', 'm <- lm(y ~ 0 + g + g:x_c, data = d)', 'coef(m)["gA"]')], e: `<b>${f2(v)}</b> = a<sub>A</sub> + b<sub>A</sub> × 2.5. Centering moved the intercept, not the slope.` }); } },
  { d: 2, f: () => { const o = r8_chan();
    return NUM({ q: 'Complete the code: one intercept and one price elasticity per channel (log-log, index coding). What is the online elasticity? Round to 2 decimals.', v: code(o.data, '# TODO: fit m: log(q) on log(p), one intercept and one slope per channel', 'coef(m)["chonline:log(p)"]'), ans: o.eOn, tol: .006, fa: f2(o.eOn),
      h: 'In a log-log model the slope is the elasticity.', s: ['m <- lm(log(q) ~ 0 + ch + ____, data = d)', SOL(o.data, 'm <- lm(log(q) ~ 0 + ch + ch:log(p), data = d)', 'coef(m)["chonline:log(p)"]')], e: `<b>${f2(o.eOn)}</b>: a 1% price rise cuts online units by about ${fr(-o.eOn, 2)}%.` }); } },
  { d: 2, f: () => { const o = r8_chan(), v = 100 * (1.1 ** o.eOn - 1);
    return NUM({ q: 'Write the code yourself: estimate the online elasticity from <code>d</code>, then the % change in online units after a 10% price increase. Round to 1 decimal (negative for a drop).', v: code(o.data), ans: v, tol: .06, fa: f1e(v),
      h: 'Units scale with price<sup>ε</sup>, ε = elasticity.', s: ['e <- coef(m)["chonline:log(p)"]; 100 * (1.1^e - 1)', SOL(o.data, 'm <- lm(log(q) ~ 0 + ch + ch:log(p), data = d)', 'e <- coef(m)["chonline:log(p)"]', '100 * (1.1^e - 1)')], e: `<b>${f1e(v)}%</b>.` }); } },
  { d: 3, f: () => { const sl = [rint(4, 9) / 10, rint(10, 15) / 10, rint(16, 22) / 10], it = [rint(10, 20) / 10, rint(5, 15) / 10, rint(0, 10) / 10], e = shuffle(r8_E).concat([.1, -.1, 0]);
    const x = [1, 2, 3, 4], y = [0, 1, 2].flatMap(k => x.map((v, i) => +(it[k] + sl[k] * v + e[k * 4 + i]).toFixed(1))), fit = k => r8_ols(x.map(v => [1, v]), y.slice(4 * k, 4 * k + 4)).b[1], v = fit(2) - fit(0);
    const data = `d <- data.frame(x = rep(1:4, 3), g = rep(c("A", "B", "C"), each = 4),\n                y = ${r8_vec(y)})`;
    return NUM({ q: 'Three groups. Write the code yourself: with index coding, how much steeper is group C’s slope than group A’s? Round to 2 decimals.', v: code(data), ans: v, tol: .006, fa: f2(v),
      h: 'Fit lm(y ~ 0 + g + g:x) and subtract the two slope coefficients.', s: ['coef(m)["gC:x"] - coef(m)["____"]', SOL(data, 'm <- lm(y ~ 0 + g + g:x, data = d)', 'coef(m)["gC:x"] - coef(m)["gA:x"]')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 3, f: () => { const o = r8_two(), wrong = o.add.b[1];
    return NUM({ q: 'The goal is group B’s own slope with index coding, but this model forces one slope for both groups. What should the answer be? Round to 2 decimals.', v: code(o.data, 'm <- lm(y ~ 0 + g + x, data = d)', 'coef(m)["x"]', '#>    x', `#> ${fr(wrong, 4)}`), ans: o.bB, tol: .006, fa: f2(o.bB),
      h: '0 + g + x gives one intercept per group but a single shared slope.', s: ['Replace x by g:x.', SOL(o.data, 'm <- lm(y ~ 0 + g + g:x, data = d)', 'coef(m)["gB:x"]')], e: `<b>${f2(o.bB)}</b>, not the pooled ${f2(wrong)}.` }); } },
  { d: 1, f: () => { const es = -rint(8, 14) / 10, eo = -rint(18, 26) / 10, v = 100 * (0.95 ** es - 1);
    return NUM({ q: 'Read the output. By what % do <b>store</b> units change after a 5% price cut? Round to 1 decimal.', v: code('m <- lm(log(q) ~ 0 + ch + ch:log(p), data = sales)', 'coef(m)', '#>        chonline         chstore chonline:log(p)  chstore:log(p)', `#>            8.02            7.01  ${fx(eo, 2)}  ${fx(es, 2)}`), ans: v, tol: .06, fa: f1e(v),
      h: 'Use the store slope: units scale with 0.95<sup>ε</sup>.', s: [`0.95^(${fx(es, 2)}).`, SOL(`100 * (0.95^(${fx(es, 2)}) - 1)`)], e: `<b>${f1e(v)}%</b>.` }); } },
  { d: 1, f: () => RMC({ q: 'Which call gives exactly one intercept and one slope per group (index coding)?', a: 'lm(y ~ 0 + g + g:x, data = d)', x: ['lm(y ~ 0 + g + x, data = d)', 'lm(y ~ g + g:x, data = d)', 'lm(y ~ 0 + g:x, data = d)'],
      h: '0 + removes the global intercept; g:x gives a slope per level.', e: 'The others keep a shared slope, keep a baseline intercept, or drop the group intercepts.' }) },
];

// ---------- Orange · slope contrasts and model comparison ----------
const r8_draws = () => { const b1 = Array.from({ length: 8 }, () => rint(5, 30) / 100), b2 = Array.from({ length: 8 }, () => rint(0, 25) / 100); b2[0] = +(b1[0] + .05).toFixed(2); b1[1] = +(b2[1] + .08).toFixed(2); return { b1, b2 }; };

// ---------- Orange · 8.1 Slope contrasts and comparing interaction models ----------
const m8Orange = [
  cq(1, 'To decide whether the slope of x differs between two groups, look at…', 'The posterior of β[1] − β[2]', ['Whether each interval excludes 0', 'Whether the two intervals overlap', 'The ratio of the posterior means'],
    'The question is about a difference, so compute the difference.', 'Compute the contrast draw by draw. Overlapping intervals or "one significant, one not" are not tests of a difference.'),
  { d: 1, f: () => { const o = GRP8();
    return NUM({ q: `Posterior means: β[Africa] = ${o.b1}, β[other] = ${o.b2}. What is the posterior mean of the contrast β[Africa] − β[other]?`, ans: o.b1 - o.b2, tol: .0006, fa: fr(o.b1 - o.b2, 3),
      h: 'The mean of a difference is the difference of the means.', s: [`${o.b1} − (${o.b2}).`], e: `<b>${fr(o.b1 - o.b2, 3)}</b>.` }); } },
  tq(2, 'If the 89% intervals of β[1] and β[2] overlap, the two slopes are not credibly different.', false,
    'The interval of a difference is not built from two separate intervals.', 'False. Two intervals can overlap while the interval of β[1] − β[2] excludes 0. Always compute the contrast.'),
  { d: 2, f: () => { const [s2, s1] = shuffle([.03, .04, .05, .06]).slice(0, 2).sort((u, v) => u - v), a = `√(${s1}² + ${s2}²)`;
    return MC({ q: `Posterior sd of β[1] is ${s1} and of β[2] is ${s2}, and the two are uncorrelated. Which expression gives the posterior sd of the contrast β[1] − β[2]?`, a, x: [`√(${s1}² − ${s2}²)`, `√(${s1}² + ${s2}² − 2 × ${s1} × ${s2})`, `${s1}² + ${s2}²`],
      h: 'Variances, not sds, combine. For uncorrelated quantities, var(X − Y) = var(X) + var(Y).', s: ['Subtracting the parameters does not subtract their uncertainty.'],
      e: `<b>${a}</b>, larger than either sd alone. The minus sign in the contrast does not carry into the variance; a −2 × cov term would appear only if the two were correlated. Without the square root you would have a variance, not an sd.` }); } },
  { d: 2, f: () => { const v = Array.from({ length: 10 }, () => rint(-8, 30) / 100), k = v.filter(x => x > 0).length;
    return NUM({ q: `Ten posterior draws of β[1] − β[2]: ${v.join(', ')}. What share of the posterior is above 0?`, ans: k / 10, tol: .001, fa: fr(k / 10, 1),
      h: 'Count the positive draws, divide by 10.', s: [`${k} positive draws.`], e: `<b>${fr(k / 10, 1)}</b>.` }); } },
  { d: 2, f: () => { const dlt = rint(10, 80) / 10, up = Math.random() < .5, a = up ? 'Move closer to 1' : 'Move closer to 0.5';
    return MC({ q: `The interaction model has WAIC ${dlt} lower than the additive model. If the gap were ${up ? `twice as large (${fr(2 * dlt, 1)})` : `half as large (${fr(dlt / 2, 2)})`}, the interaction model’s Akaike weight between the two would…`, a, x: [up ? 'Move closer to 0.5' : 'Move closer to 1', 'Stay exactly the same', 'Exactly double'],
      h: 'w = 1 / (1 + exp(−Δ/2)), where Δ = WAIC gap to the worse model. What is w at Δ = 0, and as Δ grows?', s: ['At Δ = 0 the two models split the weight 0.5 / 0.5; as Δ grows, exp(−Δ/2) shrinks toward 0 and w approaches 1.'],
      e: `<b>${a}</b>. The weight rises with the WAIC gap, from 0.5 at Δ = 0 toward 1, but not in proportion: it can never exceed 1, so doubling Δ cannot double it.` }); } },
  cq(3, 'The interaction model wins on WAIC, but one small, very rugged country has Pareto k = 0.9 and pulls the African slope up. Best next step?', 'Refit with a Student-t likelihood and recheck', ['Delete the country and report the new slopes', 'Drop the interaction because of the warning', 'Ignore it, since WAIC already handles outliers'],
    'Keep the point, but limit its pull.', 'A robust (thick-tailed) likelihood keeps the observation and reduces its leverage. If the contrast holds, the interaction is not driven by one case.'),
  { d: 3, f: () => { const n = pick([100, 144, 169, 225]), sd = pick([.4, .5, .6]), se = Math.sqrt(n) * sd, o = c8se(pick([0, 1, 2, 3]), se), a = C8SE[o.k];
    return MC({ q: `ΔWAIC between additive and interaction models is ${o.d}. There are ${n} observations and the pointwise WAIC differences have sd ${sd}. How many standard errors is ΔWAIC?`, a, x: C8SE.filter(t => t !== a),
      h: 'SE of the difference = √n × sd of the pointwise differences, where n = observations.', s: [`SE = √${n} × ${sd} = ${fr(se, 2)}. Compare ${o.d} with 1, 2 and 3 times that.`],
      e: `<b>${a}</b>: ${o.d} / ${fr(se, 2)} ≈ ${f1e(o.z)}. ${o.z < 2 ? 'Within about 2 SE of zero: the data do not clearly favor one model.' : 'More than 2 SE: a fairly clear preference for the better model.'}` }); } },
];
const m8rOrange = [
  { d: 1, f: () => { const o = r8_draws(), v = o.b1.filter((z, i) => z - o.b2[i] > 0).length / 8;
    return NUM({ q: 'Eight posterior draws of two slopes. Complete the code: what share of draws has slope 1 above slope 2?', v: code(`b1 <- ${r8_vec(o.b1)}`, `b2 <- ${r8_vec(o.b2)}`, '# TODO: diff = the contrast, draw by draw', 'mean(diff > 0)'), ans: v, tol: .001, fa: fr(v, 3),
      h: 'Subtract element by element.', s: ['diff <- b1 - b2', SOL(`b1 <- ${r8_vec(o.b1)}`, `b2 <- ${r8_vec(o.b2)}`, 'diff <- b1 - b2', 'mean(diff > 0)')], e: `<b>${fr(v, 3)}</b> ≈ Pr(slope 1 > slope 2).` }); } },
  { d: 1, f: () => { const v1 = pick([.0016, .0025, .0036]), v2 = pick([.0016, .0025]), c = pick([-.0006, .0004, .0008]), se = Math.sqrt(v1 + v2 - 2 * c);
    return NUM({ q: 'Complete the code: the standard error of the slope contrast. Round to 3 decimals.', v: code(`V <- matrix(c(${v1}, ${c}, ${c}, ${v2}), 2, dimnames = list(c("bA", "bB"), c("bA", "bB")))`, '# TODO: se of bA - bB from V', 'se'), ans: se, tol: .0006, fa: f3(se),
      h: 'var(a − b) = var(a) + var(b) − 2 cov(a, b).', s: ['se <- sqrt(V["bA","bA"] + V["bB","bB"] - 2 * ____)', SOL(`V <- matrix(c(${v1}, ${c}, ${c}, ${v2}), 2, dimnames = list(c("bA", "bB"), c("bA", "bB")))`, 'se <- sqrt(V["bA", "bA"] + V["bB", "bB"] - 2 * V["bA", "bB"])', 'se')], e: `<b>${f3(se)}</b>.` }); } },
  { d: 2, f: () => { const bA = rint(10, 25) / 100, bB = -rint(5, 20) / 100, v1 = pick([.0016, .0025]), v2 = pick([.0016, .0025]), c = pick([0, .0004]), est = bA - bB, se = Math.sqrt(v1 + v2 - 2 * c), lo = est - 1.598193 * se;
    return NUM({ q: 'Complete the two lines: the lower end of the 89% interval of bA − bB (Normal approximation). Round to 3 decimals.', v: code(`b <- c(bA = ${bA}, bB = ${bB})`, `V <- matrix(c(${v1}, ${c}, ${c}, ${v2}), 2)`, '# TODO: est = the contrast', '# TODO: se = its standard error', 'est - qnorm(0.945) * se'), ans: lo, tol: .0006, fa: f3(lo),
      h: 'qnorm(0.945) ≈ 1.598 leaves 5.5% in each tail.', s: ['est <- b["bA"] - b["bB"]; se <- sqrt(V[1,1] + V[2,2] - 2 * V[1,2])', SOL(`b <- c(bA = ${bA}, bB = ${bB})`, `V <- matrix(c(${v1}, ${c}, ${c}, ${v2}), 2)`, 'est <- b["bA"] - b["bB"]', 'se <- sqrt(V[1, 1] + V[2, 2] - 2 * V[1, 2])', 'est - qnorm(0.945) * se')], e: `<b>${f3(lo)}</b>. ${lo > 0 ? 'Above 0: the slopes credibly differ.' : 'Below 0: the interval includes no difference.'}` }); } },
  { d: 2, f: () => { const A = rint(2300, 2500) / 10, dl = rint(10, 80) / 10, A2 = A + rint(80, 160) / 10, ws = [Math.exp(-dl / 2), 1, Math.exp(-(A2 - A) / 2)], w = 1 / sum(ws);
    return NUM({ q: 'Complete the code: the Akaike weight of the interaction model among three models. Round to 2 decimals.', v: code(`waic <- c(add = ${fx(A + dl, 1)}, int = ${fx(A, 1)}, int3 = ${fx(A2, 1)})`, '# TODO: w = Akaike weights (they sum to 1)', 'round(w["int"], 2)'), ans: +w.toFixed(2), tol: .006, fa: f2(w),
      h: 'Weights use differences to the best model.', s: ['w <- exp(-0.5 * (waic - min(waic))); w <- w / sum(w)', SOL(`waic <- c(add = ${fx(A + dl, 1)}, int = ${fx(A, 1)}, int3 = ${fx(A2, 1)})`, 'w <- exp(-0.5 * (waic - min(waic)))', 'w <- w / sum(w)', 'round(w["int"], 2)')], e: `<b>${f2(w)}</b>.` }); } },
  { d: 2, f: () => { const o = r8_two(), se = Math.sqrt(o.int.cov[3][3]);
    return NUM({ q: 'Write the code yourself: fit the dummy-coded interaction model on <code>d</code> and report the standard error of the slope difference (x:gB). Round to 3 decimals.', v: code(o.data), ans: se, tol: .0006, fa: f3(se),
      h: 'The diagonal of vcov(m) holds the variances.', s: ['sqrt(vcov(m)["x:gB", "x:gB"])', SOL(o.data, 'm <- lm(y ~ x * g, data = d)', 'sqrt(vcov(m)["x:gB", "x:gB"])')], e: `<b>${f3(se)}</b>. Compare it with the estimate ${f2(o.int.b[3])} before calling the difference real.` }); } },
  { d: 3, f: () => { const o = r8_two(), dl = o.add.aic - o.int.aic, w = 1 / (1 + Math.exp(-dl / 2));
    return NUM({ q: 'Write the code yourself: the Akaike weight of the interaction model when compared with the additive model, both fitted on <code>d</code>. Round to 2 decimals.', v: code(o.data), ans: w, tol: .006, fa: f2(w),
      h: 'Fit both, get AIC, then w = exp(−Δ/2) / Σ exp(−Δ/2).', s: ['aic <- c(AIC(m_add), AIC(m_int))', SOL(o.data, 'aic <- c(AIC(lm(y ~ x + g, data = d)), AIC(lm(y ~ x * g, data = d)))', 'w <- exp(-(aic - min(aic)) / 2)', 'w[2] / sum(w)')], e: `<b>${f2(w)}</b>.` }); } },
  { d: 3, f: () => { const v1 = pick([.0016, .0025, .0036]), v2 = pick([.0016, .0025]), c = pick([-.0008, .0006, .0009]), wrong = Math.sqrt(v1 + v2), se = Math.sqrt(v1 + v2 - 2 * c);
    return NUM({ q: 'This code should give the standard error of bA − bB but ignores something. What is the correct value? Round to 3 decimals.', v: code(`V <- matrix(c(${v1}, ${c}, ${c}, ${v2}), 2)`, 'sqrt(V[1, 1] + V[2, 2])', `#> [1] ${fr(wrong, 5)}`), ans: se, tol: .0006, fa: f3(se),
      h: 'The two slopes are correlated in the posterior.', s: ['Subtract 2 × the covariance.', SOL(`V <- matrix(c(${v1}, ${c}, ${c}, ${v2}), 2)`, 'sqrt(V[1, 1] + V[2, 2] - 2 * V[1, 2])')], e: `<b>${f3(se)}</b>. ${c > 0 ? 'Positive covariance makes the contrast more precise.' : 'Negative covariance makes it less precise.'}` }); } },
  { d: 1, f: () => { const s1 = pick([.04, .05, .06]), s2 = pick([.03, .04, .05]), r = pick([-.3, .2, .5]), se = Math.sqrt(s1 * s1 + s2 * s2 - 2 * r * s1 * s2);
    return NUM({ q: 'Read the summary of posterior draws (data not available). What is the sd of b_online − b_store? Round to 3 decimals.', v: code('c(sd(b_online), sd(b_store), cor(b_online, b_store))', `#> [1] ${s1} ${s2} ${r}`), ans: se, tol: .0006, fa: f3(se),
      h: 'Turn the correlation into a covariance: cov = r × sd₁ × sd₂.', s: [`cov = ${r} × ${s1} × ${s2}.`, SOL(`sqrt(${s1}^2 + ${s2}^2 - 2 * ${r} * ${s1} * ${s2})`)], e: `<b>${f3(se)}</b>.` }); } },
  { d: 2, f: () => { const ed = rint(30, 120) / 10, se = rint(15, 40) / 10, z = ed / se;
    return NUM({ q: 'Read the PSIS-LOO comparison. How many standard errors separate the two models? Round to 1 decimal.', v: code('loo_compare(loo_int, loo_add)', '#>        elpd_diff se_diff', '#> m_int        0.0     0.0', `#> m_add    ${fx(-ed, 1)}     ${fx(se, 1)}`), ans: z, tol: .06, fa: f1e(z),
      h: '|elpd_diff| / se_diff.', s: [SOL(`${fx(ed, 1)} / ${fx(se, 1)}`)], e: `<b>${f1e(z)}</b>. ${z > 2 ? 'A clear advantage for the interaction.' : 'Too close to call.'}` }); } },
  { d: 1, f: () => RMC({ q: 'Which line draws from the (approximately Gaussian) posterior of all coefficients of <code>m</code>?', a: 'MASS::mvrnorm(1e4, coef(m), vcov(m))', x: ['rnorm(1e4, coef(m), sqrt(diag(vcov(m))))', 'MASS::mvrnorm(1e4, coef(m), sqrt(vcov(m)))', 'MASS::mvrnorm(1e4, vcov(m), coef(m))'],
      h: 'You need the means and the full covariance matrix.', e: 'rnorm ignores the correlations; mvrnorm needs the covariance, not its square root, and means come first.' }) },
];

// ---------- Green · symmetry and counterfactual contrasts ----------

// ---------- Green · 8.2 Symmetry of interactions ----------
const m8Green = [
  cq(1, '"The effect of ruggedness on GDP depends on the continent" is the same claim as…', '"The effect of being in Africa depends on ruggedness"', ['"Being in Africa makes a country more rugged"', '"Ruggedness has the same effect in and out of Africa"', '"Ruggedness and Africa affect GDP separately"'],
    'An interaction is symmetric.', 'If the slope of x depends on z, then the effect of z depends on x. Both readings come from the same parameter.'),
  { d: 1, f: () => { const o = GRP8(), x = pick([-.2, 0, .2, .4]), d = (o.a1 - o.a2) + (o.b1 - o.b2) * x;
    return NUM({ q: `Africa: μ = ${o.a1} ${s8(o.b1)} x. Other: μ = ${o.a2} ${s8(o.b2)} x. What is μ(Africa) − μ(other) at x = ${x}? Round to 3 decimals.`, ans: d, tol: .0006, fa: f3(d),
      h: 'Difference in intercepts plus difference in slopes times x.', s: [`(${o.a1} − ${o.a2}) + (${o.b1} − (${o.b2})) × ${x}.`], e: `<b>${f3(d)}</b>: the counterfactual effect of moving a country of ruggedness x into Africa.` }); } },
  { d: 2, f: () => { const g = -rint(10, 40) / 100, dl = rint(5, 40) / 100, x = pick([.5, 1, 1.5, 2]), e = g + dl * x;
    return NUM({ q: `μ = α + γA + βx + δ(A × x), with γ = ${g} and δ = ${dl}. What is the effect on μ of switching A from 0 to 1 at x = ${x}? Round to 3 decimals.`, ans: e, tol: .0006, fa: f3(e),
      h: 'Subtract μ(A = 0) from μ(A = 1): α and βx cancel.', s: [`γ + δx = ${g} + ${dl} × ${x}.`], e: `<b>${f3(e)}</b>. The effect of A depends on x.` }); } },
  tq(2, 'In μ = α + γA + βx + δ(A × x), the coefficient γ is the effect of A at every value of x.', false,
    'What is the effect of A at x = 1?', 'False. The effect of A is γ + δx, so γ is the effect only at x = 0. That is another reason to center x.'),
  cq(2, 'Sales model: μ = α + β<sub>P</sub> price + β<sub>M</sub> promo + β<sub>PM</sub> (price × promo), with β<sub>P</sub> < 0 and β<sub>PM</sub> > 0. Which pair of readings is correct?', 'Promo makes sales less price-sensitive, and the lift is larger at higher prices', ['Promo makes sales more price-sensitive, and the lift is smaller at higher prices', 'Promo makes sales more price-sensitive, and the lift is larger at higher prices', 'Promo makes sales less price-sensitive, and the lift is smaller at higher prices'],
    'Write the slope of price for promo = 1, and the promo effect at a given price.', 'Slope of price: β<sub>P</sub> + β<sub>PM</sub> promo (flatter with promo). Promo effect: β<sub>M</sub> + β<sub>PM</sub> price (grows with price). Same parameter, two readings.'),
  { d: 2, f: () => { const dl = pick([-.15, -.12, -.08, .06, .1, .2]), dz = pick([2, 3, .5]);
    return NUM({ q: `In μ = α + β<sub>x</sub>x + β<sub>z</sub>z + β<sub>xz</sub>xz, β<sub>xz</sub> = ${dl}. By how much does the slope of x change when z rises by ${dz}?`, ans: dl * dz, tol: .0006, fa: fr(dl * dz, 3),
      h: 'The slope of x is β<sub>x</sub> + β<sub>xz</sub>z.', s: [`${dl} × ${dz}.`], e: `<b>${fr(dl * dz, 3)}</b>. β<sub>xz</sub> is also how much the slope of z changes per unit of x.` }); } },
  cq(3, 'Plot μ(Africa) − μ(other) against ruggedness. It is negative at low ruggedness and positive at high ruggedness. Which reading is right?', 'In Africa, lower GDP on smooth terrain, higher on rugged', ['Africa predicts lower GDP at every ruggedness', 'In Africa, higher GDP on smooth terrain, lower on rugged', 'The gap is constant and the plot is misleading'],
    'Read the sign of the difference at each end of the x-axis.', 'The effect of continent changes sign along ruggedness. It is the same interaction seen from the other variable.'),
];
const m8rGreen = [
  { d: 1, f: () => { const o = r8_two(), x0 = pick([1, 2, 3, 4]), v = (o.aB - o.aA) + (o.bB - o.bA) * x0;
    return NUM({ q: `Complete the code: predict both groups at x = ${x0}. What does the last line print? Round to 2 decimals.`, v: code(o.data, 'm <- lm(y ~ x * g, data = d)', `# TODO: p = predictions for g = "A" and g = "B", both at x = ${x0}`, 'unname(p[2] - p[1])'), ans: v, tol: .006, fa: f2(v),
      h: 'One data frame with two rows, same x, different g.', s: [`p <- predict(m, data.frame(x = ${x0}, g = c(____)))`, SOL(o.data, 'm <- lm(y ~ x * g, data = d)', `p <- predict(m, data.frame(x = ${x0}, g = c("A", "B")))`, 'unname(p[2] - p[1])')], e: `<b>${f2(v)}</b>: the effect of switching group at x = ${x0}.` }); } },
  { d: 1, f: () => { const bp = -rint(4, 9), bm = rint(5, 25), bi = rint(1, 4), P = pick([8, 10, 12]), v = bm + bi * P;
    return NUM({ q: `Complete the code: the promo effect at a price of ${P}.`, v: code(`b <- c(price = ${bp}, promo = ${bm}, "price:promo" = ${bi})`, `# TODO: eff = effect of promo (0 -> 1) at price ${P}`, 'eff'), ans: v,
      h: 'Effect of promo = promo coefficient + interaction × price.', s: [`eff <- b["promo"] + b["price:promo"] * ____`, SOL(`b <- c(price = ${bp}, promo = ${bm}, "price:promo" = ${bi})`, `eff <- b["promo"] + b["price:promo"] * ${P}`, 'eff')], e: `<b>${v}</b> units.` }); } },
  { d: 2, f: () => { const o = r8_two(), xz = -o.int.b[2] / o.int.b[3];
    return NUM({ q: 'Complete the code: at what x does the effect of being in group B change sign? Round to 2 decimals.', v: code(o.data, 'b <- coef(lm(y ~ x * g, data = d))', '# TODO: x0 where gB + x:gB × x = 0', 'unname(x0)'), ans: xz, tol: .006, fa: f2(xz),
      h: 'Solve γ + δx = 0 for x.', s: ['x0 <- -b["gB"] / ____', SOL(o.data, 'b <- coef(lm(y ~ x * g, data = d))', 'x0 <- -b["gB"] / b["x:gB"]', 'unname(x0)')], e: `<b>${f2(xz)}</b>.` }); } },
  { d: 2, f: () => { const o = r8_grid(), W0 = pick([-1, 1]), v = o.b[2] + o.b[3] * W0;
    return NUM({ q: `Complete the code: the slope of <b>shade</b> when water is at w = ${W0}. Round to 2 decimals.`, v: code(o.data, 'b <- coef(lm(blooms ~ w * s, data = d))', `# TODO: slope of s at w = ${W0}`), ans: v, tol: .006, fa: f2(v),
      h: 'The interaction is symmetric: slope of s = β_s + β_ws × w.', s: [`b["s"] + b["w:s"] * ____`, SOL(o.data, 'b <- coef(lm(blooms ~ w * s, data = d))', `b["s"] + b["w:s"] * ${W0}`)], e: `<b>${f2(v)}</b>.` }); } },
  { d: 2, f: () => { const o = r8_two(), v = 3 * (o.bB - o.bA);
    return NUM({ q: 'Write the code yourself: from the interaction model on <code>d</code>, by how much does the B − A gap change when x goes from 1 to 4? Round to 2 decimals.', v: code(o.data), ans: v, tol: .006, fa: f2(v),
      h: 'The gap changes by x:gB per unit of x.', s: ['3 * coef(m)["x:gB"]', SOL(o.data, 'm <- lm(y ~ x * g, data = d)', '3 * coef(m)["x:gB"]')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 3, f: () => { const o = r8_two(), v = (o.aB - o.aA) + (o.bB - o.bA) * 2.5;
    return NUM({ q: 'Write the code yourself: the average counterfactual effect of moving every group-A row to group B (same x), using the interaction model. Round to 2 decimals.', v: code(o.data), ans: v, tol: .006, fa: f2(v),
      h: 'Predict the A rows twice: as they are and with g set to "B".', s: ['nd <- d[d$g == "A", ]; mean(predict(m, transform(nd, g = "B")) - predict(m, nd))', SOL(o.data, 'm <- lm(y ~ x * g, data = d)', 'nd <- d[d$g == "A", ]', 'mean(predict(m, transform(nd, g = "B")) - predict(m, nd))')], e: `<b>${f2(v)}</b>: the group effect at the average x of the A rows (2.5).` }); } },
  { d: 3, f: () => { const o = r8_two(), x0 = 3, v = o.int.b[2] + o.int.b[3] * x0;
    return NUM({ q: 'The goal is the effect of group B at x = 3, but the code reports the gB coefficient alone. What is the correct effect? Round to 2 decimals.', v: code(o.data, 'm <- lm(y ~ x * g, data = d)', 'coef(m)["gB"]', '#>     gB', `#> ${fr(o.int.b[2], 4)}`), ans: v, tol: .006, fa: f2(v),
      h: 'gB is the effect only at x = 0.', s: ['Add x:gB × 3.', SOL(o.data, 'm <- lm(y ~ x * g, data = d)', 'coef(m)["gB"] + coef(m)["x:gB"] * 3')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 1, f: () => { const bp = -rint(4, 9), bm = rint(5, 25), bi = rint(1, 4), P = pick([8, 10, 12]), v = bm + bi * P;
    return NUM({ q: `Read the output (weekly data not available). What is the promo effect at a price of ${P}?`, v: code('coef(lm(sales ~ price * promo, data = weekly))', '#> (Intercept)       price       promo price:promo', `#>         130  ${bp}  ${bm}  ${bi}`), ans: v,
      h: 'Effect of promo = promo + price:promo × price.', s: [SOL(`${bm} + ${bi} * ${P}`)], e: `<b>${v}</b> units: the lift grows with price.` }); } },
  { d: 1, f: () => RMC({ q: 'Which line computes, for each row of <code>nd</code>, the effect of moving it from group B to group A?', a: 'predict(m, transform(nd, g = "A")) - predict(m, transform(nd, g = "B"))',
      x: ['predict(m, transform(nd, g = "B")) - predict(m, transform(nd, g = "A"))', 'coef(m)["gA"] - coef(m)["gB"]', 'predict(m, nd) - predict(m, transform(nd, g = "B"))'],
      h: 'Keep x fixed, change only the group, in the right order.', e: 'A counterfactual contrast: same rows, group set to A minus group set to B.' }) },
];

// ---------- Blue · continuous interactions and simple slopes ----------

// ---------- Blue · 8.3 Continuous interactions and simple slopes ----------
const m8Blue = [
  { d: 1, f: () => { const t = TUL8(), w = pick([-1, 0, 1]), s = pick([-1, 1]), m = mu8(t, w, s);
    return NUM({ q: `Blooms (scaled 0–1): μ = ${t.a} ${s8(t.bw)}W ${s8(t.bs)}S ${s8(t.bws)}WS, with water W and shade S centered (−1, 0, 1). What is μ at W = ${w}, S = ${s}? Round to 2 decimals.`, ans: m, tol: .006, fa: f2(m),
      h: 'Plug both values in, including the product W × S.', s: [`W × S = ${w * s}.`, `${t.a} ${s8(t.bw * w)} ${s8(t.bs * s)} ${s8(t.bws * w * s)}.`], e: `<b>${f2(m)}</b>.` }); } },
  { d: 1, f: () => { const t = TUL8(), s = pick([-1, 0, 1]), sl = t.bw + t.bws * s;
    return NUM({ q: `μ = α ${s8(t.bw)}W ${s8(t.bs)}S ${s8(t.bws)}WS. What is the slope of water when shade S = ${s}? Round to 2 decimals.`, ans: sl, tol: .006, fa: f2(sl),
      h: 'Simple slope of W = β<sub>W</sub> + β<sub>WS</sub> × S.', s: [`${t.bw} ${s8(t.bws)} × ${s}.`], e: `<b>${f2(sl)}</b>: the simple slope (conditional effect) of water at that level of shade.` }); } },
  cq(1, 'In μ = α + β<sub>W</sub>W + β<sub>S</sub>S + β<sub>WS</sub>WS with W and S centered, β<sub>W</sub> is…', 'The slope of W when S is at its mean', ['The average slope of W across all values of S', 'The slope of W when W is at its mean', 'The effect of W including the interaction'],
    'Set S = 0 in the slope β<sub>W</sub> + β<sub>WS</sub>S.', 'With an interaction, a "main effect" is a conditional effect at the other variable’s zero. Centering puts that zero at the mean.'),
  tq(2, 'Adding the product W × S changes the meaning of β<sub>W</sub> from "the effect of W" to "the effect of W when S = 0".', true,
    'Compare the slope of W with and without the product term.', 'True. That is why main effects must be read together with the interaction, and why centering helps.'),
  { d: 2, f: () => { const t = TUL8(), z = -t.bw / t.bws;
    return NUM({ q: `μ = α ${s8(t.bw)}W ${s8(t.bs)}S ${s8(t.bws)}WS. At what value of S does water stop having any effect? Round to 2 decimals.`, ans: z, tol: .006, fa: f2(z),
      h: 'Set the simple slope of W to 0.', s: [`${t.bw} ${s8(t.bws)} × S = 0.`, `S = ${t.bw} / ${fr(-t.bws, 3)}.`], e: `<b>${f2(z)}</b>. Beyond it, more water would reduce blooms (an extrapolation if it lies outside −1 to 1).` }); } },
  cq(2, 'Ice cream sales: μ = α + β<sub>D</sub> discount + β<sub>T</sub> temperature + β<sub>DT</sub> (discount × temperature), with β<sub>D</sub> > 0, β<sub>T</sub> > 0, β<sub>DT</sub> < 0. What does this say?', 'Discounts lift sales less on hot days', ['Discounts lift sales more on hot days', 'Hot days reduce sales when there is no discount', 'The discount effect does not depend on temperature'],
    'Write the slope of discount as a function of temperature.', 'Slope of discount = β<sub>D</sub> + β<sub>DT</sub>T, smaller when T is high: on hot days people buy anyway.'),
  { d: 3, f: () => { const t = TUL8(), m = pick([2, 3]), sr = pick([0, 1, 4]), sl = t.bw + t.bws * (sr - m);
    return NUM({ q: `The model was fit with S centered at its mean ${m}: slope of W = ${t.bw} ${s8(t.bws)} × (S − ${m}). What is the slope of W at raw shade S = ${sr}? Round to 2 decimals.`, ans: sl, tol: .006, fa: f2(sl),
      h: 'Convert raw S to centered S first.', s: [`S − ${m} = ${sr - m}.`, `${t.bw} ${s8(t.bws)} × ${sr - m}.`], e: `<b>${f2(sl)}</b>.` }); } },
  { d: 3, f: () => { const v1 = pick([.0004, .0009]), v2 = pick([.0009, .0016]), c = pick([.0002, -.0003]), a = c > 0 ? 'At S = 1' : 'At S = −1';
    return MC({ q: `var(β<sub>W</sub>) = ${v1}, var(β<sub>WS</sub>) = ${v2}, cov(β<sub>W</sub>, β<sub>WS</sub>) = ${c}. The slope of W at shade S is β<sub>W</sub> + S β<sub>WS</sub>. Among S = −1, 0 and 1, where is its posterior sd largest?`, a, x: [c > 0 ? 'At S = −1' : 'At S = 1', 'At S = 0', 'Equally at S = −1 and S = 1'],
      h: 'var(β<sub>W</sub> + S β<sub>WS</sub>) = var(β<sub>W</sub>) + S² var(β<sub>WS</sub>) + 2S cov.', s: ['At S = ±1 the first two terms are the same. Only the sign of 2S × cov differs.'],
      e: `<b>${a}</b>. At S = ±1 the variance is ${v1} + ${v2} ± 2 × ${c}; the ${c > 0 ? 'positive' : 'negative'} covariance adds variance where S = ${c > 0 ? '1' : '−1'}. At S = 0 only var(β<sub>W</sub>) = ${v1} remains, the smallest. The uncertainty of a simple slope changes with S.` }); } },
];
const m8rBlue = [
  { d: 1, f: () => { const o = r8_grid(), v = o.b[1] + o.b[3];
    return NUM({ q: 'Complete the code: the slope of water when shade is s = 1. Round to 2 decimals.', v: code(o.data, 'm <- lm(blooms ~ w * s, data = d)', 'b <- coef(m)', '# TODO: slope of w at s = 1'), ans: v, tol: .006, fa: f2(v),
      h: 'Simple slope of w = β_w + β_ws × s.', s: ['b["w"] + b["w:s"] * ____', SOL(o.data, 'm <- lm(blooms ~ w * s, data = d)', 'b <- coef(m)', 'b["w"] + b["w:s"] * 1')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 1, f: () => { const o = r8_grid(), W = pick([-1, 1]), S = pick([-1, 0, 1]), v = o.b[0] + o.b[1] * W + o.b[2] * S + o.b[3] * W * S;
    return NUM({ q: `Complete the code: predicted blooms at w = ${W}, s = ${S}. Round to 2 decimals.`, v: code(o.data, 'm <- lm(blooms ~ w * s, data = d)', `# TODO: predict at w = ${W}, s = ${S}`), ans: v, tol: .006, fa: f2(v),
      h: 'predict() with a one-row data frame.', s: ['predict(m, data.frame(w = ____, s = ____))', SOL(o.data, 'm <- lm(blooms ~ w * s, data = d)', `predict(m, data.frame(w = ${W}, s = ${S}))`)], e: `<b>${f2(v)}</b>.` }); } },
  { d: 2, f: () => { const o = r8_grid(), z = -o.b[1] / o.b[3];
    return NUM({ q: 'Complete the code: the value of shade at which water stops having any effect. Round to 2 decimals.', v: code(o.data, 'b <- coef(lm(blooms ~ w * s, data = d))', '# TODO: s0 where the slope of w is 0', 'unname(s0)'), ans: z, tol: .006, fa: f2(z),
      h: 'Set β_w + β_ws × s = 0.', s: ['s0 <- -b["w"] / ____', SOL(o.data, 'b <- coef(lm(blooms ~ w * s, data = d))', 's0 <- -b["w"] / b["w:s"]', 'unname(s0)')], e: `<b>${f2(z)}</b>${Math.abs(z) > 1 ? ', outside the observed range −1 to 1: an extrapolation.' : '.'}` }); } },
  { d: 2, f: () => { const o = r8_grid(), C = o.m.cov, se = Math.sqrt(C[1][1] + C[3][3] + 2 * C[1][3]);
    return NUM({ q: 'Complete the code: the standard error of the slope of water at s = 1. Round to 3 decimals.', v: code(o.data, 'm <- lm(blooms ~ w * s, data = d)', 'V <- vcov(m)', '# TODO: se of b["w"] + b["w:s"] × 1'), ans: se, tol: .0006, fa: f3(se),
      h: 'var(β_w + s β_ws) = var β_w + s² var β_ws + 2s cov.', s: ['sqrt(V["w","w"] + V["w:s","w:s"] + 2 * ____)', SOL(o.data, 'm <- lm(blooms ~ w * s, data = d)', 'V <- vcov(m)', 'sqrt(V["w", "w"] + V["w:s", "w:s"] + 2 * V["w", "w:s"])')], e: `<b>${f3(se)}</b>. With this balanced grid the covariance is 0.` }); } },
  { d: 2, f: () => { const o = r8_grid(), v = 2 * Math.abs(o.b[3]);
    return NUM({ q: 'Write the code yourself: compute the slope of water at s = −1, 0 and 1, and report max − min. Round to 2 decimals.', v: code(o.data), ans: v, tol: .006, fa: f2(v),
      h: 'Fit lm(blooms ~ w * s), then evaluate b["w"] + b["w:s"] * c(-1, 0, 1).', s: ['sl <- b["w"] + b["w:s"] * c(-1, 0, 1); diff(range(sl))', SOL(o.data, 'b <- coef(lm(blooms ~ w * s, data = d))', 'sl <- b["w"] + b["w:s"] * c(-1, 0, 1)', 'diff(range(sl))')], e: `<b>${f2(v)}</b> = 2 × |β_ws|.` }); } },
  { d: 3, f: () => { const o = r8_grid(), v = o.b[1] - o.b[3], raw = o.s.map(z => z + 2), data = `d <- data.frame(w = rep(-1:1, 3), shade = ${r8_vec(raw)},\n                blooms = ${r8_vec(o.y)})`;
    return NUM({ q: 'Shade is recorded raw (1, 2, 3). Write the code yourself: center shade at its mean, fit the interaction model, and report the slope of water at <b>raw</b> shade = 1. Round to 2 decimals.', v: code(data), ans: v, tol: .006, fa: f2(v),
      h: 'Raw shade 1 is centered shade −1.', s: ['d$s <- d$shade - mean(d$shade); b <- coef(lm(blooms ~ w * s, data = d)); b["w"] + b["w:s"] * (1 - 2)', SOL(data, 'd$s <- d$shade - mean(d$shade)', 'b <- coef(lm(blooms ~ w * s, data = d))', 'b["w"] + b["w:s"] * (1 - mean(d$shade))')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 3, f: () => { const o = r8_grid(), wrong = o.b[1] * o.b[3], v = o.b[1] + o.b[3];
    return NUM({ q: 'The goal is the slope of water at s = 1, but the code combines the coefficients the wrong way. What is the correct value? Round to 2 decimals.', v: code(o.data, 'b <- coef(lm(blooms ~ w * s, data = d))', 'b["w"] * b["w:s"]', `#> ${fr(wrong, 4)}`), ans: v, tol: .006, fa: f2(v),
      h: 'The interaction adds β_ws per unit of s.', s: ['Add, then multiply β_ws by s.', SOL(o.data, 'b <- coef(lm(blooms ~ w * s, data = d))', 'b["w"] + b["w:s"] * 1')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 1, f: () => { const bd = rint(20, 40), bt = rint(5, 12), bi = -rint(1, 3), T = pick([-5, 5, 10]), v = bd + bi * T;
    return NUM({ q: `Read the output (ice-cream data not available; temp centered at 25 °C). How many extra units does the discount sell at temp = ${T}?`, v: code('coef(lm(units ~ discount * temp, data = shop))', '#>   (Intercept)      discount          temp discount:temp', `#>           310  ${bd}  ${bt}  ${bi}`), ans: v,
      h: 'Simple slope of discount at a given temp.', s: [SOL(`${bd} + (${bi}) * ${T}`)], e: `<b>${v}</b>: on hot days people buy anyway.` }); } },
  { d: 1, f: () => RMC({ q: 'Which call is the same model as <code>lm(y ~ w * s, data = d)</code>?', a: 'lm(y ~ w + s + w:s, data = d)', x: ['lm(y ~ w + s, data = d)', 'lm(y ~ w:s, data = d)', 'lm(y ~ I(w * s), data = d)'],
      h: '* = main effects + product.', e: 'The others drop the product or the main effects.' }) },
];

// ---------- Purple · conditional effect plots and priors ----------

// ---------- Purple · 8.3 Conditional effect plots and priors for interactions ----------
const m8Purple = [
  cq(1, 'A conditional effect plot (interaction plot, "triptych") for μ = α + β<sub>W</sub>W + β<sub>S</sub>S + β<sub>WS</sub>WS shows…', 'μ against W, one panel per fixed S', ['μ against W × S in a single panel', 'A histogram of W in each panel of S', 'Residuals against fitted μ per panel'],
    'One panel per value of the moderator.', 'Each panel shows the simple slope of W at one S. Changing slopes across panels is the interaction.'),
  { d: 1, f: () => { const lo = rint(10, 30) / 100, hi = lo + rint(-10, 40) / 100, sl = (hi - lo) / 2;
    return NUM({ q: `In the S = 0 panel, the predicted line goes from μ = ${lo} at W = −1 to μ = ${fr(hi, 2)} at W = 1. What is its slope? Round to 2 decimals.`, ans: sl, tol: .006, fa: f2(sl),
      h: 'Rise over run: W goes from −1 to 1.', s: [`(${fr(hi, 2)} − ${lo}) / 2.`], e: `<b>${f2(sl)}</b>: β<sub>W</sub>, since S = 0.` }); } },
  tq(1, 'If the lines in all three panels have the same slope, the fitted interaction coefficient is about 0.', true,
    'The slope in panel S is β<sub>W</sub> + β<sub>WS</sub>S.', 'True. Equal slopes across S mean β<sub>WS</sub> ≈ 0: parallel effects.'),
  { d: 2, f: () => { const t = TUL8(), a = t.bw - t.bws, c = t.bw + t.bws;
    return NUM({ q: `The slope of W is ${fr(a, 2)} in the S = −1 panel and ${fr(c, 2)} in the S = 1 panel. What is β<sub>WS</sub>? Round to 2 decimals.`, ans: t.bws, tol: .006, fa: f2(t.bws),
      h: 'S moves by 2 units between the two panels.', s: [`(${fr(c, 2)} − ${fr(a, 2)}) / 2.`], e: `<b>${f2(t.bws)}</b>.` }); } },
  cq(2, 'Outcome scaled 0–1 and predictors centered on −1 to 1. The main-effect priors are Normal(0, 0.25). A reasonable prior for β<sub>WS</sub> is…', 'Normal(0, 0.25)', ['Normal(0, 10)', 'Uniform(0, 1)', 'Normal(0, 0.01)'],
    'How big can a change in slope be if the outcome only spans 0 to 1?', 'Scale the interaction prior like the main effects. A prior predictive check (lines in each panel) shows whether it allows impossible curves.'),
  { d: 2, f: () => { const [sd, B] = pick([[.25, .5], [.5, .5], [.5, 1], [1, 1], [.25, .75]]), z = B / sd, O = { 1: ['About 32%', 'About 16%', 'About 5%', 'About 68%'], 2: ['About 5%', 'About 2.5%', 'About 32%', 'About 95%'], 3: ['About 0.3%', 'About 0.15%', 'About 5%', 'About 99.7%'] }[z], a = O[0];
    return MC({ q: `Prior β<sub>W</sub> ~ Normal(0, ${sd}). The outcome spans 0 to 1 and W spans −1 to 1, so a slope beyond ±${B} is implausible. Roughly what share of the prior lies beyond ±${B}?`, a, x: O.slice(1),
      h: 'Express the bound in prior sds, then use the 68–95–99.7 rule.', s: [`±${B} is ±${z} sd of a Normal(0, ${sd}). Both tails count.`],
      e: `<b>${a}</b>: ${z} sd on each side holds about ${{ 1: '68', 2: '95', 3: '99.7' }[z]}% of a Normal, so about ${a.slice(6)} lies beyond, split over the two tails. ${z === 1 ? 'Too much prior mass on impossible slopes.' : 'A mild amount of prior mass on extreme slopes.'}` }); } },
  cq(3, 'Water should increase blooms, shade should decrease them, and shade should weaken the effect of water. Which signs do the priors need?', 'β<sub>W</sub> > 0, β<sub>S</sub> < 0, β<sub>WS</sub> < 0', ['β<sub>W</sub> > 0, β<sub>S</sub> < 0, β<sub>WS</sub> > 0', 'β<sub>W</sub> < 0, β<sub>S</sub> > 0, β<sub>WS</sub> < 0', 'All positive'],
    'The slope of W is β<sub>W</sub> + β<sub>WS</sub>S. It must shrink as S grows.', 'Sign-constrained priors (e.g. log-normal or half-normal on |β|) encode this directly. Check them with a prior predictive triptych.'),
];
const m8rPurple = [
  { d: 1, f: () => { const o = r8_grid(), v = o.b[1] - o.b[3];
    return NUM({ q: 'Complete the code: the slope of water in each of the three panels (s = −1, 0, 1). What does the last line print? Round to 2 decimals.', v: code(o.data, 'b <- coef(lm(blooms ~ w * s, data = d))', '# TODO: slopes = slope of w at s = -1, 0, 1', 'unname(slopes[1])'), ans: v, tol: .006, fa: f2(v),
      h: 'Vectorize over s.', s: ['slopes <- b["w"] + b["w:s"] * ____', SOL(o.data, 'b <- coef(lm(blooms ~ w * s, data = d))', 'slopes <- b["w"] + b["w:s"] * c(-1, 0, 1)', 'unname(slopes[1])')], e: `<b>${f2(v)}</b>: the full-sun panel.` }); } },
  { d: 1, f: () => { const [sd, B] = pick([[.25, .5], [.5, .5], [1, .5], [.5, 1]]), v = 2 * (1 - pnorm5(B / sd));
    return NUM({ q: `Complete the code: share of prior draws of the water slope beyond ±${B}. About what does it print? Round to 2 decimals.`, v: code(`bw <- rnorm(1e5, 0, ${sd})          # prior draws`, `# TODO: share of draws with |bw| > ${B}`), ans: v, tol: .01, fa: f2(v),
      h: 'abs() and mean() of a logical vector.', s: [`mean(abs(bw) > ____)`, SOL(`bw <- rnorm(1e5, 0, ${sd})`, `mean(abs(bw) > ${B})`)], e: `About <b>${f2(v)}</b> = 2 × (1 − Φ(${fr(B / sd, 2)})).` }); } },
  { d: 2, f: () => { const o = r8_grid(), v = sum(o.b);
    return NUM({ q: 'Complete the code: predicted blooms at w = 1 in each panel. What does the last line print? Round to 2 decimals.', v: code(o.data, 'b <- coef(lm(blooms ~ w * s, data = d))', '# TODO: mu = prediction at w = 1 for s = -1, 0, 1 (use every coefficient)', 'unname(mu[3])'), ans: v, tol: .006, fa: f2(v),
      h: 'μ = α + β_w w + β_s s + β_ws w s, with w = 1.', s: ['mu <- sapply(-1:1, function(s) b[1] + b[2] + b[3] * s + ____)', SOL(o.data, 'b <- coef(lm(blooms ~ w * s, data = d))', 'mu <- sapply(-1:1, function(s) b[1] + b[2] * 1 + b[3] * s + b[4] * 1 * s)', 'unname(mu[3])')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 2, f: () => { const m = pick([.1, .2]), s = pick([.5, .8]), B = pick([.3, .5]), v = 1 - pnorm5((Math.log(B) - Math.log(m)) / s);
    return NUM({ q: `A log-normal prior keeps the water slope positive. Complete the code: the prior share of slopes above ${B}. About what does it print? Round to 2 decimals.`, v: code(`bw <- rlnorm(1e5, log(${m}), ${s})`, `# TODO: share of draws above ${B}`), ans: v, tol: .01, fa: f2(v),
      h: 'Logical vector, then mean.', s: [`mean(bw > ____)`, SOL(`bw <- rlnorm(1e5, log(${m}), ${s})`, `mean(bw > ${B})`)], e: `About <b>${f2(v)}</b>.` }); } },
  { d: 2, f: () => { const s1 = pick([.25, .5]), s2 = pick([.25, .5]), v = 2 * (1 - pnorm5(.5 / Math.sqrt(s1 * s1 + s2 * s2)));
    return NUM({ q: `Write the code yourself: priors β_w ~ Normal(0, ${s1}) and β_ws ~ Normal(0, ${s2}), independent. Simulate 1e5 draws and report the share in which the slope of water at s = 1 exceeds 0.5 in absolute value. Round to 2 decimals.`, v: '', ans: v, tol: .01, fa: f2(v),
      h: 'Draw both, add them, compare |sum| with 0.5.', s: ['bw <- rnorm(1e5, 0, …); bws <- rnorm(1e5, 0, …); mean(abs(bw + bws) > 0.5)', SOL(`bw <- rnorm(1e5, 0, ${s1}); bws <- rnorm(1e5, 0, ${s2})`, 'mean(abs(bw + bws) > 0.5)')], e: `About <b>${f2(v)}</b>: the sd of the sum is √(${s1}² + ${s2}²).` }); } },
  { d: 3, f: () => { const o = r8_grid(), v = -o.b[3];
    return NUM({ q: 'Write the code yourself: from the interaction model on <code>d</code>, the slope of water in the s = 0 panel minus its slope in the s = 1 panel. Round to 2 decimals.', v: code(o.data), ans: v, tol: .006, fa: f2(v),
      h: 'Each panel slope is β_w + β_ws × s.', s: ['(b["w"] + b["w:s"] * 0) - (b["w"] + b["w:s"] * 1)', SOL(o.data, 'b <- coef(lm(blooms ~ w * s, data = d))', '(b["w"] + b["w:s"] * 0) - (b["w"] + b["w:s"] * 1)')], e: `<b>${f2(v)}</b> = −β_ws.` }); } },
  { d: 3, f: () => { const o = r8_grid(), wrong = o.b[0] + o.b[1] + o.b[2], v = sum(o.b);
    return NUM({ q: 'This panel loop should give the prediction at w = 1, s = 1, but every panel comes out parallel. What is the correct prediction? Round to 2 decimals.', v: code(o.data, 'b <- coef(lm(blooms ~ w * s, data = d))', 'mu <- sapply(-1:1, function(s) b[1] + b[2] * 1 + b[3] * s)', 'unname(mu[3])', `#> ${fr(wrong, 4)}`), ans: v, tol: .006, fa: f2(v),
      h: 'Which coefficient never appears?', s: ['Add b[4] * 1 * s.', SOL(o.data, 'b <- coef(lm(blooms ~ w * s, data = d))', 'mu <- sapply(-1:1, function(s) b[1] + b[2] * 1 + b[3] * s + b[4] * 1 * s)', 'unname(mu[3])')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 1, f: () => { const t = [rint(25, 35) / 100], d = rint(8, 14) / 100, sl = [t[0], t[0] - d, t[0] - 2 * d], v = -d;
    return NUM({ q: 'Read the panel slopes printed from a model you can’t refit. What is β_ws (the interaction coefficient)? Round to 2 decimals.', v: code('round(b["w"] + b["w:s"] * c(-1, 0, 1), 2)', `#> [1] ${sl.map(z => fx(z, 2)).join(' ')}`), ans: v, tol: .006, fa: f2(v),
      h: 'The slope changes by β_ws per unit of s.', s: [SOL(`(${fx(sl[2], 2)} - ${fx(sl[0], 2)}) / 2`)], e: `<b>${f2(v)}</b>.` }); } },
  { d: 1, f: () => RMC({ q: 'Inside a negative log-posterior, which line forces the water slope to be <b>positive</b>?', a: 'bw <- exp(p[2])', x: ['bw <- -exp(p[2])', 'bw <- abs(p[2]) - 1', 'bw <- p[2]^3'],
      h: 'Optimize on the log scale, then transform.', e: 'exp() maps any real number to a positive one.' }) },
];

// ---------- Brown · higher-order and implicit interactions ----------

// ---------- Brown · Higher-order and implicit interactions ----------
const m8Brown = [
  cq(1, 'A three-way interaction W × S × T means…', 'The W × S interaction itself depends on T', ['W, S and T jointly cause the outcome', 'Each of W, S and T has its own slope', 'T modifies the effect of W, but not the effect of S'],
    'Apply the definition of interaction one level up.', 'The way shade modifies water’s effect changes with temperature. Three-way terms are hard to interpret: plot them.'),
  { d: 1, f: () => { const k = pick([2, 3, 4]);
    return NUM({ q: `A linear model with ${k} continuous predictors includes every main effect and every interaction (all products). How many coefficients, including the intercept?`, ans: 2 ** k,
      h: 'Each predictor is either in a term or not.', s: [`2<sup>${k}</sup> subsets of ${k} predictors.`], e: `<b>${2 ** k}</b>. Full interaction models grow fast.` }); } },
  { d: 2, f: () => { const t = TUL8(), w = pick([-1, 1]), s = pick([-1, 0]), m = mu8(t, w, s);
    return NUM({ q: `Tulips do not bloom when it is hot. Model: μ = (${t.a} ${s8(t.bw)}W ${s8(t.bs)}S ${s8(t.bws)}WS) × (1 − H), with H = 1 if hot. What is μ at W = ${w}, S = ${s}, H = 0? Round to 2 decimals.`, ans: m, tol: .006, fa: f2(m),
      h: 'With H = 0 the last factor is 1.', s: [`${t.a} ${s8(t.bw * w)} ${s8(t.bs * s)} ${s8(t.bws * w * s)}.`], e: `<b>${f2(m)}</b>. With H = 1 it would be 0: H interacts with every term at once.` }); } },
  cq(2, 'log(sales) = α + β log(price) + γ promo has no product term. On the <b>sales</b> scale, the promo lift in units…', 'Scales with baseline sales, so with price', ['Is the same in units at every price', 'Depends on price only through a product term', 'Is exactly γ units at every price'],
    'exp(a + b) = exp(a) × exp(b).', 'A log (or any nonlinear) link makes every effect multiplicative, so effects interact on the outcome scale even without a product term.'),
  { d: 2, f: () => { const g = pick([.1, .15, .2, .3]), q0 = pick([60, 80, 140]), l = q0 * (Math.exp(g) - 1), half = Math.random() < .5, a = half ? 'Half as many as before' : 'Twice as many as before';
    return MC({ q: `log(sales) = α + β log(price) + ${g} × promo, with no price × promo term. At the current price, baseline sales are ${q0} units and the promo adds about ${f1e(l)} units. After a price change, baseline sales are ${half ? q0 / 2 : 2 * q0} units. How many extra units does the promo add now?`, a, x: [half ? 'Twice as many as before' : 'Half as many as before', 'The same number as before', 'It depends on the value of β'],
      h: 'On the log scale the promo adds a constant. On the units scale, what does it do to sales?', s: [`The promo multiplies sales by exp(${g}), so the extra units are baseline × (exp(${g}) − 1).`],
      e: `<b>${a}</b>. The promo multiplies sales by the same factor exp(${g}) at every price, so its lift in units scales with the baseline: ${half ? 'half' : 'double'} the baseline, ${half ? 'half' : 'double'} the lift. β moved the baseline, but once the baseline is known it does not enter the lift. A log-linear model has an interaction on the units scale even without a product term.` }); } },
  tq(2, 'A model that is additive on the log scale has additive effects on the original scale too.', false,
    'Exponentiate a sum.', 'False. exp(a + b) = exp(a) exp(b): additive on the log scale is multiplicative on the original scale. Always say on which scale an interaction is claimed.'),
  cq(3, 'Ravens eat carcasses, but they need wolves to open them. A model of raven numbers on prey and wolves should most likely include…', 'A prey × wolves interaction', ['Only additive effects of prey and wolves', 'Wolves only, since ravens follow them', 'A prey × prey quadratic term'],
    'Does more prey help ravens if there are no wolves?', 'The effect of prey depends on wolves (and plausibly levels off): a biological interaction. A linear product term is only a first approximation.'),
  { d: 3, f: () => { const bw = rint(15, 25) / 100, bws = -rint(5, 15) / 100, bwt = -rint(5, 15) / 100, bwst = rint(2, 8) / 100, S = pick([-1, 1]), T = pick([-1, 1]), sl = bw + bws * S + bwt * T + bwst * S * T;
    return NUM({ q: `Slope of W in a three-way model: β<sub>W</sub> + β<sub>WS</sub>S + β<sub>WT</sub>T + β<sub>WST</sub>ST, with ${bw}, ${bws}, ${bwt}, ${bwst}. What is it at S = ${S}, T = ${T}? Round to 2 decimals.`, ans: sl, tol: .006, fa: f2(sl),
      h: 'Plug S, T and their product S × T = ' + S * T + '.', s: [`${bw} ${s8(bws * S)} ${s8(bwt * T)} ${s8(bwst * S * T)}.`], e: `<b>${f2(sl)}</b>.` }); } },
];
const m8rBrown = [
  { d: 1, f: () => { const bw = rint(15, 25) / 100, bws = -rint(5, 15) / 100, bwt = -rint(5, 15) / 100, bwst = rint(2, 8) / 100, S = pick([-1, 1]), T = pick([-1, 1]), v = bw + bws * S + bwt * T + bwst * S * T;
    return NUM({ q: `Complete the code: the slope of w at s = ${S}, t = ${T} in a three-way model. Round to 2 decimals.`, v: code(`b <- c(w = ${bw}, "w:s" = ${bws}, "w:t" = ${bwt}, "w:s:t" = ${bwst})`, `s <- ${S}; t <- ${T}`, '# TODO: slope of w at these s and t'), ans: v, tol: .006, fa: f2(v),
      h: 'Every term that contains w contributes.', s: ['b["w"] + b["w:s"] * s + b["w:t"] * t + ____', SOL(`b <- c(w = ${bw}, "w:s" = ${bws}, "w:t" = ${bwt}, "w:s:t" = ${bwst})`, `s <- ${S}; t <- ${T}`, 'unname(b["w"] + b["w:s"] * s + b["w:t"] * t + b["w:s:t"] * s * t)')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 1, f: () => { const g = pick([.1, .15, .2]), q = [pick([100, 120]), pick([50, 60, 70])], v = q[1] * (Math.exp(g) - 1);
    return NUM({ q: 'Log-linear model: promo multiplies sales by exp(γ). Complete the code: the extra units at the high price. Round to 1 decimal.', v: code(`q0 <- c(low_price = ${q[0]}, high_price = ${q[1]})   # baseline units`, `g <- ${g}                                       # promo coefficient, log scale`, '# TODO: lift = extra units from promo at each price', 'unname(lift[2])'), ans: v, tol: .06, fa: f1e(v),
      h: 'Promo multiplies baseline by exp(γ).', s: ['lift <- q0 * (____)', SOL(`q0 <- c(low_price = ${q[0]}, high_price = ${q[1]})`, `g <- ${g}`, 'lift <- q0 * (exp(g) - 1)', 'unname(lift[2])')], e: `<b>${f1e(v)}</b> vs ${f1e(q[0] * (Math.exp(g) - 1))} at the low price: an interaction created by the log scale.` }); } },
  { d: 2, f: () => { const o = r8_grid(), W = pick([-1, 1]), S = pick([-1, 0]), v = o.b[0] + o.b[1] * W + o.b[2] * S + o.b[3] * W * S;
    return NUM({ q: `Heat kills every bloom: μ = (linear predictor) × (1 − hot). Complete the code: blooms at w = ${W}, s = ${S}, cold (hot = 0). Round to 2 decimals.`, v: code(o.data, 'b <- coef(lm(blooms ~ w * s, data = d))', `w <- ${W}; s <- ${S}; hot <- 0`, '# TODO: mu with the (1 - hot) factor'), ans: v, tol: .006, fa: f2(v),
      h: 'Build the linear predictor, then multiply by (1 − hot).', s: ['(b[1] + b[2] * w + b[3] * s + b[4] * w * s) * ____', SOL(o.data, 'b <- coef(lm(blooms ~ w * s, data = d))', `w <- ${W}; s <- ${S}; hot <- 0`, 'unname((b[1] + b[2] * w + b[3] * s + b[4] * w * s) * (1 - hot))')], e: `<b>${f2(v)}</b>; with hot = 1 it would be 0.` }); } },
  { d: 2, f: () => { const p0 = pick([.08, .1, .15]), p1h = pick([.4, .5]), OR = pick([1.5, 2, 2.5]), v = r8_logit(r8_qlogis(p1h) + Math.log(OR)) - p1h;
    return NUM({ q: `A coupon has odds ratio ${OR} in a logit model. Complete the code: the gain in purchase probability for the high-intent segment. Round to 3 decimals.`, v: code(`p0 <- c(low = ${p0}, high = ${p1h})     # purchase probability without coupon`, `OR <- ${OR}`, '# TODO: p1 = probability with the coupon', 'unname(p1["high"] - p0["high"])'), ans: v, tol: .0006, fa: f3(v),
      h: 'Add log(OR) on the log-odds scale.', s: ['p1 <- plogis(qlogis(p0) + ____)', SOL(`p0 <- c(low = ${p0}, high = ${p1h})`, `OR <- ${OR}`, 'p1 <- plogis(qlogis(p0) + log(OR))', 'unname(p1["high"] - p0["high"])')], e: `<b>${f3(v)}</b>, larger than the gain for the low segment: the same OR, different absolute effects.` }); } },
  { d: 2, f: () => { const P1 = pick([8, 10]), P2 = pick([14, 16]), v = Math.exp(2) * (Math.exp(.2) - 1) * (P1 ** -1.5 - P2 ** -1.5) * 100;
    return NUM({ q: `Write the code yourself: log(q) = 2 + 0.2 × promo − 1.5 × log(p), with q in hundreds of units. Compute the extra units (in units) from promo at p = ${P1} and at p = ${P2}, and report the first minus the second. Round to 1 decimal.`, v: '', ans: v, tol: .06, fa: f1e(v),
      h: 'lift(p) = baseline(p) × (exp(0.2) − 1), baseline = exp(2) p<sup>−1.5</sup>.', s: ['lift <- function(p) 100 * exp(2) * p^-1.5 * (exp(0.2) - 1)', SOL('lift <- function(p) 100 * exp(2) * p^-1.5 * (exp(0.2) - 1)', `lift(${P1}) - lift(${P2})`)], e: `<b>${f1e(v)}</b> units: no product term, yet the lift depends on price.` }); } },
  { d: 3, f: () => { const e = shuffle(r8_E).slice(0, 8), c = [rint(30, 50) / 10, rint(5, 15) / 10, -rint(3, 8) / 10, rint(2, 6) / 10, rint(-4, 4) / 10, rint(-3, 3) / 10, rint(1, 4) / 10, rint(2, 6) / 10];
    const G = [], y = []; [-1, 1].forEach(t => [-1, 1].forEach(s => [-1, 1].forEach(w => G.push([w, s, t])))); G.forEach(([w, s, t], i) => y.push(+(c[0] + c[1] * w + c[2] * s + c[3] * t + c[4] * w * s + c[5] * w * t + c[6] * s * t + c[7] * w * s * t + e[i]).toFixed(1)));
    const v = sum(G.map(([w, s, t], i) => w * s * t * y[i])) / 8, data = `d <- expand.grid(w = c(-1, 1), s = c(-1, 1), t = c(-1, 1))\nd$y <- ${r8_vec(y)}`;
    return NUM({ q: 'Write the code yourself: fit the full three-way model on <code>d</code> and report the w × s × t coefficient. Round to 3 decimals.', v: code(data), ans: v, tol: .0006, fa: f3(v),
      h: 'y ~ w * s * t, then the "w:s:t" coefficient.', s: ['coef(lm(y ~ w * s * t, data = d))["w:s:t"]', SOL(data, 'coef(lm(y ~ w * s * t, data = d))["w:s:t"]')], e: `<b>${f3(v)}</b>. 8 rows, 8 coefficients: the fit is exact, so there is no error left to estimate.` }); } },
  { d: 3, f: () => { const g = pick([.15, .2, .25]), q0 = pick([60, 80, 140]), wrong = q0 * g, v = q0 * (Math.exp(g) - 1);
    return NUM({ q: 'The promo coefficient is on the log scale, but the code treats it as a proportion. What is the correct extra-units figure? Round to 1 decimal.', v: code(`q0 <- ${q0}; g <- ${g}`, 'q0 * g', `#> [1] ${fr(wrong, 3)}`), ans: v, tol: .06, fa: f1e(v),
      h: 'exp(γ) is the multiplier.', s: ['q0 * (exp(g) - 1)', SOL(`q0 <- ${q0}; g <- ${g}`, 'q0 * (exp(g) - 1)')], e: `<b>${f1e(v)}</b>. The approximation γ ≈ e<sup>γ</sup> − 1 only works for small γ.` }); } },
  { d: 1, f: () => { const a = -rint(20, 30) / 10, c = rint(5, 9) / 10, v = r8_logit(a + c);
    return NUM({ q: 'Read the output of a logit model fitted on data you don’t have. What is P(buy | coupon = 1)? Round to 3 decimals.', v: code('coef(glm(buy ~ coupon, family = binomial, data = shoppers))', '#> (Intercept)      coupon', `#>  ${fx(a, 1)}  ${fx(c, 1)}`), ans: v, tol: .0006, fa: f3(v),
      h: 'Inverse logit of intercept + coupon.', s: [SOL(`plogis(${fx(a, 1)} + ${fx(c, 1)})`)], e: `<b>${f3(v)}</b>.` }); } },
  { d: 1, f: () => RMC({ q: 'Which call estimates a separate price <b>elasticity</b> for each channel <code>ch</code>?', a: 'lm(log(q) ~ 0 + ch + ch:log(p), data = d)', x: ['lm(log(q) ~ log(p) + ch, data = d)', 'lm(q ~ 0 + ch + ch:p, data = d)', 'lm(log(q) ~ 0 + ch + ch:p, data = d)'],
      h: 'Elasticity = slope of log quantity on log price.', e: 'Log-log with index coding gives one elasticity per channel; ch:p on log(q) gives semi-elasticities.' }) },
];

// ---------- stripe challenges ----------
const BOSS8 = {
  white: () => { const o = GRP8(), xc = (o.a2 - o.a1) / (o.b1 - o.b2);
    return { ref: 'Inspired by practice problems 8E1–8E2', parts: [
      MC({ q: '(a) Which statement describes an interaction?', a: 'Onions caramelize only with low heat <i>and</i> enough moisture', x: ['A car goes faster with more cylinders or a better fuel injector', 'Political beliefs come from parents or from friends', 'Taller people and heavier people both buy larger clothes'], h: '', e: 'One factor matters only at the right level of the other.' }),
      MC({ q: '(b) Group lines are α[g] + β[g]x. With no interaction, the lines are…', a: 'Parallel', x: ['Crossing', 'Identical', 'Perpendicular'], h: '', e: 'Same slope, different intercepts.' }),
      NUM({ q: `(c) Group 1: ${o.a1} ${s8(o.b1)}x. Group 2: ${o.a2} ${s8(o.b2)}x. Crossing point? Round to 2 decimals.`, ans: xc, tol: .006, fa: f2(xc), h: '', s: [], e: `<b>${f2(xc)}</b>.` })] }; },
  yellow: () => { const [b1, b2] = pick(EL8), sb = pick([.3, .5]);
    return { ref: 'Inspired by the continent-index model of section 8.1, applied to price elasticity', parts: [
      NUM({ q: `Elasticities by index coding: online ${b1}, store ${b2}.<br><br>(a) In dummy form with store as baseline, the interaction coefficient δ?`, ans: b1 - b2, tol: .0006, fa: fr(b1 - b2, 3), h: '', s: [], e: `<b>${fr(b1 - b2, 3)}</b>.` }),
      MC({ q: '(b) Approximately how much do store sales change after a 2% price increase?', a: `About ${c8pct(b2 * 2)}`, x: [...new Set([b1 * 2, -b2 * 2, (b1 - b2) * 2, b2].map(v => `About ${c8pct(v)}`))].filter(t => t !== `About ${c8pct(b2 * 2)}`).slice(0, 3), h: '', e: `<b>About ${c8pct(b2 * 2)}</b>: %Δsales ≈ store elasticity × %Δprice = ${b2} × 2%. The online channel would move about ${c8pct(b1 * 2)}.` }),
      MC({ q: `(c) Dummy priors β ~ Normal(0, ${sb}), δ ~ Normal(0, ${sb}), independent. Which expression is the prior sd of the online elasticity β + δ?`, a: `√(${sb}² + ${sb}²)`, x: [`${sb} + ${sb}`, `√(${sb}² + ${sb}² + 2 × ${sb} × ${sb})`, `${sb}² + ${sb}²`], h: '', e: `<b>√(${sb}² + ${sb}²)</b> = ${sb} × √2: wider than the store elasticity’s ${sb}. Variances of independent terms add; adding the sds would assume perfect correlation.` })] }; },
  orange: () => { const dlt = rint(20, 60) / 10, s1 = .05, s2 = .04;
    return { ref: 'Inspired by practice problem 8H2 (refitting without an influential country)', parts: [
      MC({ q: `(a) The interaction model has WAIC ${dlt} lower than the additive one. Its Akaike weight between the two is…`, a: 'Above 0.5', x: ['Below 0.5', 'Exactly 0.5', 'Exactly 1'], h: '', e: '<b>Above 0.5</b>, but below 1: w = 1 / (1 + exp(−Δ/2)) with Δ the WAIC gap. The better model gets more weight, and the worse one keeps some.' }),
      MC({ q: `(b) Posterior sds of the two slopes are ${s1} and ${s2}, uncorrelated. If the two slopes were instead positively correlated, the sd of their contrast (difference) would…`, a: 'Be smaller', x: ['Be larger', 'Stay the same', 'Become exactly 0'], h: '', e: '<b>Be smaller</b>: var(β<sub>1</sub> − β<sub>2</sub>) = var(β<sub>1</sub>) + var(β<sub>2</sub>) − 2 cov. Errors that move together cancel in a difference. Uncorrelated, the sd is √(0.05² + 0.04²).' }),
      MC({ q: '(c) Dropping one influential country halves the contrast. The honest summary is…', a: 'A weaker interaction, partly driven by one case', x: ['No interaction once the country is dropped', 'The full-data estimate, unchanged and reliable', 'The country must be removed from all reports'], h: '', e: 'Report both, or use a robust likelihood.' })] }; },
  green: () => { const g = -rint(10, 40) / 100, dl = rint(20, 50) / 100;
    return { ref: 'Inspired by section 8.2 (the counterfactual effect of continent along ruggedness)', parts: [
      NUM({ q: `μ = α + γA + βx + δ(A × x), γ = ${g}, δ = ${dl}.<br><br>(a) Effect of A at x = 0?`, ans: g, tol: .0006, fa: fr(g, 3), h: '', s: [], e: `<b>${g}</b>.` }),
      NUM({ q: '(b) Effect of A at x = 1? Round to 3 decimals.', ans: g + dl, tol: .0006, fa: f3(g + dl), h: '', s: [], e: `<b>${f3(g + dl)}</b>.` }),
      NUM({ q: '(c) At what x does the effect of A change sign? Round to 2 decimals.', ans: -g / dl, tol: .006, fa: f2(-g / dl), h: '', s: [], e: `<b>${f2(-g / dl)}</b>.` })] }; },
  blue: () => { const t = TUL8();
    return { ref: 'Inspired by practice problem 8H1 (tulips: water, shade and bed)', parts: [
      NUM({ q: `μ = ${t.a} ${s8(t.bw)}W ${s8(t.bs)}S ${s8(t.bws)}WS.<br><br>(a) Slope of water in full sun (S = −1)? Round to 2 decimals.`, ans: t.bw - t.bws, tol: .006, fa: f2(t.bw - t.bws), h: '', s: [], e: `<b>${f2(t.bw - t.bws)}</b>.` }),
      NUM({ q: '(b) Slope of water in full shade (S = 1)? Round to 2 decimals.', ans: t.bw + t.bws, tol: .006, fa: f2(t.bw + t.bws), h: '', s: [], e: `<b>${f2(t.bw + t.bws)}</b>.` }),
      MC({ q: '(c) Adding the bed (index-coded intercepts α[bed]) to this model changes…', a: 'Only the baseline level of each bed', x: ['The sign of the water × shade interaction', 'Nothing, since categories cannot enter', 'The scale on which W and S are measured'], h: '', e: 'Index-coded intercepts add group shifts; compare models with and without bed using WAIC.' })] }; },
  purple: () => { const sd = pick([.25, .5]);
    return { ref: 'Inspired by practice problem 8M4 (sign-constrained priors)', parts: [
      MC({ q: `(a) Prior β ~ Normal(0, ${sd}); slopes beyond ±0.5 are implausible. Roughly what share of the prior lies beyond ±0.5?`, a: sd === .25 ? 'About 5%' : 'About 32%', x: sd === .25 ? ['About 16%', 'About 32%', 'About 68%'] : ['About 5%', 'About 16%', 'About 68%'], h: '', e: `<b>${sd === .25 ? 'About 5%' : 'About 32%'}</b>: ±0.5 is ±${.5 / sd} prior sd, and the 68–95 rule leaves about ${sd === .25 ? '5' : '32'}% outside.` }),
      MC({ q: '(b) Which parameterization forces a negative shade slope?', a: 'β<sub>S</sub> = −exp(θ), θ ~ Normal(−2, 0.5)', x: ['β<sub>S</sub> = exp(θ), θ ~ Normal(−2, 0.5)', 'β<sub>S</sub> = −θ, θ ~ Normal(−2, 0.5)', 'β<sub>S</sub> = θ − 2, θ ~ Normal(0, 0.5)'], h: '', e: 'Minus a positive number is always negative.' }),
      MC({ q: '(c) How do you check the constrained priors?', a: 'Simulate prior lines in each panel', x: ['Fit the model and inspect the posterior', 'Compare WAIC with and without them', 'Check that the priors integrate to 1'], h: '', e: 'Prior predictive simulation, panel by panel.' })] }; },
  brown: () => { const t = TUL8();
    return { ref: 'Inspired by practice problems 8M1–8M2 (tulips grown in hot and cold greenhouses)', parts: [
      NUM({ q: `μ = (${t.a} ${s8(t.bw)}W ${s8(t.bs)}S ${s8(t.bws)}WS) × (1 − H).<br><br>(a) μ at W = 1, S = −1, cold (H = 0)? Round to 2 decimals.`, ans: mu8(t, 1, -1), tol: .006, fa: f2(mu8(t, 1, -1)), h: '', s: [], e: `<b>${f2(mu8(t, 1, -1))}</b>.` }),
      NUM({ q: '(b) Same W and S, hot (H = 1)?', ans: 0, tol: .001, fa: '0', h: '', s: [], e: '<b>0</b>.' }),
      MC({ q: '(c) Written as a linear model, this needs…', a: 'H, W×H, S×H and W×S×H terms', x: ['Only a main effect of H', 'H and W×H terms only', 'W×S×H only, no other H terms'], h: '', e: 'Multiplying the whole predictor by (1 − H) is a three-way interaction model with constraints.' })] }; },
};

// ---------- lessons ----------
const R8 = { a1: .89, b1: .13, a2: 1.05, b2: -.14 };
const T8 = { a: .36, bw: .21, bs: -.11, bws: -.14 };
const tri8 = (t, prior) => panels([-1, 0, 1].map(s => [`S = ${s}`, xyPlot({ xr: [-1, 1], yr: [0, 1], xt: [-1, 0, 1], yt: [0, .5, 1], fns: (prior || [t]).map((p, i) => ({ f: w => mu8(p, w, s), color: prior ? 'var(--ink)' : 'var(--green)', wd: prior ? 1 : 2, op: prior ? .35 : 0 })), xl: 'W', w: 150, h: 120, label: `predicted blooms against water with shade fixed at ${s}` })]));
const PRI8 = [[.5, .2, -.3, -.25], [.4, -.15, .1, .3], [.6, .35, .2, -.4], [.3, .05, -.1, .1], [.5, -.3, -.2, .2]].map(([a, bw, bs, bws]) => ({ a, bw, bs, bws }));
const CH8_LESSONS = {
white: `
${kt([['Interaction', 'The effect of x depends on the value of z', 'slope of x is a function of z'], ['Effect modification', 'Same idea, epidemiology’s name; z is the moderator', 'heterogeneous effects'], ['Additive model', 'Groups share one slope; lines are parallel', 'μ = α + βx + γA'], ['Interaction model', 'Each group gets its own slope', 'μ = α[g] + β[g]x']])}
${panels([['Additive: parallel', xyPlot({ xr: [0, 1], yr: [.6, 1.2], xt: [0, .5, 1], yt: [.7, 1, 1.2], fns: [{ f: x => .89 + .0 * x, color: 'var(--green)' }, { f: x => 1.05 + .0 * x }], xl: 'ruggedness', yl: 'log GDP', w: 200, h: 140, label: 'two parallel horizontal lines' })], ['Interaction: slopes differ', xyPlot({ xr: [0, 1], yr: [.6, 1.2], xt: [0, .5, 1], yt: [.7, 1, 1.2], fns: [{ f: x => R8.a1 + R8.b1 * (x - .215), color: 'var(--green)' }, { f: x => R8.a2 + R8.b2 * (x - .215) }], xl: 'ruggedness', yl: 'log GDP', w: 200, h: 140, label: 'Africa line rising and other line falling' })]])}
<p class="terms">Green: African countries · dark: other countries · ruggedness rescaled to 0–1, log GDP divided by its mean</p>
<p>Outside Africa, rugged terrain predicts lower GDP. In Africa it predicts higher GDP. No single slope fits both, and adding a continent dummy only moves the line up or down. Splitting the data in two would give the two slopes, but loses shared parameters, the posterior of the difference and model comparison. One model with an interaction keeps all three.</p>`,
yellow: `
${kt([['Index coding', 'One intercept and one slope per group', 'μ = α[g] + β[g](x − x̄)'], ['Dummy coding', 'Baseline group plus shifts', 'μ = α + γA + βx + δ(A × x)'], ['δ', 'Difference in slopes, not a slope', 'δ = β[1] − β[2]'], ['Centering', 'Puts x = 0 at the sample mean', 'α[g] = μ of group g at average x']])}
<div class="eq">μ<sub>i</sub> = α[g<sub>i</sub>] + β[g<sub>i</sub>](x<sub>i</sub> − x̄)</div>
<p class="terms">μ<sub>i</sub> = expected outcome of row i · g<sub>i</sub> = group of row i · α[g] = intercept of group g · β[g] = slope of group g · x̄ = sample mean of x</p>
${tbl(['Channel', 'Elasticity β[c]', '+10% price → sales'], [['Online', '−2.1', f1e((1.1 ** -2.1 - 1) * 100) + '%'], ['Store', '−1.3', f1e((1.1 ** -1.3 - 1) * 100) + '%']])}
<p style="margin-top:10px">Same fit, two parameterizations. Index coding gives every group the same prior. With a dummy, the A = 1 slope is β + δ, so its prior is wider. In log-log demand models, a channel-specific slope is a channel-specific <b>price elasticity</b>.</p>`,
orange: `
${kt([['Contrast', 'Difference of two parameters, computed draw by draw', 'β[1] − β[2]'], ['Sd of a contrast', 'Uses both variances and the covariance', '√(v<sub>1</sub> + v<sub>2</sub> − 2c)'], ['ΔWAIC / ΔPSIS', 'Does the interaction predict better out of sample?', 'compare on the same rows'], ['Influential observation', 'One case that moves the slopes', 'Pareto k > 0.7 → robust likelihood']])}
${coefPlot([['β[Africa]', .13, .04, .22, 'var(--green)'], ['β[other]', -.14, -.21, -.07], ['difference', .27, .15, .39, 'var(--ink)']], [-.4, .4])}
<div class="eq">sd(β<sub>1</sub> − β<sub>2</sub>) = √( var β<sub>1</sub> + var β<sub>2</sub> − 2 cov(β<sub>1</sub>, β<sub>2</sub>) )</div>
<p class="terms">var = posterior variance · cov = posterior covariance between the two slopes</p>
<p>Never compare intervals by eye. Compute the contrast, then ask how much the interaction improves out-of-sample prediction (Module 7) and whether it survives a robust likelihood.</p>`,
green: `
${kt([['Symmetry', 'x modifies z exactly as much as z modifies x', 'one parameter, two readings'], ['Counterfactual contrast', 'Change the group, hold x fixed', 'μ(A = 1, x) − μ(A = 0, x)'], ['Cross-partial', 'How the slope of x changes per unit of z', '∂²μ / ∂x∂z = δ'], ['Main effect with interaction', 'Effect of A only where x = 0', 'γ = effect of A at x = 0']])}
<div class="eq">μ(A = 1, x) − μ(A = 0, x) = γ + δx</div>
<p class="terms">γ = effect of A at x = 0 · δ = interaction coefficient · x = moderator value</p>
${xyPlot({ xr: [0, 1], yr: [-.3, .2], xt: [0, .5, 1], yt: [-.2, 0, .2], fns: [{ f: () => 0, color: 'var(--muted)', wd: 1 }, { f: x => (R8.a1 - R8.a2) + (R8.b1 - R8.b2) * (x - .215), color: 'var(--green)' }], xl: 'ruggedness', yl: 'Africa − other', w: 260, h: 150, label: 'difference between Africa and other countries rising from negative to positive' })}
<p>The same model, read the other way: the predicted gap between being in Africa and not is negative on smooth terrain and positive on very rugged terrain. Pricing reading: if β<sub>price × promo</sub> > 0, promo flattens the price curve <i>and</i> its lift grows with price.</p>`,
blue: `
${kt([['Continuous interaction', 'Product of two continuous predictors', 'β<sub>WS</sub> W × S'], ['Simple slope', 'Slope of W at a given S', 'β<sub>W</sub> + β<sub>WS</sub>S'], ['Conditional main effect', 'β<sub>W</sub> = slope of W at S = 0', 'center S to make 0 meaningful'], ['Simple slope uncertainty', 'Depends on S', 'var β<sub>W</sub> + S² var β<sub>WS</sub> + 2S cov']])}
<div class="eq">μ = α + β<sub>W</sub>W + β<sub>S</sub>S + β<sub>WS</sub>WS&nbsp;&nbsp;⇒&nbsp;&nbsp;∂μ/∂W = β<sub>W</sub> + β<sub>WS</sub>S</div>
<p class="terms">μ = expected blooms (scaled 0–1) · W = water, centered · S = shade, centered · β<sub>W</sub>, β<sub>S</sub> = conditional main effects · β<sub>WS</sub> = interaction</p>
${tbl(['Shade S', 'Slope of water', 'Reading'], [['−1 (sun)', f2(T8.bw - T8.bws), 'water helps a lot'], ['0', f2(T8.bw), 'β<sub>W</sub>'], ['1 (shade)', f2(T8.bw + T8.bws), 'water barely helps']])}
<p style="margin-top:10px">Plants need both light and water: shade weakens the benefit of water. The same structure appears in pricing, e.g. discount × temperature: a discount sells fewer extra ice creams on days people would buy anyway.</p>`,
purple: `
${kt([['Conditional effect plot', 'Outcome vs x in panels at fixed z', 'a.k.a. interaction plot, triptych'], ['Prior predictive check', 'Simulate lines from the priors, panel by panel', 'are impossible curves likely?'], ['Interaction prior scale', 'Comparable to the main effects', 'e.g. Normal(0, 0.25) on 0–1 outcome'], ['Sign-constrained prior', 'Forces a known direction', 'β = exp(θ) > 0, β = −exp(θ) < 0']])}
<p><b>Posterior</b> (fitted tulips model):</p>
${tri8(T8)}
<p><b>Prior predictive</b> (five draws, all slopes free):</p>
${tri8(T8, PRI8)}
<p class="terms">W = water, S = shade, both centered · y-axis = predicted blooms (0–1)</p>
<p>The slope falls from panel to panel: that is β<sub>WS</sub> < 0. Plot the prior lines the same way before fitting: if many go far outside 0–1 across W’s range, tighten or constrain the priors.</p>`,
brown: `
${kt([['Three-way interaction', 'The two-way interaction depends on a third variable', 'β<sub>WST</sub> W × S × T'], ['Full factorial model', 'All products of k predictors', '2<sup>k</sup> coefficients'], ['Implicit interaction', 'Created by a nonlinear link (log, logit)', 'additive on log scale = multiplicative on outcome scale'], ['Elasticity by segment', 'Log-log slope per group', 'log q = α[c] + β[c] log p']])}
<div class="eq">sales = e<sup>α</sup> · price<sup>β</sup> · e<sup>γ promo</sup>&nbsp;&nbsp;⇒&nbsp;&nbsp;lift = baseline × (e<sup>γ</sup> − 1)</div>
<p class="terms">α = log baseline level · β = price elasticity · γ = promo effect on the log scale · baseline = sales without promo at the current price</p>
${tbl(['Price', 'Baseline', 'Promo lift (γ = 0.2)'], [['Low', '120', f1e(120 * (Math.exp(.2) - 1))], ['High', '60', f1e(60 * (Math.exp(.2) - 1))]])}
<p style="margin-top:10px">No product term, yet the unit lift depends on price. Always say on which scale an interaction is claimed. With heat that kills every bloom, the whole linear predictor is multiplied by (1 − H): a three-way interaction in disguise.</p>`,
black: `<p>The grading mixes every belt of this module, with and without R.</p><ul><li>10 questions at Level 2 and 3.</li><li>No hints.</li><li>8 correct earns the black belt, and every belt you have not earned yet.</li></ul>
<p><b>Same idea, other names.</b> Interaction = effect modification = moderation = heterogeneous effect. Moderator = effect modifier. Simple slope = conditional effect = marginal effect (∂μ/∂x). Conditional effect plot = interaction plot = triptych. Index coding = cell-means coding; dummy coding = treatment coding. In R: <code>x * g</code> = <code>x + g + x:g</code>.</p>`,
};

const CH8_BELTS = [
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#C9CDCB', section: '8.1 Building an interaction', skill: 'Interactions and effect modification', blurb: 'When the slope depends on the group.', gens: m8White, rgens: m8rWhite, boss: BOSS8.white, rnote: ['m_add <- lm(y ~ x + g, data = d)    # parallel lines', 'm_int <- lm(y ~ x * g, data = d)    # = x + g + x:g', 'AIC(m_add, m_int)'] },
  { id: 'yellow', name: 'Yellow', color: '#F5C842', edge: '#C99A12', section: '8.1 Building an interaction', skill: 'Index and dummy coding of interactions', blurb: 'One slope per group, or shifts from a baseline.', gens: m8Yellow, rgens: m8rYellow, boss: BOSS8.yellow, rnote: ['d$x_c <- d$x - mean(d$x)', 'm <- lm(y ~ 0 + g + g:x_c, data = d)   # index coding', 'coef(m)    # gA, gB, gA:x_c, gB:x_c', 'lm(log(q) ~ 0 + ch + ch:log(p), data = d)   # elasticity per channel'] },
  { id: 'orange', name: 'Orange', color: '#F28C38', edge: '#C2620F', section: '8.1 Building an interaction', skill: 'Slope contrasts and model comparison', blurb: 'Is the difference real, and does it predict?', gens: m8Orange, rgens: m8rOrange, boss: BOSS8.orange, rnote: ['draws <- MASS::mvrnorm(1e4, coef(m), vcov(m))', 'diff <- draws[, "gA:x_c"] - draws[, "gB:x_c"]', 'quantile(diff, c(0.055, 0.945)); mean(diff > 0)'] },
  { id: 'green', name: 'Green', color: '#2E9E61', edge: '#1F7A4D', section: '8.2 Symmetry of interactions', skill: 'Symmetry and counterfactual contrasts', blurb: 'x modifies z as much as z modifies x.', gens: m8Green, rgens: m8rGreen, boss: BOSS8.green, rnote: ['nd <- data.frame(x_c = seq(-0.2, 0.8, by = 0.05))', 'eff <- predict(m, transform(nd, g = "A")) - predict(m, transform(nd, g = "B"))', 'plot(nd$x_c, eff, type = "l"); abline(h = 0, lty = 2)'] },
  { id: 'blue', name: 'Blue', color: '#3B82F6', edge: '#2563C9', section: '8.3 Continuous interactions', skill: 'Continuous interactions and simple slopes', blurb: 'The slope of W is a line in S.', gens: m8Blue, rgens: m8rBlue, boss: BOSS8.blue, rnote: ['d$w <- d$water - mean(d$water); d$s <- d$shade - mean(d$shade)', 'm <- lm(blooms ~ w * s, data = d)', 'b <- coef(m); b["w"] + b["w:s"] * c(-1, 0, 1)   # simple slopes'] },
  { id: 'purple', name: 'Purple', color: '#8B5CF6', edge: '#6B3FD6', section: '8.3 Continuous interactions', skill: 'Conditional effect plots and interaction priors', blurb: 'Triptychs for the posterior and the prior.', gens: m8Purple, rgens: m8rPurple, boss: BOSS8.purple, rnote: ['par(mfrow = c(1, 3)); w_seq <- seq(-1, 1, length.out = 30)', 'for (s in -1:1) plot(w_seq, b[1] + b[2]*w_seq + b[3]*s + b[4]*w_seq*s, type = "l", ylim = c(0, 1))', 'bw_prior <- rnorm(1e4, 0, 0.25); mean(abs(bw_prior) > 0.5)'] },
  { id: 'brown', name: 'Brown', color: '#8A5A34', edge: '#64401F', section: '8.3 Continuous interactions', skill: 'Higher-order and implicit interactions', blurb: 'Three-way terms and nonlinear links.', gens: m8Brown, rgens: m8rBrown, boss: BOSS8.brown, rnote: ['m3 <- lm(blooms ~ w * s * t, data = d)   # 8 coefficients', 'mu <- (b[1] + b[2]*w + b[3]*s + b[4]*w*s) * (1 - hot)', 'm_ll <- lm(log(q) ~ log(p) + promo, data = d)   # multiplicative lift'] },
  { id: 'black', name: 'Black', color: '#1C1F24', edge: '#000000', section: 'Module exam', skill: 'Grading', blurb: '10 mixed questions. Pass with 8.', gens: [], rgens: [], exam: true },
];

// ---------- Module 8 · context exercises (sports betting, business, pricing) ----------
const x8f1 = x => fx(x, 1);
const x8s = x => (x < 0 ? `− ${fr(-x, 3)}` : `+ ${fr(x, 3)}`);
// home advantage that grows with venue altitude (km): edge = h + d × altitude
const x8Alt = () => ({ a: rint(-10, 10) / 10, h: rint(20, 35) / 10, b: rint(-5, 5) / 10 || .2, d: rint(10, 30) / 10, A: pick([.2, .5, 1, 1.6]) });
// lift (extra units) vs discount depth (pp) by loyalty tier
const x8Tier = () => ({ a1: rint(5, 15), a2: rint(8, 20), b1: rint(8, 14) / 10, b2: rint(16, 26) / 10 });
// NBA total points: mu = a + bP*P + bO*O + dPO*P*O (pace, offense centered)
const x8Tot = () => ({ a: rint(218, 232), bP: rint(18, 26) / 10, bO: rint(25, 40) / 10, d: rint(2, 6) / 10 });

addCtx(CH8_BELTS, 'white', [
  cq(1, 'A team’s power-play goal rate depends on how good the opponent’s penalty kill is. In a model of power-play goals, this is…', 'A power play × penalty kill interaction',
    ['A confounder of power-play strength', 'Two separate additive team effects', 'A collider between the two special teams'],
    'Does the effect of one depend on the level of the other?', 'The payoff of a strong power play shrinks against a strong penalty kill: the effect of one variable depends on the other.'),
  { d: 2, f: () => { const o = x8Alt(), e = o.h + o.d * o.A;
    return NUM({ q: `NBA point margin: μ = α + ${o.h} × home ${x8s(o.b)} × altitude ${x8s(o.d)} × (home × altitude), altitude in km. What is the home advantage, in points, at a ${o.A} km arena? Round to 1 decimal.`, ans: e, tol: .06, fa: x8f1(e),
      h: 'Effect of home = home coefficient + interaction × altitude.', s: [`${o.h} + ${o.d} × ${o.A}.`], e: `<b>${x8f1(e)}</b> points. At sea level it is ${o.h}: the home edge grows with altitude.` }); } },
], []);

addCtx(CH8_BELTS, 'yellow', [
  { d: 1, f: () => { const o = x8Tier();
    return NUM({ q: `Extra units sold per percentage point of discount, index-coded by loyalty tier: β[basic] = ${o.b1}, β[gold] = ${o.b2}. In dummy form with basic as baseline, what is the interaction coefficient (gold × discount)?`, ans: o.b2 - o.b1, tol: .0006, fa: fr(o.b2 - o.b1, 3),
      h: 'The dummy interaction is the difference in slopes.', s: [`${o.b2} − ${o.b1}.`], e: `<b>${fr(o.b2 - o.b1, 3)}</b> extra units per pp for gold customers.` }); } },
  cq(2, 'Why index-code the home advantage by arena, rather than dummy-code it with one baseline arena?', 'Every arena’s home edge gets the same prior',
    ['It always estimates smaller home edges', 'It needs fewer games to fit the model', 'It makes arena effects independent of teams'],
    'In dummy form, non-baseline arenas are baseline + shift.', 'With a dummy, every non-baseline edge is the sum of two parameters, so its prior is wider. Index coding treats all arenas symmetrically; the fitted lines are the same.'),
], []);

addCtx(CH8_BELTS, 'orange', [
  { d: 1, f: () => { const v = Array.from({ length: 10 }, () => rint(-10, 30) / 10), k = v.filter(x => x > 0).length;
    return NUM({ q: `Ten posterior draws of (home edge at a high-altitude arena − home edge at a sea-level arena), in points: ${v.join(', ')}. What share of the posterior is above 0?`, ans: k / 10, tol: .001, fa: fr(k / 10, 1),
      h: 'Count the positive draws, divide by 10.', s: [`${k} positive draws.`], e: `<b>${fr(k / 10, 1)}</b>.` }); } },
  { d: 2, f: () => { const o = x8Tier(), D = pick([3, 5, 8]), g = (o.b2 - o.b1) * D;
    return NUM({ q: `Posterior mean discount slopes: gold ${o.b2}, basic ${o.b1} extra units per pp. You deepen the discount by ${D} pp for both tiers. By how many more units does the gold lift grow than the basic lift? Round to 1 decimal.`, ans: g, tol: .06, fa: x8f1(g),
      h: 'Contrast of slopes × change in discount.', s: [`(${o.b2} − ${o.b1}) × ${D}.`], e: `<b>${x8f1(g)}</b> units. The contrast, not each slope alone, answers the targeting question.` }); } },
], []);

addCtx(CH8_BELTS, 'green', [
  cq(1, '“Power-play skill matters more against weak penalty kills.” Which statement is the same claim?', '“Penalty-kill skill matters more against strong power plays”',
    ['“Strong power plays cause weak penalty kills in rivals”', '“Power play and penalty kill have purely additive effects”', '“Penalty-kill skill never depends on the opponent’s power play”'],
    'Interactions are symmetric.', 'If the effect of power play depends on penalty kill, the effect of penalty kill depends on power play. Same parameter, two readings.'),
  { d: 2, f: () => { const o = x8Tot(), P = pick([-2, -1, 1, 2, 3]), e = o.bO + o.d * P;
    return NUM({ q: `NBA total points: μ = α + ${o.bP} P + ${o.bO} O + ${o.d} P×O, with P = pace and O = combined offensive rating, both centered. What is the effect on μ of +1 in O when P = ${P}? Round to 2 decimals.`, ans: e, tol: .006, fa: f2(e),
      h: 'Effect of O = β<sub>O</sub> + δ × P.', s: [`${o.bO} ${x8s(o.d * P)}.`], e: `<b>${f2(e)}</b> points. Offense is worth more in fast games, and pace is worth more between good offenses.` }); } },
], []);

addCtx(CH8_BELTS, 'blue', [
  { d: 1, f: () => { const o = x8Tot(), O = pick([-2, -1, 1, 2]), s = o.bP + o.d * O;
    return NUM({ q: `NBA totals: μ = α + ${o.bP} P + ${o.bO} O + ${o.d} P×O (centered). What is the simple slope of pace when O = ${O}? Round to 2 decimals.`, ans: s, tol: .006, fa: f2(s),
      h: 'Slope of P = β<sub>P</sub> + δ × O.', s: [`${o.bP} ${x8s(o.d * O)}.`], e: `<b>${f2(s)}</b> points per extra possession.` }); } },
  { d: 2, f: () => { const bD = rint(15, 30) / 10, dl = -rint(4, 9) / 10, z = -bD / dl;
    return NUM({ q: `Bakery items: lift = α + ${bD} D ${x8s(dl)} D×E, with D = discount (pp) and E = days until expiry. At how many days to expiry does the discount stop adding sales? Round to 1 decimal.`, ans: z, tol: .06, fa: x8f1(z),
      h: 'Set the simple slope of D to 0.', s: [`${bD} ${x8s(dl)} × E = 0.`, `E = ${bD} / ${fr(-dl, 2)}.`], e: `<b>${x8f1(z)}</b> days. Discounts sell items close to expiry; on fresh items they mostly give away margin.` }); } },
], []);

addCtx(CH8_BELTS, 'purple', [
  cq(1, 'A conditional effect plot for NHL power-play goals shows goals vs own power-play strength in three panels: weak, average and strong opponent penalty kill. The lines get flatter from left to right. What does this show?', 'A negative power play × penalty kill interaction',
    ['No interaction: the panels share an intercept', 'A positive power play × penalty kill interaction', 'Power-play strength has no effect at all'],
    'Slope in each panel = simple slope at that penalty-kill level.', 'Flatter lines against stronger penalty kills mean the power-play effect shrinks as the opponent’s penalty kill improves.'),
  { d: 2, f: () => { const h = pick([2, 3, 4]), M = pick([8, 10, 12]), A = pick([1.6, 2]), b = (M - h) / A;
    return NUM({ q: `Home edge = ${h} + δ × altitude (km), in NBA points. Arenas go up to ${A} km, and a home edge above ${M} points is implausible. What is the largest δ that keeps the edge at ${A} km below ${M}? Round to 2 decimals.`, ans: b, tol: .006, fa: f2(b),
      h: 'Solve h + δA = bound.', s: [`δ = (${M} − ${h}) / ${A}.`], e: `<b>${f2(b)}</b>. Choose the prior sd for δ so little mass lies beyond this: a prior predictive check in numbers.` }); } },
], []);

addCtx(CH8_BELTS, 'brown', [
  { d: 1, f: () => { const l0 = pick([2.6, 2.8, 3.0, 3.2]), h = pick([.1, .15, .05, .2]), a = `${fr(l0, 1)} × exp(${h})`;
    return MC({ q: `NHL goals: log λ = μ + attack − defense + h × home, where λ = expected goals and h = home advantage on the log scale. A team expects ${fr(l0, 1)} goals away; h = ${h}. Which expression gives its expected goals at home?`, a, x: [`${fr(l0, 1)} + exp(${h})`, `exp(${fr(l0, 1)} + ${h})`, `log(${fr(l0, 1)}) + ${h}`],
      h: 'On the log scale terms add; on the goals scale they multiply.', s: [`log λ<sub>home</sub> = log λ<sub>away</sub> + ${h}. Undo the log on both sides.`],
      e: `<b>${a}</b>: λ<sub>home</sub> = λ<sub>away</sub> × e<sup>h</sup>. log(${fr(l0, 1)}) + ${h} is log λ<sub>home</sub>, still on the log scale; exp(${fr(l0, 1)} + ${h}) treats ${fr(l0, 1)} goals as a log value; adding exp(${h}) mixes the two scales.` }); } },
  { d: 2, f: () => { const h = pick([.1, .15, .2]), s = pick([3.4, 3.6]), w = pick([2.2, 2.4]), a = 'The strong offense';
    return MC({ q: `Same log-linear NHL model, home advantage h = ${h} for every team, with no attack × home term. A strong offense expects ${s} goals away, a weak one ${w}. Which offense gains more <b>extra</b> goals at home?`, a, x: ['The weak offense', 'Both gain the same number', 'Neither gains, since h is shared'],
      h: 'Extra goals = λ<sub>away</sub> × (e<sup>h</sup> − 1), where λ<sub>away</sub> = expected goals away.', s: ['The factor e<sup>h</sup> − 1 is the same for both teams. What differs?'],
      e: `<b>${a}</b>. Both get the same <i>percentage</i> boost, e<sup>h</sup> − 1, but ${s} × (e<sup>h</sup> − 1) is larger than ${w} × (e<sup>h</sup> − 1). No product term, yet home advantage interacts with attack on the goals scale.` }); } },
], []);

// ---------- Module 8 · business exercises (elasticity, forecasting, pricing) ----------
const y8r = (a, b) => rint(a * 10, b * 10) / 10;
const y8TIER = ['budget', 'mid', 'premium'];

addCtx(CH8_BELTS, 'white', [
  cq(1, 'Price elasticity is −2.5 online and −1.1 in stores. In a regression of log sales on log price, this calls for…', 'An interaction between log price and channel',
    ['A channel dummy without any price term', 'Dropping the store data from the model', 'A quadratic term in log price for both channels'],
    'The slope of log price differs by channel.', 'A channel dummy only shifts the intercept. Letting the elasticity differ needs log price × channel (or one slope per channel).'),
  { d: 2, f: () => { const e = -y8r(1, 2), dl = y8r(.3, .9), dp = pick([5, 10]), ch = (e + dl) * dp;
    return NUM({ q: `log Q = α + ε log P + γ Premium + δ (log P × Premium), with ε = ${e} and δ = ${dl}. Premium = 1 for premium-tier customers. By approximately what percent do premium customers’ purchases change after a ${dp}% price increase?`, ans: ch, tol: .06, fa: f1e(ch),
      h: 'Premium elasticity = ε + δ; %ΔQ ≈ elasticity × %ΔP. ε = base elasticity, δ = elasticity shift for premium.', s: [`${e} + ${dl} = ${fr(e + dl, 2)}.`, `${fr(e + dl, 2)} × ${dp}.`], e: `<b>${f1e(ch)}%</b>, versus ${f1e(e * dp)}% for other customers.` }); } },
], []);

addCtx(CH8_BELTS, 'yellow', [
  { d: 1, f: () => { const e = -y8r(1.8, 2.6), d1 = y8r(.3, .7), d2 = y8r(.8, 1.4), j = rint(0, 2), v = e + [0, d1, d2][j];
    return NUM({ q: `Dummy coding with budget as baseline: elasticity ${e}, shift for mid +${d1}, shift for premium +${d2}. In index coding (one elasticity per tier), what is the elasticity for the <b>${y8TIER[j]}</b> tier?`, ans: v, tol: .006, fa: fr(v, 2),
      h: 'Index value = baseline + that tier’s shift (0 for the baseline).', s: [`${e} + ${[0, d1, d2][j]}.`], e: `<b>${fr(v, 2)}</b>.` }); } },
  { d: 3, f: () => { const b = pick([2, 3, 4]), g = rint(60, 120), dl = pick([1, 2, 3]), t = rint(20, 50), d = g + dl * t;
    return NUM({ q: `Weekly demand forecast: sales = α + ${b}·week + ${g}·holiday + ${dl}·(week × holiday), holiday = 1 in holiday weeks. How many more units does the model forecast for a holiday week than a normal week at week ${t}?`, ans: d,
      h: 'Holiday effect = γ + δ × week, where γ = holiday shift and δ = extra trend in holiday weeks.', s: [`${g} + ${dl} × ${t}.`], e: `<b>${d}</b> units: the holiday lift grows with the trend.` }); } },
], []);

addCtx(CH8_BELTS, 'orange', [
  { d: 1, f: () => { const v = Array.from({ length: 10 }, () => y8r(-1.4, .4)), k = v.filter(x => x < 0).length;
    return NUM({ q: `Ten posterior draws of ε<sub>online</sub> − ε<sub>store</sub> (difference in price elasticities): ${v.join(', ')}. What share of the posterior says online customers are more price-sensitive (difference below 0)?`, ans: k / 10, tol: .001, fa: fr(k / 10, 1),
      h: 'Count the negative draws, divide by 10.', s: [`${k} negative draws.`], e: `<b>${fr(k / 10, 1)}</b>.` }); } },
  { d: 3, f: () => { const n = pick([100, 144, 196]), sd = pick([.3, .4, .5]), se = Math.sqrt(n) * sd, o = c8se(pick([0, 1, 2, 3]), se), a = C8SE[o.k];
    return MC({ q: `Adding a price × season interaction to a weekly demand forecast improves elpd (PSIS-LOO) by ${o.d}. There are ${n} weeks and the pointwise elpd differences have sd ${sd}. How many standard errors is the improvement?`, a, x: C8SE.filter(t => t !== a),
      h: 'SE of the difference = √n × sd of the pointwise differences, where n = weeks.', s: [`SE = √${n} × ${sd} = ${fr(se, 2)}. Compare ${o.d} with 1, 2 and 3 times that.`],
      e: `<b>${a}</b>: ${o.d} / ${fr(se, 2)} ≈ ${f1e(o.z)} SE. ${o.z < 2 ? 'Weak evidence that the interaction helps the forecast.' : 'The interaction clearly improves the forecast.'}` }); } },
], []);

addCtx(CH8_BELTS, 'green', [
  cq(1, 'When forecasting December demand, a 20% discount lifts sales more in December than in other months. The same interaction also says…', 'The December boost is bigger with a discount',
    ['Discounts have no effect on sales outside December', 'December sales do not depend on discounts', 'The discount effect is the same every month'],
    'Interactions are symmetric.', 'If December modifies the discount effect, the discount modifies the December effect by the same parameter.'),
  { d: 2, f: () => { const bp = rint(20, 50), bd = rint(10, 30), bpd = rint(10, 40), w = Math.random() < .5;
    return NUM({ q: `Weekly units = α + ${bp}·promo + ${bd}·display + ${bpd}·(promo × display). What is the extra lift from ${w ? 'a promo when the product is also on display' : 'a display when the product is also on promo'}?`, ans: (w ? bp : bd) + bpd,
      h: `Effect of ${w ? 'promo' : 'display'} = its own coefficient + interaction × the other variable (= 1).`, s: [`${w ? bp : bd} + ${bpd}.`], e: `<b>${(w ? bp : bd) + bpd}</b> units. The same ${bpd} appears in both readings.` }); } },
], []);

addCtx(CH8_BELTS, 'blue', [
  { d: 2, f: () => { const b = -y8r(.6, 1.2), g = -y8r(.1, .3), lp = pick([1, 1.5, 2, 2.5]), e = b + 2 * g * lp;
    return NUM({ q: `log Q = α + β log P + γ (log P)², with β = ${b} and γ = ${g}. What is the price elasticity where log P = ${lp}?`, ans: e, tol: .006, fa: fr(e, 2),
      h: 'Elasticity = d log Q / d log P = β + 2γ log P.', s: [`${b} + 2 × (${g}) × ${lp}.`], e: `<b>${fr(e, 2)}</b>: demand becomes more elastic as the price rises.` }); } },
  { d: 3, f: () => { const bt = y8r(.8, 1.6), btd = -y8r(.1, .4), z = bt / -btd;
    return NUM({ q: `Marketing mix model: sales = α + ${bt}·TV + ${y8r(.5, 1)}·digital + (${btd})·(TV × digital), spends in R$ 100k. At what digital spend does an extra unit of TV stop adding sales? Round to 2 decimals.`, ans: z, tol: .006, fa: f2(z),
      h: 'Marginal effect of TV = β<sub>TV</sub> + β<sub>TV×D</sub> × digital. Set it to 0.', s: [`${bt} + (${btd}) × D = 0.`], e: `<b>${f2(z)}</b> (R$ 100k). A negative interaction is a saturation pattern: the channels compete for the same customers.` }); } },
], []);

addCtx(CH8_BELTS, 'purple', [
  cq(1, 'A conditional effect plot shows log sales vs log price in three income panels. The line is steepest in the low-income panel. What does it say?', 'Low-income customers are more price-sensitive',
    ['High-income customers buy fewer units overall', 'Price has no effect for middle-income buyers', 'Income is what causes the price to change'],
    'A steeper log-log line means a larger elasticity in absolute value.', 'Each panel shows the simple slope (elasticity) at one income level. Different slopes across panels are the price × income interaction.'),
  { d: 3, f: () => { const e = -pick([1.2, 1.5, 2]), S = [.5, .75, 1, 1.5], best = Math.max(...S.filter(v => -e / v >= 2)), a = `Normal(0, ${best})`;
    return MC({ q: `Price elasticity for a new segment = ${e} + δ, with a prior δ ~ Normal(0, s). You want at most about 2.5% prior probability on a <b>positive</b> elasticity (demand rising with price). Which is the widest prior that meets this?`, a, x: S.filter(v => v !== best).map(v => `Normal(0, ${v})`),
      h: `P(${e} + δ > 0) = P(δ > ${-e}). By the 95% rule, about 2.5% of a Normal lies more than 2 sd above its mean.`, s: [`So you need ${-e} ≥ 2s, that is s ≤ ${fr(-e / 2, 2)}.`],
      e: `<b>${a}</b>: ${-e} is ${fr(-e / best, 2)} prior sds above 0, leaving about 2.5% or less in the upper tail. ${S.some(v => v > best) ? `Any wider prior, such as Normal(0, ${S.find(v => v > best)}), puts the bound less than 2 sd away and gives positive elasticities too much mass.` : ''}` }); } },
], []);

addCtx(CH8_BELTS, 'brown', [
  cq(1, 'logit P(buy) = α + β·price + γ·coupon, with no product term. On the probability scale, the coupon’s effect is largest when…', 'Baseline purchase probability is near 0.5',
    ['Baseline purchase probability is near 0', 'Baseline purchase probability is near 1', 'The price is set at its lowest possible level'],
    'The logistic curve is steepest in the middle.', 'A fixed shift on the log-odds scale moves the probability most around 0.5: an implicit interaction between price and coupon on the probability scale.'),
  { d: 3, f: () => { const p0 = pick([.05, .1, .2, .5]), OR = pick([1.5, 2, 3]), p1 = p0 * OR / (1 - p0 + p0 * OR);
    return NUM({ q: `At the current price, ${pc(p0)} of visitors buy. A coupon multiplies the odds of buying by ${OR}. What purchase probability does the coupon give? Round to 3 decimals.`, ans: p1, tol: .0006, fa: f3(p1),
      h: 'p₁ = p₀ × OR / (1 − p₀ + p₀ × OR), with p₀ = baseline probability and OR = odds ratio.', s: [`Odds: ${fr(p0 / (1 - p0), 4)} × ${OR} = ${fr(p0 / (1 - p0) * OR, 4)}.`], e: `<b>${f3(p1)}</b>: a gain of ${fr((p1 - p0) * 100, 1)} percentage points.` }); } },
], []);


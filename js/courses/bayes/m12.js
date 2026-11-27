// ================= Module 12 · Overdispersion, Mixtures and Ordinal Models =================
// running examples: conversions per store (beta-binomial), daily units of a SKU vs price (negative binomial),
// intermittent SKU demand with unlisted days (zero-inflated), 1–5 ratings and NPS vs price (ordinal),
// store size and price tiers (monotonic predictors), newsvendor orders from count forecasts; goals per match, loss/draw/win
const il12 = x => 1 / (1 + Math.exp(-x));
const lg12 = p => Math.log(p / (1 - p));
const s12 = x => (x < 0 ? `− ${fr(-x, 3)}` : `+ ${fr(x, 3)}`);
const var12 = a => { const m = sum(a) / a.length; return sum(a.map(x => (x - m) ** 2)) / (a.length - 1); };
const dpo12 = (k, l) => { let p = Math.exp(-l); for (let i = 1; i <= k; i++) p *= l / i; return p; };
const ppo12 = (k, l) => { let s = 0; for (let i = 0; i <= k; i++) s += dpo12(i, l); return s; };
const qpo12 = (q, l) => { let s = 0; for (let k = 0; ; k++) { s += dpo12(k, l); if (s >= q * (1 - 64 * 2.220446e-16)) return k; } };
// negative binomial (NB2): mean mu, dispersion phi (R: size = phi, mu = mu)
const dnb12 = (k, mu, phi) => { let p = Math.pow(phi / (phi + mu), phi); for (let i = 1; i <= k; i++) p *= (i - 1 + phi) / i * mu / (phi + mu); return p; };
const pnb12 = (k, mu, phi) => { let s = 0; for (let i = 0; i <= k; i++) s += dnb12(i, mu, phi); return s; };
const qnb12 = (q, mu, phi) => { let s = 0; for (let k = 0; ; k++) { s += dnb12(k, mu, phi); if (s >= q * (1 - 64 * 2.220446e-16)) return k; } };
// beta-binomial with beta shapes a, b
const dbb12 = (k, n, a, b) => { let r = choose(n, k); for (let i = 0; i < k; i++) r *= a + i; for (let j = 0; j < n - k; j++) r *= b + j; for (let m = 0; m < n; m++) r /= a + b + m; return r; };
// P(p > x) for p ~ Beta(a, b) with integer shapes: P(Binomial(a + b − 1, x) ≤ a − 1)
const pbU12 = (x, a, b) => { let s = 0; for (let j = 0; j < a; j++) s += dbin(j, a + b - 1, x); return s; };
// ordinal helpers: cumulative and category probabilities for cutpoints kap and linear predictor phi
const cum12 = (kap, phi) => kap.map(k => il12(k - phi));
const cat12 = (kap, phi) => { const c = [...cum12(kap, phi), 1]; return c.map((v, i) => v - (i ? c[i - 1] : 0)); };
// no-R helpers: probability and log-odds ranges in fixed order
const C12_PB = ['Between 0 and 0.2', 'Between 0.2 and 0.5', 'Between 0.5 and 0.8', 'Between 0.8 and 1'];
const c12_pb = p => C12_PB[p < .2 ? 0 : p < .5 ? 1 : p < .8 ? 2 : 3];
const c12_pbMC = (q, p, h, s, e) => { const m = MC({ q, a: c12_pb(p), x: C12_PB.filter(t => t !== c12_pb(p)), h, s, e }); m.choices.sort((u, v) => C12_PB.indexOf(u.t) - C12_PB.indexOf(v.t)); return m; };
const C12_LB = ['Between −3 and −1', 'Between −1 and 0', 'Between 0 and 1', 'Between 1 and 3'];
const c12_lb = x => C12_LB[x < -1 ? 0 : x < 0 ? 1 : x < 1 ? 2 : 3];
const c12_lbMC = o => { const m = MC({ ...o, a: c12_lb(o.x0), x: C12_LB.filter(t => t !== c12_lb(o.x0)) }); m.choices.sort((u, v) => C12_LB.indexOf(u.t) - C12_LB.indexOf(v.t)); return m; };
const C12_PBH = 'A cumulative log-odds of 0 is a probability of 0.5, and the sign tells you the side. ±1 is about 0.27 / 0.73; ±1.4 is about 0.2 / 0.8.';
const c12_stores = () => { let k; do { k = Array.from({ length: 8 }, () => rint(2, 26)); } while (var12(k) < 20); return k; };
const c12_units = () => { let u; do { u = Array.from({ length: 10 }, () => Math.random() < .5 ? rint(0, 3) : rint(6, 25)); } while (var12(u) < 2 * sum(u) / u.length); return u; };

// ---------- White · 12.1 Overdispersion and the beta-binomial ----------
const m12White = [
  cq(1, 'Conversions per store vary far more across 40 stores than a binomial with one shared conversion rate predicts. What is this called?', 'Overdispersion', ['Underdispersion', 'Collinearity', 'Heteroskedasticity'],
    'Compare the observed spread with the spread the model implies.', 'Overdispersion (extra-binomial variation): the variance across stores exceeds n p (1 − p). Usually some unobserved store trait makes p differ from store to store.'),
  { d: 1, f: () => { const n = pick([50, 100, 200]), p = pick([.1, .2, .3, .4, .5]), v = n * p * (1 - p);
    return NUM({ q: `Each store gets n = ${n} visitors and every visitor converts with p = ${p}. Under a binomial model, what is the variance of conversions per store? Round to 1 decimal.`, ans: v, tol: .06, fa: f1(v),
      h: 'Binomial variance = n p (1 − p).', s: [`${n} × ${p} × ${fr(1 - p, 1)}.`], e: `<b>${f1(v)}</b>. If store counts vary much more than this, the binomial is overdispersed for these data.` }); } },
  cq(1, 'In a beta-binomial model of store conversions, each store’s conversion probability p is…', 'Drawn from a beta distribution', ['Fixed and shared by all stores', 'Estimated with no pooling at all', 'Drawn from a normal distribution'],
    'The beta-binomial is a mixture: one binomial per store, with p varying across stores.', 'p ~ Beta(p̄, θ) and conversions ~ Binomial(n, p). Averaging the binomial over the beta gives the beta-binomial. A normal distribution would put p outside (0, 1).'),
  { d: 1, f: () => { const [a, b] = pick([[2, 8], [4, 16], [3, 7], [6, 14], [5, 15], [1, 3]]), m = a / (a + b);
    return NUM({ q: `Store conversion rates follow a beta distribution with shapes α = ${a} and β = ${b}. What is the mean conversion rate p̄? Round to 2 decimals.`, ans: m, tol: .006, fa: f2(m),
      h: 'Beta mean = α / (α + β).', s: [`${a} / (${a} + ${b}).`], e: `<b>${f2(m)}</b>, with concentration θ = α + β = ${a + b}. In the (p̄, θ) form, α = p̄θ and β = (1 − p̄)θ.` }); } },
  tq(1, 'A beta-binomial and a binomial with the same mean p̄ predict the same average count, but the beta-binomial predicts a wider spread of counts.', true,
    'Mixing over p keeps the mean and adds variation.', 'True. The mean is n p̄ in both; the beta-binomial variance is the binomial variance times (θ + n) / (θ + 1).'),
  { d: 2, f: () => { const [m, bv] = pick([[10, 9], [20, 16], [50, 25], [30, 21]]), k = pick([1.5, 2, 3, 4]), v = bv * k;
    return NUM({ q: `Each store has 100 visitors. Mean conversions per store are ${m} and the observed variance across stores is ${fr(v, 1)}. What is the ratio of the observed variance to the binomial variance? Round to 1 decimal.`, ans: k, tol: .06, fa: f1(k),
      h: 'Binomial variance = n p̄ (1 − p̄), with p̄ = mean / n.', s: [`p̄ = ${m / 100}; binomial variance = 100 × ${m / 100} × ${fr(1 - m / 100, 2)} = ${bv}.`, `${fr(v, 1)} / ${bv}.`], e: `<b>${f1(k)}</b>: extra-binomial variation. A beta-binomial (or varying intercepts by store) is needed.` }); } },
  { d: 2, f: () => { const n = pick([10, 20, 50]), t = pick([1, 4, 9, 19]), f = (t + n) / (t + 1);
    return NUM({ q: `Beta-binomial with n = ${n} visitors per store and concentration θ = ${t}. By what factor is the variance of conversions larger than under a binomial with the same p̄? Round to 2 decimals.`, ans: f, tol: .006, fa: f2(f),
      h: 'Variance inflation = (θ + n) / (θ + 1).', s: [`(${t} + ${n}) / (${t} + 1).`], e: `<b>${f2(f)}</b>. A small θ (stores very different) or a large n (each store measured precisely) makes the inflation bigger.` }); } },
  { d: 2, f: () => { const pb = pick([.2, .5, .1]), t = pick([3, 4, 9, 15, 19]), v = pb * (1 - pb) / (t + 1);
    return NUM({ q: `Store conversion rates p ~ Beta(p̄ = ${pb}, θ = ${t}). What is the variance of p across stores? Round to 4 decimals.`, ans: v, tol: .00006, fa: fx(v, 4),
      h: 'In the (p̄, θ) form, Var(p) = p̄ (1 − p̄) / (θ + 1).', s: [`${pb} × ${fr(1 - pb, 1)} / ${t + 1}.`], e: `<b>${fx(v, 4)}</b>, a standard deviation of about ${f3(Math.sqrt(v))} in conversion rate across stores.` }); } },
  cq(2, 'Store conversion rates p ~ Beta(p̄, θ). What happens as θ grows very large?', 'The beta-binomial becomes the binomial', ['The beta-binomial becomes the Poisson', 'The spread of p across stores becomes uniform', 'Every store gets p = 0 or p = 1'],
    'θ is a concentration: the larger it is, the tighter p sits around p̄.', 'Var(p) = p̄(1 − p̄)/(θ + 1) → 0, so every store has p = p̄: back to one shared binomial.'),
  cq(2, 'Store conversion rates p ~ Beta(p̄ = 0.5, θ = 2). What does the distribution of p across stores look like?', 'Flat across the whole range 0 to 1', ['Peaked tightly around the value 0.5', 'U-shaped, piled up near 0 and 1', 'A single spike at exactly 0.5'],
    'Convert to shapes: α = p̄θ, β = (1 − p̄)θ.', 'α = β = 1, and Beta(1, 1) is uniform. With p̄ = 0.5, θ below 2 gives a U shape and θ above 2 a hump at 0.5.'),
  cq(2, 'You fit a plain binomial to store conversions that are overdispersed. The posterior interval for the mean conversion rate is…', 'Too narrow', ['Too wide', 'About right', 'Shifted upward'],
    'The binomial treats every visitor as an independent draw with one shared p.', 'It counts 4,000 visitors as 4,000 independent draws, while the real information is closer to the number of stores. A beta-binomial (or varying intercepts) widens the interval honestly.'),
  { d: 2, f: () => { const [pb, k] = pick([[.75, 2], [.8, 1.5], [.75, 3], [.8, 2.5]]), bv = 10 * pb * (1 - pb), v = bv * k;
    return NUM({ q: `Twenty teams each take 10 penalties in a season. The league conversion rate is ${pb}, and the variance of goals per team is ${fr(v, 3)}. What is the ratio of that variance to the binomial variance? Round to 1 decimal.`, ans: k, tol: .06, fa: f1(k),
      h: 'Binomial variance per team = 10 × p (1 − p).', s: [`10 × ${pb} × ${fr(1 - pb, 2)} = ${fr(bv, 3)}.`, `${fr(v, 3)} / ${fr(bv, 3)}.`], e: `<b>${f1(k)}</b>: penalty takers differ in skill, so team conversion rates vary beyond binomial noise.` }); } },
  cq(3, 'Same mean p̄ = 0.3 and n = 50 visitors per store. Which model puts more probability on a store with 0 conversions?', 'The beta-binomial model', ['The plain binomial model', 'Both give it equal weight', 'It depends only on the mean'],
    'Mixing over p puts some stores at very low p.', 'Under the binomial, 0 of 50 at p = 0.3 has probability about 2 × 10⁻⁸. With p varying across stores, some stores have p near 0, so the beta-binomial gives the tails real mass.'),
  { d: 3, f: () => { const [t, n, r] = pick([[4, 16, 2], [1, 7, 2], [9, 81, 3], [4, 41, 3], [1, 17, 3], [3, 61, 4], [9, 151, 4]]);
    return NUM({ q: `Beta-binomial with concentration θ = ${t} and n = ${n} visitors per store. By what factor is the standard deviation of conversions per store larger than under a binomial with the same p̄? Give a whole number.`, ans: r,
      h: 'The variance inflation is (θ + n) / (θ + 1); the standard deviation grows by its square root.', s: [`(${t} + ${n}) / (${t} + 1) = ${r * r}.`], e: `<b>${r}</b>: prediction intervals for a new store are about ${r} times as wide as the binomial ones.` }); } },
  cq(3, 'Why use a beta-binomial, rather than one free conversion rate per store, to forecast conversions for a store that opens next month?', 'It models how p varies across stores', ['It estimates a separate p for each store', 'It forces every store to share one p', 'It removes the need for a prior on p'],
    'A new store has no data of its own.', 'The beta distribution describes the population of stores, so the forecast for a new store mixes over it. Store-by-store estimates say nothing about a store you have not seen.'),
];
const m12rWhite = [
  { d: 1, f: () => RMC({ q: 'Beta shapes <code>a</code> and <code>b</code> describe store conversion rates. Which line gives the beta-binomial probability of <code>k</code> conversions out of <code>n</code> visitors?', a: 'choose(n, k) * beta(k + a, n - k + b) / beta(a, b)', x: ['choose(n, k) * beta(a, b) / beta(k + a, n - k + b)', 'choose(n, k) * beta(k + a, n + b) / beta(a, b)', 'dbinom(k, n, a / (a + b)) * beta(a, b)'],
      h: 'Average the binomial over the beta density of p.', e: '∫ C(n, k) p<sup>k</sup>(1 − p)<sup>n − k</sup> Beta(p | a, b) dp = C(n, k) B(k + a, n − k + b) / B(a, b). The binomial at the mean p ignores the spread of p.' }) },
  { d: 1, f: () => { const pb = pick([.1, .2, .25, .4]), t = pick([8, 10, 20, 40]), b = (1 - pb) * t;
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`pbar <- ${pb}; theta <- ${t}     # mean conversion rate, concentration`, '# TODO: the two beta shapes a and b', 'b'), ans: b, tol: .006, fa: f2(b),
      h: 'In the (p̄, θ) form, the shapes split θ by the mean.', s: ['<code>a &lt;- pbar * theta; b &lt;- ____</code>', SOL(`pbar <- ${pb}; theta <- ${t}`, 'a <- pbar * theta; b <- (1 - pbar) * theta', 'b')], e: `<b>${f2(b)}</b>; a = ${f2(pb * t)}, and a + b = θ.` }); } },
  { d: 1, f: () => { const k = Array.from({ length: 6 }, () => rint(3, 30)), v = var12(k), pb = sum(k) / 300;
    return NUM({ q: 'Conversions in six stores with 50 visitors each. Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`k <- c(${k.join(', ')})     # conversions per store`, '# TODO: sample variance of k across stores', 'v'), ans: v, tol: .006, fa: f2(v),
      h: 'R has a built-in for the sample variance (denominator n − 1).', s: ['<code>v &lt;- ____(k)</code>', SOL(`k <- c(${k.join(', ')})`, 'v <- var(k)', 'v')], e: `<b>${f2(v)}</b>, vs n p̄ (1 − p̄) = ${f2(50 * pb * (1 - pb))} for a binomial.` }); } },
  { d: 2, f: () => { const n = 40, k = c12_stores(), pb = sum(k) / (8 * n), r = var12(k) / (n * pb * (1 - pb));
    return NUM({ q: 'Complete the two TODO lines. What does the last line print? Round to 2 decimals.', v: code(`k <- c(${k.join(', ')})     # conversions per store`, `n <- ${n}                          # visitors per store`, '# TODO: pooled conversion rate pbar', '# TODO: ratio of var(k) to the binomial variance', 'ratio'), ans: r, tol: .006, fa: f2(r),
      h: 'Binomial variance = n p̄ (1 − p̄).', s: ['<code>pbar &lt;- mean(k) / n</code>', SOL(`k <- c(${k.join(', ')})`, `n <- ${n}`, 'pbar <- mean(k) / n', 'ratio <- var(k) / (n * pbar * (1 - pbar))', 'ratio')], e: `<b>${f2(r)}</b>. Well above 1 means extra-binomial variation across stores.` }); } },
  { d: 2, f: () => { const pb = pick([.1, .2, .25]), t = pick([4, 8, 20]), n = pick([10, 20]), p0 = dbb12(0, n, pb * t, (1 - pb) * t);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`n <- ${n}; pbar <- ${pb}; theta <- ${t}`, 'a <- pbar * theta; b <- (1 - pbar) * theta', '# TODO: beta-binomial probability that a store converts nobody', 'p0'), ans: p0, tol: .0006, fa: f3(p0),
      h: 'Use the beta-binomial pmf at k = 0.', s: ['<code>p0 &lt;- choose(n, 0) * beta(0 + a, n - 0 + b) / beta(____, ____)</code>', SOL(`n <- ${n}; pbar <- ${pb}; theta <- ${t}`, 'a <- pbar * theta; b <- (1 - pbar) * theta', 'p0 <- choose(n, 0) * beta(0 + a, n - 0 + b) / beta(a, b)', 'p0')], e: `<b>${f3(p0)}</b>, vs ${f3(Math.pow(1 - pb, n))} under a binomial at p = ${pb}.` }); } },
  { d: 2, f: () => { const [pb, t] = pick([[.2, 5], [.3, 10], [.2, 10]]), n = 20, a = pb * t, b = (1 - pb) * t, v = dbb12(0, n, a, b) + dbb12(1, n, a, b) + dbb12(2, n, a, b);
    return NUM({ q: `Store conversion rates follow Beta(p̄ = ${pb}, θ = ${t}); each store gets ${n} visitors. Write code for the beta-binomial probability that a store converts at most 2 visitors. Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'Sum the beta-binomial pmf over k = 0, 1, 2.', s: ['<code>k &lt;- 0:2</code>, then vectorize the pmf and sum.', SOL(`n <- ${n}; a <- ${pb} * ${t}; b <- (1 - ${pb}) * ${t}`, 'k <- 0:2', 'sum(choose(n, k) * beta(k + a, n - k + b) / beta(a, b))')], e: `<b>${f3(v)}</b>, much more than the binomial ${f3(dbin(0, n, pb) + dbin(1, n, pb) + dbin(2, n, pb))}.` }); } },
  { d: 2, f: () => { const [a, b] = pick([[2, 8], [2, 6], [3, 7], [2, 3]]), x = pick([.3, .4, .5]), v = pbU12(x, a, b);
    return NUM({ q: `Store conversion rates follow Beta(p̄ = ${fr(a / (a + b), 3)}, θ = ${a + b}). Write code for the share of stores whose conversion rate exceeds ${x}. Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'Turn (p̄, θ) into shapes, then use the beta upper tail.', s: ['<code>pbeta(x, a, b, lower.tail = FALSE)</code>', SOL(`a <- ${a}; b <- ${b}      # pbar * theta, (1 - pbar) * theta`, `pbeta(${x}, a, b, lower.tail = FALSE)`)], e: `<b>${f3(v)}</b> of stores.` }); } },
  { d: 2, f: () => { const pb = pick([.183, .214, .157]), t = pick([6.4, 11.8, 3.9]), n = pick([40, 60, 100]), f = (t + n) / (t + 1);
    return NUM({ q: `A beta-binomial model was fit to store conversions you don't have; posterior means below. By what factor is the variance of conversions for a store with ${n} visitors inflated over the binomial? Round to 2 decimals.`, v: code('#>         mean    sd', `#> pbar    ${fx(pb, 3)}   0.012`, `#> theta   ${fx(t, 1)}     1.30`), ans: f, tol: .006, fa: f2(f),
      h: 'The inflation factor depends on θ and n, not on p̄.', s: ['(θ + n) / (θ + 1).', SOL(`theta <- ${t}; n <- ${n}`, '(theta + n) / (theta + 1)')], e: `<b>${f2(f)}</b>.` }); } },
  { d: 2, f: () => { const [pb, t] = pick([[.75, 12], [.8, 10], [.7, 20]]), n = 20, v = dbb12(n, n, pb * t, (1 - pb) * t);
    return NUM({ q: `Basketball players each attempt ${n} free throws. Their shooting rates follow Beta(p̄ = ${pb}, θ = ${t}). Write code for the beta-binomial probability that a player makes all ${n}. Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'Beta-binomial pmf at k = n.', s: ['With k = n the second beta argument is just b.', SOL(`n <- ${n}; a <- ${pb} * ${t}; b <- (1 - ${pb}) * ${t}`, 'choose(n, n) * beta(n + a, 0 + b) / beta(a, b)')], e: `<b>${f3(v)}</b>, vs ${pb}<sup>${n}</sup> = ${f3(Math.pow(pb, n))} if every player had the same rate.` }); } },
  { d: 3, f: () => { const pb = pick([.2, .25, .4]), t = pick([5, 8, 12]), n = 10, k = pick([0, 2]), ok = dbb12(k, n, pb * t, (1 - pb) * t), bad = dbb12(k, n, pb, 1 - pb);
    return NUM({ q: `The code should give the beta-binomial probability of exactly ${k} conversions among ${n} visitors, for p̄ = ${pb} and θ = ${t}. It printed the value shown. Fix the bug: what should it print? Round to 3 decimals.`, v: code(`pbar <- ${pb}; theta <- ${t}; n <- ${n}; k <- ${k}`, 'a <- pbar; b <- 1 - pbar', 'choose(n, k) * beta(k + a, n - k + b) / beta(a, b)', `#> [1] ${fx(bad, 4)}`), ans: ok, tol: .0006, fa: f3(ok),
      h: 'What should a + b equal?', s: ['The shapes are a = p̄θ and b = (1 − p̄)θ; the code used θ = 1.', SOL(`pbar <- ${pb}; theta <- ${t}; n <- ${n}; k <- ${k}`, 'a <- pbar * theta; b <- (1 - pbar) * theta', 'choose(n, k) * beta(k + a, n - k + b) / beta(a, b)')], e: `<b>${f3(ok)}</b>. With θ = 1 the stores look wildly different, which inflates the extremes.` }); } },
  { d: 3, f: () => { const [pb, t, T] = pick([[.2, 5, 15], [.2, 10, 15], [.3, 10, 22]]), n = 50, a = pb * t, b = (1 - pb) * t;
    let lo = 0, lb = 0; for (let k = 0; k < T; k++) { lo += dbb12(k, n, a, b); lb += dbin(k, n, pb); } const v = (1 - lo) / (1 - lb);
    return NUM({ q: `To forecast a new store with ${n} visitors next month, conversion rates follow Beta(p̄ = ${pb}, θ = ${t}). Write code for the ratio of P(conversions ≥ ${T}) under the beta-binomial to the same probability under a binomial with p = ${pb}. Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Compute both upper tails, then divide.', s: [`Beta-binomial: 1 minus the sum of the pmf over 0:${T - 1}. Binomial: <code>pbinom(${T - 1}, n, p, lower.tail = FALSE)</code>.`, SOL(`n <- ${n}; a <- ${pb} * ${t}; b <- (1 - ${pb}) * ${t}; k <- 0:${T - 1}`, 'p_bb <- 1 - sum(choose(n, k) * beta(k + a, n - k + b) / beta(a, b))', `p_bin <- pbinom(${T - 1}, n, ${pb}, lower.tail = FALSE)`, 'p_bb / p_bin')], e: `<b>${f2(v)}</b>: the beta-binomial forecast gives high-conversion stores far more weight.` }); } },
  { d: 3, f: () => { const X = pick([152.3, 118.6, 205.9]), df = pick([38, 30, 46]), r = Math.sqrt(X / df);
    return NUM({ q: 'A binomial glm of store conversions (data you don\'t have) gives the output below. Using the Pearson dispersion estimate, by what factor should the standard errors grow to account for overdispersion? Round to 2 decimals.', v: code(`#> Pearson chi-square: ${X}`, `#> Residual df:        ${df}`), ans: r, tol: .006, fa: f2(r),
      h: 'Dispersion = Pearson χ² / residual df; standard errors scale with its square root.', s: [`${X} / ${df} = ${f2(X / df)}.`, SOL(`sqrt(${X} / ${df})`)], e: `<b>${f2(r)}</b>. This is what <code>family = quasibinomial</code> does; a beta-binomial models the extra variation instead of just rescaling.` }); } },
];

// ---------- Yellow · 12.1 Gamma-Poisson (negative binomial) ----------
const m12Yellow = [
  { d: 1, f: () => { const mu = pick([4, 6, 10, 20]), phi = pick([1, 2, 4, 5, 10]), v = mu + mu * mu / phi;
    return NUM({ q: `Daily units of a SKU follow a negative binomial with mean ${mu} and dispersion parameter ${phi}. What is the variance? Round to 1 decimal.`, ans: v, tol: .06, fa: f1(v),
      h: 'NB2 variance = μ + μ²/φ.', s: [`${mu} + ${mu * mu} / ${phi}.`], e: `<b>${f1(v)}</b>, vs ${mu} under a Poisson with the same mean.` }); } },
  cq(1, 'A gamma-Poisson (negative binomial) model assumes each observation’s Poisson rate λ is…', 'Drawn from a gamma distribution', ['Fixed and shared by all observations', 'Drawn from a beta distribution', 'Equal to the observed count'],
    'Like the beta-binomial, it is a continuous mixture.', 'λ ~ Gamma with mean μ and shape φ, then y ~ Poisson(λ). Integrating λ out gives the negative binomial. A beta mixes probabilities, not rates.'),
  tq(1, 'As the dispersion φ grows without bound, the negative binomial approaches the Poisson.', true,
    'Look at the variance μ + μ²/φ.', 'True. μ²/φ → 0, so the variance → μ, the Poisson case. MASS::glm.nb calls φ “theta”.'),
  { d: 1, f: () => { const [m, v] = pick([[8, 40], [5, 15], [12, 30], [4, 10], [6, 27]]), r = v / m;
    return NUM({ q: `Daily units of a SKU across 90 days: mean ${m}, variance ${v}. What is the variance-to-mean ratio? Round to 1 decimal.`, ans: r, tol: .06, fa: f1(r),
      h: 'A Poisson has ratio 1.', s: [`${v} / ${m}.`], e: `<b>${f1(r)}</b>: overdispersed relative to a Poisson. A negative binomial (or predictors that explain the extra variation) is needed.` }); } },
  { d: 1, f: () => { const [m, v] = pick([[2.6, 2.86], [2.5, 2.75], [1.4, 1.54], [2.5, 3], [1.5, 1.8]]), r = v / m;
    return NUM({ q: `Goals per match in a league season: mean ${m}, variance ${v}. What is the variance-to-mean ratio? Round to 1 decimal.`, ans: r, tol: .06, fa: f1(r),
      h: 'Divide the variance by the mean; a Poisson gives 1.', s: [`${v} / ${m}.`], e: `<b>${f1(r)}</b>: ${r < 1.15 ? 'close to 1, so a Poisson goals model is a reasonable start' : 'mildly overdispersed, so a negative binomial goals model may fit better'}.` }); } },
  { d: 2, f: () => { const [m, v] = pick([[10, 30], [6, 15], [4, 12], [20, 100], [8, 24], [5, 30]]), phi = m * m / (v - m);
    return NUM({ q: `Daily units: mean ${m}, variance ${v}. Matching a negative binomial by moments, what is the dispersion parameter? Round to 1 decimal.`, ans: phi, tol: .06, fa: f1(phi),
      h: 'Solve variance = μ + μ²/φ for φ.', s: [`φ = μ² / (variance − μ) = ${m * m} / ${v - m}.`], e: `<b>${f1(phi)}</b>. A small φ means strong overdispersion.` }); } },
  cq(2, 'MASS::glm.nb reports Theta = 2.1 for daily units. A larger Theta would mean…', 'Less extra-Poisson variation', ['More extra-Poisson variation', 'A larger mean count per row', 'A steeper price elasticity'],
    'Theta is φ in variance = μ + μ²/Theta.', 'A larger Theta shrinks μ²/Theta toward 0, closer to a Poisson. Theta says nothing about the mean or the slope.'),
  { d: 2, f: () => { const e = pick([-.8, -1.2, -1.5, -2, -2.5]), dp = pick([2, 4, 5, 10]), r = e * dp;
    return NUM({ q: `A negative binomial demand model has constant price elasticity ε = ${e}. Price rises ${dp}%. What is the approximate percent change in expected units? Round to 1 decimal.`, ans: r, tol: .06, fa: f1(r),
      h: '%ΔQ ≈ ε × %ΔP.', s: [`${e} × ${dp}.`], e: `<b>${f1(r)}%</b>. The negative binomial changes the spread around the mean, not the elasticity of the mean.` }); } },
  cq(2, 'Same overdispersed demand data, two fits: Poisson and negative binomial. The negative binomial’s posterior for the price elasticity is usually…', 'Wider, reflecting the extra variation in demand', ['Narrower, since the model has more parameters', 'The same, since the point estimate is the same', 'Wider, but only for stores whose mean is below 1'],
    'The Poisson assumes variance = mean.', 'A Poisson treats the extra variation as information and is overconfident. The negative binomial admits the noise, so its intervals are wider and more honest.'),
  { d: 2, f: () => { const [m, vl] = pick([[12, 36], [8, 16], [10, 50], [5, 20], [20, 80]]), v = m + vl;
    return NUM({ q: `Each store-day has its own demand rate λ. Across store-days, λ has mean ${m} and variance ${vl}. Given λ, units are Poisson. What is the variance of units? Give a whole number.`, ans: v,
      h: 'Total variance = mean of the Poisson variances + variance of the Poisson means.', s: [`E[λ] + Var(λ) = ${m} + ${vl}.`], e: `<b>${v}</b>. This is the gamma-Poisson logic: variance = μ + the variance of the rate (μ²/φ for a gamma).` }); } },
  cq(2, 'Two models of daily units with the same mean 2: a Poisson and a negative binomial with φ = 1. Which predicts more zero-sale days?', 'The negative binomial', ['The Poisson model', 'Both give the same share', 'Neither, zeros need inflation'],
    'Extra spread pushes mass to both the zero end and the long right tail.', 'Poisson: P(0) = e<sup>−2</sup> ≈ 0.14. Negative binomial with φ = 1: P(0) = 1 / (1 + 2) ≈ 0.33. Overdispersion alone can create many zeros, without zero-inflation.'),
  { d: 2, f: () => { const [mu, phi, sd] = pick([[20, 5, 10], [6, 12, 3], [12, 6, 6], [32, 32, 8], [3, 9, 2]]);
    return NUM({ q: `Tomorrow’s demand forecast for a SKU is negative binomial with mean ${mu} and dispersion parameter ${phi}. What is the forecast standard deviation? Give a whole number.`, ans: sd,
      h: 'Variance = μ + μ²/φ; then take the square root.', s: [`${mu} + ${mu * mu} / ${phi} = ${sd * sd}.`], e: `<b>${sd}</b> units, vs about ${f1(Math.sqrt(mu))} for a Poisson with the same mean.` }); } },
  { d: 3, f: () => { const mu = pick([1, 3, 4, 9]), p = 1 / (1 + mu);
    return NUM({ q: `Daily units are negative binomial with mean ${mu} and dispersion parameter 1. What is the probability of a zero-sale day? Round to 2 decimals.`, ans: p, tol: .006, fa: f2(p),
      h: 'Negative binomial zero probability = (φ / (φ + μ))<sup>φ</sup>.', s: [`With φ = 1: 1 / (1 + ${mu}).`], e: `<b>${f2(p)}</b>. With φ = 1 the negative binomial is the geometric distribution.` }); } },
  { d: 3, f: () => { const [m, v] = pick([[1.4, 1.5], [1.5, 2.0], [1.2, 1.8], [2.0, 2.5], [2.7, 3.6], [1.0, 2.5]]), phi = m * m / (v - m), R = ['Between 0 and 1', 'Between 1 and 5', 'Between 5 and 10', 'Between 10 and 50'], k = phi < 1 ? 0 : phi < 5 ? 1 : phi < 10 ? 2 : 3;
    const o = MC({ q: `A team’s goals per match: mean ${m}, variance ${v}. Matching a negative binomial by moments, in which range is the dispersion φ?`, a: R[k], x: R.filter((_, i) => i !== k),
      h: 'φ = μ² / (variance − μ). A large φ means close to Poisson.', s: [`${fr(m * m, 2)} / ${fr(v - m, 2)}.`], e: `<b>${R[k]}</b>: φ = ${f1(phi)}. ${phi > 10 ? 'Nearly Poisson.' : 'Noticeable extra-Poisson variation.'}` });
    o.choices.sort((a, b) => R.indexOf(a.t) - R.indexOf(b.t)); return o; } },
  cq(3, 'In a negative binomial with one dispersion φ for all rows, the variance-to-mean ratio 1 + μ/φ…', 'Rises as the mean rises', ['Is the same in every row', 'Falls as the mean rises', 'Equals φ for every row'],
    'Divide μ + μ²/φ by μ.', 'Busy stores get proportionally more extra variation. The NB1 parameterization, variance = μ(1 + α), keeps the ratio constant instead.'),
];
const m12rYellow = [
  { d: 1, f: () => RMC({ q: 'Columns <code>units</code> (daily count) and <code>price</code>. Which call fits a negative binomial demand model whose slope is the price elasticity?', a: 'glm.nb(units ~ log(price), data = d)', x: ['glm.nb(units ~ price, data = d)', 'glm.nb(log(units) ~ log(price), data = d)', 'glm(units ~ log(price), family = poisson, data = d)'],
      h: 'glm.nb uses a log link; put log(price) on the right.', e: 'With a log link and log(price), the slope is an elasticity. log(units) fails on zero-sale days, and the Poisson ignores overdispersion.' }) },
  { d: 1, f: () => { const mu = pick([5, 8, 12, 15]), th = pick([1.5, 2.5, 4, 6]), v = mu + mu * mu / th;
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 1 decimal.', v: code(`mu <- ${mu}; theta <- ${th}     # glm.nb mean and theta`, '# TODO: variance of daily units', 'v'), ans: v, tol: .06, fa: f1(v),
      h: 'NB2: the extra variance is μ²/θ.', s: ['<code>v &lt;- mu + ____</code>', SOL(`mu <- ${mu}; theta <- ${th}`, 'v <- mu + mu^2 / theta', 'v')], e: `<b>${f1(v)}</b>.` }); } },
  { d: 1, f: () => { const mu = pick([2, 3, 4, 6]), th = pick([1, 2, 3]), p = dnb12(0, mu, th);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`mu <- ${mu}; theta <- ${th}`, '# TODO: probability of a zero-sale day with dnbinom()', 'p0'), ans: p, tol: .0006, fa: f3(p),
      h: 'dnbinom takes size = θ and mu = μ.', s: ['<code>p0 &lt;- dnbinom(0, size = ____, mu = ____)</code>', SOL(`mu <- ${mu}; theta <- ${th}`, 'p0 <- dnbinom(0, size = theta, mu = mu)', 'p0')], e: `<b>${f3(p)}</b>, vs ${f3(Math.exp(-mu))} under a Poisson.` }); } },
  { d: 2, f: () => { const u = c12_units(), m = sum(u) / u.length, v = var12(u), phi = m * m / (v - m);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`units <- c(${u.join(', ')})`, '# TODO: sample mean m and sample variance v of units', 'phi <- m^2 / (v - m)     # method-of-moments dispersion', 'phi'), ans: phi, tol: .006, fa: f2(phi),
      h: 'Two built-ins, one per moment.', s: ['<code>m &lt;- mean(units); v &lt;- ____</code>', SOL(`units <- c(${u.join(', ')})`, 'm <- mean(units); v <- var(units)', 'phi <- m^2 / (v - m)', 'phi')], e: `<b>${f2(phi)}</b>: strong overdispersion.` }); } },
  { d: 2, f: () => { const a = pick([5.2, 5.8, 6.1]), b = pick([-1.43, -1.18, -1.72]), P = pick([10, 12, 15]), mu = Math.exp(a + b * Math.log(P));
    return NUM({ q: `Output of <code>glm.nb(units ~ log(price))</code> fit to data you don't have. What is the forecast of expected daily units at price ${P}? Round to 1 decimal.`, v: code('#> Coefficients:', '#>             Estimate Std. Error', `#> (Intercept)   ${fx(a, 3)}      0.310`, `#> log(price)    ${fx(b, 3)}      0.120`, '#>', `#> Theta:  ${pick(['2.84', '3.10', '4.47'])}`), ans: mu, tol: .06, fa: f1(mu),
      h: 'The log link: undo the log of the linear predictor.', s: [`${a} ${s12(b)} × log(${P}) = ${f3(a + b * Math.log(P))}.`, SOL(`exp(${a} + ${b} * log(${P}))`)], e: `<b>${f1(mu)}</b> units. Theta only widens the forecast interval around this mean.` }); } },
  { d: 2, f: () => { const b = pick([-1.43, -1.18, -1.72, -0.86]), x = pick([5, 10]), r = (Math.pow(1 + x / 100, b) - 1) * 100;
    return NUM({ q: `In <code>glm.nb(units ~ log(price))</code> on data you don't have, the log(price) coefficient (the price elasticity) is ${b}. Price rises ${x}%. By what percent do expected units change, using the exact formula rather than ε × %ΔP? Round to 2 decimals.`, ans: r, tol: .006, fa: f2(r),
      h: 'Expected units scale with price<sup>ε</sup>.', s: [`Ratio = (1 + ${x / 100})<sup>${b}</sup>; subtract 1 and multiply by 100.`, SOL(`b <- ${b}`, `((1 + ${x} / 100)^b - 1) * 100`)], e: `<b>${f2(r)}%</b>, vs the approximation ${f1(b * x)}%.` }); } },
  { d: 2, f: () => { const mu = pick([8, 10, 12]), th = pick([2, 3, 5]), T = pick([15, 18, 20]), v = (1 - pnb12(T, mu, th)) - (1 - ppo12(T, mu));
    return NUM({ q: `Tomorrow's units forecast is negative binomial with mean ${mu} and theta ${th}. Write code for P(units > ${T}) under this forecast minus the same probability under a Poisson with the same mean. Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'Upper tails: <code>lower.tail = FALSE</code> gives P(X > q).', s: ['<code>pnbinom(q, size = theta, mu = mu, lower.tail = FALSE)</code>', SOL(`mu <- ${mu}; theta <- ${th}`, `pnbinom(${T}, size = theta, mu = mu, lower.tail = FALSE) - ppois(${T}, mu, lower.tail = FALSE)`)], e: `<b>${f3(v)}</b>: the Poisson forecast badly understates the chance of a demand spike.` }); } },
  { d: 2, f: () => { const mu = pick([1.2, 1.5, 1.8]), th = pick([3, 5, 8]), v = dnb12(0, mu, th) - dpo12(0, mu);
    return NUM({ q: `A team's goals per match are negative binomial with mean ${mu} and theta ${th}. Write code for P(0 goals) under this model minus P(0 goals) under a Poisson with the same mean. Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'dnbinom(0, size = θ, mu = μ) and dpois(0, μ).', s: ['Two density calls at 0.', SOL(`dnbinom(0, size = ${th}, mu = ${mu}) - dpois(0, ${mu})`)], e: `<b>${f3(v)}</b>: more blanks than a Poisson predicts, which matters when pricing a “team to score” bet.` }); } },
  { d: 2, f: () => { const th = pick([45.3, 12.6, 8.2]), mu = pick([1.2, 1.4, 1.6]), r = 1 + mu / th;
    return NUM({ q: `A <code>glm.nb</code> goals model fit to matches you don't have printed the output below. What variance-to-mean ratio does it imply for a team whose expected goals per match are ${mu}? Round to 3 decimals.`, v: code(`#>               Theta:  ${th}`, `#>           Std. Err.:  ${fr(th / 4, 1)}`, '#>  2 x log-likelihood:  -2210.4'), ans: r, tol: .0006, fa: f3(r),
      h: 'Variance / mean = (μ + μ²/θ) / μ.', s: ['1 + μ/θ.', SOL(`1 + ${mu} / ${th}`)], e: `<b>${f3(r)}</b>. ${r < 1.1 ? 'Close to a Poisson.' : 'Noticeably overdispersed.'}` }); } },
  { d: 3, f: () => { const mu = pick([6, 8, 10]), th = pick([2, 3]), k = pick([3, 4, 5]), ok = dnb12(k, mu, th), bad = dnb12(k, th, mu);
    return NUM({ q: `The code should give the probability of selling exactly ${k} units tomorrow. It printed the value shown. Fix the bug: what should it print? Round to 3 decimals.`, v: code(`mu <- ${mu}; theta <- ${th}      # forecast mean and dispersion`, `dnbinom(${k}, size = mu, mu = theta)`, `#> [1] ${fx(bad, 4)}`), ans: ok, tol: .0006, fa: f3(ok),
      h: 'Which argument is the dispersion?', s: ['<code>size</code> is θ (the dispersion), <code>mu</code> is the mean.', SOL(`mu <- ${mu}; theta <- ${th}`, `dnbinom(${k}, size = theta, mu = mu)`)], e: `<b>${f3(ok)}</b>.` }); } },
  { d: 3, f: () => { const D = pick([
      { u: [10, 25, 18, 25, 6, 5, 24, 7, 7, 3, 6, 10], b: -1.277633 }, { u: [25, 22, 19, 23, 18, 16, 11, 19, 2, 19, 19, 9], b: -0.849184 },
      { u: [25, 43, 15, 68, 12, 28, 20, 5, 15, 8, 9, 27], b: -1.354258 }, { u: [11, 31, 34, 39, 11, 12, 7, 9, 8, 5, 8, 8], b: -1.968062 }]);
    return NUM({ q: 'Complete the TODO line. What is the estimated price elasticity? Round to 3 decimals.', v: code('price <- rep(c(8, 10, 12, 14, 16, 18), each = 2)', `units <- c(${D.u.join(', ')})`, '# TODO: fit a negative binomial of units on log(price) and print the elasticity'), ans: D.b, tol: .0006, fa: f3(D.b),
      h: 'glm.nb with log(price); the slope is the elasticity.', s: ['<code>m &lt;- glm.nb(units ~ log(____))</code>', SOL('price <- rep(c(8, 10, 12, 14, 16, 18), each = 2)', `units <- c(${D.u.join(', ')})`, 'm <- glm.nb(units ~ log(price))', 'coef(m)[2]')], e: `<b>${f3(D.b)}</b>: a 1% price rise lowers expected units by about ${fr(-D.b, 2)}%.` }); } },
  { d: 3, f: () => { const mu = pick([12, 20, 30]), th = pick([2, 3, 5]), q = pick([.9, .95]), ok = qnb12(q, mu, th), bad = qpo12(q, mu);
    return NUM({ q: `The code should give the ${q * 100}% quantile of tomorrow's demand forecast, which is negative binomial with mean ${mu} and theta ${th}. It printed the value shown. Fix the bug: what should it print?`, v: code(`mu <- ${mu}; theta <- ${th}`, `qpois(${q}, mu)`, `#> [1] ${bad}`), ans: ok,
      h: 'Which distribution is the forecast?', s: ['<code>qnbinom(p, size = theta, mu = mu)</code>', SOL(`mu <- ${mu}; theta <- ${th}`, `qnbinom(${q}, size = theta, mu = mu)`)], e: `<b>${ok}</b> units, vs ${bad} from the Poisson: stocking to the Poisson quantile runs out far more often.` }); } },
];

// ---------- Orange · 12.2 Zero-inflated models ----------
const c12_zq = [[.2, .5], [.5, .2], [.25, .2], [.4, .5], [.3, .5], [.5, .4]];          // [pi, P(0 | listed)]
const c12_zp = [[.5, .25], [.2, .5], [.5, .5], [.25, .5], [.4, .2]];                  // [pi, P(0 | listed)] for P(structural | 0)
const m12Orange = [
  cq(1, 'A SKU sells 0 units on 40% of days, partly because it is often not listed on the site. Which model separates those two sources of zeros?', 'A zero-inflated Poisson model', ['A plain Poisson model', 'A negative binomial model', 'A binomial model with a logit link'],
    'One process decides whether the SKU can sell at all; another decides how many units sell.', 'A zero-inflated Poisson mixes a structural-zero process (probability π) with a Poisson count process. The negative binomial adds spread but has one source of zeros.'),
  { d: 1, f: () => { const p = pick([.1, .2, .25, .4, .5]), l = pick([2, 4, 6, 8, 10]), m = (1 - p) * l;
    return NUM({ q: `A SKU is unlisted on a share π = ${p} of days (0 units), and sells Poisson(λ = ${l}) units on listed days. What is the expected number of units per day? Round to 1 decimal.`, ans: m, tol: .06, fa: f1(m),
      h: 'Mean of a zero-inflated Poisson = (1 − π) λ.', s: [`${fr(1 - p, 2)} × ${l}.`], e: `<b>${f1(m)}</b> units per day.` }); } },
  tq(1, 'In a zero-inflated Poisson model, a zero-sale day can come from either the structural-zero process or the count process.', true,
    'A listed SKU can still sell nothing on a given day.', 'True. That is why P(0) = π + (1 − π) × P<sub>Poisson</sub>(0): both routes add up.'),
  { d: 1, f: () => { const p = pick([.1, .2, .25, .4]), N = pick([20, 40, 60, 80, 100]), v = Math.round(p * N);
    return NUM({ q: `A SKU is unlisted on a share π = ${p} of days, and unlisted days always sell 0. Over the next ${N} days, how many unlisted days do you forecast? Give a whole number.`, ans: v,
      h: 'Expected count of structural-zero days = π × number of days.', s: [`${p} × ${N}.`], e: `<b>${v}</b> days. Listed days add their own Poisson zeros on top.` }); } },
  { d: 1, f: () => MC({ q: 'A striker’s shots per match have many zeros, partly from matches where he stays on the bench all game. In a zero-inflated model, those bench matches are…', a: 'Structural zeros', x: ['Sampling zeros', 'Censored zeros', 'Truncated zeros'],
      h: 'Could he have shot at all in those matches?', e: '<b>Structural zeros</b>: the count process was switched off. Sampling zeros come from the count process itself, when he plays and does not shoot.' }) },
  { d: 2, f: () => { const p = pick([.1, .2, .3, .4, .5]), q = pick([.1, .2, .3, .5]), z = p + (1 - p) * q;
    return NUM({ q: `Unlisted days (share π = ${p}) always sell 0. On listed days the chance of a zero-sale day is ${q}. What is the overall probability of a zero-sale day? Round to 2 decimals.`, ans: z, tol: .006, fa: f2(z),
      h: 'P(0) = π + (1 − π) × P(0 | listed).', s: [`${p} + ${fr(1 - p, 2)} × ${q}.`], e: `<b>${f2(z)}</b>.` }); } },
  { d: 2, f: () => { const [p, q] = pick(c12_zq), z = +(p + (1 - p) * q).toFixed(2);
    return NUM({ q: `A SKU has zero sales on ${z} of days. When it is listed, the chance of a zero-sale day is ${q}. What share of days is it unlisted (π)? Round to 2 decimals.`, ans: p, tol: .006, fa: f2(p),
      h: 'Solve z = π + (1 − π) q for π.', s: [`π = (z − q) / (1 − q) = (${z} − ${q}) / ${fr(1 - q, 2)}.`], e: `<b>${f2(p)}</b>.` }); } },
  { d: 2, f: () => MC({ q: 'Zero-inflated Poisson with structural-zero probability π and rate λ. Which expression gives P(y = 0)?', a: 'π + (1 − π) e<sup>−λ</sup>', x: ['(1 − π) e<sup>−λ</sup>', 'π e<sup>−λ</sup> + (1 − π)', 'π + (1 + π) e<sup>−λ</sup>'],
      h: 'Add the two routes to a zero.', e: '<b>π + (1 − π) e<sup>−λ</sup></b>: a structural zero with probability π, or a listed day (1 − π) on which the Poisson gives 0 (e<sup>−λ</sup>).' }) },
  cq(2, 'Intermittent demand: the SKU is unlisted on many days. You fit a plain Poisson with one rate. Compared with the true selling rate on listed days, the estimated rate is…', 'Too low', ['Too high', 'Unbiased', 'Doubled'],
    'The plain Poisson averages over listed and unlisted days.', 'Its rate estimates (1 − π) λ, the mean over all days, so it understates demand on listed days. It also predicts too few zeros.'),
  { d: 2, f: () => { const p = pick([.1, .2, .5]), l = pick([2, 3, 4, 5]), v = Math.round(30 * (1 - p) * l);
    return NUM({ q: `An intermittent SKU is unlisted on a share π = ${p} of days and sells Poisson(λ = ${l}) units on listed days. What total units do you forecast over the next 30 days? Give a whole number.`, ans: v,
      h: 'Expected units per day × 30.', s: [`30 × ${fr(1 - p, 2)} × ${l}.`], e: `<b>${v}</b> units.` }); } },
  { d: 2, f: () => MC({ q: 'Zero-inflated demand: log λ = α + ε log(price) on listed days, and the unlisted share π does not depend on price. What is the price elasticity of expected units (1 − π)λ?', a: 'The count-part elasticity ε itself', x: ['ε scaled by the listed share 1 − π', 'ε scaled by the unlisted share π', 'ε divided by the listed share 1 − π'],
      h: 'Take logs: log((1 − π)λ) = log(1 − π) + α + ε log(price).', e: '<b>The count-part elasticity ε itself</b>: log(1 − π) is a constant here, so it drops out of the derivative. If π depended on price, the elasticity would pick up a second term.' }) },
  { d: 3, f: () => { const [p, q] = pick(c12_zp), v = p / (p + (1 - p) * q);
    return NUM({ q: `Unlisted share π = ${p}; on listed days the chance of a zero-sale day is ${q}. Given that today had zero sales, what is the probability the SKU was unlisted? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Bayes: structural zeros over all zeros.', s: [`${p} / (${p} + ${fr(1 - p, 2)} × ${q}).`], e: `<b>${f2(v)}</b>. A ZIP gives this posterior for every zero day.` }); } },
  { d: 3, f: () => { const p = pick([.1, .2, .25, .5]), l = pick([4, 8, 10, 12]), r = 1 + p * l;
    return NUM({ q: `Zero-inflated Poisson with π = ${p} and λ = ${l}. Its variance is (1 − π)λ(1 + πλ). What is the variance-to-mean ratio? Round to 1 decimal.`, ans: r, tol: .06, fa: f1(r),
      h: 'Divide the variance by the mean (1 − π)λ.', s: [`1 + ${p} × ${l}.`], e: `<b>${f1(r)}</b>: zero-inflation alone makes counts overdispersed, even when the count process is Poisson.` }); } },
  cq(3, 'In a hurdle model of daily units, the positive counts follow…', 'A zero-truncated count distribution', ['A full Poisson including the zero', 'A beta distribution over the counts', 'The same zero-inflated distribution'],
    'In a hurdle model every zero comes from the binary part.', 'A hurdle model has one binary process for zero vs positive and a zero-truncated count for the positives. In a zero-inflated model, the count part can also produce zeros.'),
  cq(3, 'Both a negative binomial and a zero-inflated Poisson reproduce the share of zero-sale days. What can tell them apart?', 'The spread of the positive counts', ['The share of zero days alone', 'The overall mean of the counts', 'The number of rows in the data'],
    'Both were tuned to match the zeros.', 'A ZIP’s positive counts are Poisson (variance close to the mean among listed days); a negative binomial also spreads the positive counts out. Compare the shapes, for example with a rootogram.'),
];
const m12rOrange = [
  { d: 1, f: () => RMC({ q: 'Daily <code>units</code>, with <code>log(price)</code> driving demand on listed days and <code>listed</code> (0/1) driving structural zeros. Which call fits that zero-inflated Poisson?', a: 'zeroinfl(units ~ log(price) | listed, dist = "poisson", data = d)', x: ['zeroinfl(units ~ listed | log(price), dist = "poisson", data = d)', 'zeroinfl(units ~ log(price) + listed, dist = "negbin", data = d)', 'hurdle(units ~ log(price) | listed, dist = "poisson", data = d)'],
      h: 'In pscl, the formula is count part | zero part.', e: 'Swapping the parts puts price in the zero model. Without the bar both parts get the same predictors, and <code>hurdle</code> fits a different mixture.' }) },
  { d: 1, f: () => { const p = pick([.1, .2, .3]), l = pick([1.5, 2, 3]), z = p + (1 - p) * Math.exp(-l);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`pi <- ${p}; lambda <- ${l}     # unlisted share, rate on listed days`, '# TODO: probability of a zero-sale day under the ZIP', 'p0'), ans: z, tol: .0006, fa: f3(z),
      h: 'Two routes to a zero.', s: ['<code>p0 &lt;- pi + (1 - pi) * ____</code>', SOL(`pi <- ${p}; lambda <- ${l}`, 'p0 <- pi + (1 - pi) * dpois(0, lambda)', 'p0')], e: `<b>${f3(z)}</b>, vs ${f3(Math.exp(-l))} for a Poisson with the same λ.` }); } },
  { d: 1, f: () => { const p = pick([.15, .25, .35]), l = pick([3.2, 4.5, 6.8]), m = (1 - p) * l;
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`pi <- ${p}; lambda <- ${l}`, '# TODO: expected units per day under the ZIP', 'm'), ans: m, tol: .0006, fa: f3(m),
      h: 'Structural zeros add nothing to the mean.', s: ['<code>m &lt;- (1 - ____) * lambda</code>', SOL(`pi <- ${p}; lambda <- ${l}`, 'm <- (1 - pi) * lambda', 'm')], e: `<b>${f3(m)}</b>.` }); } },
  { d: 2, f: () => { const p = pick([.2, .3, .4]), l = pick([1.5, 2.5, 3.5]), v = p + (1 - p) * ppo12(4, l);
    return NUM({ q: 'Complete the TODO lines. What does the last line print? Round to 3 decimals.', v: code(`pi <- ${p}; lambda <- ${l}`, '# TODO: vector p of ZIP probabilities for counts 0:4', '#       (the structural zeros go into the first element)', 'sum(p)'), ans: v, tol: .0006, fa: f3(v),
      h: 'Every count gets (1 − π) × its Poisson probability; the zero also gets π.', s: ['<code>p &lt;- (1 - pi) * dpois(0:4, lambda)</code>, then add π to <code>p[1]</code>.', SOL(`pi <- ${p}; lambda <- ${l}`, 'p <- (1 - pi) * dpois(0:4, lambda)', 'p[1] <- p[1] + pi', 'sum(p)')], e: `<b>${f3(v)}</b> = P(units ≤ 4).` }); } },
  { d: 2, f: () => { const p = pick([.15, .25, .35]), l = pick([1.2, 2, 2.8]), v = 90 * (p + (1 - p) * Math.exp(-l));
    return NUM({ q: `A SKU is unlisted on a share ${p} of days and sells Poisson(${l}) units when listed. Write code for the forecast number of zero-sale days over the next 90 days. Round to 1 decimal.`, ans: v, tol: .06, fa: f1(v),
      h: 'Days × probability of a zero.', s: ['<code>90 * (pi + (1 - pi) * dpois(0, lambda))</code>', SOL(`pi <- ${p}; lambda <- ${l}`, '90 * (pi + (1 - pi) * dpois(0, lambda))')], e: `<b>${f1(v)}</b> days, vs ${f1(90 * Math.exp(-l))} if the SKU were always listed.` }); } },
  { d: 2, f: () => { const c = pick([1.12, 1.48, 1.73]), z = pick([-1.35, -.82, -.41]), m = (1 - il12(z)) * Math.exp(c);
    return NUM({ q: 'Output of <code>zeroinfl(units ~ 1 | 1, dist = "poisson")</code> fit to daily sales you don\'t have. What expected units per day does it imply? Round to 2 decimals.', v: code('#> Count model coefficients (poisson with log link):', `#> (Intercept)   ${fx(c, 3)}`, '#> Zero-inflation model coefficients (binomial with logit link):', `#> (Intercept)  ${fx(z, 3)}`), ans: m, tol: .006, fa: f2(m),
      h: 'λ = exp(count intercept); π = plogis(zero intercept).', s: [`λ = e<sup>${c}</sup> = ${f3(Math.exp(c))}; π = ${f3(il12(z))}.`, SOL(`lambda <- exp(${c}); pi <- plogis(${z})`, '(1 - pi) * lambda')], e: `<b>${f2(m)}</b> units per day.` }); } },
  { d: 2, f: () => { const p = pick([.1, .2, .3]), l = pick([1, 1.5, 2]), v = p / (p + (1 - p) * Math.exp(-l));
    return NUM({ q: `ZIP with unlisted share π = ${p} and rate λ = ${l} on listed days. Write code for the probability that a zero-sale day was an unlisted day. Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'Structural zeros over all zeros.', s: ['Denominator: π + (1 − π) dpois(0, λ).', SOL(`pi <- ${p}; lambda <- ${l}`, 'pi / (pi + (1 - pi) * dpois(0, lambda))')], e: `<b>${f3(v)}</b>.` }); } },
  { d: 2, f: () => { const h = pick([.3, .4, .5]), l = pick([1.5, 2.5, 3]), k = pick([1, 2, 3]), v = (1 - h) * dpo12(k, l) / (1 - Math.exp(-l));
    return NUM({ q: `Hurdle model: P(units = 0) = ${h}; positive days follow a zero-truncated Poisson with λ = ${l}. Write code for P(units = ${k}). Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'Positive part: (1 − P(0)) × Poisson(k) / (1 − Poisson(0)).', s: ['Rescale the Poisson so that its positive values sum to 1.', SOL(`h <- ${h}; lambda <- ${l}`, `(1 - h) * dpois(${k}, lambda) / (1 - dpois(0, lambda))`)], e: `<b>${f3(v)}</b>.` }); } },
  { d: 3, f: () => { const p = pick([.2, .3, .4]), l = pick([2, 3, 4]), ok = p + (1 - p) * ppo12(2, l), bad = (1 - p) * ppo12(2, l);
    return NUM({ q: 'The code should give the ZIP probability of selling at most 2 units on a day. It printed the value shown. Fix the bug: what should it print? Round to 3 decimals.', v: code(`pi <- ${p}; lambda <- ${l}`, 'sum((1 - pi) * dpois(0:2, lambda))', `#> [1] ${fx(bad, 4)}`), ans: ok, tol: .0006, fa: f3(ok),
      h: 'Where are the unlisted days?', s: ['The structural zeros (probability π) are missing.', SOL(`pi <- ${p}; lambda <- ${l}`, 'pi + sum((1 - pi) * dpois(0:2, lambda))')], e: `<b>${f3(ok)}</b>.` }); } },
  { d: 3, f: () => { let y, m, v; do { y = shuffle([...Array(rint(5, 8)).fill(0), ...Array.from({ length: 12 }, () => rint(0, 8))]); m = sum(y) / y.length; v = var12(y); } while (v < 1.5 * m || m < 1.5);
    const l = m + v / m - 1, p = 1 - m / l;
    return NUM({ q: 'Method of moments for a ZIP: mean m = (1 − π)λ and variance/mean = 1 + πλ, so λ = m + v/m − 1 and π = 1 − m/λ. Write code for π from the daily units below. Round to 3 decimals.', v: code(`units <- c(${y.join(', ')})`), ans: p, tol: .0006, fa: f3(p),
      h: 'Sample mean and variance first.', s: ['<code>m &lt;- mean(units); v &lt;- var(units); lambda &lt;- m + v / m - 1</code>', SOL(`units <- c(${y.join(', ')})`, 'm <- mean(units); v <- var(units)', 'lambda <- m + v / m - 1', '1 - m / lambda')], e: `<b>${f3(p)}</b>, with λ ≈ ${f2(l)} on listed days.` }); } },
  { d: 3, f: () => { const a = pick([3.1, 3.6]), b = pick([-1.24, -.93, -1.51]), z0 = pick([-3.2, -2.6]), g = pick([.62, .85]), P = pick([10, 15, 20]), pz = il12(z0 + g * Math.log(P)), e = b - g * pz;
    return NUM({ q: `Output of <code>zeroinfl(units ~ log(price) | log(price))</code> on data you don't have. The price elasticity of expected units (1 − π)λ is ε = b − g π, where b and g are the log(price) coefficients of the count and zero parts. What is ε at price ${P}? Round to 3 decimals.`, v: code('#> Count model coefficients (poisson with log link):', `#> (Intercept)   ${fx(a, 3)}`, `#> log(price)   ${fx(b, 3)}`, '#> Zero-inflation model coefficients (binomial with logit link):', `#> (Intercept)  ${fx(z0, 3)}`, `#> log(price)    ${fx(g, 3)}`), ans: e, tol: .0006, fa: f3(e),
      h: 'Compute π at that price from the zero part, then the formula.', s: [`π = plogis(${z0} + ${g} × log(${P})) = ${f3(pz)}.`, SOL(`b <- ${b}; g <- ${g}`, `pi <- plogis(${z0} + g * log(${P}))`, 'b - g * pi')], e: `<b>${f3(e)}</b>: a higher price also delists more often, so demand is more elastic than the count part alone says.` }); } },
  { d: 3, f: () => { const c = pick([.42, .75, 1.08]), z = pick([-1.6, -1.1, -.7]), v = il12(z) + (1 - il12(z)) * Math.exp(-Math.exp(c));
    return NUM({ q: 'Output of <code>zeroinfl(units ~ 1 | 1, dist = "poisson")</code> on sales you don\'t have. What share of zero-sale days does the fitted model predict? Round to 3 decimals.', v: code('#> Count model coefficients (poisson with log link):', `#> (Intercept)   ${fx(c, 3)}`, '#> Zero-inflation model coefficients (binomial with logit link):', `#> (Intercept)  ${fx(z, 3)}`), ans: v, tol: .0006, fa: f3(v),
      h: 'Back-transform both intercepts, then the ZIP zero probability.', s: ['λ = exp(count intercept), π = plogis(zero intercept).', SOL(`lambda <- exp(${c}); pi <- plogis(${z})`, 'pi + (1 - pi) * dpois(0, lambda)')], e: `<b>${f3(v)}</b>. Compare it with the observed share of zero days as a first check.` }); } },
];

// ---------- Green · 12.3 Ordinal outcomes ----------
const c12_n100 = () => { const c = pick([[10, 20, 30, 25, 15], [5, 15, 30, 30, 20], [20, 25, 25, 20, 10], [8, 12, 25, 35, 20], [15, 10, 20, 30, 25], [4, 16, 20, 40, 20]]); return c; };
const m12Green = [
  cq(1, 'Customers rate a product from 1 to 5 stars. What type of outcome is the rating?', 'Ordered categorical', ['Unordered categorical', 'Continuous metric', 'Count with no maximum'],
    'The values have an order, but are the distances between them known?', 'Ordered categorical (ordinal): 4 is above 3, but the gap from 3 to 4 need not equal the gap from 4 to 5.'),
  { d: 1, f: () => { const n = c12_n100(), k = rint(1, 4), c = sum(n.slice(0, k)) / 100;
    return NUM({ q: `100 ratings: ${n.map((v, i) => `${i + 1} star: ${v}`).join(', ')}. What is the cumulative probability P(rating ≤ ${k})? Round to 2 decimals.`, ans: c, tol: .006, fa: f2(c),
      h: 'Add the counts up to that rating, divide by the total.', s: [`(${n.slice(0, k).join(' + ')}) / 100.`], e: `<b>${f2(c)}</b>.` }); } },
  { d: 1, f: () => { const n = c12_n100(), cp = n.map((_, i) => sum(n.slice(0, i + 1)) / 100), k = rint(2, 4), v = cp[k - 1] - cp[k - 2];
    return NUM({ q: `Cumulative probabilities of a 1–5 rating: P(≤ 1) = ${cp[0]}, P(≤ 2) = ${cp[1]}, P(≤ 3) = ${cp[2]}, P(≤ 4) = ${cp[3]}. What is P(rating = ${k})? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'P(y = k) = P(y ≤ k) − P(y ≤ k − 1).', s: [`${cp[k - 1]} − ${cp[k - 2]}.`], e: `<b>${f2(v)}</b>.` }); } },
  tq(1, 'An ordinal model with 5 rating categories needs 4 cutpoints.', true,
    'The top category’s cumulative probability is always 1.', 'True. K categories need K − 1 cutpoints; P(y ≤ K) = 1 needs no parameter.'),
  cq(1, 'Why is it risky to model 1–5 ratings as a Normal metric outcome?', 'Gaps between categories need not be equal', ['Ordinal data always have too few rows', 'The categories have no natural order', 'Ratings are counts with no fixed upper bound'],
    'What does a metric model assume about the distance from 1 to 2 and from 4 to 5?', 'A metric model treats every step as the same size and can predict impossible values like 5.6. An ordinal model learns the spacing through its cutpoints.'),
  { d: 2, f: () => { const n = c12_n100(), cp = n.map((_, i) => sum(n.slice(0, i + 1)) / 100), v = 1 - cp[2];
    return NUM({ q: `Cumulative probabilities of a 1–5 rating: P(≤ 2) = ${cp[1]}, P(≤ 3) = ${cp[2]}, P(≤ 4) = ${cp[3]}. What is the probability of a rating of 4 or 5? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'P(y ≥ 4) = 1 − P(y ≤ 3).', s: [`1 − ${cp[2]}.`], e: `<b>${f2(v)}</b>.` }); } },
  { d: 2, f: () => { const c = pick([.1, .15, .2, .35, .4, .6, .65, .8, .85, .9]), m = Math.round(100 * c);
    return c12_lbMC({ q: `Of 100 ratings, ${m} are 1 or 2 stars. In which range is the cutpoint κ<sub>2</sub>, the cumulative log-odds of a rating ≤ 2?`, x0: lg12(c),
      h: 'Cumulative odds = P(≤ 2) / (1 − P(≤ 2)); compare them with 1.', s: [`Odds = ${m} / ${100 - m}. ${C12_PBH}`], e: `<b>${c12_lb(lg12(c))}</b>: κ<sub>2</sub> = log(${m} / ${100 - m}) = ${f2(lg12(c))}.` }); } },
  { d: 2, f: () => { const k = pick([-2, -1.5, -.5, .3, .7, 1.6, 2.2]), j = rint(1, 4);
    return c12_pbMC(`An ordinal model of 1–5 ratings (no predictors) has cutpoint κ<sub>${j}</sub> = ${k}. In which range is P(rating ≤ ${j})?`, il12(k),
      'Cutpoints are cumulative log-odds; the inverse logit turns them into cumulative probabilities.', [C12_PBH], `<b>${c12_pb(il12(k))}</b>: P(≤ ${j}) = ${f3(il12(k))}.`); } },
  { d: 2, f: () => MC({ q: 'Why does an ordinal model with K categories have no cutpoint for the top category?', a: 'P(y ≤ K) is always 1', x: ['P(y = K) is always 0', 'P(y ≤ K) is always 0.5', 'P(y ≥ K) is always 1'],
      h: 'Every rating is at or below the top one.', e: '<b>P(y ≤ K) is always 1</b>, so its log-odds would be +∞. Only the K − 1 cutpoints below the top are free.' }) },
  { d: 2, f: () => { const d = pick([.2, .25, .3, .35, .4]), e = +(d + pick([.2, .25, .3, .35])).toFixed(2), v = Math.round(100 * (1 - e - d));
    return NUM({ q: `NPS survey (scores 0–10): P(score ≤ 6) = ${d} and P(score ≤ 8) = ${e}. NPS = 100 × (share of promoters 9–10 − share of detractors 0–6). What is the NPS? Give a whole number.`, ans: v,
      h: 'Promoters = 1 − P(≤ 8); detractors = P(≤ 6).', s: [`100 × ((1 − ${e}) − ${d}).`], e: `<b>${v}</b>. An ordinal model of the 0–10 score gives the whole distribution, and NPS follows from two cumulative probabilities.` }); } },
  { d: 2, f: () => { const a = pick([.2, .25, .3, .35]), b = +(a + pick([.2, .25, .3])).toFixed(2), v = b - a;
    return NUM({ q: `A match model treats loss < draw < win as ordered. P(loss) = ${a} and P(loss or draw) = ${b}. What is the probability of a draw? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Difference of adjacent cumulative probabilities.', s: [`${b} − ${a}.`], e: `<b>${f2(v)}</b>; a win has probability ${f2(1 - b)}.` }); } },
  { d: 3, f: () => { const a = pick([.2, .25, .3, .35]), b = +(a + pick([.2, .25, .3])).toFixed(2), v = 3 * (1 - b) + (b - a);
    return NUM({ q: `Ordered match outcome (loss < draw < win): P(loss) = ${a}, P(loss or draw) = ${b}. A win is worth 3 points and a draw 1. What are the expected points? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Get P(win) and P(draw) from the cumulative probabilities first.', s: [`P(draw) = ${fr(b - a, 2)}, P(win) = ${fr(1 - b, 2)}.`, `3 × ${fr(1 - b, 2)} + ${fr(b - a, 2)}.`], e: `<b>${f2(v)}</b> points.` }); } },
  { d: 3, f: () => { const j = rint(2, 3);
    return MC({ q: `In an ordinal model of 1–5 ratings, the cutpoint κ<sub>${j}</sub> rises while all other cutpoints stay fixed. Which category probabilities change?`, a: `P(y = ${j}) rises and P(y = ${j + 1}) falls`, x: [`P(y = ${j}) falls and P(y = ${j + 1}) rises`, 'Every category probability shifts up', `Only P(y = ${j}) changes, by itself`],
      h: `κ<sub>${j}</sub> is the boundary between ${j} and ${j + 1}.`, s: [`P(y = ${j}) = P(≤ ${j}) − P(≤ ${j - 1}) and P(y = ${j + 1}) = P(≤ ${j + 1}) − P(≤ ${j}).`], e: `<b>P(y = ${j}) rises and P(y = ${j + 1}) falls</b>: moving one boundary up shifts mass from the category above it to the one below.` }); } },
  cq(3, 'Why use a cumulative-logit model rather than a multinomial logit for 1–5 ratings?', 'It uses the order and needs fewer parameters', ['It allows the categories to be reordered', 'It needs no prior on the intercepts at all', 'It models each category with its own slope'],
    'Count the slopes each model needs for one predictor.', 'A cumulative logit has K − 1 cutpoints and one slope per predictor; a multinomial logit needs K − 1 slopes per predictor and ignores that 4 is between 3 and 5.'),
  { d: 3, f: () => { let n, p; do { n = c12_n100(); p = n.map(v => v / 100); } while (argmaxUnique(p) < 0); const cp = n.map((_, i) => sum(n.slice(0, i + 1)) / 100), k = argmaxUnique(p), R = ['1', '2', '3', '4', '5'];
    const o = MC({ q: `Cumulative probabilities of a 1–5 rating: P(≤ 1) = ${cp[0]}, P(≤ 2) = ${cp[1]}, P(≤ 3) = ${cp[2]}, P(≤ 4) = ${cp[3]}. Which rating is the most likely?`, a: R[k], x: R.filter((_, i) => i !== k),
      h: 'Subtract adjacent cumulative probabilities; the top rating gets 1 − P(≤ 4).', s: [`Category probabilities: ${p.map(f2).join(', ')}.`], e: `<b>${R[k]} stars</b>, with probability ${f2(p[k])}. The largest cumulative step is not the largest cumulative probability.` });
    o.choices.sort((a, b) => a.t < b.t ? -1 : 1); return o; } },
];
const m12rGreen = [
  { d: 1, f: () => RMC({ q: '<code>rating</code> is an ordered factor with levels 1–5. Which call fits a cumulative-logit model with no predictors?', a: 'polr(rating ~ 1, data = d, method = "logistic")', x: ['polr(rating ~ 1, data = d, method = "probit")', 'glm(rating ~ 1, family = binomial, data = d)', 'polr(as.numeric(rating) ~ 1, data = d)'],
      h: 'MASS::polr fits cumulative-link models; the default method is logistic.', e: 'Probit is a different link. glm with binomial collapses the outcome to two classes, and polr needs a factor response.' }) },
  { d: 1, f: () => { const n = c12_n100(), k = rint(2, 4), c = sum(n.slice(0, k)) / 100;
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`n <- c(${n.join(', ')})     # counts of ratings 1 to 5`, '# TODO: cumulative proportions cp', `cp[${k}]`), ans: c, tol: .006, fa: f2(c),
      h: 'Running sum over the total.', s: ['<code>cp &lt;- ____(n) / sum(n)</code>', SOL(`n <- c(${n.join(', ')})`, 'cp <- cumsum(n) / sum(n)', `cp[${k}]`)], e: `<b>${f2(c)}</b> = P(rating ≤ ${k}).` }); } },
  { d: 1, f: () => { const cp = pick([[.1, .3, .65, .9], [.05, .2, .5, .8], [.15, .35, .6, .85]]), k = rint(1, 4), v = lg12(cp[k - 1]);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`cp <- c(${cp.join(', ')})     # P(rating <= k), k = 1..4`, '# TODO: cutpoints kappa (cumulative log-odds)', `kappa[${k}]`), ans: v, tol: .0006, fa: f3(v),
      h: 'Cutpoints are the logits of the cumulative probabilities.', s: ['<code>kappa &lt;- ____(cp)</code>', SOL(`cp <- c(${cp.join(', ')})`, 'kappa <- qlogis(cp)', `kappa[${k}]`)], e: `<b>${f3(v)}</b>.` }); } },
  { d: 1, f: () => { const kap = pick([[-2.1, -.8, .6, 1.9], [-1.5, -.4, .9, 2.3], [-2.6, -1.2, .1, 1.4]]), k = rint(1, 5), p = cat12(kap, 0)[k - 1];
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`kappa <- c(${kap.join(', ')})     # cutpoints, no predictors`, '# TODO: probability of each rating 1..5 (vector p)', `p[${k}]`), ans: p, tol: .0006, fa: f3(p),
      h: 'Cumulative probabilities with 0 and 1 at the ends, then differences.', s: ['<code>p &lt;- diff(c(0, plogis(kappa), ____))</code>', SOL(`kappa <- c(${kap.join(', ')})`, 'p <- diff(c(0, plogis(kappa), 1))', `p[${k}]`)], e: `<b>${f3(p)}</b>.` }); } },
  { d: 2, f: () => { const n = c12_n100(), v = lg12(sum(n.slice(0, 2)) / 100);
    return NUM({ q: `Ratings 1–5 have counts ${n.join(', ')}. Write code for the cutpoint κ<sub>2</sub> (cumulative log-odds of a rating ≤ 2). Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'Cumulative proportion, then logit.', s: ['<code>qlogis(cumsum(n) / sum(n))</code>', SOL(`n <- c(${n.join(', ')})`, 'kappa <- qlogis(cumsum(n) / sum(n))', 'kappa[2]')], e: `<b>${f3(v)}</b>.` }); } },
  { d: 2, f: () => { const z = [-2.25, -1.04, .31, pick([1.42, 1.67, 1.88])], v = 1 - il12(z[3]);
    return NUM({ q: 'Output of <code>polr(rating ~ 1)</code> fit to ratings you don\'t have. What is the probability of a 5-star rating? Round to 3 decimals.', v: code('#> Intercepts:', '#>     Value', `#> 1|2  ${fx(z[0], 4)}`, `#> 2|3  ${fx(z[1], 4)}`, `#> 3|4   ${fx(z[2], 4)}`, `#> 4|5   ${fx(z[3], 4)}`), ans: v, tol: .0006, fa: f3(v),
      h: 'The 4|5 intercept is the cumulative log-odds of a rating ≤ 4.', s: ['P(5) = 1 − plogis(ζ<sub>4|5</sub>).', SOL(`1 - plogis(${z[3]})`)], e: `<b>${f3(v)}</b>.` }); } },
  { d: 2, f: () => { const s = Array.from({ length: 11 }, () => rint(2, 15)), n = sum(s), v = 100 * (s[9] + s[10] - sum(s.slice(0, 7))) / n;
    return NUM({ q: `Counts of NPS scores 0 to 10: ${s.join(', ')}. Write code for NPS = 100 × (share of 9–10 − share of 0–6). Round to 1 decimal.`, ans: v, tol: .06, fa: f1(v),
      h: 'Index carefully: score 0 is element 1.', s: ['Promoters: <code>sum(s[10:11])</code>; detractors: <code>sum(s[1:7])</code>.', SOL(`s <- c(${s.join(', ')})     # scores 0..10`, '100 * (sum(s[10:11]) - sum(s[1:7])) / sum(s)')], e: `<b>${f1(v)}</b>.` }); } },
  { d: 2, f: () => { const k = [pick([-.62, -.48, -.35]), pick([.41, .55, .7])], v = il12(k[1]) - il12(k[0]);
    return NUM({ q: `Ordered match outcome (loss < draw < win) with cutpoints κ = (${k.join(', ')}) and no predictors. Write code for the probability of a draw. Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'P(draw) = P(≤ draw) − P(loss).', s: ['Two inverse logits.', SOL(`kappa <- c(${k.join(', ')})`, 'plogis(kappa[2]) - plogis(kappa[1])')], e: `<b>${f3(v)}</b>.` }); } },
  { d: 2, f: () => { const z = [-2.4, pick([-1.3, -1.1]), pick([.2, .45]), pick([1.5, 1.9])], v = 1 - il12(z[2]);
    return NUM({ q: 'Output of <code>polr(rating ~ 1)</code> on ratings you don\'t have. What is the probability of a rating of 4 or 5? Round to 3 decimals.', v: code('#> Intercepts:', `#> 1|2  ${fx(z[0], 4)}`, `#> 2|3  ${fx(z[1], 4)}`, `#> 3|4   ${fx(z[2], 4)}`, `#> 4|5   ${fx(z[3], 4)}`), ans: v, tol: .0006, fa: f3(v),
      h: 'Which intercept separates 3 from 4?', s: ['1 − plogis(ζ<sub>3|4</sub>).', SOL(`1 - plogis(${z[2]})`)], e: `<b>${f3(v)}</b>.` }); } },
  { d: 3, f: () => { const kap = pick([[-2.1, -.8, .6, 1.9], [-1.5, -.4, .9, 2.3]]), k = rint(2, 4), ok = cat12(kap, 0)[k - 1], bad = il12(kap[k - 1]);
    return NUM({ q: `The code should give the probability of a rating of exactly ${k}. It printed the value shown. Fix the bug: what should it print? Round to 3 decimals.`, v: code(`kappa <- c(${kap.join(', ')})`, 'p <- plogis(kappa)', `p[${k}]`, `#> [1] ${fx(bad, 4)}`), ans: ok, tol: .0006, fa: f3(ok),
      h: 'plogis(kappa) is cumulative.', s: ['Take differences of the cumulative probabilities, padded with 0 and 1.', SOL(`kappa <- c(${kap.join(', ')})`, 'p <- diff(c(0, plogis(kappa), 1))', `p[${k}]`)], e: `<b>${f3(ok)}</b>.` }); } },
  { d: 3, f: () => { const n = c12_n100(), v = lg12(sum(n.slice(0, 2)) / 100);
    return NUM({ q: 'Complete the TODO line: fit the ordinal model and print the second intercept (2|3). Round to 3 decimals.', v: code(`n <- c(${n.join(', ')})`, 'rating <- factor(rep(1:5, times = n), ordered = TRUE)', '# TODO: fit polr with no predictors and print the 2|3 intercept'), ans: v, tol: .0006, fa: f3(v),
      h: 'The intercepts are stored in <code>$zeta</code>.', s: ['<code>m &lt;- polr(rating ~ 1)</code>', SOL(`n <- c(${n.join(', ')})`, 'rating <- factor(rep(1:5, times = n), ordered = TRUE)', 'm <- polr(rating ~ 1)', 'm$zeta[2]')], e: `<b>${f3(v)}</b>: with no predictors, the intercepts equal the logits of the cumulative proportions.` }); } },
  { d: 3, f: () => { const z = [pick([-2.3, -2.0]), pick([-.9, -.6]), pick([.4, .7]), pick([1.8, 2.1])], p = cat12(z, 0), v = sum(p.map((q, i) => (i + 1) * q));
    return NUM({ q: 'Output of <code>polr(rating ~ 1)</code> on ratings you don\'t have. What is the expected rating (mean of 1–5 under the fitted probabilities)? Round to 2 decimals.', v: code('#> Intercepts:', `#> 1|2  ${fx(z[0], 4)}`, `#> 2|3  ${fx(z[1], 4)}`, `#> 3|4   ${fx(z[2], 4)}`, `#> 4|5   ${fx(z[3], 4)}`), ans: v, tol: .006, fa: f2(v),
      h: 'Category probabilities first, then a weighted sum.', s: ['<code>p &lt;- diff(c(0, plogis(zeta), 1))</code>', SOL(`zeta <- c(${z.join(', ')})`, 'p <- diff(c(0, plogis(zeta), 1))', 'sum(1:5 * p)')], e: `<b>${f2(v)}</b>. Use it as a summary only: the mean pretends the steps are equal.` }); } },
];

// ---------- Blue · 12.3 Ordinal regression with predictors ----------
// fixed rating data (counts of ratings 1..5 at prices 10, 20, 30) with polr results computed in R
const C12_POLR = [
  { n: [4, 6, 10, 12, 8, 6, 8, 12, 9, 5, 10, 12, 10, 5, 3], b: -0.064327, p3: 0.275481 },
  { n: [3, 5, 9, 13, 10, 5, 9, 12, 9, 5, 9, 12, 11, 6, 2], b: -0.079301, p3: 0.285000 },
  { n: [2, 6, 10, 12, 10, 6, 8, 12, 10, 4, 10, 11, 10, 6, 3], b: -0.075827, p3: 0.281148 },
];
const c12_polrOut = (b, z) => code('#> Coefficients:', '#>          Value Std. Error t value', `#> price  ${fx(b, 4)}     0.0118   ${fx(b / .0118, 2)}`, '#>', '#> Intercepts:', '#>     Value', ...z.map((v, i) => `#> ${i + 1}|${i + 2}  ${v < 0 ? '' : ' '}${fx(v, 4)}`));
const m12Blue = [
  cq(1, 'Cumulative logit with logit P(y ≤ k) = κ<sub>k</sub> − φ and φ = βx. A positive β moves ratings…', 'Toward the higher categories', ['Toward the lower categories', 'Toward the middle categories', 'Away from the middle categories'],
    'A larger φ lowers every cumulative probability P(y ≤ k).', 'Subtracting φ from every cutpoint shrinks P(y ≤ k) for all k, so mass moves up the scale. This is the convention of MASS::polr and brms.'),
  tq(1, 'In a proportional-odds model, one slope β shifts every cumulative log-odds by the same amount.', true,
    'How many slopes does the model have per predictor?', 'True. That is the proportional-odds (parallel lines) assumption: x multiplies the odds of y ≤ k by the same factor for every k.'),
  { d: 1, f: () => { const b = pick([-.08, -.05, -.03, .03, .06]), R = ['Tend to fall', 'Tend to rise', 'Do not change', 'Spread out'], k = b < 0 ? 0 : 1;
    return MC({ q: `<code>polr(rating ~ price)</code> reports a price coefficient of ${b}. MASS::polr uses logit P(y ≤ k) = ζ<sub>k</sub> − η with η = β × price. As price rises, ratings…`, a: R[k], x: R.filter((_, i) => i !== k),
      h: 'A larger η lowers P(y ≤ k), moving mass up the scale.', s: [`η = ${b} × price ${b < 0 ? 'falls' : 'rises'} as price rises.`], e: `<b>${R[k]}</b>: the sign of a polr coefficient has the usual meaning, because η is subtracted from the cutpoints.` }); } },
  { d: 1, f: () => { const k = pick([.5, 1.2, -.4]), b = pick([-.05, -.02, .03]), x = pick([10, 20, 30]), v = k - b * x;
    return NUM({ q: `Ratings model with cutpoint κ<sub>3</sub> = ${k} and linear predictor β × price, β = ${b}. At price ${x}, what is the shifted cutpoint κ<sub>3</sub> − β × price? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Compute φ = β × price, then subtract it from the cutpoint.', s: [`φ = ${b} × ${x} = ${fr(b * x, 2)}.`, `${k} − (${fr(b * x, 2)}).`], e: `<b>${f2(v)}</b>: the cumulative log-odds of a rating ≤ 3 at this price.` }); } },
  { d: 2, f: () => { const t = pick([-2, -.5, .5, 2]), b = pick([.5, .8, 1.2]), x = pick([1, 2]), k = +(t + b * x).toFixed(2), j = rint(1, 4);
    return c12_pbMC(`Ordinal model: logit P(y ≤ ${j}) = κ<sub>${j}</sub> − βx with κ<sub>${j}</sub> = ${k}, β = ${b} and x = ${x}. In which range is P(y ≤ ${j})?`, il12(t),
      'Subtract βx from the cutpoint, then place the result on the S-curve.', [`${k} − ${b} × ${x} = ${t}.`, C12_PBH], `<b>${c12_pb(il12(t))}</b>: P(y ≤ ${j}) = ${f3(il12(t))}.`); } },
  cq(2, 'φ rises by 0.5 (a better product). How do the probabilities of the lowest and the highest rating change?', 'Lowest falls and highest rises', ['Lowest rises and highest falls', 'Both fall, and the middle rises', 'Both rise, and the middle falls'],
    'P(y = 1) = P(y ≤ 1) and P(y = K) = 1 − P(y ≤ K − 1).', 'Every cumulative probability falls, so the bottom category loses and the top one gains. Middle categories can go either way, depending on where they sit.'),
  { d: 2, f: () => { const o = pick([.5, 1, 1.5, 2]), f = pick([1.1, 1.2, .9, .8]), v = o * f * f;
    return NUM({ q: `At price 20, the odds of a rating ≤ 3 are ${o}. In a proportional-odds model, each extra unit of price multiplies the odds of y ≤ k by ${f} for every k. What are the odds of a rating ≤ 3 at price 22? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Two units of price: apply the factor twice.', s: [`${o} × ${f} × ${f}.`], e: `<b>${f2(v)}</b>. The same factor applies to the odds of y ≤ 1, y ≤ 2 and y ≤ 4.` }); } },
  cq(2, 'Match outcome loss < draw < win is modeled as ordinal with φ = β × (rating difference), β > 0. As the rating difference goes from very negative to very positive, P(draw)…', 'Rises at first, then falls', ['Rises steadily the whole way', 'Falls steadily the whole way', 'Stays at the same value'],
    'P(draw) = P(≤ draw) − P(loss); look at both ends.', 'At both extremes one side almost surely wins, so P(draw) is near 0. It peaks when φ sits halfway between the two cutpoints, for evenly matched teams.'),
  { d: 2, f: () => { const c1 = pick([.6, .7, .75]), c2 = +(c1 + pick([.05, .1, .15])).toFixed(2), v = c1 - c2;
    return NUM({ q: `P(rating ≤ 4) is ${c1} at the current price and ${c2} after a price increase. What is the change in probability of a 5-star rating? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'P(5) = 1 − P(≤ 4).', s: [`(1 − ${c2}) − (1 − ${c1}).`], e: `<b>${f2(v)}</b>: the share of 5-star ratings falls from ${f2(1 - c1)} to ${f2(1 - c2)}.` }); } },
  { d: 2, f: () => { const o = pick([.5, .25, 1]), f = pick([1.2, 1.5, 2]), v = o * f / (1 + o * f);
    return NUM({ q: `Proportional-odds model of NPS scores (0–10). Detractor odds, P(score ≤ 6) / P(score > 6), are ${o}. A 10% price increase multiplies the odds of every P(score ≤ k) by ${f}. What is the new detractor share P(score ≤ 6)? Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'New odds = old odds × factor; share = odds / (1 + odds).', s: [`${o} × ${f} = ${fr(o * f, 3)}.`], e: `<b>${f3(v)}</b>, from ${f3(o / (1 + o))}.` }); } },
  { d: 3, f: () => { const b = pick([-.02, -.04, -.05]), P = pick([20, 30, 40]), p5 = pick([.1, .2, .25, .4]), e = b * P * (1 - p5);
    return NUM({ q: `Proportional-odds model of 1–5 ratings with linear predictor β × price, β = ${b}. At price ${P}, P(5 stars) = ${p5}. The price elasticity of P(5 stars) is ε = β × price × (1 − P(5 stars)). What is it? Round to 2 decimals.`, ans: e, tol: .006, fa: f2(e),
      h: 'P(5) = logit⁻¹(φ − κ<sub>4</sub>), so dP(5)/dprice = β P(5)(1 − P(5)).', s: [`${b} × ${P} × ${fr(1 - p5, 2)}.`], e: `<b>${f2(e)}</b>: a 1% price rise changes the share of 5-star ratings by about ${f2(e)}%.` }); } },
  { d: 3, f: () => { const [s1, s2] = pick([[-1.4, 1.4], [-1.4, 0], [0, 1.4], [0, 3]]), ph = pick([.4, .6, 1]), k1 = +(s1 + ph).toFixed(1), k2 = +(s2 + ph).toFixed(1), p = il12(s2) - il12(s1);
    return c12_pbMC(`Ordered match outcome (loss < draw < win) with cutpoints κ<sub>1</sub> = ${k1}, κ<sub>2</sub> = ${k2} and φ = ${ph} for this match. In which range is P(draw)?`, p,
      'P(draw) = logit⁻¹(κ<sub>2</sub> − φ) − logit⁻¹(κ<sub>1</sub> − φ).', [`Shifted cutpoints: ${s1} and ${s2}. ${C12_PBH} ±3 is about 0.05 / 0.95.`], `<b>${c12_pb(p)}</b>: P(draw) = ${f3(il12(s2))} − ${f3(il12(s1))} = ${f3(p)}.`); } },
  cq(3, 'Why not regress 1–5 ratings on price with a Normal linear model?', 'It treats the gaps between ratings as equal', ['It cannot include price as a predictor', 'It requires ratings to be unordered labels', 'It gives the same answer as polr always'],
    'What does a one-unit change in the outcome mean at each step?', 'A metric model assumes the step from 4 to 5 equals the step from 1 to 2 and can predict values above 5. With ceiling effects, it can even fake interactions.'),
  { d: 3, f: () => { const b = pick([.8, -.8, .5, -.5]), up = b > 0, R = [`Higher price makes ${up ? 'high' : 'low'} ratings more likely`, `Higher price makes ${up ? 'low' : 'high'} ratings more likely`, 'Higher price leaves every rating unchanged', 'Higher price makes middle ratings most likely'];
    return MC({ q: `In <code>polr</code>, the price coefficient is ${b} (η = ${b} × price). A colleague says: “logit P(y ≤ k) = ζ<sub>k</sub> − η, so the sign flips.” Which reading is right?`, a: R[0], x: R.slice(1),
      h: 'η is subtracted inside the cumulative logit, which already flips the sign for you.', s: [`η ${up ? 'rises' : 'falls'} with price, so P(y ≤ k) ${up ? 'falls' : 'rises'} for every k.`], e: `<b>${R[0]}</b>. Some software (e.g. older SAS defaults) adds η instead; always check the convention before reading signs.` }); } },
];
const m12rBlue = [
  { d: 1, f: () => RMC({ q: '<code>rating</code> is an ordered factor (1–5). Which call fits a proportional-odds model on price and keeps the Hessian for standard errors?', a: 'polr(rating ~ price, data = d, Hess = TRUE)', x: ['polr(as.integer(rating) ~ price, data = d, Hess = TRUE)', 'glm(rating ~ price, binomial, data = d)', 'polr(rating ~ price, data = d, method = "cloglog")'],
      h: 'polr needs a factor response; the default link is logistic.', e: 'An integer response errors, glm with binomial collapses the ratings to two classes, and cloglog is a different link.' }) },
  { d: 1, f: () => { const z = [-2.4, -1.1, .3, 1.7], b = pick([-.05, -.07]), x = pick([10, 20]), k = rint(1, 4), v = il12(z[k - 1] - b * x);
    return NUM({ q: 'polr convention: logit P(y ≤ k) = zeta[k] − eta. Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`zeta <- c(${z.join(', ')}); b <- ${b}; price <- ${x}`, 'eta <- b * price', '# TODO: cumulative probabilities cp for k = 1..4', `cp[${k}]`), ans: v, tol: .0006, fa: f3(v),
      h: 'The linear predictor is subtracted from every cutpoint.', s: ['<code>cp &lt;- plogis(zeta ____ eta)</code>', SOL(`zeta <- c(${z.join(', ')}); b <- ${b}; price <- ${x}`, 'eta <- b * price', 'cp <- plogis(zeta - eta)', `cp[${k}]`)], e: `<b>${f3(v)}</b>.` }); } },
  { d: 1, f: () => { const z = [-2.4, -1.1, .3, pick([1.5, 1.7])], b = pick([-.05, -.07]), x = pick([10, 20, 30]), v = 1 - il12(z[3] - b * x);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`zeta <- c(${z.join(', ')}); eta <- ${b} * ${x}     # polr cutpoints and linear predictor`, '# TODO: probability of a 5-star rating', 'p5'), ans: v, tol: .0006, fa: f3(v),
      h: 'P(5) = 1 − P(y ≤ 4).', s: ['<code>p5 &lt;- 1 - plogis(zeta[4] - ____)</code>', SOL(`zeta <- c(${z.join(', ')}); eta <- ${b} * ${x}`, 'p5 <- 1 - plogis(zeta[4] - eta)', 'p5')], e: `<b>${f3(v)}</b>.` }); } },
  { d: 2, f: () => { const b = pick([-.0643, -.0793, -.0758]), z = [-2.99, -1.80, -.63, pick([.69, .42])], x = pick([15, 25, 35]), v = 1 - il12(z[3] - b * x);
    return NUM({ q: `Output of <code>polr(rating ~ price)</code> on ratings you don't have. What is the probability of a 5-star rating at price ${x}? Round to 3 decimals.`, v: c12_polrOut(b, z), ans: v, tol: .0006, fa: f3(v),
      h: 'logit P(y ≤ 4) = ζ<sub>4|5</sub> − β × price.', s: [`η = ${b} × ${x} = ${fr(b * x, 4)}.`, SOL(`1 - plogis(${z[3]} - (${b}) * ${x})`)], e: `<b>${f3(v)}</b>.` }); } },
  { d: 2, f: () => { const b = pick([-.05, -.07, -.09]), z3 = pick([-.6, -.3, .2]), v = (1 - il12(z3 - b * 30)) - (1 - il12(z3 - b * 20));
    return NUM({ q: `polr fit: price coefficient ${b}, 3|4 intercept ${z3}. Write code for the change in P(rating ≥ 4) when price goes from 20 to 30. Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'P(y ≥ 4) = 1 − plogis(ζ<sub>3|4</sub> − β × price).', s: ['Compute it at both prices and subtract.', SOL(`b <- ${b}; z3 <- ${z3}`, 'p_ge4 <- function(price) 1 - plogis(z3 - b * price)', 'p_ge4(30) - p_ge4(20)')], e: `<b>${f3(v)}</b>.` }); } },
  { d: 2, f: () => { const b = pick([-.04, -.06, -.08]), z4 = pick([.2, .5, .8]), P = pick([20, 25, 30]), p5 = 1 - il12(z4 - b * P), e = b * P * (1 - p5);
    return NUM({ q: `polr fit: price coefficient ${b}, 4|5 intercept ${z4}. Write code for the price elasticity of P(5 stars) at price ${P}: ε = β × price × (1 − P(5 stars)). Round to 3 decimals.`, ans: e, tol: .0006, fa: f3(e),
      h: 'Compute P(5 stars) at that price first.', s: ['<code>p5 &lt;- 1 - plogis(z4 - b * price)</code>', SOL(`b <- ${b}; z4 <- ${z4}; price <- ${P}`, 'p5 <- 1 - plogis(z4 - b * price)', 'b * price * (1 - p5)')], e: `<b>${f3(e)}</b>.` }); } },
  { d: 2, f: () => { const z = [pick([-.55, -.4]), pick([.45, .6])], b = .0045, dd = pick([50, 100, 150]), v = il12(z[1] - b * dd) - il12(z[0] - b * dd);
    return NUM({ q: `Ordered match model (loss < draw < win), polr convention, cutpoints ζ = (${z.join(', ')}), η = ${b} × Elo difference. Write code for P(draw) when the home side is ${dd} Elo points stronger. Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'P(draw) = P(≤ draw) − P(loss), both at the same η.', s: ['<code>plogis(zeta - eta)</code> gives both cumulative probabilities.', SOL(`zeta <- c(${z.join(', ')}); eta <- ${b} * ${dd}`, 'cp <- plogis(zeta - eta)', 'cp[2] - cp[1]')], e: `<b>${f3(v)}</b>.` }); } },
  { d: 2, f: () => { const z = [-2.4, -1.1, .3, 1.7], b = pick([-.04, -.06]), x = pick([15, 25]), k = rint(2, 4), v = cat12(z, b * x)[k - 1];
    return NUM({ q: 'Complete the TODO lines. What does the last line print? Round to 3 decimals.', v: code(`zeta <- c(${z.join(', ')}); b <- ${b}; price <- ${x}`, '# TODO: cumulative probabilities at this price', '# TODO: probabilities of the five ratings (vector p)', `p[${k}]`), ans: v, tol: .0006, fa: f3(v),
      h: 'Cumulative first (subtracting η), then differences padded with 0 and 1.', s: ['<code>cp &lt;- plogis(zeta - b * price)</code>', SOL(`zeta <- c(${z.join(', ')}); b <- ${b}; price <- ${x}`, 'cp <- plogis(zeta - b * price)', 'p <- diff(c(0, cp, 1))', `p[${k}]`)], e: `<b>${f3(v)}</b>.` }); } },
  { d: 3, f: () => { const z = [-2.4, -1.1, .3, 1.7], b = pick([-.05, -.07]), x = pick([20, 30]), ok = il12(z[1] - b * x), bad = il12(z[1] + b * x);
    return NUM({ q: 'The code should give P(rating ≤ 2) at the given price under the polr convention. It printed the value shown. Fix the bug: what should it print? Round to 3 decimals.', v: code(`zeta <- c(${z.join(', ')}); b <- ${b}; price <- ${x}`, 'plogis(zeta[2] + b * price)', `#> [1] ${fx(bad, 4)}`), ans: ok, tol: .0006, fa: f3(ok),
      h: 'polr writes logit P(y ≤ k) = ζ<sub>k</sub> − η.', s: ['Subtract the linear predictor.', SOL(`zeta <- c(${z.join(', ')}); b <- ${b}; price <- ${x}`, 'plogis(zeta[2] - b * price)')], e: `<b>${f3(ok)}</b>. With the wrong sign, a price rise would make low ratings less likely.` }); } },
  { d: 3, f: () => { const D = pick(C12_POLR);
    return NUM({ q: 'Complete the TODO line: fit a proportional-odds model of rating on price and print the price coefficient. Round to 3 decimals.', v: code(`n <- c(${D.n.join(', ')})     # counts of ratings 1..5 at prices 10, 20, 30`, 'd <- data.frame(price  = rep(rep(c(10, 20, 30), each = 5), n),', '                rating = factor(rep(rep(1:5, 3), n), ordered = TRUE))', '# TODO: fit the model and print the price coefficient'), ans: D.b, tol: .0006, fa: f3(D.b),
      h: 'MASS::polr with the ordered factor on the left.', s: ['<code>m &lt;- polr(rating ~ price, data = d)</code>', SOL(`n <- c(${D.n.join(', ')})`, 'd <- data.frame(price  = rep(rep(c(10, 20, 30), each = 5), n),', '                rating = factor(rep(rep(1:5, 3), n), ordered = TRUE))', 'm <- polr(rating ~ price, data = d)', 'coef(m)')], e: `<b>${f3(D.b)}</b>: negative, so higher prices push ratings down.` }); } },
  { d: 3, f: () => { const D = pick(C12_POLR);
    return NUM({ q: 'Complete the TODO lines: fit a proportional-odds model of rating on price, then print the predicted probability of a 3-star rating at price 25. Round to 3 decimals.', v: code(`n <- c(${D.n.join(', ')})     # counts of ratings 1..5 at prices 10, 20, 30`, 'd <- data.frame(price  = rep(rep(c(10, 20, 30), each = 5), n),', '                rating = factor(rep(rep(1:5, 3), n), ordered = TRUE))', '# TODO: fit the model', '# TODO: predicted probability of rating 3 at price 25'), ans: D.p3, tol: .0006, fa: f3(D.p3),
      h: '<code>predict(..., type = "probs")</code> returns one probability per category.', s: ['<code>predict(m, newdata = data.frame(price = 25), type = "probs")</code>', SOL(`n <- c(${D.n.join(', ')})`, 'd <- data.frame(price  = rep(rep(c(10, 20, 30), each = 5), n),', '                rating = factor(rep(rep(1:5, 3), n), ordered = TRUE))', 'm <- polr(rating ~ price, data = d)', 'predict(m, newdata = data.frame(price = 25), type = "probs")[3]')], e: `<b>${f3(D.p3)}</b>.` }); } },
  { d: 3, f: () => { const b = pick([-.0643, -.0793]), z = [-2.99, -1.80, -.63, .69], x = pick([15, 25, 35]), p = cat12(z, b * x), v = sum(p.map((q, i) => (i + 1) * q));
    return NUM({ q: `Output of <code>polr(rating ~ price)</code> on data you don't have. What is the expected rating (mean of 1–5) at price ${x}? Round to 2 decimals.`, v: c12_polrOut(b, z), ans: v, tol: .006, fa: f2(v),
      h: 'Category probabilities at that price, then a weighted sum.', s: ['<code>p &lt;- diff(c(0, plogis(zeta - b * price), 1))</code>', SOL(`zeta <- c(${z.join(', ')}); b <- ${b}; price <- ${x}`, 'p <- diff(c(0, plogis(zeta - b * price), 1))', 'sum(1:5 * p)')], e: `<b>${f2(v)}</b>.` }); } },
];

// ---------- Purple · 12.4 Ordered categorical predictors ----------
const C12_D3 = [[.5, .3, .2], [.25, .5, .25], [.6, .3, .1], [.4, .4, .2], [.2, .3, .5], [.1, .6, .3]];
const c12_lvl = ['S', 'M', 'L', 'XL'];
const m12Purple = [
  cq(1, 'Store size tiers S < M < L < XL predict monthly sales. A monotonic effect assumes…', 'Each step up moves sales the same way', ['Each step up adds the same amount', 'Each tier gets a free, unordered effect', 'Sales grow linearly with the tier code'],
    'Same direction, not necessarily same size.', 'A monotonic effect lets the steps differ in size but not in sign. Equal steps is the numeric coding; free effects is dummy coding.'),
  { d: 1, f: () => { const d = pick(C12_D3), b = pick([10, 20, 30]), k = rint(2, 4), v = b * sum(d.slice(0, k - 1));
    return NUM({ q: `Monotonic effect of store size (S, M, L, XL): total effect β = ${b} (thousand R$ from S to XL), increments δ = (${d.join(', ')}). What is the effect of ${c12_lvl[k - 1]} relative to S? Round to 1 decimal.`, ans: v, tol: .06, fa: f1(v),
      h: 'Effect at level k = β × (sum of the first k − 1 increments).', s: [`${b} × (${d.slice(0, k - 1).join(' + ')}).`], e: `<b>${f1(v)}</b> thousand R$.` }); } },
  tq(1, 'In a monotonic effect, the increments δ are non-negative and sum to 1.', true,
    'δ splits the total effect β across the steps.', 'True. δ is a simplex: each δ<sub>j</sub> is the share of the total effect β that happens at step j.'),
  { d: 1, f: () => { const d = pick([[.2, .3, .1, .4], [.15, .25, .35, .25], [.3, .1, .2, .4], [.05, .45, .2, .3]]), k = rint(0, 3), v = d[k];
    return NUM({ q: `Five education levels give four increments δ. Three are known: ${d.map((x, i) => i === k ? null : `δ<sub>${i + 1}</sub> = ${x}`).filter(Boolean).join(', ')}. What is δ<sub>${k + 1}</sub>? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'The increments of a monotonic effect sum to 1.', s: ['1 minus the sum of the other three.'], e: `<b>${f2(v)}</b>.` }); } },
  { d: 2, f: () => { const a = pick([[2, 2, 2, 2], [4, 2, 2, 2], [1, 3, 3, 3], [2, 4, 2, 2], [3, 1, 1, 5]]), j = rint(0, 3), v = a[j] / sum(a);
    return NUM({ q: `Prior δ ~ Dirichlet(${a.join(', ')}) for four increments. What is the prior mean of δ<sub>${j + 1}</sub>? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Dirichlet mean = α<sub>j</sub> / Σα.', s: [`${a[j]} / ${sum(a)}.`], e: `<b>${f2(v)}</b>.` }); } },
  cq(2, 'Prior δ ~ Dirichlet(a, a, a, a). A larger a means…', 'Steps closer to equal in size', ['Steps more different in size', 'A larger total effect β', 'Steps allowed to be negative'],
    'a acts like a concentration, as θ did for the beta.', 'With a large a, each δ<sub>j</sub> sits near 1/4: the model leans toward the numeric (equal-step) coding. Small a lets one step take most of the effect.'),
  cq(2, 'Coding tiers S, M, L, XL as 1, 2, 3, 4 and fitting one slope assumes…', 'Equal effects for every step', ['A free effect for every tier', 'Steps of any size, all positive', 'Effects that change sign once'],
    'What does the slope multiply?', 'One slope on 1–4 means S→M, M→L and L→XL all have the same effect. A monotonic effect relaxes this; dummy coding drops the order altogether.'),
  { d: 2, f: () => { const d = pick(C12_D3), b = pick([12, 20, 40]), v = b * (d[1] + d[2]);
    return NUM({ q: `Monotonic effect of store size (S, M, L, XL): β = ${b}, δ = (${d.join(', ')}). What is the difference in expected sales between XL and M? Round to 1 decimal.`, ans: v, tol: .06, fa: f1(v),
      h: 'The steps M→L and L→XL are δ<sub>2</sub> and δ<sub>3</sub>.', s: [`${b} × (${d[1]} + ${d[2]}).`], e: `<b>${f1(v)}</b>.` }); } },
  { d: 2, f: () => { const d = pick(C12_D3), b = pick([20, 30, 40]), v = b * (d[0] + d[1]);
    return NUM({ q: `Promo depth tiers None < Small < Medium < Deep as a monotonic predictor: total uplift β = ${b}% from None to Deep, increments δ = (${d.join(', ')}). What is the uplift at Medium in percent? Round to 1 decimal.`, ans: v, tol: .06, fa: f1(v), u: 'pct',
      h: 'Medium is two steps above None.', s: [`${b} × (${d[0]} + ${d[1]}).`], e: `<b>${f1(v)}%</b>.` }); } },
  { d: 2, f: () => { const S = [['0, 2, 5, 6', true], ['0, 4, 3, 6', false], ['0, −1, 2, 6', false], ['0, 5, 2, 1', false]], R = S.map(s => s[0]);
    return MC({ q: 'Dummy-coded estimates of sales for tiers S, M, L, XL (S is the baseline). Which pattern can a monotonic effect reproduce exactly?', a: R[0], x: R.slice(1),
      h: 'Every step must go the same direction.', e: `<b>${R[0]}</b>: all steps are positive (2, 3, 1). The others go down at least once.` }); } },
  { d: 3, f: () => { const [a, b, c] = pick([[2, 5, 10], [4, 7, 10], [1, 6, 10], [6, 14, 20], [5, 10, 20], [3, 15, 20]]), j = rint(1, 3), inc = [a, b - a, c - b], v = inc[j - 1] / c;
    return NUM({ q: `Dummy-coded effects relative to S: M = ${a}, L = ${b}, XL = ${c}. Read as a monotonic effect, what is δ<sub>${j}</sub>? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'β is the total effect from S to XL; δ<sub>j</sub> is step j over β.', s: [`Steps: ${inc.join(', ')}; β = ${c}.`], e: `<b>${f2(v)}</b>.` }); } },
  cq(3, 'Why a Dirichlet prior on δ rather than independent priors on each δ<sub>j</sub>?', 'The δ<sub>j</sub> must be positive and sum to one', ['The δ<sub>j</sub> must be negative and sum to zero', 'The δ<sub>j</sub> must be independent of β', 'It forces all δ<sub>j</sub> to be exactly equal'],
    'What constraint ties the increments together?', 'The Dirichlet is a distribution on the simplex. Independent priors could not guarantee a sum of 1.'),
  cq(3, 'Sales by tier (dummy coding): S 0, M +4, L +7, XL +3. A monotonic model of tier would…', 'Smooth away the drop from L to XL', ['Fit the drop from L to XL exactly', 'Reverse the order of M and L', 'Report a negative total effect β'],
    'A monotonic effect cannot change direction.', 'It forces all steps to share one sign, so the drop at XL is smoothed away. Check dummy estimates before assuming monotonicity.'),
  { d: 2, f: () => { const d = pick(C12_D3), a = pick([40, 45, 50]), b = pick([10, 20, 30]), k = rint(2, 4), v = a + b * sum(d.slice(0, k - 1)), T = ['Low', 'Mid', 'High', 'Top'];
    return NUM({ q: `Expected league points by payroll tier (Low < Mid < High < Top), monotonic: points = ${a} + ${b} × (sum of the first k − 1 increments), δ = (${d.join(', ')}). What are the expected points for a ${T[k - 1]}-payroll team? Round to 1 decimal.`, ans: v, tol: .06, fa: f1(v),
      h: `${T[k - 1]} is ${k - 1} step${k > 2 ? 's' : ''} above Low.`, s: [`${a} + ${b} × (${d.slice(0, k - 1).join(' + ')}).`], e: `<b>${f1(v)}</b> points.` }); } },
];
const m12rPurple = [
  { d: 1, f: () => RMC({ q: '<code>size_tier</code> is an ordered factor (S &lt; M &lt; L &lt; XL). Which brms call gives it a monotonic effect?', a: 'brm(sales ~ mo(size_tier), data = d)', x: ['brm(sales ~ size_tier, data = d)', 'brm(sales ~ me(size_tier), data = d)', 'brm(sales ~ mo(as.character(size_tier)), data = d)'],
      h: 'brms uses mo() for monotonic effects.', e: 'Without mo(), an ordered factor gets polynomial contrasts; me() is for measurement error; a character vector loses the order.' }) },
  { d: 1, f: () => { const d = pick(C12_D3), k = rint(2, 4), v = sum(d.slice(0, k - 1));
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`delta <- c(${d.join(', ')})     # increments S->M, M->L, L->XL`, '# TODO: share of the total effect reached at each tier, starting at 0 for S', `cs[${k}]`), ans: v, tol: .006, fa: f2(v),
      h: 'Running sum of the increments, with a 0 in front.', s: ['<code>cs &lt;- cumsum(c(____, delta))</code>', SOL(`delta <- c(${d.join(', ')})`, 'cs <- cumsum(c(0, delta))', `cs[${k}]`)], e: `<b>${f2(v)}</b>.` }); } },
  { d: 1, f: () => { const a = pick([[2, 2, 2, 2], [4, 2, 2, 2], [1, 3, 3, 3], [3, 1, 1, 5]]), j = rint(1, 4), v = a[j - 1] / sum(a);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`a <- c(${a.join(', ')})     # Dirichlet concentration`, '# TODO: prior mean of each increment', `dm[${j}]`), ans: v, tol: .0006, fa: f3(v),
      h: 'Dirichlet mean = a / sum(a).', s: ['<code>dm &lt;- a / ____</code>', SOL(`a <- c(${a.join(', ')})`, 'dm <- a / sum(a)', `dm[${j}]`)], e: `<b>${f3(v)}</b>.` }); } },
  { d: 2, f: () => { const d = pick(C12_D3), b = pick([12.5, 18, 24]), v = b * (d[1] + d[2]);
    return NUM({ q: `Monotonic effect of store size with β = ${b} and δ = (${d.join(', ')}). Write code for the expected sales of XL minus those of M. Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Effect at each tier = β × cumsum(c(0, δ)).', s: ['Index 4 is XL and index 2 is M.', SOL(`b <- ${b}; delta <- c(${d.join(', ')})`, 'eff <- b * cumsum(c(0, delta))', 'eff[4] - eff[2]')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 2, f: () => { const e = pick([[2.1, 5.3, 6.8], [1.4, 4.9, 8.3], [3.6, 4.4, 7.2]]), j = rint(1, 3), inc = [e[0], e[1] - e[0], e[2] - e[1]], v = inc[j - 1] / e[2];
    return NUM({ q: `Dummy-coded effects relative to S: M ${e[0]}, L ${e[1]}, XL ${e[2]}. Write code for the implied monotonic increment δ<sub>${j}</sub>. Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'Steps are differences of the effects (with 0 for S); divide by the total.', s: ['<code>diff(c(0, est)) / est[3]</code>', SOL(`est <- c(${e.join(', ')})`, 'delta <- diff(c(0, est)) / est[3]', `delta[${j}]`)], e: `<b>${f3(v)}</b>.` }); } },
  { d: 2, f: () => { const d = pick(C12_D3), a = pick([50, 60]), b = pick([15, 25]), k = rint(2, 4), v = a + b * sum(d.slice(0, k - 1));
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`alpha <- ${a}; beta <- ${b}; delta <- c(${d.join(', ')})`, '# TODO: expected sales mu for tiers S, M, L, XL', `mu[${k}]`), ans: v, tol: .006, fa: f2(v),
      h: 'μ = α + β × cumulative share of the effect.', s: ['<code>mu &lt;- alpha + beta * cumsum(c(0, ____))</code>', SOL(`alpha <- ${a}; beta <- ${b}; delta <- c(${d.join(', ')})`, 'mu <- alpha + beta * cumsum(c(0, delta))', `mu[${k}]`)], e: `<b>${f2(v)}</b>.` }); } },
  { d: 2, f: () => { const e = pick([[3.2, 7.9, 9.1], [1.8, 2.6, 6.5], [4.4, 6.1, 8.8]]), v = (e[1] - e[0]) / e[2];
    return NUM({ q: 'Output of <code>lm(sales ~ tier)</code> with tier as an unordered factor (S is the baseline), on data you don\'t have. Read as a monotonic effect, what is the increment δ<sub>2</sub> (step M→L as a share of S→XL)? Round to 3 decimals.', v: code('#> Coefficients:', '#> (Intercept)       tierM       tierL      tierXL', `#>      41.300       ${fx(e[0], 3)}       ${fx(e[1], 3)}       ${fx(e[2], 3)}`), ans: v, tol: .0006, fa: f3(v),
      h: 'Each coefficient is that tier minus S.', s: [`(${e[1]} − ${e[0]}) / ${e[2]}.`, SOL(`(${e[1]} - ${e[0]}) / ${e[2]}`)], e: `<b>${f3(v)}</b>.` }); } },
  { d: 2, f: () => { const b = pick([1.42, 2.15, 3.07]), K = pick([4, 5]), v = b * (K - 1);
    return NUM({ q: `brms summary of <code>brm(sales ~ mo(tier))</code> on data you don't have; tier has ${K} levels. In brms, the mo() coefficient is the average effect of one step. What is the total effect from the lowest to the highest tier? Round to 2 decimals.`, v: code('#> Monotonic Simplex Parameters / Population-Level Effects:', '#>           Estimate Est.Error', `#> motier       ${fx(b, 2)}      0.41`), ans: v, tol: .006, fa: f2(v),
      h: `There are ${K - 1} steps between the lowest and the highest tier.`, s: [`${b} × ${K - 1}.`, SOL(`${b} * ${K - 1}`)], e: `<b>${f2(v)}</b>. brms scales the effect so that b × D (D = number of steps) is the total.` }); } },
  { d: 3, f: () => { const b = pick([1.5, 2.2, 2.8]), s = pick([[.62, .27, .11], [.18, .55, .27], [.4, .35, .25]]), k = rint(2, 4), v = b * 3 * sum(s.slice(0, k - 1));
    return NUM({ q: `brms output for <code>mo(size_tier)</code> (S, M, L, XL) on data you don't have. Effect of tier k relative to S = b × D × (sum of the first k − 1 simplex values), D = 3. What is the effect of ${c12_lvl[k - 1]}? Round to 2 decimals.`, v: code('#>                  Estimate', `#> mosize_tier         ${fx(b, 2)}`, '#> Simplex Parameters:', `#> mosize_tier1[1]     ${fx(s[0], 2)}`, `#> mosize_tier1[2]     ${fx(s[1], 2)}`, `#> mosize_tier1[3]     ${fx(s[2], 2)}`), ans: v, tol: .006, fa: f2(v),
      h: 'Total effect = b × D; then the share reached by that tier.', s: [`${b} × 3 × (${s.slice(0, k - 1).join(' + ')}).`, SOL(`b <- ${b}; s <- c(${s.join(', ')})`, `b * 3 * sum(s[1:${k - 1}])`)], e: `<b>${f2(v)}</b>.` }); } },
  { d: 3, f: () => { const d = pick(C12_D3), b = pick([10, 16, 25]), k = rint(2, 3), ok = b * sum(d.slice(0, k - 1)), bad = b * sum(d.slice(0, k));
    return NUM({ q: `The code should give the effect of tier ${k} (${c12_lvl[k - 1]}) relative to S. It printed the value shown. Fix the bug: what should it print? Round to 2 decimals.`, v: code(`b <- ${b}; delta <- c(${d.join(', ')})     # total effect, increments`, `k <- ${k}`, 'b * sum(delta[1:k])', `#> [1] ${fx(bad, 4)}`), ans: ok, tol: .006, fa: f2(ok),
      h: 'How many steps separate tier k from tier 1?', s: ['Tier k is k − 1 steps above S.', SOL(`b <- ${b}; delta <- c(${d.join(', ')})`, `k <- ${k}`, 'b * sum(delta[seq_len(k - 1)])')], e: `<b>${f2(ok)}</b>.` }); } },
  { d: 3, f: () => { let m; do { m = [rint(30, 40)]; for (let i = 0; i < 3; i++) m.push(m[i] + rint(1, 9)); } while (m[3] - m[0] < 8);
    const t = [], y = []; c12_lvl.forEach((l, i) => [-2, 0, 2].forEach(e => { t.push(l); y.push(m[i] + e); })); const ord = shuffle(t.map((_, i) => i)), T = ord.map(i => t[i]), Y = ord.map(i => y[i]), v = (m[2] - m[1]) / (m[3] - m[0]);
    return NUM({ q: 'Write code: compute mean sales per tier (S, M, L, XL), then the implied monotonic increment δ<sub>2</sub> = (mean L − mean M) / (mean XL − mean S). Round to 3 decimals.', v: code(`tier  <- c(${T.map(x => `"${x}"`).join(', ')})`, `sales <- c(${Y.join(', ')})`), ans: v, tol: .0006, fa: f3(v),
      h: 'Group means with tapply; mind the order of the levels.', s: ['<code>mu &lt;- tapply(sales, factor(tier, levels = c("S", "M", "L", "XL")), mean)</code>', SOL(`tier  <- c(${T.map(x => `"${x}"`).join(', ')})`, `sales <- c(${Y.join(', ')})`, 'mu <- tapply(sales, factor(tier, levels = c("S", "M", "L", "XL")), mean)', '(mu[3] - mu[2]) / (mu[4] - mu[1])')], e: `<b>${f3(v)}</b>; the tier means are ${m.join(', ')}.` }); } },
  { d: 3, f: () => { const m = [rint(30, 36)]; for (let i = 0; i < 3; i++) m.push(m[i] + pick([2, 4, 6, 9])); const T = [], Y = []; c12_lvl.forEach((l, i) => [-1, 1].forEach(e => { T.push(l); Y.push(m[i] + e); }));
    const slope = (x, y) => { const mx = sum(x) / x.length, my = sum(y) / y.length; return sum(x.map((v, i) => (v - mx) * (y[i] - my))) / sum(x.map(v => (v - mx) ** 2)); };
    const okx = T.map(t => c12_lvl.indexOf(t) + 1), alpha = ['L', 'M', 'S', 'XL'], badx = T.map(t => alpha.indexOf(t) + 1), ok = slope(okx, Y), bad = slope(badx, Y);
    return NUM({ q: 'The code should give the slope of sales on the tier coded 1 = S, 2 = M, 3 = L, 4 = XL. It printed the value shown. Fix the bug: what should it print? Round to 3 decimals.', v: code(`tier  <- c(${T.map(x => `"${x}"`).join(', ')})`, `sales <- c(${Y.join(', ')})`, 'score <- as.numeric(factor(tier))', 'coef(lm(sales ~ score))[2]', `#> ${fx(bad, 4)}`), ans: ok, tol: .0006, fa: f3(ok),
      h: 'What order does factor() give the levels by default?', s: ['Alphabetical: L, M, S, XL. Set the levels explicitly.', SOL(`tier  <- c(${T.map(x => `"${x}"`).join(', ')})`, `sales <- c(${Y.join(', ')})`, 'score <- as.numeric(factor(tier, levels = c("S", "M", "L", "XL")))', 'coef(lm(sales ~ score))[2]')], e: `<b>${f3(ok)}</b> per tier.` }); } },
];

// ---------- Brown · Mixture model checking and choice ----------
const C12_MOD = ['Simple Poisson GLM', 'Negative binomial GLM', 'Zero-inflated Poisson', 'Zero-inflated NB GLM'];
const C12_PPC = [
  { o: [.30, 3.1], m: [[.05, 1.0], [.29, 3.0], [.30, 1.9], [.38, 3.6]], k: 1 },
  { o: [.40, 2.2], m: [[.08, 1.0], [.27, 2.3], [.40, 2.1], [.45, 3.4]], k: 2 },
  { o: [.06, 1.1], m: [[.06, 1.0], [.07, 1.4], [.10, 1.6], [.12, 2.0]], k: 0 },
  { o: [.45, 4.0], m: [[.02, 1.0], [.30, 4.1], [.45, 1.8], [.44, 3.9]], k: 3 },
];
const C12_SC = [
  'Variance/mean is about 1.1, and the share of zero days is close to the Poisson prediction.',
  'Variance/mean is about 3.5, and the share of zero days is close to the negative binomial prediction.',
  'Variance/mean is about 2.4, but days with sales look Poisson, and zero days far exceed the Poisson prediction.',
  'Variance/mean is about 4.5, days with sales are overdispersed too, and zero days exceed even the negative binomial prediction.',
];
const C12_SD = [[16, 2, 3], [9, 3, 2], [36, 12, 2], [4, .5, 3]];   // [mu, phi, NB sd / Poisson sd]
const m12Brown = [
  cq(1, 'To check whether a Poisson model captures the spread of daily units, a posterior predictive check compares…', 'The observed variance with simulated variances', ['The observed mean with simulated means', 'The prior variance with the posterior variance', 'The residuals with a normal distribution'],
    'Pick a statistic the model might get wrong.', 'The Poisson can match the mean by construction; the variance (or the share of zeros) is where it fails. Simulate many datasets from the posterior and see where the observed statistic falls.'),
  { d: 1, f: () => { const q = pick([.05, .1, .2]), z = pick([25, 30, 40]), v = z - Math.round(100 * q);
    return NUM({ q: `Over 100 days a SKU had ${z} zero-sale days. A Poisson fit predicts a zero-sale probability of ${q}. How many more zero days were observed than the model expects? Give a whole number.`, ans: v,
      h: 'Expected zero days = 100 × predicted probability.', s: [`${z} − 100 × ${q}.`], e: `<b>${v}</b> extra zero days: a sign of zero-inflation or overdispersion.` }); } },
  tq(1, 'PSIS-LOO for a beta-binomial fit to store totals leaves out one whole store at a time, not one visitor.', true,
    'What is one row of the data?', 'True. The pointwise unit is the row. Comparing it with a model fit to visitor rows would mix different prediction tasks.'),
  cq(1, 'A rootogram for a count model compares…', 'Observed and expected frequencies of each count', ['Observed and predicted means for each store', 'Residuals against fitted values on the log scale', 'Posterior and prior densities of the rate'],
    'Think of a histogram of counts with the model on top.', 'It draws, for each count 0, 1, 2, …, the observed frequency against the frequency the model expects (on a square-root scale), so excess zeros and long tails stand out.'),
  { d: 1, f: () => { const p = pick([10, 20, 25, 40]), c = p * pick([.3, .4, .5, .6, .75]), v = (p - c) / p;
    return NUM({ q: `Newsvendor: you sell at R$ ${p}, buy at R$ ${fr(c, 2)}, and leftovers are worthless. What is the critical ratio (p − c) / p? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Underage cost over underage + overage cost.', s: [`(${p} − ${fr(c, 2)}) / ${p}.`], e: `<b>${f2(v)}</b>: order the ${f2(v)} quantile of the demand forecast.` }); } },
  { d: 2, f: () => { const k = rint(0, 3);
    const o = MC({ q: `Daily units of a SKU. ${C12_SC[k]} Which model is the natural choice?`, a: C12_MOD[k], x: C12_MOD.filter((_, i) => i !== k),
      h: 'Check two things: the spread of the positive counts and the share of zeros.', e: `<b>${C12_MOD[k]}</b>. Overdispersion with zeros already explained points to the negative binomial; Poisson-like positives with extra zeros point to a ZIP; both problems at once point to a ZINB.` });
    o.choices.sort((a, b) => C12_MOD.indexOf(a.t) - C12_MOD.indexOf(b.t)); return o; } },
  { d: 2, f: () => { const [mu, phi, r] = pick(C12_SD);
    return NUM({ q: `Demand forecast with mean ${mu}: Poisson, or negative binomial with dispersion parameter ${phi}. By what factor is the negative binomial forecast standard deviation larger? Give a whole number.`, ans: r,
      h: 'Poisson sd = √μ; negative binomial sd = √(μ + μ²/φ).', s: [`NB variance: ${mu} + ${mu * mu} / ${phi} = ${mu + mu * mu / phi}.`], e: `<b>${r}</b>: ${Math.sqrt(mu + mu * mu / phi)} vs ${Math.sqrt(mu)}.` }); } },
  { d: 2, f: () => { const p = pick([10, 20]), c = p * pick([.4, .5, .6]), s = c * pick([.25, .5]), v = (p - c) / (p - s);
    return NUM({ q: `Newsvendor: price R$ ${p}, cost R$ ${fr(c, 2)}, leftovers sold off at R$ ${fr(s, 2)}. Underage cost = p − c, overage cost = c − salvage. What is the critical ratio? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Critical ratio = underage / (underage + overage).', s: [`${fr(p - c, 2)} / (${fr(p - c, 2)} + ${fr(c - s, 2)}).`], e: `<b>${f2(v)}</b>. Salvage value lowers the overage cost and raises the order.` }); } },
  cq(2, 'Under a Poisson fit of overdispersed sales, many days have Pareto k above 0.7; under a negative binomial most are below 0.5. What does it suggest?', 'The Poisson is too sure about extreme days', ['The negative binomial is overfitting badly', 'The data contain coding errors on those days', 'PSIS-LOO cannot be used for count models'],
    'High Pareto k flags observations that strongly change the posterior when left out.', 'A Poisson treats spikes as surprising, so each one pulls the fit. A model that expects extra variation (negative binomial) is less sensitive to them.'),
  { d: 2, f: () => { const cr = pick([.2, .25, .8, .9]), up = cr > .5, R = ['Larger than the Poisson order', 'Smaller than the Poisson order', 'Equal to the Poisson order', 'Equal to the forecast mean of 20'], k = up ? 0 : 1;
    return MC({ q: `Demand forecast with mean 20: Poisson or negative binomial (φ = 3). The critical ratio is ${cr}. The order quantity from the negative binomial forecast is…`, a: R[k], x: R.filter((_, i) => i !== k),
      h: 'A wider forecast puts its upper quantiles higher and its lower quantiles lower.', s: [`Quantile ${cr}: Poisson ${qpo12(cr, 20)}, negative binomial ${qnb12(cr, 20, 3)}.`], e: `<b>${R[k]}</b>: ${qnb12(cr, 20, 3)} vs ${qpo12(cr, 20)} units. Ignoring overdispersion ${up ? 'understocks high-margin items' : 'overstocks low-margin items'}.` }); } },
  { d: 3, f: () => { const mu = pick([18, 20, 24]), phi = pick([3, 4]), p = 10, c = pick([3, 4, 6, 7]), cr = (p - c) / p, Q = [10, 14, 18, 22, 26, 30, 34].map(q => q + (mu - 20)), F = Q.map(q => +pnb12(q, mu, phi).toFixed(2)), j = F.findIndex(f => f >= cr), v = Q[j];
    return NUM({ q: `Newsvendor: price R$ ${p}, cost R$ ${c}, no salvage. Demand forecast (negative binomial) cumulative probabilities:${tbl(['q', ...Q.map(String)], [['F(q)', ...F.map(f => f.toFixed(2))]])}Ordering only one of the listed quantities, which order quantity is optimal? Give a whole number.`, ans: v,
      h: 'Critical ratio = (p − c) / p; order the smallest q with F(q) ≥ critical ratio.', s: [`Critical ratio = ${fr(cr, 2)}.`], e: `<b>${v}</b> units: F(${v}) = ${F[j].toFixed(2)} is the first value at or above ${fr(cr, 2)}.` }); } },
  { d: 3, f: () => { const S = pick(C12_PPC);
    const o = MC({ q: `Posterior predictive checks of daily units. Observed: zero share ${S.o[0].toFixed(2)}, variance/mean ${S.o[1].toFixed(1)}.${tbl(['Model', 'Predicted zero share', 'Predicted variance/mean'], C12_MOD.map((m, i) => [m, S.m[i][0].toFixed(2), S.m[i][1].toFixed(1)]))}Which model reproduces both statistics?`, a: C12_MOD[S.k], x: C12_MOD.filter((_, i) => i !== S.k),
      h: 'Look for the row that matches both columns, not just one.', e: `<b>${C12_MOD[S.k]}</b>: predicted ${S.m[S.k][0].toFixed(2)} and ${S.m[S.k][1].toFixed(1)}.` });
    o.choices.sort((a, b) => C12_MOD.indexOf(a.t) - C12_MOD.indexOf(b.t)); return o; } },
  cq(3, 'You compare PSIS-LOO between a beta-binomial fit to store totals and a logistic regression fit to visitor rows. What goes wrong?', 'Their pointwise units differ', ['The models have different priors', 'Beta-binomial has no likelihood', 'Logistic models cannot use LOO'],
    'What is being left out in each case?', 'One model predicts a whole store, the other a single visitor, so their elpd values measure different tasks. Compare models only on the same rows.'),
  { d: 3, f: () => { const [mu, phi, r] = pick(C12_SD), sd = Math.sqrt(mu + mu * mu / phi), v = mu + 2 * sd;
    return NUM({ q: `Next week's demand forecast is negative binomial with mean ${mu} and dispersion parameter ${phi}. Using mean + 2 standard deviations as a rough upper end of the 95% interval, what is that upper end? Give a whole number.`, ans: v,
      h: 'Variance = μ + μ²/φ; sd is its square root.', s: [`Variance = ${mu + mu * mu / phi}, sd = ${sd}.`], e: `<b>${v}</b> units, vs ${mu + 2 * Math.sqrt(mu)} under a Poisson. (The exact NB interval is skewed; this is a quick check.)` }); } },
];
const m12rBrown = [
  { d: 1, f: () => RMC({ q: 'Which line runs a posterior predictive check of the share of zero-sale days for a brms count model <code>fit</code>?', a: 'pp_check(fit, type = "stat", stat = function(y) mean(y == 0))', x: ['pp_check(fit, type = "stat", stat = function(y) mean(y))', 'pp_check(fit, type = "dens_overlay", stat = function(y) mean(y == 0))', 'loo(fit, type = "stat", stat = function(y) mean(y == 0))'],
      h: 'A "stat" check compares one summary of the observed data with its simulated distribution.', e: 'The mean is the wrong statistic; dens_overlay ignores stat; loo does not run predictive checks.' }) },
  { d: 1, f: () => { const u = c12_units(), r = var12(u) / (sum(u) / u.length);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`units <- c(${u.join(', ')})`, '# TODO: variance-to-mean ratio of units', 'r'), ans: r, tol: .006, fa: f2(r),
      h: 'Sample variance over sample mean.', s: ['<code>r &lt;- var(units) / ____</code>', SOL(`units <- c(${u.join(', ')})`, 'r <- var(units) / mean(units)', 'r')], e: `<b>${f2(r)}</b>: far above 1, so a Poisson is too narrow.` }); } },
  { d: 1, f: () => { const u = c12_units(), v = u.filter(x => x === 0).length / u.length - Math.exp(-sum(u) / u.length);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`units <- c(${u.join(', ')})`, '# TODO: observed share of zero-sale days', 'zs - dpois(0, mean(units))'), ans: v, u: 'dec', tol: .0006, fa: f3(v),
      h: 'The mean of a logical vector is a share.', s: ['<code>zs &lt;- mean(units == ____)</code>', SOL(`units <- c(${u.join(', ')})`, 'zs <- mean(units == 0)', 'zs - dpois(0, mean(units))')], e: `<b>${f3(v)}</b>: excess zeros relative to a Poisson with the same mean.` }); } },
  { d: 1, f: () => { const p = pick([10, 20]), c = p * pick([.3, .4, .7]), mu = pick([15, 20, 25]), th = pick([2, 3, 4]), Q = qnb12((p - c) / p, mu, th);
    return NUM({ q: 'Complete the TODO line. What does the last line print?', v: code(`p <- ${p}; cost <- ${fr(c, 2)}; mu <- ${mu}; theta <- ${th}`, 'cr <- (p - cost) / p                  # critical ratio', '# TODO: order quantity Q from the negative binomial demand forecast', 'Q'), ans: Q,
      h: 'The newsvendor order is the critical-ratio quantile of demand.', s: ['<code>Q &lt;- qnbinom(cr, size = ____, mu = ____)</code>', SOL(`p <- ${p}; cost <- ${fr(c, 2)}; mu <- ${mu}; theta <- ${th}`, 'cr <- (p - cost) / p', 'Q <- qnbinom(cr, size = theta, mu = mu)', 'Q')], e: `<b>${Q}</b> units.` }); } },
  { d: 2, f: () => { const u = c12_units(), v = u.filter(x => x === 0).length - u.length * Math.exp(-sum(u) / u.length);
    return NUM({ q: 'Write code for the observed number of zero-sale days minus the number a Poisson with the same mean expects. Round to 2 decimals.', v: code(`units <- c(${u.join(', ')})`), ans: v, tol: .006, fa: f2(v),
      h: 'Expected zeros = n × P(0) at λ = mean(units).', s: ['<code>sum(units == 0) - length(units) * dpois(0, mean(units))</code>', SOL(`units <- c(${u.join(', ')})`, 'sum(units == 0) - length(units) * dpois(0, mean(units))')], e: `<b>${f2(v)}</b> extra zero days.` }); } },
  { d: 2, f: () => { const p = 10, c = pick([2, 3]), mu = pick([20, 30]), th = pick([2, 3, 5]), cr = (p - c) / p, v = qnb12(cr, mu, th) - qpo12(cr, mu);
    return NUM({ q: `Newsvendor: price ${p}, cost ${c}. The demand forecast has mean ${mu}. Write code for the order quantity under a negative binomial forecast (theta ${th}) minus the order under a Poisson forecast. Give a whole number.`, ans: v,
      h: 'Both orders are the critical-ratio quantile of their forecast.', s: ['<code>qnbinom(cr, size = theta, mu = mu) - qpois(cr, mu)</code>', SOL(`cr <- (${p} - ${c}) / ${p}; mu <- ${mu}; theta <- ${th}`, 'qnbinom(cr, size = theta, mu = mu) - qpois(cr, mu)')], e: `<b>${v}</b> more units: at a high critical ratio, the wider forecast stocks more.` }); } },
  { d: 2, f: () => { const d = pick([-48.3, -31.7, -22.4]), s = pick([11.2, 9.6, 8.1]), v = Math.abs(d) / s;
    return NUM({ q: 'Output of <code>loo_compare(loo_nb, loo_pois)</code> on demand data you don\'t have. How many standard errors separate the two models (|elpd_diff| / se_diff)? Round to 1 decimal.', v: code('#>          elpd_diff se_diff', '#> fit_nb      0.0       0.0', `#> fit_pois  ${fx(d, 1)}      ${fx(s, 1)}`), ans: v, tol: .06, fa: f1(v),
      h: 'The best model is on top, with difference 0.', s: [SOL(`abs(${d}) / ${s}`)], e: `<b>${f1(v)}</b>: the negative binomial predicts new days clearly better.` }); } },
  { d: 2, f: () => { const a = pick([.92, 1.35, 1.61]), th = pick([1.4, 2.3, 3.1]), v = 365 * dnb12(0, Math.exp(a), th);
    return NUM({ q: 'Output of <code>glm.nb(units ~ 1)</code> on a SKU you don\'t have. How many zero-sale days per year (365 days) does it forecast? Round to 1 decimal.', v: code('#> Coefficients:', `#> (Intercept)   ${fx(a, 3)}`, '#>', `#>               Theta:  ${fx(th, 3)}`), ans: v, tol: .06, fa: f1(v),
      h: 'μ = exp(intercept); P(0) from dnbinom with size = Theta.', s: [`μ = e<sup>${a}</sup> = ${f3(Math.exp(a))}.`, SOL(`mu <- exp(${a}); theta <- ${th}`, '365 * dnbinom(0, size = theta, mu = mu)')], e: `<b>${f1(v)}</b> days, vs ${f1(365 * Math.exp(-Math.exp(a)))} under a Poisson.` }); } },
  { d: 2, f: () => { const g = Array.from({ length: 20 }, () => pick([0, 0, 0, 1, 1, 1, 2, 2, 3, 4, 5])), v = g.filter(x => x === 0).length / 20 - Math.exp(-sum(g) / 20);
    return NUM({ q: 'Goals scored by one team in 20 matches. Write code for the observed share of scoreless matches minus the share a Poisson with the same mean predicts. Round to 3 decimals.', v: code(`goals <- c(${g.join(', ')})`), ans: v, u: 'dec', tol: .0006, fa: f3(v),
      h: 'Observed: mean(goals == 0). Predicted: dpois(0, mean(goals)).', s: [SOL(`goals <- c(${g.join(', ')})`, 'mean(goals == 0) - dpois(0, mean(goals))')], e: `<b>${f3(v)}</b>. A positive gap means more blanks than a Poisson goals model allows.` }); } },
  { d: 3, f: () => { const lp = pick([-1342.7, -1288.1]), ln = pick([-1101.4, -1176.9]), v = (-2 * lp + 4) - (-2 * ln + 6);
    return NUM({ q: 'logLik output for two demand models fit to data you don\'t have. AIC = −2 × logLik + 2 × df. What is AIC(Poisson) − AIC(negative binomial)? Round to 1 decimal.', v: code('logLik(m_pois)', `#> 'log Lik.' ${fx(lp, 1)} (df=2)`, 'logLik(m_nb)', `#> 'log Lik.' ${fx(ln, 1)} (df=3)`), ans: v, tol: .06, fa: f1(v),
      h: 'Compute each AIC; the negative binomial pays for one extra parameter (theta).', s: [SOL(`aic_p <- -2 * (${lp}) + 2 * 2`, `aic_nb <- -2 * (${ln}) + 2 * 3`, 'aic_p - aic_nb')], e: `<b>${f1(v)}</b>: a huge gap in favor of the negative binomial.` }); } },
  { d: 3, f: () => { const p = pick([10, 20]), c = p * pick([.2, .3]), mu = pick([20, 25]), th = pick([2, 3]), ok = qnb12((p - c) / p, mu, th), bad = qnb12(c / p, mu, th);
    return NUM({ q: 'The code should give the newsvendor order quantity from a negative binomial demand forecast. It printed the value shown. Fix the bug: what should it print?', v: code(`p <- ${p}; cost <- ${fr(c, 2)}; mu <- ${mu}; theta <- ${th}`, 'cr <- cost / p', 'qnbinom(cr, size = theta, mu = mu)', `#> [1] ${bad}`), ans: ok,
      h: 'Which cost is the underage cost?', s: ['Critical ratio = (p − cost) / p: the margin lost by running out, over the total.', SOL(`p <- ${p}; cost <- ${fr(c, 2)}; mu <- ${mu}; theta <- ${th}`, 'cr <- (p - cost) / p', 'qnbinom(cr, size = theta, mu = mu)')], e: `<b>${ok}</b> units. A high-margin item should be stocked above the mean.` }); } },
  { d: 3, f: () => { const p = 10, c = pick([4, 6]), mu = pick([15, 20]), th = pick([2, 4]), Q = qnb12((p - c) / p, mu, th); let es = 0; for (let k = 0; k <= 400; k++) es += Math.min(k, Q) * dnb12(k, mu, th); const v = p * es - c * Q;
    return NUM({ q: `Newsvendor with price ${p}, cost ${c}, no salvage; demand forecast negative binomial (mean ${mu}, theta ${th}). Write code: find the optimal order Q, then the expected profit p × E[min(demand, Q)] − cost × Q (sum over demand 0:400). Round to 1 decimal.`, ans: v, tol: .06, fa: f1(v),
      h: 'Q is the critical-ratio quantile; expected sales sum min(k, Q) × P(k).', s: ['<code>k &lt;- 0:400; es &lt;- sum(pmin(k, Q) * dnbinom(k, size = theta, mu = mu))</code>', SOL(`p <- ${p}; cost <- ${c}; mu <- ${mu}; theta <- ${th}`, 'Q <- qnbinom((p - cost) / p, size = theta, mu = mu)', 'k <- 0:400', 'es <- sum(pmin(k, Q) * dnbinom(k, size = theta, mu = mu))', 'p * es - cost * Q')], e: `<b>${f1(v)}</b>, at Q = ${Q}.` }); } },
];

// ---------- stripe challenges ----------
const BOSS12 = {
  white: () => { const [t, n, r] = pick([[4, 16, 4], [1, 7, 4], [9, 81, 9], [3, 61, 16]]), [a, b] = pick([[2, 8], [3, 7], [6, 14]]);
    return { ref: 'Inspired by practice problems 12E4 and 12M3 (overdispersed processes and mixtures of binomials)', parts: [
      MC({ q: '(a) Which process is most likely to produce counts that are overdispersed relative to a binomial?', a: 'Conversions in stores with varied traffic quality', x: ['Heads in 50 tosses of one shared fair coin', 'Orders capped by a fixed daily delivery quota', 'Visitors converting at one rate in every store'], h: '', e: 'When p differs from store to store, the counts mix many binomials, and the mixture is wider than any single one. A hard cap pushes the other way, toward underdispersion.' }),
      NUM({ q: `(b) Beta-binomial with θ = ${t} and n = ${n} visitors per store. By what factor is the variance larger than the binomial variance? Give a whole number.`, ans: r, h: '', s: [], e: `<b>${r}</b> = (${t} + ${n}) / (${t} + 1).` }),
      NUM({ q: `(c) Store conversion rates follow a beta distribution with shapes ${a} and ${b}. What is the mean conversion rate? Round to 2 decimals.`, ans: a / (a + b), tol: .006, fa: f2(a / (a + b)), h: '', s: [], e: `<b>${f2(a / (a + b))}</b> = ${a} / ${a + b}; θ = ${a + b}.` })] }; },
  yellow: () => { const [m, v] = pick([[8, 40], [5, 15], [6, 27]]), mu = pick([4, 10]), phi = pick([2, 5]);
    return { ref: 'Inspired by practice problems 12H1 and 12H2 (counts modeled as Poisson and as gamma-Poisson)', parts: [
      NUM({ q: `(a) Daily returns per store: mean ${m}, variance ${v}. What is the variance-to-mean ratio? Round to 1 decimal.`, ans: v / m, tol: .06, fa: f1(v / m), h: '', s: [], e: `<b>${f1(v / m)}</b>: well above the Poisson value of 1.` }),
      MC({ q: '(b) Refit the same data with a negative binomial instead of a Poisson. The posterior interval for the price effect becomes…', a: 'Wider than before', x: ['Narrower than before', 'Exactly as wide', 'Centered at zero'], h: '', e: 'The Poisson treats the extra variation as information and is overconfident.' }),
      NUM({ q: `(c) Negative binomial with mean ${mu} and dispersion parameter ${phi}. What is the variance? Round to 1 decimal.`, ans: mu + mu * mu / phi, tol: .06, fa: f1(mu + mu * mu / phi), h: '', s: [], e: `<b>${f1(mu + mu * mu / phi)}</b> = ${mu} + ${mu * mu} / ${phi}.` })] }; },
  orange: () => { const p = pick([.2, .3, .4]), q = pick([.1, .2, .5]), l = pick([4, 5, 6]);
    return { ref: 'Inspired by practice problems 12E3 and 12M3 (zero-inflation and the errors from ignoring it)', parts: [
      MC({ q: '(a) Counts are zero-inflated, but you fit a plain Poisson. Which error do you make?', a: 'Underestimate the rate on active days', x: ['Overestimate the rate on active days', 'Overestimate the share of zero days', 'Get the overall mean count wrong'], h: '', e: 'The plain Poisson rate matches the overall mean (1 − π)λ, which is below λ, and its zero share is too low.' }),
      NUM({ q: `(b) Structural-zero share π = ${p}; on active days the chance of a zero is ${q}. What is the overall probability of a zero? Round to 2 decimals.`, ans: p + (1 - p) * q, tol: .006, fa: f2(p + (1 - p) * q), h: '', s: [], e: `<b>${f2(p + (1 - p) * q)}</b> = ${p} + ${fr(1 - p, 2)} × ${q}.` }),
      NUM({ q: `(c) Same π = ${p}, with rate λ = ${l} on active days. What is the expected count? Round to 1 decimal.`, ans: (1 - p) * l, tol: .06, fa: f1((1 - p) * l), h: '', s: [], e: `<b>${f1((1 - p) * l)}</b> = (1 − π) λ.` })] }; },
  green: () => { const c = pick([.15, .35, .65, .85]), m = Math.round(100 * c);
    return { ref: 'Inspired by practice problems 12E1, 12E2 and 12M1 (ordered outcomes and cumulative log-odds)', parts: [
      MC({ q: '(a) Which of these is an ordered categorical variable?', a: 'Shirt size: S, M, L, XL', x: ['Payment: card, cash, pix', 'Region: north, south, east', 'Color: red, blue, green'], h: '', e: 'Sizes have a natural order with unknown spacing; the others are just labels.' }),
      MC({ q: '(b) An ordered logistic regression applies the logit link to…', a: 'Each cumulative probability', x: ['Each category probability', 'The counts in each rating', 'The ratio of adjacent ratings'], h: '', e: 'It models logit P(y ≤ k). An ordinary logistic regression applies the logit to the probability of one event.' }),
      c12_lbMC({ q: `(c) ${m} of 100 employees rate their job 3 or lower on a 1–5 scale. In which range is the cumulative log-odds of a rating ≤ 3?`, x0: lg12(c), h: '', e: `<b>${c12_lb(lg12(c))}</b>: log(${m} / ${100 - m}) = ${f2(lg12(c))}.` })] }; },
  blue: () => { const c1 = pick([.6, .7]), c2 = +(c1 + pick([.1, .15])).toFixed(2), t = pick([-2, 2, -.5, .5]), b = pick([.5, 1]), k = +(t + b * 2).toFixed(1);
    return { ref: 'Inspired by practice problems 12H5 and 12H6 (ordinal outcomes with predictors)', parts: [
      MC({ q: '(a) logit P(y ≤ k) = κ<sub>k</sub> − βx with β < 0. As x rises, ratings…', a: 'Tend to fall', x: ['Tend to rise', 'Do not change', 'Spread out'], h: '', e: 'With β < 0, φ = βx falls, so every P(y ≤ k) rises and mass moves down the scale.' }),
      NUM({ q: `(b) P(rating ≤ 4) is ${c1} before a change and ${c2} after it. What is the change in probability of the top rating? Round to 2 decimals.`, ans: c1 - c2, tol: .006, fa: f2(c1 - c2), h: '', s: [], e: `<b>${f2(c1 - c2)}</b>.` }),
      c12_pbMC(`(c) κ<sub>2</sub> = ${k}, β = ${b}, x = 2. In which range is P(y ≤ 2)?`, il12(t), '', [], `<b>${c12_pb(il12(t))}</b>: κ<sub>2</sub> − βx = ${t}, so P = ${f3(il12(t))}.`)] }; },
  purple: () => { const d = pick(C12_D3), b = pick([10, 20]), [a1, a2, a3] = pick([[2, 5, 10], [6, 14, 20]]);
    return { ref: 'Inspired by practice problem 12H7 and section 12.4 (ordered categorical predictors)', parts: [
      NUM({ q: `(a) Monotonic effect of education (4 levels): β = ${b}, δ = (${d.join(', ')}). What is the effect of level 3 relative to level 1? Round to 1 decimal.`, ans: b * (d[0] + d[1]), tol: .06, fa: f1(b * (d[0] + d[1])), h: '', s: [], e: `<b>${f1(b * (d[0] + d[1]))}</b> = ${b} × (${d[0]} + ${d[1]}).` }),
      NUM({ q: `(b) Dummy-coded effects relative to level 1: ${a1}, ${a2}, ${a3}. Read as a monotonic effect, what is δ<sub>2</sub>? Round to 2 decimals.`, ans: (a2 - a1) / a3, tol: .006, fa: f2((a2 - a1) / a3), h: '', s: [], e: `<b>${f2((a2 - a1) / a3)}</b> = (${a2} − ${a1}) / ${a3}.` }),
      MC({ q: '(c) Dirichlet prior on δ: compared with Dirichlet(2, 2, 2), Dirichlet(20, 20, 20) expects steps that are…', a: 'Closer to equal', x: ['Further from equal', 'Larger in total', 'Possibly negative'], h: '', e: 'Same mean 1/3 each, but a larger concentration pulls each δ<sub>j</sub> closer to it.' })] }; },
  brown: () => { const q = pick([.05, .1]), z = pick([25, 30]), p = 20, c = pick([5, 8, 12]);
    return { ref: 'Inspired by practice problems 12E4 and 12H2 (checking dispersion and choosing a count model)', parts: [
      NUM({ q: `(a) Over 100 days there were ${z} zero-sale days; a Poisson fit predicts a zero probability of ${q}. How many more zero days were observed than expected? Give a whole number.`, ans: z - Math.round(100 * q), h: '', s: [], e: `<b>${z - Math.round(100 * q)}</b>.` }),
      MC({ q: '(b) Variance/mean of daily units is about 3.5 and the negative binomial matches the share of zero days. Which model is the natural choice?', a: C12_MOD[1], x: C12_MOD.filter((_, i) => i !== 1), h: '', e: 'Overdispersion with zeros already explained: no zero-inflation is needed.' }),
      NUM({ q: `(c) Newsvendor: price R$ ${p}, cost R$ ${c}, no salvage. What is the critical ratio? Round to 2 decimals.`, ans: (p - c) / p, tol: .006, fa: f2((p - c) / p), h: '', s: [], e: `<b>${f2((p - c) / p)}</b>.` })] }; },
};

// ---------- lessons ----------
const CH12_LESSONS = {
white: `
${kt([['Overdispersion', 'Variance larger than the model implies', 'var(k) > n p̄ (1 − p̄)'], ['Extra-binomial variation', 'Spread from p varying across units', 'stores, campaigns, players'], ['Beta distribution', 'Distribution of a probability, in (0, 1)', 'Beta(p̄, θ): α = p̄θ, β = (1 − p̄)θ'], ['Beta-binomial', 'Binomial whose p is drawn from a beta', 'a continuous mixture of binomials'], ['Variance inflation', 'Beta-binomial over binomial variance', '(θ + n) / (θ + 1)']])}
<div class="eq">k<sub>i</sub> ~ Binomial(n<sub>i</sub>, p<sub>i</sub>),&nbsp;&nbsp; p<sub>i</sub> ~ Beta(p̄, θ),&nbsp;&nbsp; Var(k<sub>i</sub>) = n<sub>i</sub> p̄ (1 − p̄) (θ + n<sub>i</sub>) / (θ + 1)</div>
<p class="terms">k = conversions in store i · n = visitors · p<sub>i</sub> = store i’s conversion rate · p̄ = mean conversion rate across stores · θ = concentration (large θ = stores alike)</p>
${xyPlot({ xr: [0, 1], yr: [0, 2.6], xt: [0, .5, 1], yt: [0, 1, 2], fns: [{ f: () => 1, color: '#C9CDCB' }, { f: x => 6 * x * (1 - x), color: 'var(--green)' }, { f: x => 630 * x ** 4 * (1 - x) ** 4 }], xl: 'p', yl: 'density', w: 280, h: 160, label: 'beta densities with mean 0.5 and three concentrations' })}
<p class="terms">Beta(p̄ = 0.5, θ): grey θ = 2 (flat) · green θ = 4 · black θ = 10</p>
<p>40 stores with 50 visitors each and p̄ = 0.2: a binomial says the variance of conversions is 50 × 0.2 × 0.8 = 8 (sd ≈ 2.8). With θ = 4, the beta-binomial variance is 8 × 54 / 5 ≈ 86 (sd ≈ 9.3). A forecast for a new store is about three times as wide, and the interval for p̄ is honest instead of overconfident.</p>`,
yellow: `
${kt([['Gamma-Poisson (negative binomial)', 'Poisson whose rate is drawn from a gamma', 'a continuous mixture of Poissons'], ['Mean μ', 'Expected count', 'log μ = α + β x'], ['Dispersion φ', 'Shape of the gamma; MASS calls it theta', 'large φ → Poisson'], ['NB2 variance', 'Grows with the square of the mean', 'μ + μ²/φ'], ['Variance-to-mean ratio', 'Quick overdispersion check', '1 for a Poisson; 1 + μ/φ for NB2']])}
<div class="eq">y<sub>i</sub> ~ NegBinomial(μ<sub>i</sub>, φ),&nbsp;&nbsp; log μ<sub>i</sub> = α + ε log(price<sub>i</sub>),&nbsp;&nbsp; Var(y<sub>i</sub>) = μ<sub>i</sub> + μ<sub>i</sub>²/φ</div>
<p class="terms">y = daily units · μ = expected units · φ = dispersion (theta in glm.nb, size in dnbinom) · α = log expected units at price 1 · ε = price elasticity</p>
${tbl(['Units', 'Poisson(4)', 'NB(μ = 4, φ = 2)'], [0, 1, 2, 3, 4, 6, 8, 10].map(k => [String(k), f3(dpo12(k, 4)), f3(dnb12(k, 4, 2))]), 0)}
<p>Same mean of 4 units: the Poisson gives a zero-sale day probability 0.018, the negative binomial 0.111, and its variance is 4 + 16/2 = 12 instead of 4. The elasticity ε keeps its meaning (a 10% price rise changes expected units by about 10 × ε %); only the spread around the forecast changes.</p>`,
orange: `
${kt([['Zero-inflated Poisson (ZIP)', 'Mixture of a structural-zero process and a Poisson', 'P(0) = π + (1 − π) e<sup>−λ</sup>'], ['Structural zero', 'A zero from the switched-off process', 'SKU not listed, player benched'], ['Sampling zero', 'A zero from the count process itself', 'listed, but no buyer today'], ['Hurdle model', 'Binary zero vs positive, then a zero-truncated count', 'all zeros from the binary part'], ['Intermittent demand', 'Many zero periods between sales', 'spare parts, long-tail SKUs']])}
<div class="eq">P(y = 0) = π + (1 − π) e<sup>−λ</sup>,&nbsp;&nbsp; P(y = k) = (1 − π) λ<sup>k</sup> e<sup>−λ</sup> / k!  (k ≥ 1),&nbsp;&nbsp; E[y] = (1 − π) λ</div>
<p class="terms">y = daily units · π = probability of a structural zero (unlisted day) · λ = Poisson rate on listed days · k = a positive count</p>
${bars(['0', '1', '2', '3', '4', '5', '6', '7'], [0, 1, 2, 3, 4, 5, 6, 7].map(k => (k ? 0 : .3) + .7 * dpo12(k, 3)), 0)}
<p class="terms">Bars: ZIP with π = 0.3 and λ = 3</p>
<p>With π = 0.3 and λ = 3, zero-sale days have probability 0.3 + 0.7 × 0.05 = 0.335 and the mean is 2.1 units per day. A plain Poisson with mean 2.1 predicts only 12% zero days and understates demand on listed days (2.1 vs 3). For the forecast, the ZIP separates “will it be listed?” from “how much will it sell?”.</p>`,
green: `
${kt([['Ordinal (ordered categorical) outcome', 'Ordered levels with unknown spacing', 'ratings 1–5, NPS 0–10, loss/draw/win'], ['Cumulative probability', 'P(y ≤ k)', 'running sum of category shares'], ['Cutpoint κ<sub>k</sub>', 'Cumulative log-odds of y ≤ k', 'K − 1 of them for K categories'], ['Cumulative logit', 'logit P(y ≤ k) = κ<sub>k</sub>', 'R: polr, brms cumulative()'], ['Category probability', 'Difference of cumulative probabilities', 'P(y = k) = P(≤ k) − P(≤ k − 1)']])}
<div class="eq">logit P(y ≤ k) = κ<sub>k</sub>,&nbsp;&nbsp; P(y = k) = logit⁻¹(κ<sub>k</sub>) − logit⁻¹(κ<sub>k − 1</sub>)</div>
<p class="terms">y = rating · k = category 1…K · κ<sub>k</sub> = cutpoint (κ<sub>0</sub> = −∞, κ<sub>K</sub> = +∞) · logit⁻¹ = inverse logit</p>
${bars(['1', '2', '3', '4', '5'], cat12([-2.1, -.8, .6, 1.9], 0), 2)}
<p class="terms">Bars: category probabilities for cutpoints (−2.1, −0.8, 0.6, 1.9)</p>
<p>Ratings counts 10, 20, 30, 25, 15 give cumulative proportions 0.10, 0.30, 0.60, 0.85 and cutpoints log(0.1/0.9) = −2.20, −0.85, 0.41, 1.73. The top category has P(y ≤ 5) = 1, so it needs no cutpoint. NPS = P(9–10) − P(0–6) comes straight out of two cumulative probabilities.</p>`,
blue: `
${kt([['Proportional odds', 'One slope shifts every cumulative logit equally', 'parallel lines'], ['Linear predictor φ', 'Subtracted from every cutpoint', 'φ = β x'], ['Latent scale', 'Continuous propensity cut into categories', 'larger φ → higher categories'], ['polr convention', 'logit P(y ≤ k) = ζ<sub>k</sub> − η', 'positive coefficient → higher ratings'], ['Cumulative odds ratio', 'Factor on the odds of y ≤ k per unit of x', 'e<sup>−β</sup>, the same for every k']])}
<div class="eq">logit P(y<sub>i</sub> ≤ k) = κ<sub>k</sub> − φ<sub>i</sub>,&nbsp;&nbsp; φ<sub>i</sub> = β × price<sub>i</sub></div>
<p class="terms">y = rating · κ<sub>k</sub> = cutpoint k (ζ in polr) · φ = linear predictor (η in polr) · β = effect of price on the latent scale</p>
${tbl(['φ', 'P(1)', 'P(2)', 'P(3)', 'P(4)', 'P(5)'], [-1, 0, 1].map(ph => [String(ph), ...cat12([-2.1, -.8, .6, 1.9], ph).map(f2)]), 1)}
<p>Raising φ from 0 to 1 moves P(5 stars) from 0.13 to 0.29 and P(1 star) from 0.11 to 0.04, while P(3) moves less, from 0.34 to 0.26. With β = −0.04 per R$, a R$ 25 price rise lowers φ by 1. The price elasticity of P(5 stars) is β × price × (1 − P(5)).</p>`,
purple: `
${kt([['Ordered categorical predictor', 'Ordered levels used as an input', 'size tier, education, price tier'], ['Monotonic effect', 'Every step moves the outcome the same direction', 'brms mo()'], ['Increments δ', 'Share of the total effect at each step', 'δ<sub>j</sub> ≥ 0, Σδ<sub>j</sub> = 1 (a simplex)'], ['Dirichlet prior', 'Distribution on the simplex', 'mean α<sub>j</sub> / Σα; large α → equal steps'], ['Alternatives', 'Numeric code (equal steps) or dummies (no order)', 'mo() sits between them']])}
<div class="eq">μ<sub>i</sub> = α + β Σ<sub>j &lt; E<sub>i</sub></sub> δ<sub>j</sub>,&nbsp;&nbsp; δ ~ Dirichlet(a)</div>
<p class="terms">μ = expected sales · α = sales at the lowest tier · β = total effect from the lowest to the highest tier · E<sub>i</sub> = tier of store i (1…K) · δ<sub>j</sub> = share of β at step j · a = Dirichlet concentration</p>
${tbl(['Tier', 'Dummy coding', 'Numeric 1–4', 'Monotonic, β = 10, δ = (0.5, 0.3, 0.2)'], [['S', '0', '0', '0'], ['M', 'free', '+β₁', '5'], ['L', 'free', '+2β₁', '8'], ['XL', 'free', '+3β₁', '10']], 3)}
<p>Dummy estimates 0, 2, 5, 6 for S, M, L, XL read as a monotonic effect give β = 6 and δ = (2/6, 3/6, 1/6). brms reports the per-step average b = β / (K − 1), so the total is b × 3 here. A drop at XL cannot be captured: check dummy estimates first.</p>`,
brown: `
${kt([['Posterior predictive check', 'Compare a data statistic with simulated ones', 'variance, zero share, max'], ['Rootogram', 'Observed vs expected frequency per count', 'shows excess zeros and long tails'], ['Pointwise unit', 'What one row is in PSIS-LOO / WAIC', 'store total vs visitor; compare like with like'], ['Model ladder', 'Poisson → NB → ZIP → ZINB', 'add structure only when checks fail'], ['Newsvendor quantile', 'Order = critical-ratio quantile of demand', 'CR = (p − c) / (p − salvage)']])}
<div class="eq">CR = (p − c) / (p − s),&nbsp;&nbsp; Q* = F<sup>−1</sup>(CR)</div>
<p class="terms">CR = critical ratio · p = selling price · c = unit cost · s = salvage value · F = cumulative distribution of the demand forecast · Q* = order quantity</p>
${tbl(['Critical ratio', 'Poisson(20) order', 'NB(μ = 20, φ = 3) order'], [.2, .5, .8, .9].map(q => [String(q), String(qpo12(q, 20)), String(qnb12(q, 20, 3))]), 3)}
<p>Same mean of 20 units, very different orders: at CR = 0.8 the negative binomial asks for ${qnb12(.8, 20, 3)} units against the Poisson’s ${qpo12(.8, 20)}; at CR = 0.2 it asks for fewer. Choose the forecast distribution with checks: variance/mean, zero share against each model’s prediction, and a rootogram.</p>`,
black: `<p>The grading mixes every belt of this module, with and without R.</p><ul><li>10 questions at Level 2 and 3.</li><li>No hints.</li><li>8 correct earns the black belt, and every belt you have not earned yet.</li></ul>
<p><b>Same idea, other names.</b> Models built by mixing a distribution over a varying parameter are mixture (compound) distributions. The beta-binomial is a binomial with beta-distributed p (extra-binomial variation; quasibinomial models only rescale it). The gamma-Poisson is the negative binomial; its dispersion φ is <code>theta</code> in MASS::glm.nb, <code>size</code> in dnbinom and <code>shape</code> in brms (NB2 parameterization). Zero-inflated Poisson/NB (ZIP/ZINB) mix structural and sampling zeros; hurdle (two-part) models send every zero through the binary part. The ordered categorical (ordered logit) model is ordinal logistic regression, also called the cumulative-logit or proportional-odds model (MASS::polr, brms cumulative, ordinal::clm); “cutpoints” are thresholds or intercepts (ζ in polr), and the latent-variable view is the same model. Ordered categorical predictors with Dirichlet-distributed increments are monotonic effects (brms mo(), simplex parameters).</p>`
};

const CH12_BELTS = [
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#C9CDCB', section: '12.1 Overdispersion and the beta-binomial', skill: 'Beta-binomial', blurb: 'When conversion rates vary across stores.', gens: m12White, rgens: m12rWhite, boss: BOSS12.white, rnote: ['var(k) / (n * pbar * (1 - pbar))             # extra-binomial ratio', 'a <- pbar * theta; b <- (1 - pbar) * theta', 'choose(n, k) * beta(k + a, n - k + b) / beta(a, b)   # beta-binomial pmf', 'pbeta(0.3, a, b, lower.tail = FALSE)           # share of stores above 0.3'] },
  { id: 'yellow', name: 'Yellow', color: '#F5C842', edge: '#C99A12', section: '12.1 Gamma-Poisson (negative binomial)', skill: 'Negative binomial', blurb: 'Overdispersed counts and demand forecasts.', gens: m12Yellow, rgens: m12rYellow, boss: BOSS12.yellow, rnote: ['m <- glm.nb(units ~ log(price), data = d)', 'coef(m); m$theta                              # elasticity, dispersion', 'dnbinom(0:5, size = theta, mu = mu)', 'mu + mu^2 / theta                              # NB2 variance'] },
  { id: 'orange', name: 'Orange', color: '#F28C38', edge: '#C2620F', section: '12.2 Zero-inflated models', skill: 'Zero-inflated and hurdle models', blurb: 'Two sources of zeros in intermittent demand.', gens: m12Orange, rgens: m12rOrange, boss: BOSS12.orange, rnote: ['pscl::zeroinfl(units ~ log(price) | listed, dist = "poisson", data = d)', 'pi + (1 - pi) * dpois(0, lambda)              # P(0)', '(1 - pi) * lambda                              # mean', 'brm(units ~ log(price), family = zero_inflated_poisson, data = d)'] },
  { id: 'green', name: 'Green', color: '#2E9E61', edge: '#1F7A4D', section: '12.3 Ordinal outcomes (cumulative logit)', skill: 'Ordered categorical outcomes', blurb: 'Cutpoints and cumulative probabilities.', gens: m12Green, rgens: m12rGreen, boss: BOSS12.green, rnote: ['cp <- cumsum(n) / sum(n)                       # cumulative proportions', 'qlogis(cp[-length(cp)])                        # cutpoints', 'diff(c(0, plogis(kappa), 1))                   # category probabilities', 'polr(rating ~ 1, data = d)$zeta'] },
  { id: 'blue', name: 'Blue', color: '#3B82F6', edge: '#2563C9', section: '12.3 Ordinal regression with predictors', skill: 'Proportional-odds regression', blurb: 'Shifting ratings with price.', gens: m12Blue, rgens: m12rBlue, boss: BOSS12.blue, rnote: ['m <- polr(rating ~ price, data = d, Hess = TRUE)', 'plogis(m$zeta - coef(m) * 25)                 # P(y <= k) at price 25', 'predict(m, newdata = data.frame(price = 25), type = "probs")', 'brm(rating ~ price, family = cumulative("logit"), data = d)'] },
  { id: 'purple', name: 'Purple', color: '#8B5CF6', edge: '#6B3FD6', section: '12.4 Ordered categorical predictors (monotonic effects)', skill: 'Monotonic effects', blurb: 'Ordered tiers as inputs.', gens: m12Purple, rgens: m12rPurple, boss: BOSS12.purple, rnote: ['brm(sales ~ mo(size_tier), data = d)          # size_tier: ordered factor', 'beta * cumsum(c(0, delta))                     # effect at each tier', 'a / sum(a)                                     # Dirichlet prior mean', 'factor(tier, levels = c("S", "M", "L", "XL"))'] },
  { id: 'brown', name: 'Brown', color: '#8A5A34', edge: '#64401F', section: '12.1–12.2 Checking and choosing count models', skill: 'Model checking and choice', blurb: 'Dispersion checks and newsvendor orders.', gens: m12Brown, rgens: m12rBrown, boss: BOSS12.brown, rnote: ['var(y) / mean(y); mean(y == 0) - dpois(0, mean(y))', 'pp_check(fit, type = "stat", stat = function(y) mean(y == 0))', 'loo_compare(loo(fit_nb), loo(fit_pois))', 'qnbinom((p - cost) / p, size = theta, mu = mu)  # newsvendor order'] },
  { id: 'black', name: 'Black', color: '#1C1F24', edge: '#000000', section: 'Module exam', skill: 'Grading', blurb: '10 mixed questions. Pass with 8.', gens: [], rgens: [], exam: true },
];


// ================= Module 4 · Bayesian Linear Regression =================
// two running examples: height (cm) vs weight (kg), and weekly sales (units) vs price (R$)
const f1 = x => fx(x, 1);
const CTX4 = {
  height: { y: 'height', x: 'weight', yu: 'cm', xu: 'kg', ry: 'height', rx: 'weight' },
  sales: { y: 'weekly sales', x: 'price', yu: 'units', xu: 'R$', ry: 'sales', rx: 'price' },
};
const ctx4 = () => CTX4[pick(['height', 'sales'])];
// one posterior-like draw for a centered regression, per context
function lineFit(c) {
  return c === CTX4.height
    ? { a: pick([154.6, 155.2, 153.8]), b: pick([0.9, 0.8, 1.1]), xbar: pick([44, 45, 46]), xs: [35, 40, 50, 55, 60] }
    : { a: pick([420, 380, 450]), b: pick([-35, -30, -40]), xbar: pick([10, 12]), xs: [8, 9, 11, 13, 14, 15] };
}
// small scatter-and-line plot; x and y in data units
function xyPlot(o) {
  const W = o.w || 260, H = o.h || 150, L = 34, R = W - 10, T = 10, B = H - 24;
  const [x0, x1] = o.xr, [y0, y1] = o.yr;
  const X = x => (L + (R - L) * (x - x0) / (x1 - x0)).toFixed(1), Y = y => (B - (B - T) * (y - y0) / (y1 - y0)).toFixed(1);
  const xs = Array.from({ length: 41 }, (_, i) => x0 + (x1 - x0) * i / 40);
  const path = f => xs.map((x, i) => `${i ? 'L' : 'M'}${X(x)} ${Y(Math.max(y0, Math.min(y1, f(x))))}`).join(' ');
  const band = (lo, hi, col, op) => `<path d="${xs.map((x, i) => `${i ? 'L' : 'M'}${X(x)} ${Y(hi(x))}`).join(' ')} ${xs.slice().reverse().map(x => `L${X(x)} ${Y(lo(x))}`).join(' ')} Z" fill="${col}" fill-opacity="${op}"/>`;
  return `<svg class="plot" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="${o.label || 'scatter plot'}">
    <line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="#C9CDCB"/><line x1="${L}" y1="${T}" x2="${L}" y2="${B}" stroke="#C9CDCB"/>
    ${(o.bands || []).map(b => band(b[0], b[1], b[2], b[3])).join('')}
    ${(o.pts || []).map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="2.6" fill="var(--marble)" fill-opacity=".55"/>`).join('')}
    ${(o.fns || []).map(f => `<path d="${path(f.f)}" fill="none" stroke="${f.color || 'var(--ink)'}" stroke-width="${f.wd || 2}" ${f.op ? `stroke-opacity="${f.op}"` : ''}/>`).join('')}
    ${o.xt.map(v => `<text x="${X(v)}" y="${H - 8}" text-anchor="middle" class="ax">${v}</text>`).join('')}
    ${o.yt.map(v => `<text x="${L - 4}" y="${+Y(v) + 3}" text-anchor="end" class="ax">${v}</text>`).join('')}
    ${o.xl ? `<text x="${R}" y="${B - 4}" text-anchor="end" class="pt">${o.xl}</text>` : ''}${o.yl ? `<text x="${L + 4}" y="${T + 8}" class="pt">${o.yl}</text>` : ''}
  </svg>`;
}
// histogram of sums of uniform steps, simulated on render
function sumHist(n, steps, bins = 25) {
  const v = Array.from({ length: n }, () => { let s = 0; for (let i = 0; i < steps; i++) s += 2 * Math.random() - 1; return s; });
  const lo = -Math.max(4, steps / 2), hi = -lo, c = Array(bins).fill(0);
  v.forEach(x => { const k = Math.floor((x - lo) / (hi - lo) * bins); if (k >= 0 && k < bins) c[k]++; });
  const W = 220, H = 100, mx = Math.max(...c), bw = (W - 20) / bins;
  return `<svg class="plot" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="histogram of positions after ${steps} steps">${c.map((k, i) => `<rect x="${10 + i * bw}" y="${H - 18 - (H - 30) * k / mx}" width="${bw - 1}" height="${(H - 30) * k / mx}" fill="var(--bar)"/>`).join('')}
    <line x1="10" y1="${H - 18}" x2="${W - 10}" y2="${H - 18}" stroke="#C9CDCB"/><text x="${W / 2}" y="${H - 5}" text-anchor="middle" class="ax">0</text></svg>`;
}

// ---------- White · 4.1 Why the Normal distribution appears ----------
const m4White = [
  cq(1, '1,000 people each take 16 random steps left or right on a field. Their final positions look…', 'Bell-shaped and centered at the start line', ['Spread evenly over the whole range, −16 to 16', 'Piled up at the two extremes, ±16', 'Bell-shaped with a long tail to the right'],
    'Each position is a sum of many small, independent fluctuations.', 'Sums of many independent fluctuations converge to a Normal distribution (central limit theorem). Large deviations cancel out more often than they add up.'),
  cq(1, 'Many small effects that <b>multiply</b> (each between 1.00 and 1.10) also produce a roughly Normal outcome. Why?', 'For small a and b, (1 + a)(1 + b) ≈ 1 + a + b', ['For small a and b, (1 + a)(1 + b) ≈ 1 + ab', 'Products of independent effects are always Normal', 'The log of each effect is itself Normally distributed'],
    'Expand (1 + a)(1 + b) and look at the size of the ab term.', 'The cross term ab is tiny when a and b are small, so a product of small growth factors behaves like a sum.'),
  cq(2, 'Many <b>large</b> effects multiply (each between 1.0 and 1.5). What distribution does the outcome approach?', 'Log-normal, with a long right tail', ['Normal, with the same shape as before', 'Log-normal, with a long left tail', 'Exponential, piled up near zero'],
    'Take logs: log(xy) = log(x) + log(y).', 'The log turns the product into a sum, and sums tend to Normal. So log(outcome) is Normal and the outcome is log-normal, with a long right tail.'),
  { d: 1, f: () => { const N = pick([4, 9, 16, 25, 36, 64]);
    return NUM({ q: `Each step is +1 or −1 with equal probability. What is the <b>standard deviation</b> of the position after ${N} steps?`, ans: Math.sqrt(N),
      h: 'Each step has variance 1, and variances of independent steps add.', s: [`Variance after ${N} steps: ${N} × 1 = ${N}.`, `sd = √${N}.`], e: `<b>${Math.sqrt(N)}</b>. The spread grows with the square root of the number of steps.` }); } },
  { d: 2, f: () => { const a = pick([.02, .03, .04, .05]), b = pick([.01, .03, .06]), pr = (1 + a) * (1 + b);
    return NUM({ q: `Price grows ${pc(a)} and then ${pc(b)}. What is the total growth factor (1 + a)(1 + b)? Round to 4 decimals.`, ans: pr, tol: .00006, fa: fx(pr, 4),
      h: 'Multiply the two factors.', s: [`(1 + ${a})(1 + ${b}) = 1 + ${a} + ${b} + ${a} × ${b}.`, `The cross term is only ${fr(a * b, 4)}.`], e: `<b>${fx(pr, 4)}</b>, almost the same as 1 + ${a} + ${b} = ${fr(1 + a + b, 2)}.` }); } },
  tq(2, 'To use a Normal likelihood, the histogram of the raw outcome variable must look Normal.', false,
    'The likelihood describes the distribution of each observation given its mean, not the pooled histogram.', 'False. A Normal likelihood is a modeling choice for the residual variation around μ. A mixture of groups or a predictor can make the raw histogram look non-Normal while the model is fine.'),
  cq(3, 'Among all distributions with a given mean and variance, the Normal is the one that…', 'Has the largest entropy among them', ['Has the smallest entropy among them', 'Has the thinnest tails among them', 'Is the only symmetric one among them'],
    'Think about what you claim when you only know a mean and a variance.', 'This is the epistemological justification: if all you are willing to state is a mean and a finite variance, the Normal is the most conservative (maximum entropy) choice.'),
  { d: 3, f: () => { const N = pick([12, 27, 48, 75]), sd = Math.sqrt(N / 3);
    return NUM({ q: `Each step is drawn from Uniform(−1, 1), which has variance 1/3. What is the standard deviation of the sum of ${N} steps?`, ans: sd,
      h: 'Variances of independent steps add.', s: [`Variance: ${N} × 1/3 = ${N / 3}.`, `sd = √${N / 3}.`], e: `<b>${sd}</b>.` }); } },
];
// R track helpers for Module 4: log Normal density and sample sd (n − 1)
const r4ldn = (y, m, s) => -0.5 * Math.log(2 * Math.PI) - Math.log(s) - (y - m) ** 2 / (2 * s * s);
const r4sd = v => { const m = sum(v) / v.length; return Math.sqrt(sum(v.map(x => (x - m) ** 2)) / (v.length - 1)); };
const m4rWhite = [
  { d: 1, f: () => { const v = [pick([1.02, 1.05, 1.08]), pick([1.01, 1.03, 1.04]), pick([1.06, 1.02])], p = v[0] * v[1] * v[2];
    return NUM({ q: 'Three consecutive price increases. Complete the code: what does the last line print? Round to 4 decimals.', v: code(`growth <- c(${v.join(', ')})    # price factor of each increase`, '# TODO: total, the overall growth factor after the three increases', 'round(total, 4)'), ans: p, tol: .00006, fa: fx(p, 4),
      h: 'Successive growth factors multiply, they do not add.', s: ['One base R function multiplies all elements of a vector.', SOL(`growth <- c(${v.join(', ')})`, 'total <- prod(growth)', 'round(total, 4)')], e: `<b>${fx(p, 4)}</b>, a bit more than 1 + ${fr(v[0] + v[1] + v[2] - 3, 2)} from adding the rates: the cross terms are small but not zero.` }); } },
  { d: 1, f: () => { const v = [pick([1.1, 1.2, 1.3]), pick([.9, .8]), pick([1.5, 1.25])], p = v[0] * v[1] * v[2];
    return NUM({ q: 'Products become sums on the log scale. Complete the code without using prod(): what does the last line print? Round to 3 decimals.', v: code(`f <- c(${v.join(', ')})          # multiplicative effects`, '# TODO: s, the sum of the logs of the effects', 'round(exp(s), 3)'), ans: p, tol: .0006, fa: f3(p),
      h: 'log(a × b × c) = log a + log b + log c.', s: ['Apply log() to the whole vector, then add.', SOL(`f <- c(${v.join(', ')})`, 's <- sum(log(f))', 'round(exp(s), 3)')], e: `<b>${f3(p)}</b>: exp of the summed logs is the product. This is why multiplicative processes look Normal on the log scale.` }); } },
  { d: 2, f: () => { const s = pick([8, 10, 12, 15]), n = pick([16, 25, 36, 49]), t = s * Math.sqrt(n);
    return NUM({ q: `A chain has ${n} stores with independent weekly demand, each with sd ${s} units. Complete the code without simulating: what does the last line print?`, v: code(`sd_store <- ${s}; n <- ${n}`, '# TODO: var_total, the variance of total weekly demand', '# TODO: sd_total, from that variance', 'sd_total'), ans: t,
      h: 'For independent parts, variances add; standard deviations do not.', s: ['var_total = n × sd_store².', SOL(`sd_store <- ${s}; n <- ${n}`, 'var_total <- n * sd_store^2', 'sd_total <- sqrt(var_total)', 'sd_total')], e: `<b>${t}</b> units = sd × √n. The total is relatively more predictable than any single store.` }); } },
  { d: 2, f: () => { const N = pick([12, 27, 48, 75]), a = Math.sqrt(N / 3);
    return NUM({ q: `Write it yourself in R, without simulating. Each of ${N} steps is drawn from Uniform(−1, 1), whose variance is (b − a)²/12. What is the sd of the sum of the ${N} steps? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Variance of one step first; then variances add over steps.', s: ['One step: (1 − (−1))² / 12.', SOL('v_step <- (1 - (-1))^2 / 12', `round(sqrt(${N} * v_step), 2)`)], e: `<b>${f2(a)}</b>. a, b = limits of the uniform; the sum has variance N × v_step.` }); } },
  { d: 3, f: () => { const N = pick([12, 27, 48]), a = Math.sqrt(N / 3), w = Math.sqrt(1 / (3 * N));
    return NUM({ q: `This code should estimate the sd of each person’s final position after ${N} random steps, but it prints about ${f2(w)}. Find the bug. What exact value should the fixed simulation approach? Round to 2 decimals.`, v: code(`pos <- replicate(1e4, mean(runif(${N}, -1, 1)))   # final position of each person`, 'sd(pos)', `#> ${f3(w)}`), ans: a, tol: .006, fa: f2(a),
      h: 'Is a final position an average of the steps, or their total?', s: ['Replace mean() by sum(); the exact sd is √(N × 1/3).', SOL(`pos <- replicate(1e4, sum(runif(${N}, -1, 1)))   # fixed: sum of the steps`, 'sd(pos)', `sqrt(${N} / 3)                                    # exact value`)], e: `<b>${f2(a)}</b>. The mean of ${N} steps has sd √(1/(3N)); the position is their sum.` }); } },
  { d: 2, f: () => { const m = pick([2.4, 2.6, 2.8]), s = pick([.3, .4]), lo = m - 1.96 * s, hi = m + 1.96 * s, md = Math.exp(m);
    return NUM({ q: 'Weekly revenue is the product of many shocks, so log(revenue) is close to Normal. From this output, what is the median weekly revenue (R$ thousands)? Round to 1 decimal.', v: code('quantile(log(revenue), c(0.025, 0.5, 0.975))   # revenue in R$ thousands', '#>  2.5%    50%  97.5%', `#>  ${fx(lo, 2)}   ${fx(m, 2)}   ${fx(hi, 2)}`), ans: md, tol: .06, fa: fx(md, 1),
      h: 'Quantiles survive monotone transformations.', s: ['The median of revenue is exp(median of log revenue).', SOL(`round(exp(${m}), 1)`)], e: `<b>${fx(md, 1)}</b>. The mean is higher, exp(μ + σ²/2), because of the long right tail.` }); } },
  { d: 1, f: () => RMC({ q: 'Which line simulates the final position of 1,000 people who each take 16 steps drawn from Uniform(−1, 1)?', a: 'pos <- replicate(1000, sum(runif(16, -1, 1)))', x: ['pos <- sum(replicate(1000, runif(16, -1, 1)))', 'pos <- replicate(16, sum(runif(1000, -1, 1)))', 'pos <- replicate(1000, mean(runif(16, -1, 1)))'],
      h: 'You need one sum of 16 steps per person, repeated 1,000 times.', e: '<code>replicate()</code> repeats the sum of 16 steps 1,000 times. The second option returns a single number; the third assumes the answer.' }) },
  { d: 2, f: () => RMC({ q: 'big <- replicate(1e4, prod(1 + runif(12, 0, 0.5))). Which line shows an approximately Normal histogram?', a: 'hist(log(big))', x: ['hist(sqrt(big))', 'hist(exp(big))', 'hist(1 / big)'],
      h: 'Large multiplicative effects give a log-normal outcome.', e: 'log turns the product into a sum, so <code>log(big)</code> is approximately Normal. <code>big</code> itself is right-skewed.' }) },
  { d: 2, f: () => { const s = pick([11, 12, 13.5]), g = pick([17, 82, 162]), t = s * Math.sqrt(g);
    return NUM({ q: `Each game’s point margin has sd ${s}, independently. Complete the code: what is the sd of a team’s season point differential over ${g} games? Round to 1 decimal.`, v: code(`sd_game <- ${s}; games <- ${g}`, '# TODO: sd_season, the sd of the sum of all season margins', 'round(sd_season, 1)'), ans: t, tol: .06, fa: fx(t, 1),
      h: 'It is not sd × games.', s: ['Add variances (games × sd_game²), then take the square root.', SOL(`sd_game <- ${s}; games <- ${g}`, 'sd_season <- sqrt(games * sd_game^2)', 'round(sd_season, 1)')], e: `<b>${fx(t, 1)}</b> points = sd × √games.` }); } },
];

// ---------- Yellow · 4.2 Model specification ----------
const MODELS4 = [
  { lines: ['y<sub>i</sub> ~ Normal(μ, σ)', 'μ ~ Normal(178, 20)', 'σ ~ Uniform(0, 50)'], k: 2, lik: 0 },
  { lines: ['y<sub>i</sub> ~ Normal(μ<sub>i</sub>, σ)', 'μ<sub>i</sub> = α + β(x<sub>i</sub> − x̄)', 'α ~ Normal(178, 20)', 'β ~ Log-Normal(0, 1)', 'σ ~ Uniform(0, 50)'], k: 3, lik: 0 },
  { lines: ['y<sub>i</sub> ~ Normal(μ<sub>i</sub>, σ)', 'μ<sub>i</sub> = α + β<sub>1</sub>z<sub>i</sub> + β<sub>2</sub>z<sub>i</sub><sup>2</sup>', 'α ~ Normal(178, 20)', 'β<sub>1</sub> ~ Log-Normal(0, 1)', 'β<sub>2</sub> ~ Normal(0, 1)', 'σ ~ Exponential(1)'], k: 4, lik: 0 },
  { lines: ['sales<sub>i</sub> ~ Normal(μ<sub>i</sub>, σ)', 'μ<sub>i</sub> = α + β(price<sub>i</sub> − p̄)', 'α ~ Normal(400, 100)', 'β ~ Normal(−30, 15)', 'σ ~ Exponential(0.02)'], k: 3, lik: 0 },
];
const modelBox = m => `<div class="eq" style="text-align:left">${m.lines.join('<br>')}</div>`;
const m4Yellow = [
  cq(1, 'In y<sub>i</sub> ~ Normal(μ, σ), the symbol <b>~</b> means…', 'Is distributed as', ['Is approximately equal to', 'Is defined exactly as', 'Is proportional to'],
    'It maps a variable to a probability distribution.', 'A tilde says the left side is drawn from the distribution on the right. An equals sign (=) is a deterministic relationship.'),
  { d: 1, f: () => { const m = pick(MODELS4);
    return MC({ q: `Which line of this model is the <b>likelihood</b>?${modelBox(m)}`, a: m.lines[0], x: m.lines.slice(1, 4), h: 'The likelihood links the observed outcome to the parameters.', e: `The first line: the distribution of each observation given its parameters. The others are priors or a deterministic definition.` }); } },
  { d: 1, f: () => { const m = pick(MODELS4);
    return NUM({ q: `How many parameters does this model estimate?${modelBox(m)}`, ans: m.k, h: 'Count the symbols that get a prior. Deterministic quantities like μ<sub>i</sub> are not parameters.', s: ['Each prior line is one parameter.'], e: `<b>${m.k}</b>. μ<sub>i</sub> is computed from the others when it has an = sign.` }); } },
  tq(2, 'μ<sub>i</sub> = α + βx<sub>i</sub> is a stochastic relationship.', false,
    'Look at the symbol between the two sides.', 'False. It is deterministic: once α, β and x<sub>i</sub> are known, μ<sub>i</sub> is known exactly. The uncertainty comes from the priors on α and β.'),
  { d: 2, f: () => { const c = ctx4(), [mu, sd] = c === CTX4.height ? pick([[178, 20], [170, 15], [165, 10]]) : pick([[400, 100], [500, 80], [300, 50]]);
    return NUM({ q: `Prior for the average ${c.y}: Normal(${mu}, ${sd}). Using the rule mean ± 2 sd (about 95% of the mass), what is the <b>upper</b> end of the plausible range, in ${c.yu}?`, ans: mu + 2 * sd,
      h: 'Add two standard deviations to the mean.', s: [`${mu} + 2 × ${sd}.`], e: `<b>${mu + 2 * sd}</b>. Before seeing data, the model finds averages from ${mu - 2 * sd} to ${mu + 2 * sd} plausible.` }); } },
  cq(2, 'Why is σ given a prior such as Uniform(0, 50) or Exponential(1) and not Normal(0, 10)?', 'A Normal prior allows negative values of σ', ['A Normal prior cannot pair with a Normal likelihood', 'A Normal prior would make the posterior Normal', 'A Normal prior would force σ to be smaller than μ'],
    'What values can a standard deviation take?', 'A scale parameter cannot be negative. Uniform(0, a), Exponential or Half-Normal priors put zero mass below 0.'),
  { d: 3, f: () => { const r = pick([1, .5, .2, .1, .02]);
    return NUM({ q: `σ ~ Exponential(${r}). What is the prior mean of σ?`, ans: 1 / r, h: 'An Exponential(λ) has mean 1/λ.', s: [`1 / ${r}.`], e: `<b>${fr(1 / r)}</b>. A smaller rate means a larger expected σ.` }); } },
  cq(3, 'For y<sub>i</sub> ~ Normal(μ, σ) with priors on μ and σ, the posterior is proportional to…', 'Π<sub>i</sub> Normal(y<sub>i</sub> | μ, σ) × Normal(μ | 178, 20) × Uniform(σ | 0, 50)', ['Σ<sub>i</sub> Normal(y<sub>i</sub> | μ, σ) × Normal(μ | 178, 20) × Uniform(σ | 0, 50)', 'Π<sub>i</sub> [Normal(y<sub>i</sub> | μ, σ) × Normal(μ | 178, 20) × Uniform(σ | 0, 50)]', 'Normal(μ | 178, 20) × Uniform(σ | 0, 50)'],
    'Independent observations multiply. Each prior appears once.', 'The likelihood is the product over observations; the priors multiply it once. Putting the priors inside the product would count them n times.'),
];
const m4rYellow = [
  { d: 1, f: () => { const [x, hi] = pick([[10, 50], [60, 50], [20, 40], [45, 40], [5, 20], [25, 20]]), v = x > hi ? 0 : 1 / hi;
    return NUM({ q: `Prior σ ~ Uniform(0, ${hi}). Complete the code: what is the prior density at σ = ${x}?`, v: code(`sigma <- ${x}`, `# TODO: dens, the prior density of sigma under Uniform(0, ${hi})`, 'dens'), ans: v, tol: .0005, fa: fr(v, 3),
      h: 'A uniform density is flat inside its limits and 0 outside them.', s: [`dunif() with min 0 and max ${hi}.`, SOL(`sigma <- ${x}`, `dens <- dunif(sigma, 0, ${hi})`, 'dens')], e: `<b>${v ? fr(v, 3) : 0}</b>.` }); } },
  { d: 1, f: () => { const c = ctx4(), [mu, sd] = c === CTX4.height ? pick([[178, 20], [170, 15]]) : pick([[400, 100], [500, 80]]), u = mu + 1.959964 * sd;
    return NUM({ q: `Prior for the average ${c.y}: Normal(${mu}, ${sd}). Complete the code: what is the upper end of the central 95% prior range? Round to 1 decimal.`, v: code(`m <- ${mu}; s <- ${sd}`, '# TODO: upper, the 97.5% quantile of the prior (no simulation)', 'round(upper, 1)'), ans: u, tol: .06, fa: fx(u, 1),
      h: 'The central 95% leaves 2.5% in each tail.', s: ['qnorm() turns a probability into a quantile.', SOL(`m <- ${mu}; s <- ${sd}`, 'upper <- qnorm(0.975, m, s)', 'round(upper, 1)')], e: `<b>${fx(u, 1)}</b> ${c.yu}: the largest average the prior finds plausible.` }); } },
  { d: 2, f: () => { const r = pick([.05, .1, .2]), t = pick([10, 20]), p = Math.exp(-r * t);
    return NUM({ q: `Prior σ ~ Exponential(${r}). Complete the code: what prior probability does it give to σ > ${t}? Round to 3 decimals.`, v: code(`r <- ${r}`, `# TODO: p_big = Pr(sigma > ${t}) under Exponential(r), exactly`, 'round(p_big, 3)'), ans: p, tol: .0006, fa: f3(p),
      h: 'An upper-tail probability of the Exponential distribution.', s: ['pexp(..., lower.tail = FALSE), or 1 − pexp(...).', SOL(`r <- ${r}`, `p_big <- pexp(${t}, rate = r, lower.tail = FALSE)`, 'round(p_big, 3)')], e: `<b>${f3(p)}</b> = e<sup>−r·t</sup>, with r = rate and t = ${t}.` }); } },
  { d: 3, f: () => { const sm = pick([10, 20]), hi = pick([30, 50]), v = Math.sqrt(sm * sm + hi * hi / 3);
    return NUM({ q: `Prior predictive spread. Heights y ~ Normal(μ, σ), with μ ~ Normal(178, ${sm}) and σ ~ Uniform(0, ${hi}). Write R code, without simulating, for the prior predictive sd of one height. Use Var(y) = Var(μ) + E[σ²], where E[σ²] = ${hi}²/3 for this uniform. Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Two sources of spread: where the mean is, and the scatter around it.', s: [`Var(μ) = ${sm}², E[σ²] = ${hi}²/3.`, SOL(`var_mu <- ${sm}^2`, `e_sigma2 <- ${hi}^2 / 3`, 'round(sqrt(var_mu + e_sigma2), 2)')], e: `<b>${f2(v)}</b> cm. Both priors widen what the model expects to see before any data.` }); } },
  { d: 3, f: () => { const mu = pick([154, 155, 156]), sg = pick([5, 6, 8]), y = [mu - rint(3, 6), mu + rint(-1, 1), mu + rint(3, 7)], lp = sum(y.map(v => r4ldn(v, mu, sg))) + r4ldn(mu, 178, 20) + Math.log(1 / 50);
    return NUM({ q: `This line should give ONE number, the log-posterior of the height model at (μ = ${mu}, σ = ${sg}), but it prints three. Fix it. What is the correct value? Round to 2 decimals.`, v: code(`y <- c(${y.join(', ')})`, `mu <- ${mu}; sigma <- ${sg}`, 'lp <- dnorm(y, mu, sigma, log = TRUE) + dnorm(mu, 178, 20, log = TRUE) + dunif(sigma, 0, 50, log = TRUE)', 'lp'), ans: lp, tol: .006, fa: f2(lp),
      h: 'The likelihood covers all observations at once; each prior appears once.', s: ['Sum the log densities of y before adding the log-priors.', SOL(`y <- c(${y.join(', ')})`, `mu <- ${mu}; sigma <- ${sg}`, 'lp <- sum(dnorm(y, mu, sigma, log = TRUE)) + dnorm(mu, 178, 20, log = TRUE) + dunif(sigma, 0, 50, log = TRUE)', 'round(lp, 2)')], e: `<b>${f2(lp)}</b>. Without sum(), the priors are added to each observation separately.` }); } },
  { d: 2, f: () => { const m = pick([-1, -1.5, -2]), s = pick([.5, .75, 1]), p = 1 - pnorm5(-m / s);
    return NUM({ q: `Prior for a price elasticity: ε ~ Normal(${m}, ${s}). Complete the code: what prior probability does it put on the wrong sign (ε > 0)? Round to 3 decimals.`, v: code(`m <- ${m}; s <- ${s}`, '# TODO: p_wrong = Pr(eps > 0) under the prior, exactly', 'round(p_wrong, 3)'), ans: p, tol: .0015, fa: f3(p),
      h: 'An upper-tail probability of a Normal.', s: ['pnorm(0, m, s, lower.tail = FALSE).', SOL(`m <- ${m}; s <- ${s}`, 'p_wrong <- pnorm(0, m, s, lower.tail = FALSE)', 'round(p_wrong, 3)')], e: `<b>${f3(p)}</b>. ${p > .05 ? 'Too much mass on demand rising with price: tighten or sign-constrain the prior.' : 'Little mass on the wrong sign.'}` }); } },
  { d: 1, f: () => { const h = pick([1.5, 2, 2.5]), b = pick([2.5, 3, 3.5]), eh = rint(15, 17) * 100 + pick([0, 50]), ea = rint(14, 16) * 100, mu = h + b * (eh - ea) / 100;
    return NUM({ q: 'Model of home-team margins: μ = h + b × (Elo<sub>home</sub> − Elo<sub>away</sub>) / 100. Complete the code: what is the expected home margin?', v: code(`h <- ${h}; b <- ${b}            # home advantage; points per 100 Elo`, `elo_h <- ${eh}; elo_a <- ${ea}`, '# TODO: mu, the expected home margin', 'mu'), ans: mu, tol: .006, fa: fr(mu, 2),
      h: 'Express the rating difference in hundreds of Elo points.', s: [`(${eh} − ${ea}) / 100 = ${(eh - ea) / 100}.`, SOL(`h <- ${h}; b <- ${b}`, `elo_h <- ${eh}; elo_a <- ${ea}`, 'mu <- h + b * (elo_h - elo_a) / 100', 'mu')], e: `<b>${fr(mu, 2)}</b> points.` }); } },
  { d: 1, f: () => RMC({ q: 'In an R model formula for the height model, which line is the <b>prior for μ</b>?', a: 'mu ~ dnorm(178, 20)', x: ['height ~ dnorm(mu, sigma)', 'sigma ~ dunif(0, 50)', 'mu <- a + b * (weight - xbar)'],
      h: 'The prior names the parameter on the left.', e: '<code>mu ~ dnorm(178, 20)</code>. The first option is the likelihood, the last a deterministic line.' }) },
  { d: 2, f: () => RMC({ q: 'Which formula line translates μ<sub>i</sub> = α + β(price<sub>i</sub> − p̄)?', a: 'mu <- a + b * (price - pbar)', x: ['mu ~ a + b * (price - pbar)', 'mu ~ dnorm(a + b * price, sigma)', 'price <- a + b * (mu - pbar)'],
      h: 'Deterministic relationships use an assignment, not a tilde.', e: '<code>&lt;-</code> (or =) for deterministic, <code>~</code> for stochastic.' }) },
  { d: 2, f: () => RMC({ q: 'Which negative log-likelihood fits a log-log demand model with parameters a (intercept), e (elasticity) and s (sd)?', a: 'nll <- function(a, e, s) -sum(dnorm(log(q), a + e * log(p), s, log = TRUE))', x: ['nll <- function(a, e, s) -prod(dnorm(log(q), a + e * log(p), s, log = TRUE))', 'nll <- function(a, e, s) -sum(dnorm(log(q), a + e * p, s, log = TRUE))', 'nll <- function(a, e, s) sum(dnorm(log(q), a + e * log(p), s, log = TRUE))'],
      h: 'Logs on both sides, a sum of log densities, and a minus sign for minimizing.', e: 'The slope on log(p) is the elasticity.' }) },
  { d: 3, f: () => MC({ q: `What does <code>prior_h</code> represent?${code('sample_mu    <- rnorm(1e4, 178, 20)', 'sample_sigma <- runif(1e4, 0, 50)', 'prior_h      <- rnorm(1e4, sample_mu, sample_sigma)')}`, a: 'The prior predictive of individual heights', x: ['The prior distribution of the mean height μ', 'The posterior predictive of individual heights', 'The likelihood of the observed heights'],
      h: 'It simulates observations using only the priors.', e: 'Drawing parameters from the priors and then observations from the likelihood gives the prior predictive distribution: what the model expects to see before any data.' }) },
];

// ---------- Orange · 4.3 Gaussian model for μ and σ (2-parameter grid) ----------
// 3×3 grid of unnormalized posterior weights; rows = μ, cols = σ
function grid2() {
  const c = ctx4(), mus = c === CTX4.height ? [154, 155, 156] : [390, 400, 410], sig = c === CTX4.height ? [7, 8, 9] : [40, 50, 60];
  const w = [[rint(1, 4), rint(2, 6), rint(1, 4)], [rint(4, 8), rint(8, 14), rint(4, 8)], [rint(1, 4), rint(2, 6), rint(1, 4)]];
  const tot = sum(w.flat());
  return { c, mus, sig, w, tot, rowM: w.map(r => sum(r)), colM: [0, 1, 2].map(j => sum(w.map(r => r[j]))) };
}
// grid2 resampled until the total is 25, 40 or 50, so marginals are head-doable divisions (no-R track)
const c4_grid2 = () => { let g; do g = grid2(); while (![25, 40, 50].includes(g.tot)); return g; };
const gridTbl = g => tbl(['μ \\ σ', ...g.sig.map(String)], g.w.map((r, i) => [`<b>${g.mus[i]}</b>`, ...r.map(String)]));
const SEN = [[8, 64], [10, 25], [9, 81], [12, 36], [15, 25], [20, 100], [50, 100], [60, 36]];
const m4Orange = [
  cq(1, 'With two parameters, μ and σ, grid approximation evaluates the posterior on…', 'Every pair of a μ value and a σ value', ['Each μ value, then separately each σ value', 'Only the pairs where μ equals σ', 'Each observation paired with each μ value'],
    'The posterior is a joint distribution of both parameters.', 'The grid is the Cartesian product of the two value lists, so its size is (number of μ values) × (number of σ values).'),
  { d: 1, f: () => { const a = pick([100, 200, 300]), b = pick([100, 200, 50]);
    return NUM({ q: `A grid has ${a} values of μ and ${b} values of σ. How many posterior values must be computed?`, ans: a * b, h: 'One value for each (μ, σ) pair.', s: [`${a} × ${b}.`], e: `<b>${(a * b).toLocaleString('en-US')}</b>. With more parameters the grid explodes, which is why other methods are needed.` }); } },
  { d: 1, f: () => { const c = ctx4(), base = c === CTX4.height ? 150 : 400, st = c === CTX4.height ? 1 : 10, v = Array.from({ length: 5 }, () => base + st * rint(-6, 6)), m = sum(v) / 5;
    return NUM({ q: `Five observations of ${c.y} (${c.yu}): ${v.join(', ')}. With flat priors and lots of data, the posterior of μ centers near the sample mean. What is the sample mean?`, ans: m, tol: .05, fa: fr(m, 1),
      h: 'Add and divide by 5.', s: [`Sum = ${sum(v)}.`], e: `<b>${fr(m, 1)}</b>.` }); } },
  cq(2, 'Why is the log-likelihood summed over observations, instead of multiplying the densities?', 'Products of many small densities underflow to 0', ['Logs make the posterior approximately Normal', 'Bayes’ theorem requires sums, not products', 'Densities above 1 would overflow the product'],
    'Multiply 350 numbers around 0.05 and see what happens.', 'Working on the log scale turns the product into a sum and avoids numerical underflow. You exponentiate only at the end, after subtracting the maximum.'),
  { d: 2, f: () => { const g = c4_grid2(), i = rint(0, 2), v = g.rowM[i] / g.tot;
    return NUM({ q: `Unnormalized posterior on a 3 × 3 grid of ${g.c.y} parameters:${gridTbl(g)}What is the <b>marginal</b> posterior probability that μ = ${g.mus[i]}? Round to 2 decimals.`, ans: v, tol: .006,
      h: 'Marginalize σ: add the row, then divide by the total.', s: [`Row ${g.mus[i]}: ${g.w[i].join(' + ')} = ${g.rowM[i]}.`, `Total = ${g.tot}.`], e: `${g.rowM[i]} / ${g.tot} = <b>${f2(v)}</b>.` }); } },
  { d: 2, f: () => { const g = c4_grid2(), j = rint(0, 2), v = g.colM[j] / g.tot;
    return NUM({ q: `Unnormalized posterior on a 3 × 3 grid:${gridTbl(g)}What is the marginal posterior probability that σ = ${g.sig[j]}? Round to 2 decimals.`, ans: v, tol: .006,
      h: 'Marginalize μ: add the column, then divide by the total.', s: [`Column ${g.sig[j]}: ${g.w.map(r => r[j]).join(' + ')} = ${g.colM[j]}.`, `Total = ${g.tot}.`], e: `<b>${f2(v)}</b>.` }); } },
  cq(3, 'With a small sample, the marginal posterior of σ usually has…', 'A long right tail', ['A long left tail', 'An exactly Normal shape', 'A spike at the sample sd'],
    'σ cannot be negative, and few observations give little information about spread.', 'The posterior of a scale parameter is right-skewed with little data. A quadratic (Normal) approximation of it can then be poor; with more data it becomes Normal.'),
  { d: 3, f: () => { const [s, n] = pick(SEN), se = s / Math.sqrt(n);
    return NUM({ q: `Sample standard deviation s = ${s}, n = ${n} observations, flat priors. Approximately what is the posterior standard deviation of μ?`, ans: se,
      h: 'It matches the standard error of the mean: s / √n.', s: [`${s} / √${n} = ${s} / ${Math.sqrt(n)}.`], e: `<b>${fr(se)}</b>. Quadrupling n halves the uncertainty in μ.` }); } },
];
const m4rOrange = [
  { d: 1, f: () => { const a = pick([10, 20, 50]), b = pick([5, 10, 20]);
    return NUM({ q: 'Complete the code: what does the last line print?', v: code(`mu_list    <- seq(150, 160, length.out = ${a})`, `sigma_list <- seq(7, 9, length.out = ${b})`, '# TODO: post, a data frame with one row per (mu, sigma) combination', 'nrow(post)'), ans: a * b,
      h: 'The grid pairs every μ with every σ.', s: ['expand.grid(mu = ..., sigma = ...).', SOL(`mu_list    <- seq(150, 160, length.out = ${a})`, `sigma_list <- seq(7, 9, length.out = ${b})`, 'post <- expand.grid(mu = mu_list, sigma = sigma_list)', 'nrow(post)')], e: `<b>${a * b}</b> rows: grids grow multiplicatively with each parameter.` }); } },
  { d: 2, f: () => { const mu = pick([154, 155, 156]), sg = pick([6, 7, 8]), y = Array.from({ length: 4 }, () => mu + rint(-9, 9)), LL = sum(y.map(v => r4ldn(v, mu, sg)));
    return NUM({ q: `Complete the code: the log-likelihood of all four heights at one grid point (μ = ${mu}, σ = ${sg}). Round to 2 decimals.`, v: code(`y <- c(${y.join(', ')})`, `mu <- ${mu}; sigma <- ${sg}`, '# TODO: LL, the log-likelihood of all of y', 'round(LL, 2)'), ans: LL, tol: .006, fa: f2(LL),
      h: 'Independent observations: the likelihood is a product, so the log-likelihood is a sum.', s: ['dnorm(..., log = TRUE), then add.', SOL(`y <- c(${y.join(', ')})`, `mu <- ${mu}; sigma <- ${sg}`, 'LL <- sum(dnorm(y, mu, sigma, log = TRUE))', 'round(LL, 2)')], e: `<b>${f2(LL)}</b>.` }); } },
  { d: 2, f: () => { const g = grid2(), i = rint(0, 2), v = g.rowM[i] / g.tot, pv = [0, 1, 2].flatMap(j => g.w.map(r => r[j])).join(', ');
    return NUM({ q: `Complete the code: the marginal posterior probability that μ = ${g.mus[i]}. Round to 2 decimals.`, v: code(`post <- expand.grid(mu = c(${g.mus.join(', ')}), sigma = c(${g.sig.join(', ')}))`, `post$prob <- c(${pv})   # unnormalized`, `# TODO: p_mu = Pr(mu = ${g.mus[i]}), summing over sigma and normalizing`, 'round(p_mu, 2)'), ans: v, tol: .006, fa: f2(v),
      h: 'Marginalizing = summing over the parameter you are not asking about.', s: [`Add the rows where mu == ${g.mus[i]}; divide by the total.`, SOL(`post <- expand.grid(mu = c(${g.mus.join(', ')}), sigma = c(${g.sig.join(', ')}))`, `post$prob <- c(${pv})`, `p_mu <- sum(post$prob[post$mu == ${g.mus[i]}]) / sum(post$prob)`, 'round(p_mu, 2)')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 3, f: () => { const k = pick([1.2, 2.3, 0.7]), lp = [+(-1000 - k).toFixed(1), -1000, +(-1000 - k / 2 - .4).toFixed(1)], v = Math.exp(lp[0] + 1000);
    return NUM({ q: 'exp(lp) underflows to 0 for these log-posterior values. Complete the code so that the largest relative value is exactly 1. What is the first value? Round to 2 decimals.', v: code(`lp <- c(${lp.join(', ')})`, '# TODO: rel, the relative posterior values, computed without underflow', 'round(rel[1], 2)'), ans: v, tol: .006, fa: f2(v),
      h: 'Shifting log values by a constant only rescales the posterior.', s: ['Subtract max(lp) before exponentiating.', SOL(`lp <- c(${lp.join(', ')})`, 'rel <- exp(lp - max(lp))', 'round(rel[1], 2)')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 3, f: () => { const mus = [154, 155, 156], sgs = [7, 8, 9], y = Array.from({ length: 5 }, () => 155 + rint(-10, 10)), i = rint(0, 2), LL = [];
    sgs.forEach(s => mus.forEach(m => LL.push(sum(y.map(v => r4ldn(v, m, s)))))); const mx = Math.max(...LL), w = LL.map(l => Math.exp(l - mx)), pm = sum(w.filter((_, k) => k % 3 === i)) / sum(w);
    return NUM({ q: `Write the whole grid approximation yourself. Heights y = (${y.join(', ')}); μ ∈ {154, 155, 156}, σ ∈ {7, 8, 9}; flat priors. What is the marginal posterior Pr(μ = ${mus[i]})? Round to 2 decimals.`, ans: pm, tol: .006, fa: f2(pm),
      h: 'Grid → log-likelihood per row → exponentiate safely → normalize → sum over σ.', s: ['expand.grid for the grid; sapply over its rows for the log-likelihood.', SOL(`y <- c(${y.join(', ')})`, 'post <- expand.grid(mu = c(154, 155, 156), sigma = c(7, 8, 9))', 'post$LL <- sapply(1:nrow(post), function(i) sum(dnorm(y, post$mu[i], post$sigma[i], log = TRUE)))', 'post$prob <- exp(post$LL - max(post$LL)); post$prob <- post$prob / sum(post$prob)', `round(sum(post$prob[post$mu == ${mus[i]}]), 2)`)], e: `<b>${f2(pm)}</b>.` }); } },
  { d: 3, f: () => { const g = grid2(), i = rint(0, 2), pr = [0, 1, 2].flatMap(j => g.w.map(r => r[j])).map(v => +(v / g.tot).toFixed(3)), mx = [0, 1, 2].map(m => Math.max(pr[m], pr[m + 3], pr[m + 6])), v = pr[i] + pr[i + 3] + pr[i + 6];
    return NUM({ q: `This line should print the marginal posterior of μ, but the numbers do not even add to 1. Fix it. What is the marginal Pr(μ = ${g.mus[i]})? Round to 3 decimals.`, v: code(`post <- expand.grid(mu = c(${g.mus.join(', ')}), sigma = c(${g.sig.join(', ')}))`, `post$prob <- c(${pr.join(', ')})   # normalized`, 'tapply(post$prob, post$mu, max)', `#> ${mx.map(x => fr(x, 3)).join('  ')}`), ans: v, tol: .0011, fa: f3(v),
      h: 'Marginalizing adds probability over the other parameter.', s: ['Replace max by sum.', SOL(`post <- expand.grid(mu = c(${g.mus.join(', ')}), sigma = c(${g.sig.join(', ')}))`, `post$prob <- c(${pr.join(', ')})`, 'tapply(post$prob, post$mu, sum)')], e: `<b>${f3(v)}</b>.` }); } },
  { d: 2, f: () => RMC({ q: 'Which expression gives the log-likelihood of all heights for row i of the grid?', a: 'sum(dnorm(d$height, post$mu[i], post$sigma[i], log = TRUE))', x: ['prod(dnorm(d$height, post$mu[i], post$sigma[i], log = TRUE))', 'sum(dnorm(d$height, post$mu[i], post$sigma[i]))', 'sum(dnorm(d$height, post$mu, post$sigma, log = TRUE))'],
      h: 'On the log scale, independent observations are added.', e: 'Sum of log densities = log of the product of densities.' }) },
  { d: 2, f: () => RMC({ q: 'Which line combines the log-likelihood with the two priors, on the log scale?', a: 'post$prod <- post$LL + dnorm(post$mu, 178, 20, TRUE) + dunif(post$sigma, 0, 50, TRUE)', x: ['post$prod <- post$LL * dnorm(post$mu, 178, 20) * dunif(post$sigma, 0, 50)', 'post$prod <- post$LL + dnorm(post$mu, 178, 20) + dunif(post$sigma, 0, 50)', 'post$prod <- post$LL + dnorm(post$mu, 178, 20, TRUE) * dunif(post$sigma, 0, 50, TRUE)'],
      h: 'Logs of a product are a sum, and every term must be a log.', e: 'Likelihood × prior × prior becomes log-likelihood + log-prior + log-prior.' }) },
  { d: 2, f: () => { const q = [rint(10, 30), rint(30, 50)].map(v => v / 100); q.push(+(1 - q[0] - q[1]).toFixed(2)); const a = q[0] + q[1];
    return NUM({ q: 'A log-log demand model fitted on a grid, with data you do not have. From this output, what is the posterior probability that the elasticity is −2 or below? Round to 2 decimals.', v: code('tapply(post$prob, post$eps, sum)        # marginal posterior of the elasticity', '#>  -2.5    -2  -1.5', `#>  ${q.map(x => fx(x, 2)).join('  ')}`), ans: a, tol: .006, fa: f2(a),
      h: 'The output is already a marginal distribution.', s: ['Add the probabilities of ε = −2.5 and ε = −2.', SOL(`marg <- c(${q.join(', ')})          # eps = -2.5, -2, -1.5`, 'round(sum(marg[1:2]), 2)')], e: `<b>${f2(a)}</b>.` }); } },
];

// ---------- Green · 4.3 Laplace (quadratic) approximation ----------
const VCOV = [[.16, .09], [.09, .04], [.25, .16], [.04, .09], [.16, .25]];
const vcBox = (V, names) => tbl(['', ...names], [[`<b>${names[0]}</b>`, fr(V[0][0], 4), fr(V[0][1], 4)], [`<b>${names[1]}</b>`, fr(V[1][0], 4), fr(V[1][1], 4)]]);
function vcRand() {
  const [v1, v2] = pick(VCOV), s1 = Math.sqrt(v1), s2 = Math.sqrt(v2), r = pick([-.3, -.2, .1, .2, .4]), cv = +(r * s1 * s2).toFixed(4);
  return { V: [[v1, cv], [cv, v2]], s1, s2, r: cv / (s1 * s2) };
}
const m4Green = [
  cq(1, 'The Laplace (quadratic) approximation represents the posterior as…', 'A Normal centered at the posterior mode', ['A Normal centered at the posterior mean', 'A grid of values around the posterior mode', 'A histogram of draws from the posterior'],
    'Two numbers per parameter describe it: a center and a spread.', 'Find the mode (MAP) by optimization, then use the curvature at the mode to set the standard deviations and correlations of a Normal.'),
  cq(1, 'Why “quadratic”?', 'The log of a Normal density is a parabola', ['It fits a second-degree polynomial regression', 'It squares the residuals to measure fit', 'It needs two parameters, a mean and an sd'],
    'Take the log of exp(−(x − μ)²/(2σ²)).', 'log Normal = constant − (x − μ)²/(2σ²): a parabola. The approximation fits a parabola to the log-posterior at its peak.'),
  { d: 1, f: () => { const v = pick([.16, .09, .25, .04, 1.44, .36]);
    return NUM({ q: `The variance-covariance matrix of the posterior has ${fr(v, 2)} on the diagonal for μ. What is the posterior standard deviation of μ?`, ans: Math.sqrt(v), tol: .006,
      h: 'The diagonal holds variances. Take the square root.', s: [`√${fr(v, 2)}.`], e: `<b>${f2(Math.sqrt(v))}</b>.` }); } },
  { d: 2, f: () => { const { V, s1, s2, r } = vcRand();
    return NUM({ q: `Variance-covariance matrix of (α, β):${vcBox(V, ['α', 'β'])}What is the posterior correlation between α and β? Round to 2 decimals.`, ans: r, tol: .006,
      h: 'Correlation = covariance / (sd<sub>α</sub> × sd<sub>β</sub>).', s: [`sd<sub>α</sub> = ${fr(s1)}, sd<sub>β</sub> = ${fr(s2)}.`, `${fr(V[0][1], 4)} / (${fr(s1)} × ${fr(s2)}).`], e: `<b>${f2(r)}</b>.` }); } },
  { d: 2, f: () => { const c = ctx4(), m = c === CTX4.height ? pick([154.6, 155.1, 153.9]) : pick([412.5, 398.4]), s = c === CTX4.height ? pick([.41, .38, .27]) : pick([4.2, 3.6]), hi = m + 2 * s;
    return NUM({ q: `Laplace approximation for the average ${c.y}: mode ${m}, sd ${s}. Using mode ± 2 sd, what is the upper end of the ~95% interval? Round to 2 decimals.`, ans: hi, tol: .006,
      h: 'Add two standard deviations to the mode.', s: [`${m} + 2 × ${s}.`], e: `<b>${f2(hi)}</b>.` }); } },
  cq(2, 'When is the Laplace approximation most likely to be poor?', 'When the posterior is skewed', ['When the sample is very large', 'When the prior is flat and wide', 'When the model has one parameter'],
    'The approximation is symmetric by construction.', 'A Normal cannot represent skew. Scale parameters with little data and parameters near a boundary (like 0) are the usual failures.'),
  tq(3, 'A very narrow prior that pins μ far from the sample mean makes the posterior of σ move <b>up</b>.', true,
    'If μ cannot move, how does the model explain observations far from it?', 'True. With μ stuck away from the data, the observations sit far from μ and the model must increase σ to explain them. Parameters interact in the joint posterior.'),
  { d: 3, f: () => { const s = pick([8, 10, 6, 5]), sm = pick([.1, .5, 1, 2]), n = Math.round((s / sm) ** 2);
    return NUM({ q: `A Normal prior on μ with sd ${sm} is equivalent to having already seen n observations, where sd<sub>prior</sub> = σ / √n. If σ = ${s}, how many prior observations is that?`, ans: n,
      h: 'Solve σ / √n = sd<sub>prior</sub> for n.', s: [`√n = ${s} / ${sm} = ${fr(s / sm)}.`, `n = ${fr(s / sm)}².`], e: `<b>${n.toLocaleString('en-US')}</b> pseudo-observations. Prior strength is easier to judge in these units.` }); } },
];
const m4rGreen = [
  { d: 1, f: () => { const { V, s1 } = vcRand(), vv = [V[0][0], V[1][0], V[0][1], V[1][1]].map(v => fr(v, 4)).join(', ');
    return NUM({ q: 'V is the posterior variance-covariance matrix of (α, β). Complete the code: what is the posterior sd of α? Round to 2 decimals.', v: code(`V <- matrix(c(${vv}), nrow = 2)`, '# TODO: sds, the posterior sds of both parameters', 'round(sds[1], 2)'), ans: s1, tol: .006, fa: f2(s1),
      h: 'Variances sit on the diagonal.', s: ['sqrt() of diag(V).', SOL(`V <- matrix(c(${vv}), nrow = 2)`, 'sds <- sqrt(diag(V))', 'round(sds[1], 2)')], e: `<b>${f2(s1)}</b>.` }); } },
  { d: 2, f: () => { const { V, r } = vcRand(), vv = [V[0][0], V[1][0], V[0][1], V[1][1]].map(v => fr(v, 4)).join(', ');
    return NUM({ q: 'V is the posterior variance-covariance matrix of (α, β). Complete the code: what is the posterior correlation of α and β? Round to 2 decimals.', v: code(`V <- matrix(c(${vv}), nrow = 2)`, '# TODO: r, the posterior correlation between the two parameters', 'round(r, 2)'), ans: r, tol: .006, fa: f2(r),
      h: 'Correlation = covariance / (sd₁ × sd₂).', s: ['cov2cor(V) does it for the whole matrix.', SOL(`V <- matrix(c(${vv}), nrow = 2)`, 'r <- cov2cor(V)[1, 2]', 'round(r, 2)')], e: `<b>${f2(r)}</b>.` }); } },
  { d: 2, f: () => { const h1 = pick([4, 16, 25]), h2 = pick([25, 44.4, 100, 400]), s = 1 / Math.sqrt(h2);
    return NUM({ q: 'H is the Hessian of the negative log-posterior at the mode of a log-log demand model (intercept, elasticity). Complete the code: what is the posterior sd of the elasticity? Round to 2 decimals.', v: code(`H <- matrix(c(${h1}, 0, 0, ${h2}), nrow = 2)`, '# TODO: V, the covariance matrix of the Laplace approximation', '# TODO: sd_eps, the sd of the second parameter', 'round(sd_eps, 2)'), ans: s, tol: .006, fa: f2(s),
      h: 'Curvature and variance are inverses of each other.', s: ['V <- solve(H); then the square root of its second diagonal entry.', SOL(`H <- matrix(c(${h1}, 0, 0, ${h2}), nrow = 2)`, 'V <- solve(H)', 'sd_eps <- sqrt(diag(V))[2]', 'round(sd_eps, 2)')], e: `<b>${f2(s)}</b>.` }); } },
  { d: 3, f: () => { const m = -rint(11, 18) / 10, s = pick([.2, .3, .4]), p = pnorm5((-1 - m) / s);
    return NUM({ q: `The Laplace posterior of a SKU’s elasticity is Normal(${m}, ${s}). A price cut raises revenue only if ε < −1. Write the R line for Pr(ε < −1). Round to 2 decimals.`, ans: p, tol: .006, fa: f2(p),
      h: 'A lower-tail Normal probability.', s: ['pnorm(q, mean, sd) gives Pr(X ≤ q).', SOL(`round(pnorm(-1, ${m}, ${s}), 2)`)], e: `<b>${f2(p)}</b>.` }); } },
  { d: 3, f: () => { const m = -rint(12, 22) / 10, v = pick([.01, .04, .09]), s = Math.sqrt(v), lo = m - 1.96 * s, wl = m - 1.96 * v, wh = m + 1.96 * v;
    return NUM({ q: 'This code should print a 95% interval for the elasticity from its Laplace approximation, but the interval is far too narrow. Fix it. What is the correct lower end? Round to 2 decimals.', v: code(`m <- ${m}; v <- ${v}        # posterior mean and VARIANCE of the elasticity`, 'm + c(-1.96, 1.96) * v', `#> ${fx(wl, 4)} ${fx(wh, 4)}`), ans: lo, tol: .006, fa: f2(lo),
      h: 'An interval is built from a standard deviation.', s: ['Use sqrt(v).', SOL(`m <- ${m}; v <- ${v}`, 'round(m + c(-1.96, 1.96) * sqrt(v), 2)')], e: `<b>${f2(lo)}</b>.` }); } },
  { d: 3, f: () => { const v1 = pick([4, 9, 16]), v2 = pick([.04, .09, .25]), c = pick([-.36, -.24, .3, .12]), r = c / Math.sqrt(v1 * v2);
    return NUM({ q: 'A margin model was fitted with optim (intercept, slope) on data you do not have. From this printed covariance matrix, what is the posterior correlation of intercept and slope? Round to 2 decimals.', v: code('solve(fit$hessian)', '#>        [,1]   [,2]', `#> [1,]   ${v1}   ${c}`, `#> [2,]  ${c}   ${v2}`), ans: r, tol: .006, fa: f2(r),
      h: 'Correlation = covariance / (sd₁ × sd₂).', s: [`sd₁ = √${v1}, sd₂ = √${v2}.`, SOL(`V <- matrix(c(${v1}, ${c}, ${c}, ${v2}), nrow = 2)`, 'round(cov2cor(V)[1, 2], 2)')], e: `<b>${f2(r)}</b>. Centering the predictor would bring it close to 0.` }); } },
  { d: 2, f: () => { const m = rint(40, 70) * 10, s = pick([30, 40, 50]), q = m + 1.281552 * s;
    return NUM({ q: 'Newsvendor stocking from a Normal predictive forecast of next week’s demand. Complete the code: what stock covers 90% of predicted demand? Round to 1 decimal.', v: code(`mu <- ${m}; sd <- ${s}            # predictive mean and sd`, '# TODO: stock, the 90% quantile of predicted demand', 'round(stock, 1)'), ans: q, tol: .06, fa: f1e(q),
      h: 'Stock covering 90% of demand is a quantile of the predictive distribution.', s: ['qnorm(0.9, mu, sd).', SOL(`mu <- ${m}; sd <- ${s}`, 'stock <- qnorm(0.9, mu, sd)', 'round(stock, 1)')], e: `<b>${f1e(q)}</b> units.` }); } },
  { d: 1, f: () => RMC({ q: 'Which function returns the variance-covariance matrix of a fitted model <code>m</code>?', a: 'vcov(m)', x: ['cov(m)', 'var(m)', 'diag(m)'],
      h: 'The generic function is named after the matrix.', e: '<code>vcov()</code> works for lm, glm and most Bayesian fits that use a Laplace approximation.' }) },
  { d: 3, f: () => RMC({ q: '<code>fit &lt;- optim(start, neg_log_post, hessian = TRUE)</code>. Which line gives the variance-covariance matrix of the Laplace approximation?', a: 'solve(fit$hessian)', x: ['sqrt(fit$hessian)', 'diag(solve(fit$hessian))', '-solve(fit$hessian)'],
      h: 'The curvature of the negative log-posterior is the inverse of the variance.', e: 'The inverse of the Hessian at the mode is the covariance matrix. Packages that fit “quadratic approximation” models do exactly this.' }) },
];

// ---------- Blue · 4.4 Simple linear regression and prior predictive checks ----------
const muAt = (L, x) => L.a + L.b * (x - L.xbar);
const m4Blue = [
  cq(1, 'In μ<sub>i</sub> = α + β(x<sub>i</sub> − x̄), with the predictor centered, α is…', 'The expected outcome at the average x', ['The expected outcome when x is 0', 'The change in the outcome per unit of x', 'The expected outcome at the smallest x'],
    'Plug x<sub>i</sub> = x̄ into the equation.', 'Centering makes the intercept interpretable: it is the mean outcome at the average predictor value, so a sensible prior is easy to set.'),
  { d: 1, f: () => { const c = ctx4(), L = lineFit(c), x = pick(L.xs), v = muAt(L, x);
    return NUM({ q: `μ = α + β(${c.x} − x̄), with α = ${L.a}, β = ${L.b}, x̄ = ${L.xbar} ${c.xu}. What is the expected ${c.y} at ${c.x} = ${x}?`, ans: v, tol: .05, fa: fr(v, 1),
      h: 'Center the predictor first, then multiply by β.', s: [`${x} − ${L.xbar} = ${x - L.xbar}.`, `${L.a} + ${L.b} × ${x - L.xbar}.`], e: `<b>${fr(v, 1)}</b> ${c.yu}.` }); } },
  { d: 2, f: () => { const c = ctx4(), [sb, W, r] = c === CTX4.height ? [pick([10, 5]), 30, '30 to 60 kg'] : [pick([50, 20]), 6, 'R$ 8 to R$ 14'];
    return NUM({ q: `Prior β ~ Normal(0, ${sb}) for the slope of ${c.y} on ${c.x}. The observed ${c.x} ranges over ${r}. For a prior line with β at +2 sd, how much does expected ${c.y} change across that range (${c.yu})?`, ans: 2 * sb * W,
      h: 'Change = β × width of the range.', s: [`β = 2 × ${sb} = ${2 * sb}.`, `${2 * sb} × ${W}.`], e: `<b>${2 * sb * W}</b> ${c.yu}. A prior predictive check shows such lines are absurd, so the prior should be tighter or sign-constrained.` }); } },
  cq(2, 'Why give the height-on-weight slope a Log-Normal prior?', 'It keeps β positive', ['It centers β at zero', 'It keeps β negative', 'It makes β symmetric'],
    'What values can a Log-Normal take?', 'Log-Normal(0, 1) has all its mass above 0. For sales on price, the same idea applies with the sign flipped: β = −exp(…) keeps the demand curve downward-sloping.'),
  tq(2, 'A prior predictive check compares simulated lines with the observed data, to tune the prior until it fits.', false,
    'What information is used to simulate prior lines?', 'False. It uses only the priors and background knowledge (e.g. no negative heights, nobody above 272 cm). Tuning priors to the observed data counts the data twice.'),
  { d: 3, f: () => { const [m, s] = pick([[0, 1], [-1, 1], [0, .5], [1, .5]]), v = Math.exp(m + s * s / 2), md = Math.exp(m);
    if (Math.random() < .5) return MC({ q: `β ~ Log-Normal(${m}, ${s}), whose median is exp(${m})${m === 0 ? ' = 1' : ''}. How does the prior <b>mean</b> of β compare with that median?`, a: 'The mean is above the median', x: ['The mean equals the median', 'The mean is below the median', 'It depends on the first parameter'],
      h: 'A Log-Normal has a long right tail.', s: ['A long tail pulls the mean toward it; the median does not care how far the tail reaches.'], e: `<b>The mean is above the median</b>: mean = exp(m + s²/2) = ${f2(v)} vs median exp(m) = ${f2(md)}, with m and s the mean and sd of log β. The right tail pulls the mean up.` });
    const v2 = Math.exp(m + 2 * s * s);
    return MC({ q: `β ~ Log-Normal(${m}, ${s}). You widen the prior to Log-Normal(${m}, ${2 * s}). What happens to the prior median and the prior mean of β?`, a: 'Median unchanged, mean rises', x: ['Mean unchanged, median rises', 'Both median and mean rise', 'Median and mean both fall'],
      h: 'Median = exp(m); mean = exp(m + s²/2), with m and s the mean and sd of log β.', s: ['Which of the two depends on s?'], e: `<b>Median unchanged, mean rises</b>: the median stays exp(${m}) = ${f2(md)}, while the mean goes from ${f2(v)} to ${f2(v2)}. A wider log scale stretches the right tail.` }); } },
  { d: 3, f: () => { const c = ctx4(), L = lineFit(c), a0 = L.a - L.b * L.xbar;
    return NUM({ q: `Centered fit: μ = ${L.a} + ${L.b}(${c.x} − ${L.xbar}). Rewrite it uncentered as μ = a + β × ${c.x}. What is a?`, ans: a0, tol: .05, fa: fr(a0, 1),
      h: 'Expand: α + βx − βx̄.', s: [`a = α − β x̄ = ${L.a} − (${L.b} × ${L.xbar}).`], e: `<b>${fr(a0, 1)}</b>. It is the expected ${c.y} at ${c.x} = 0, usually far outside the data and hard to set a prior for.` }); } },
  cq(3, 'Sales on price: β ~ Normal(0, 50) puts half of the prior lines on an <b>upward</b> sloping demand. Which prior fixes this while staying weakly informative?', 'β = −b, with b ~ Log-Normal(log(30), 0.5)', ['β = b, with b ~ Log-Normal(log(30), 0.5)', 'β = −b, with b ~ Normal(log(30), 50)', 'β = −b, with b ~ Uniform(−50, 50)'],
    'You want negative values only, with a typical size and some spread.', 'Reflecting a Log-Normal gives only negative slopes, centered around −30 units per R$ with room for −15 or −60.'),
];
const m4rBlue = [
  { d: 1, f: () => { const c = ctx4(), L = lineFit(c), x = pick(L.xs), v = muAt(L, x);
    return NUM({ q: `Centered model for ${c.y}: μ = a + b(${c.x} − x̄). Complete the code: what is the expected ${c.y} at ${c.x} = ${x}? Round to 1 decimal.`, v: code(`a <- ${L.a}; b <- ${L.b}; xbar <- ${L.xbar}`, `x_new <- ${x}`, '# TODO: mu, the expected outcome at x_new', 'round(mu, 1)'), ans: v, tol: .06, fa: fr(v, 1),
      h: 'The model was fitted on the centered predictor.', s: ['Center x_new, multiply by b, add a.', SOL(`a <- ${L.a}; b <- ${L.b}; xbar <- ${L.xbar}`, `x_new <- ${x}`, 'mu <- a + b * (x_new - xbar)', 'round(mu, 1)')], e: `<b>${fr(v, 1)}</b> ${c.yu}.` }); } },
  { d: 2, f: () => { const c = ctx4(), L = lineFit(c), a0 = L.a - L.b * L.xbar;
    return NUM({ q: `Centered fit for ${c.y}: μ = a + b(${c.x} − x̄). Complete the code: what is the intercept a0 of the same line written as μ = a0 + b × ${c.x}? Round to 1 decimal.`, v: code(`a <- ${L.a}; b <- ${L.b}; xbar <- ${L.xbar}`, '# TODO: a0, the uncentered intercept', 'round(a0, 1)'), ans: a0, tol: .06, fa: fr(a0, 1),
      h: 'Expand a + b(x − x̄).', s: ['a0 = a − b × x̄.', SOL(`a <- ${L.a}; b <- ${L.b}; xbar <- ${L.xbar}`, 'a0 <- a - b * xbar', 'round(a0, 1)')], e: `<b>${fr(a0, 1)}</b>: the expected ${c.y} at ${c.x} = 0, usually far outside the data and hard to give a prior.` }); } },
  { d: 2, f: () => { const [m, s] = pick([[0, 1], [-1, 1], [0, .5], [1, .5]]), v = Math.exp(m + s * s / 2);
    return NUM({ q: `Slope prior b ~ Log-Normal(${m}, ${s}). Complete the code without simulating: what is the prior <b>mean</b> of b? Round to 2 decimals.`, v: code(`meanlog <- ${m}; sdlog <- ${s}`, '# TODO: b_mean, the prior mean of b (not its median)', 'round(b_mean, 2)'), ans: v, tol: .006, fa: f2(v),
      h: 'The median of a Log-Normal is exp(meanlog); the mean is larger.', s: ['mean = exp(meanlog + sdlog² / 2).', SOL(`meanlog <- ${m}; sdlog <- ${s}`, 'b_mean <- exp(meanlog + sdlog^2 / 2)', 'round(b_mean, 2)')], e: `<b>${f2(v)}</b>, above the median ${f2(Math.exp(m))} because of the right tail.` }); } },
  { d: 2, f: () => { const s = pick([20, 30, 50]), W = pick([4, 6, 10]), K = pick([200, 300]), p = 2 * (1 - pnorm5(K / (W * s)));
    return NUM({ q: `Prior predictive check: β ~ Normal(0, ${s}) units per R$ for weekly sales on price, and prices span R$ ${W}. Write R code, without simulating, for the prior share of slopes that change sales by more than ${K} units across that range (|β| × ${W} > ${K}). Round to 3 decimals.`, ans: p, tol: .0015, fa: f3(p),
      h: 'Turn the condition into |β| > threshold, then use both Normal tails.', s: [`|β| > ${K} / ${W} = ${fr(K / W, 2)}.`, SOL(`thr <- ${K} / ${W}`, `round(2 * pnorm(thr, 0, ${s}, lower.tail = FALSE), 3)`)], e: `<b>${f3(p)}</b>. ${p > .2 ? 'The prior allows many absurd demand curves.' : 'Most prior lines are plausible.'}` }); } },
  { d: 3, f: () => { const a = pick([420, 380, 450]), b = pick([-35, -30, -40]), xb = pick([10, 12]), x = xb + pick([-2, -1, 1, 2]), right = a + b * (x - xb), wrong = a + b * x;
    return NUM({ q: 'The model was fitted with a centered price, but this prediction comes out absurdly low. Fix it. What are the expected weekly sales at this price?', v: code(`a <- ${a}; b <- ${b}; xbar <- ${xb}    # fit: mu = a + b * (price - xbar)`, `price <- ${x}`, 'a + b * price', `#> ${wrong}`), ans: right,
      h: 'A prediction must use the predictor exactly as it entered the fit.', s: ['Center the price.', SOL(`a <- ${a}; b <- ${b}; xbar <- ${xb}`, `price <- ${x}`, 'a + b * (price - xbar)')], e: `<b>${right}</b> units. a is the level at the average price, not at price 0.` }); } },
  { d: 3, f: () => { const e = -pick([1.2, 1.5, 1.8, 2.2]), a = pick([5.9, 6.2, 6.8]), ch = (Math.pow(1.1, e) - 1) * 100;
    return NUM({ q: 'A log-log demand model fitted on data you do not have. Using these coefficients, by what % does quantity change after a 10% price increase? Round to 1 decimal (negative for a drop).', v: code('m <- lm(log(q) ~ log(p), data = sku_weeks)', 'coef(m)', '#> (Intercept)      log(p)', `#>        ${a}       ${e}`), ans: ch, tol: .06, fa: fx(ch, 1),
      h: 'In a log-log model Q scales with P<sup>ε</sup>, and the slope on log(p) is ε.', s: ['Quantity factor = 1.1<sup>ε</sup>.', SOL(`eps <- ${e}`, 'round(100 * (1.1^eps - 1), 1)')], e: `<b>${fx(ch, 1)}%</b>. The shortcut ε × 10% = ${fx(e * 10, 1)}% is close but not exact.` }); } },
  { d: 3, f: () => { const a = rint(200, 400), b = rint(2, 6), w = rint(60, 80), mo = rint(2, 12), me = rint(-40, 60);
    return NUM({ q: `Weekly sales with a trend and month effects (January is the baseline), fitted on data you do not have. What is the forecast for week ${w}, which falls in month ${mo}?`, v: code('m <- lm(sales ~ week + factor(month), data = store_weeks)', `coef(m)[c("(Intercept)", "week", "factor(month)${mo}")]`, `#> ${a}  ${b}  ${me}`), ans: a + b * w + me,
      h: 'Intercept + slope × week + the effect of that month.', s: [`${a} + ${b} × ${w} + (${me}).`, SOL(`a <- ${a}; b <- ${b}; m${mo} <- ${me}`, `a + b * ${w} + m${mo}`)], e: `<b>${a + b * w + me}</b> units.` }); } },
  { d: 1, f: () => RMC({ q: 'Which line centers the predictor?', a: 'd$weight_c <- d$weight - mean(d$weight)', x: ['d$weight_c <- d$weight / mean(d$weight)', 'd$weight_c <- mean(d$weight) - sd(d$weight)', 'd$weight_c <- d$weight - median(d$height)'],
      h: 'Subtract the average from each value.', e: 'Centered values average 0, so the intercept becomes the mean outcome at the average predictor.' }) },
  { d: 3, f: () => RMC({ q: 'a and b hold 100 draws from the priors. Which loop draws the <b>prior predictive</b> regression lines?', a: 'for (i in 1:100) curve(a[i] + b[i] * (x - xbar), add = TRUE)', x: ['for (i in 1:100) curve(post$a[i] + post$b[i] * (x - xbar), add = TRUE)', 'for (i in 1:100) curve(a[i] + b[i] * x, add = TRUE)', 'for (i in 1:100) curve(a[1] + b[1] * (x - xbar), add = TRUE)'],
      h: 'Use the prior draws, one line per draw.', e: 'One line per prior draw shows what the priors imply before the data. Posterior draws (<code>post</code>) would be a posterior check, dropping the centering changes what a means, and a[1], b[1] repeats one line 100 times.' }) },
  { d: 1, f: () => RMC({ q: 'Which call estimates a constant price elasticity from weekly data?', a: 'lm(log(q) ~ log(p), data = d)', x: ['lm(log(q) ~ I(1/p), data = d)', 'lm(log(q) ~ p, data = d)', 'lm(log(p) ~ log(q), data = d)'],
      h: 'Elasticity is the slope of log quantity on log price.', e: 'In a log-log model the slope is the elasticity. <code>log(q) ~ p</code> gives a semi-elasticity.' }) },
];

// ---------- Purple · 4.4 Posterior predictions: mean vs observation ----------
const SDMU = [[.3, .04, 10], [.3, .02, 20], [.3, .08, 5], [.6, .08, 10], [.6, .04, 20], [3, 2, 2], [3, 4, 1]];
const m4Purple = [
  cq(1, 'At a given x, the prediction interval for a new observation y is wider than the credible interval for μ because…', 'It adds the residual spread σ', ['It uses fewer posterior samples', 'It ignores the uncertainty in α and β', 'It adds a wider prior on β'],
    'μ is the average; y scatters around it.', 'The credible interval for μ reflects uncertainty in α and β only. A new observation adds the noise y ~ Normal(μ, σ).'),
  { d: 1, f: () => { const c = ctx4(), L = lineFit(c), x = pick(L.xs), v = muAt(L, x);
    return NUM({ q: `Posterior means: α = ${L.a}, β = ${L.b}, x̄ = ${L.xbar}. What is the posterior mean of μ at ${c.x} = ${x}?`, ans: v, tol: .05, fa: fr(v, 1),
      h: 'μ is linear in α and β, so its mean is α̂ + β̂(x − x̄).', s: [`${L.a} + ${L.b} × ${x - L.xbar}.`], e: `<b>${fr(v, 1)}</b>.` }); } },
  { d: 2, f: () => { const [sa, sb, dx] = pick(SDMU), v = Math.sqrt(sa * sa + (sb * dx) ** 2);
    return NUM({ q: `Posterior sd(α) = ${sa}, sd(β) = ${sb}, and α, β are uncorrelated (the predictor is centered). What is the sd of μ at a point ${dx} units above x̄? Round to 2 decimals.`, ans: v, tol: .006,
      h: 'Var(μ) = Var(α) + (x − x̄)² Var(β).', s: [`${sa}² + (${dx} × ${sb})² = ${fr(sa * sa, 4)} + ${fr((sb * dx) ** 2, 4)}.`], e: `√${fr(v * v, 4)} = <b>${f2(v)}</b>.` }); } },
  { d: 2, f: () => { const [sm, sg] = pick([[.5, 5.1], [1, 5], [.4, 4.8], [5, 50], [8, 45]]), v = Math.sqrt(sm * sm + sg * sg), A = `Slightly above ${sg}`;
    return MC({ q: `At some x, sd of μ = ${sm} and σ = ${sg}. What is the sd of a new observation y?`, a: A, x: [`Slightly below ${sg}`, `Exactly equal to ${sg}`, `Exactly equal to ${fr(sm + sg, 2)}`],
      h: 'Variances add: Var(y) = Var(μ) + σ².', s: [`${sm}² = ${fr(sm * sm, 4)} is small next to ${sg}² = ${fr(sg * sg, 4)}.`], e: `<b>${A}</b>: ${fr(sm * sm, 4)} + ${fr(sg * sg, 4)} = ${fr(sm * sm + sg * sg, 4)}, so the sd is ${f2(v)}. σ dominates: most of the prediction uncertainty is noise, not parameter uncertainty. Adding the sds overstates it.` }); } },
  cq(2, 'Where is the credible band for μ narrowest?', 'At the mean of x', ['At the smallest x', 'At the largest x', 'Where y is largest'],
    'Look at Var(α) + (x − x̄)² Var(β).', 'The (x − x̄)² term is 0 at x̄ and grows on both sides, so the band has a bow-tie shape.'),
  tq(3, 'With enough data, the 95% prediction interval for new observations shrinks to almost zero width.', false,
    'Which part of the uncertainty does more data remove?', 'False. More data shrinks the uncertainty in α and β (the μ band), but σ is a property of the population. The prediction interval converges to about μ ± 2σ.'),
  { d: 3, f: () => { const c = ctx4(), h = c === CTX4.height, cut = h ? .85 : -30, bs = Array.from({ length: 10 }, () => h ? +(0.9 + (Math.random() - .5) * .16).toFixed(2) : -rint(25, 38)), k = bs.filter(b => h ? b > cut : b < cut).length;
    return NUM({ q: `10 posterior samples of β (${c.y} per ${c.xu}): ${bs.join(', ')}. Estimate Pr(β ${h ? '&gt;' : '&lt;'} ${cut}). Round to 1 decimal.`, ans: k / 10, tol: .001, fa: f1(k / 10),
      h: 'Count the samples that satisfy the condition and divide by 10.', s: [`${k} of 10.`], e: `<b>${f1(k / 10)}</b>. Any question about a parameter becomes counting samples.` }); } },
  cq(3, 'Why is μ at a given x a <b>distribution</b> and not a single number?', 'Each posterior draw of α and β is a new line', ['Each observed y differs from the fitted line', 'Each value of x is measured with some error', 'Each observation has its own residual sd σ'],
    'Picture 1,000 posterior lines through the scatter.', 'Pushing every posterior draw of (α, β) through μ = α + β(x − x̄) gives the posterior of μ at x. Its percentiles form the credible band.'),
];
const m4rPurple = [
  { d: 1, f: () => { const L = lineFit(CTX4.height), x = pick([50, 55, 40]), a = Array.from({ length: 4 }, () => +(L.a + (Math.random() - .5)).toFixed(1)), b = Array.from({ length: 4 }, () => +(L.b + (Math.random() - .5) * .2).toFixed(2)), m = sum(a.map((v, i) => v + b[i] * (x - L.xbar))) / 4;
    return NUM({ q: `Four posterior draws of a height model. Complete the code: what is the posterior mean of μ at weight ${x}? Round to 2 decimals.`, v: code(`a <- c(${a.join(', ')})    # posterior draws of the intercept`, `b <- c(${b.join(', ')})    # posterior draws of the slope`, `xbar <- ${L.xbar}`, `# TODO: mu_x, one value of mu at weight ${x} per posterior draw`, 'round(mean(mu_x), 2)'), ans: m, tol: .006, fa: f2(m),
      h: 'Push every draw through the linear model.', s: [`mu_x <- a + b * (${x} - xbar), element by element.`, SOL(`a <- c(${a.join(', ')})`, `b <- c(${b.join(', ')})`, `xbar <- ${L.xbar}`, `mu_x <- a + b * (${x} - xbar)`, 'round(mean(mu_x), 2)')], e: `<b>${f2(m)}</b>. Keeping one μ per draw keeps the uncertainty for intervals.` }); } },
  { d: 2, f: () => { const [sm, sg] = pick([[.5, 5.1], [1, 5], [.4, 4.8], [5, 50], [8, 45]]), v = Math.sqrt(sm * sm + sg * sg);
    return NUM({ q: 'At some x, the posterior sd of μ and the residual sd σ are known. Complete the code: what is the sd of a new observation there? Round to 2 decimals.', v: code(`sd_mu <- ${sm}; sigma <- ${sg}`, '# TODO: sd_y, the sd of a new observation at this x', 'round(sd_y, 2)'), ans: v, tol: .006, fa: f2(v),
      h: 'A new observation adds the noise σ around an uncertain μ.', s: ['Var(y) = Var(μ) + σ².', SOL(`sd_mu <- ${sm}; sigma <- ${sg}`, 'sd_y <- sqrt(sd_mu^2 + sigma^2)', 'round(sd_y, 2)')], e: `<b>${f2(v)}</b>. σ dominates: most prediction uncertainty is noise, not parameter uncertainty.` }); } },
  { d: 1, f: () => { const bs = Array.from({ length: 8 }, () => -rint(24, 38)), k = bs.filter(b => b < -30).length;
    return NUM({ q: 'Eight posterior draws of the price slope. Complete the code: what is the posterior probability that the slope is below −30?', v: code(`b <- c(${bs.join(', ')})`, '# TODO: p, the share of draws below -30', 'p'), ans: k / 8, tol: .001, fa: fr(k / 8, 3),
      h: 'Questions about a parameter become counting draws.', s: ['mean() of a logical vector is the share of TRUE.', SOL(`b <- c(${bs.join(', ')})`, 'p <- mean(b < -30)', 'p')], e: `<b>${fr(k / 8, 3)}</b>.` }); } },
  { d: 2, f: () => { const [sa, sb, dx] = pick(SDMU), v = Math.sqrt(sa * sa + (sb * dx) ** 2);
    return NUM({ q: `Write it yourself in R. Posterior sd(α) = ${sa}, sd(β) = ${sb}, uncorrelated (centered predictor). What is the sd of μ at a point ${dx} units above x̄? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'μ = α + β(x − x̄) is a weighted sum of two independent quantities.', s: ['Var(μ) = Var(α) + (x − x̄)² Var(β).', SOL(`sa <- ${sa}; sb <- ${sb}; dx <- ${dx}`, 'round(sqrt(sa^2 + (dx * sb)^2), 2)')], e: `<b>${f2(v)}</b>. The band for μ widens away from x̄.` }); } },
  { d: 3, f: () => { const [lg, sg] = pick(x4Sig); if (Math.random() < .5) { const sp = pick([3, 4.5, 6, 7, 10]), p = pnorm5(sp / sg);
      return NUM({ q: `${lg} margins are about Normal(spread, ${sg}). Write R code for the win probability of a team favored by ${sp} points. Round to 2 decimals.`, ans: p, tol: .006, fa: f2(p),
        h: 'A win is a margin above 0.', s: ['Pr(margin > 0) = Φ(spread / σ).', SOL(`round(pnorm(${sp} / ${sg}), 2)`)], e: `<b>${f2(p)}</b>. Φ = standard Normal CDF, spread = expected margin, σ = sd of margins.` }); }
    const [p, z] = pick(x4Q), sp = sg * z;
    return NUM({ q: `${lg} margins are about Normal(spread, ${sg}). Your model gives a team a ${pc(p)} win probability. Write R code for the point spread that implies. Round to 1 decimal.`, ans: sp, tol: .06, fa: fx(sp, 1),
      h: 'Invert Pr(margin > 0) = Φ(spread / σ).', s: ['spread = σ × Φ⁻¹(p), and Φ⁻¹ is qnorm().', SOL(`round(${sg} * qnorm(${p}), 1)`)], e: `<b>${fx(sp, 1)}</b> points. Compare it with the market spread to look for value.` }); } },
  { d: 3, f: () => { const mu = rint(30, 60) * 10, se = pick([6, 9, 12]), s = pick([8, 12, 16]), u = mu + 1.644854 * Math.sqrt(se * se + s * s), w = mu + 1.644854 * se;
    return NUM({ q: 'This line should give the upper end of a 90% interval for NEXT WEEK’s sales, but the interval is too narrow for stocking. Fix it. What is the correct value? Round to 1 decimal.', v: code(`mu <- ${mu}; se_mu <- ${se}; sigma <- ${s}    # posterior mean, its sd, residual sd`, 'qnorm(0.95, mu, se_mu)', `#> ${fx(w, 1)}`), ans: u, tol: .06, fa: f1e(u),
      h: 'Next week’s sales scatter around an uncertain mean.', s: ['Use the predictive sd √(se_mu² + σ²).', SOL(`mu <- ${mu}; se_mu <- ${se}; sigma <- ${s}`, 'round(qnorm(0.95, mu, sqrt(se_mu^2 + sigma^2)), 1)')], e: `<b>${f1e(u)}</b> units. se_mu alone is the interval for the average week.` }); } },
  { d: 2, f: () => { const a = pick([154.6, 155.1]), sa = pick([.27, .4, .5]), b = pick([.9, .88]), sb = pick([.04, .05]), sg = pick([5.1, 5.4, 4.8]), v = Math.sqrt(sa * sa + sg * sg);
    return NUM({ q: 'Posterior summary of a centered height model (weight − x̄), fitted on data you do not have. What is the sd of a NEW person’s height at the average weight? Round to 2 decimals.', v: code('summary_table(post)     # posterior means and sds', '#>          mean     sd', `#> a      ${a}   ${sa}`, `#> b        ${b}   ${sb}`, `#> sigma    ${sg}   0.19`), ans: v, tol: .006, fa: f2(v),
      h: 'At x = x̄ the slope term drops out; then add the noise of a new observation.', s: ['sd(μ at x̄) = sd(a); Var(y) = Var(μ) + σ².', SOL(`sd_a <- ${sa}; sigma <- ${sg}`, 'round(sqrt(sd_a^2 + sigma^2), 2)')], e: `<b>${f2(v)}</b>: almost all of it is σ.` }); } },
  { d: 1, f: () => RMC({ q: '<code>post</code> holds posterior samples of a and b. Which line gives the posterior distribution of μ at weight 50?', a: 'mu_50 <- post$a + post$b * (50 - xbar)', x: ['mu_50 <- mean(post$a) + mean(post$b) * 50', 'mu_50 <- rnorm(1e4, post$a, post$sigma)', 'mu_50 <- post$a + post$b'],
      h: 'Apply the linear model to every sample.', e: 'One μ per sample keeps the full uncertainty. Using means gives a single number.' }) },
  { d: 2, f: () => RMC({ q: 'Which line simulates <b>new observations</b> at x = 50, one per posterior sample?', a: 'y_sim <- rnorm(nrow(post), post$a + post$b * (50 - xbar), post$sigma)', x: ['y_sim <- rnorm(nrow(post), post$a + post$b * (50 - xbar), post$sigma^2)', 'y_sim <- rnorm(1, post$a + post$b * (50 - xbar), post$sigma)', 'y_sim <- rnorm(nrow(post), post$a + post$b * (50 - xbar), post$b)'],
      h: 'A new observation adds Normal noise with sd σ around μ.', e: 'Without the σ draw you get the posterior of μ, not of y.' }) },
  { d: 1, f: () => RMC({ q: 'NFL margins ~ Normal(spread, 13.5). Which line converts a 7-point spread into a win probability?', a: 'pnorm(7 / 13.5)', x: ['qnorm(7 / 13.5)', 'dnorm(7, 0, 13.5)', 'pnorm(13.5 / 7)'],
      h: 'Pr(margin > 0) = Φ(spread / σ).', e: '<code>pnorm</code> is the CDF; <code>qnorm</code> goes the other way (probability → spread).' }) },
];

// ---------- Brown · 4.5 Nonlinear terms: polynomials and splines ----------
const QUAD = [{ c: 'height', a: 146, b1: 21.7, b2: -7.8 }, { c: 'sales', a: 400, b1: -60, b2: 10 }, { c: 'height', a: 150, b1: 18, b2: -6 }];
const m4Brown = [
  cq(1, '<b>Standardizing</b> a predictor means…', 'Subtracting its mean and dividing by its sd', ['Subtracting its minimum and dividing by its range', 'Subtracting its mean and dividing by its variance', 'Subtracting its median and dividing by its maximum'],
    'The result has mean 0 and sd 1.', 'z = (x − x̄) / sd(x). A coefficient on z is the change in μ per 1 sd of x.'),
  { d: 1, f: () => { const c = ctx4(), [m, s] = c === CTX4.height ? [45, 15] : [12, 2], z = pick([-1.5, -1, -.5, .5, 1, 2]), x = m + s * z;
    return NUM({ q: `${c.x} has mean ${m} and sd ${s} (${c.xu}). What is the standardized value z of ${c.x} = ${x}?`, ans: z, tol: .006, fa: fr(z, 2),
      h: 'z = (x − mean) / sd.', s: [`(${x} − ${m}) / ${s}.`], e: `<b>${fr(z, 2)}</b>.` }); } },
  { d: 2, f: () => { const Q = pick(QUAD), z = pick([1, -1, 2, .5]), v = Q.a + Q.b1 * z + Q.b2 * z * z;
    return NUM({ q: `Quadratic model for ${Q.c} on standardized z: μ = ${Q.a} + ${Q.b1}z + (${Q.b2})z². What is μ at z = ${z}?`, ans: v, tol: .05, fa: fr(v, 1),
      h: 'Square z for the last term.', s: [`${Q.a} + ${Q.b1} × ${z} + (${Q.b2}) × ${z * z}.`], e: `<b>${fr(v, 1)}</b>.` }); } },
  cq(2, 'Why standardize x before adding x² and x³?', 'Huge powers of raw x make fitting unstable', ['It makes the model nonlinear in the parameters', 'Polynomial terms require x to be positive', 'It removes the need for an intercept'],
    'Square a weight of 60 kg, then cube it.', 'z is near −2…2, so z² and z³ stay on a similar scale and coefficients are comparable.'),
  tq(2, 'μ = α + β<sub>1</sub>z + β<sub>2</sub>z² is still a <b>linear model</b>.', true,
    'Linear in what: x, or the parameters?', 'True. It is linear in the parameters α, β<sub>1</sub>, β<sub>2</sub>; z² is just another predictor column. That is why the same machinery fits it.'),
  { d: 3, f: () => { const Q = pick(QUAD), zs = -Q.b1 / (2 * Q.b2), b1 = Math.abs(Q.b1), b2 = Math.abs(Q.b2), sg = zs > 0 ? '' : '−', op = zs > 0 ? '−' : '', C = `z = ${sg}${b1} / (2 × ${b2})`;
    return MC({ q: `μ = ${Q.a} + ${Q.b1}z + (${Q.b2})z². Which calculation gives the z at which μ reaches its ${Q.b2 < 0 ? 'maximum' : 'minimum'}?`, a: C, x: [`z = ${sg}${b1} / ${b2}`, `z = ${sg}${b2} / (2 × ${b1})`, `z = ${op}${b1} / (2 × ${b2})`],
      h: 'At the vertex the slope dμ/dz = β<sub>1</sub> + 2β<sub>2</sub>z is zero.', s: [`Solve ${Q.b1} + 2 × (${Q.b2}) × z = 0.`], e: `<b>${C}</b> ≈ ${f2(zs)}. The vertex of a + bz + cz² is at z = −b / (2c), with b = linear coefficient and c = quadratic coefficient. Convert back with x = x̄ + z × sd(x).` }); } },
  cq(2, 'In a B-spline, a <b>basis function</b>…', 'Is non-zero only in a local region around its knots', ['Spans the whole range of x like a polynomial term', 'Is a separate regression for each observation', 'Is zero everywhere except exactly at its knot'],
    'Splines are built from local pieces.', 'μ<sub>i</sub> = α + Σ<sub>k</sub> w<sub>k</sub>B<sub>k,i</sub>. Each weight w<sub>k</sub> only affects the curve near its knot, unlike a polynomial coefficient that bends the whole curve.'),
  { d: 3, f: () => { const a = pick([100, 50]), w = Array.from({ length: 4 }, () => rint(-10, 10)), k = rint(0, 2), t = pick([.2, .3, .6, .8]), B = [0, 0, 0, 0]; B[k] = +(1 - t).toFixed(1); B[k + 1] = t; const v = a + sum(B.map((b, i) => b * w[i]));
    return NUM({ q: `Spline model μ = α + Σ w<sub>k</sub>B<sub>k</sub>, with α = ${a} and weights w = (${w.join(', ')}). At some x the basis values are B = (${B.join(', ')}). What is μ there?`, ans: v, tol: .05, fa: fr(v, 1),
      h: 'Only the non-zero basis values contribute.', s: [`${B[k]} × ${w[k]} + ${B[k + 1]} × ${w[k + 1]}.`], e: `<b>${fr(v, 1)}</b>.` }); } },
];
const m4rBrown = [
  { d: 1, f: () => { const x = Array.from({ length: 5 }, () => rint(30, 70)); x[1] = x[0] + rint(3, 10); const m = sum(x) / 5, s = r4sd(x), z = (x[0] - m) / s;
    return NUM({ q: 'Complete the code: standardize the weights. What is the first standardized value? Round to 2 decimals.', v: code(`x <- c(${x.join(', ')})     # weights, kg`, '# TODO: z, the standardized x (mean 0, sd 1)', 'round(z[1], 2)'), ans: z, tol: .006, fa: f2(z),
      h: 'Subtract the mean, then divide by the sd.', s: ['Mind the parentheses; sd() uses n − 1.', SOL(`x <- c(${x.join(', ')})`, 'z <- (x - mean(x)) / sd(x)', 'round(z[1], 2)')], e: `<b>${f2(z)}</b>.` }); } },
  { d: 2, f: () => { const Q = pick(QUAD), [m, s] = Q.c === 'height' ? [45, 15] : [12, 2], x = m + s * pick([-1, 1, 2, .5]), z = (x - m) / s, v = Q.a + Q.b1 * z + Q.b2 * z * z;
    return NUM({ q: `A quadratic model for ${Q.c} was fitted on standardized x. Complete the code: what is μ at the raw value x = ${x}? Round to 1 decimal.`, v: code(`a <- ${Q.a}; b1 <- ${Q.b1}; b2 <- ${Q.b2}    # mu = a + b1 * z + b2 * z^2`, `xbar <- ${m}; sdx <- ${s}; x_new <- ${x}`, '# TODO: z_new, x_new on the standardized scale', '# TODO: mu at z_new', 'round(mu, 1)'), ans: v, tol: .06, fa: fr(v, 1),
      h: 'The coefficients only make sense on the scale used for fitting.', s: ['z_new = (x_new − xbar) / sdx; then plug into the quadratic.', SOL(`a <- ${Q.a}; b1 <- ${Q.b1}; b2 <- ${Q.b2}`, `xbar <- ${m}; sdx <- ${s}; x_new <- ${x}`, 'z_new <- (x_new - xbar) / sdx', 'mu <- a + b1 * z_new + b2 * z_new^2', 'round(mu, 1)')], e: `<b>${fr(v, 1)}</b>.` }); } },
  { d: 3, f: () => { const Q = pick(QUAD), [m, s] = Q.c === 'height' ? [45, 15] : [12, 2], zs = -Q.b1 / (2 * Q.b2), xs = m + s * zs;
    return NUM({ q: `Quadratic on standardized x for ${Q.c}: μ = a + b1·z + b2·z². Complete the code: at what <b>raw</b> x is the vertex (${Q.b2 < 0 ? 'maximum' : 'minimum'}) of the curve? Round to 1 decimal.`, v: code(`b1 <- ${Q.b1}; b2 <- ${Q.b2}`, `xbar <- ${m}; sdx <- ${s}`, '# TODO: z_star, the z of the vertex', '# TODO: x_star, z_star converted back to the raw scale', 'round(x_star, 1)'), ans: xs, tol: .06, fa: fx(xs, 1),
      h: 'Vertex of a + bz + cz²: z = −b/(2c). Then undo the standardization.', s: ['x = xbar + z × sdx.', SOL(`b1 <- ${Q.b1}; b2 <- ${Q.b2}`, `xbar <- ${m}; sdx <- ${s}`, 'z_star <- -b1 / (2 * b2)', 'x_star <- xbar + z_star * sdx', 'round(x_star, 1)')], e: `<b>${fx(xs, 1)}</b>.` }); } },
  { d: 2, f: () => { const a = pick([100, 50]), w = Array.from({ length: 4 }, () => rint(-10, 10)), t = pick([.2, .4, .6]), B = [0, +(1 - t).toFixed(1), t, 0], v = a + sum(B.map((b, i) => b * w[i]));
    return NUM({ q: 'Spline model μ = a + Σ w<sub>k</sub>B<sub>k</sub>. Complete the code: what is μ at the x whose basis values are in B? Round to 1 decimal.', v: code(`B <- matrix(c(${B.join(', ')}), nrow = 1)     # basis values at one x`, `w <- c(${w.join(', ')})                     # spline weights`, `a <- ${a}`, '# TODO: mu, the intercept plus the basis values times the weights', 'round(mu, 1)'), ans: v, tol: .06, fa: fr(v, 1),
      h: 'Only the non-zero basis values contribute.', s: ['%*% computes the sum of products in one step.', SOL(`B <- matrix(c(${B.join(', ')}), nrow = 1)`, `w <- c(${w.join(', ')})`, `a <- ${a}`, 'mu <- a + B %*% w', 'round(mu, 1)')], e: `<b>${fr(v, 1)}</b>.` }); } },
  { d: 3, f: () => { const a = pick([600, 800, 900]), b = pick([20, 25, 40]), p = a / (2 * b);
    return NUM({ q: `Weekly demand is q = ${a} − ${b} × price. Write R code that defines revenue(price) and finds the revenue-maximizing price numerically with optimize() on [0, ${fr(a / b, 2)}]. Round to 2 decimals.`, ans: p, tol: .006, fa: f2(p),
      h: 'Revenue = price × quantity.', s: ['optimize(f, interval, maximum = TRUE)$maximum.', SOL(`revenue <- function(p) p * (${a} - ${b} * p)`, `round(optimize(revenue, c(0, ${a / b}), maximum = TRUE)$maximum, 2)`)], e: `<b>R$ ${f2(p)}</b> = a/(2b), with a = demand at price 0 and b = units lost per R$.` }); } },
  { d: 3, f: () => { const x = Array.from({ length: 5 }, () => rint(30, 70)); x[1] = x[0] + rint(3, 10); const m = sum(x) / 5, s = r4sd(x), z = (x[0] - m) / s, wz = x[0] - m / s;
    return NUM({ q: 'This code should standardize x (mean 0, sd 1), but z[1] comes out on the scale of the raw data. Fix it. What should z[1] be? Round to 2 decimals.', v: code(`x <- c(${x.join(', ')})`, 'z <- x - mean(x) / sd(x)      # standardize', 'round(z[1], 2)', `#> ${fx(wz, 2)}`), ans: z, tol: .006, fa: f2(z),
      h: 'Division happens before subtraction.', s: ['Wrap x − mean(x) in parentheses.', SOL(`x <- c(${x.join(', ')})`, 'z <- (x - mean(x)) / sd(x)', 'round(z[1], 2)')], e: `<b>${f2(z)}</b>.` }); } },
  { d: 3, f: () => { const b1 = pick([2.4, 3, 3.6]), b2 = -pick([.05, .06]), pk = -b1 / (2 * b2);
    return NUM({ q: 'A player’s rating by age, fitted on data you do not have. From these coefficients, at what age does the curve peak? Round to 1 decimal.', v: code('m <- lm(rating ~ age + I(age^2), data = players)', 'coef(m)[c("age", "I(age^2)")]', `#>   age  I(age^2)`, `#>   ${b1}   ${b2}`), ans: pk, tol: .06, fa: fx(pk, 1),
      h: 'Peak of a parabola: −β<sub>1</sub> / (2β<sub>2</sub>).', s: [`−${b1} / (2 × ${b2}).`, SOL(`b1 <- ${b1}; b2 <- ${b2}`, 'round(-b1 / (2 * b2), 1)')], e: `<b>${fx(pk, 1)}</b> years. β<sub>1</sub> = linear term, β<sub>2</sub> = curvature (negative: the curve bends down).` }); } },
  { d: 1, f: () => RMC({ q: 'Which line standardizes weight?', a: 'd$weight_s <- (d$weight - mean(d$weight)) / sd(d$weight)', x: ['d$weight_s <- d$weight - mean(d$weight) / sd(d$weight)', 'd$weight_s <- (d$weight - min(d$weight)) / max(d$weight)', 'd$weight_s <- (d$weight - mean(d$weight)) / var(d$weight)'],
      h: 'Watch the parentheses.', e: 'Without parentheses R divides the mean by the sd first. <code>scale(d$weight)</code> does the same as the correct line.' }) },
  { d: 3, f: () => RMC({ q: 'Which line builds a cubic <b>B-spline basis</b> for x with interior knots <code>k</code>?', a: 'B <- splines::bs(x, knots = k, degree = 3, intercept = TRUE)', x: ['B <- splines::bs(x, knots = k, degree = 1, intercept = TRUE)', 'B <- splines::bs(x, df = 3, degree = 3, intercept = TRUE)', 'B <- cbind(1, x, x^2, x^3, pmax(x - k, 0))'],
      h: 'Polynomial columns span the whole range; you need the spline basis.', e: '<code>bs()</code> returns one B-spline column per basis function. degree = 1 gives straight pieces, df = 3 drops the knots k, and the cbind line is a truncated power basis, not a B-spline basis.' }) },
];

// ---------- stripe challenges ----------
const BOSS4 = {
  white: () => { const N = pick([12, 27, 48]), a = pick([.04, .06]), b = pick([.05, .08]), err = (1 + a) * (1 + b) - (1 + a + b);
    return { ref: 'Inspired by the random-walk and growth examples at the start of the chapter', parts: [
      NUM({ q: `(a) Each of ${N} steps is drawn from Uniform(−1, 1). What is the sd of the sum?`, ans: Math.sqrt(N / 3), h: '', s: [], e: `√(${N}/3) = <b>${Math.sqrt(N / 3)}</b>.` }),
      NUM({ q: `(b) Growth of ${pc(a)} then ${pc(b)}. How far is the true factor (1 + a)(1 + b) from the additive approximation 1 + a + b? Round to 4 decimals.`, ans: err, tol: .00006, fa: fx(err, 4), h: '', s: [], e: `The cross term ab = <b>${fx(err, 4)}</b>.` }),
      MC({ q: '(c) Weekly revenue is the product of many independent shocks of ±20 to 50%. Which variable is closest to Normal?', a: 'log(revenue)', x: ['sqrt(revenue)', 'revenue²', 'exp(revenue)'], h: '', e: 'Large multiplicative effects give a log-normal outcome.' })] }; },
  yellow: () => { const m = pick(MODELS4), r = pick([.5, .1, .02]);
    return { ref: 'Inspired by practice problems 4E1–4E5', parts: [
      MC({ q: `${modelBox(m)}(a) Which line is the likelihood?`, a: m.lines[0], x: m.lines.slice(1, 4), h: '', e: 'The first line.' }),
      NUM({ q: `${modelBox(m)}(b) How many parameters are in the posterior?`, ans: m.k, h: '', s: [], e: `<b>${m.k}</b>.` }),
      NUM({ q: `(c) σ ~ Exponential(${r}). Prior mean of σ?`, ans: 1 / r, h: '', s: [], e: `<b>${fr(1 / r)}</b>.` })] }; },
  orange: () => { const g = c4_grid2(), i = rint(0, 2), j = rint(0, 2), [s, n] = pick(SEN);
    return { ref: 'Inspired by the grid approximation of the Gaussian model', parts: [
      NUM({ q: `${gridTbl(g)}(a) Marginal posterior Pr(μ = ${g.mus[i]})? Round to 2 decimals.`, ans: g.rowM[i] / g.tot, tol: .006, h: '', s: [], e: `<b>${f2(g.rowM[i] / g.tot)}</b>.` }),
      NUM({ q: `Same grid:${gridTbl(g)}(b) Marginal posterior Pr(σ = ${g.sig[j]})? Round to 2 decimals.`, ans: g.colM[j] / g.tot, tol: .006, h: '', s: [], e: `<b>${f2(g.colM[j] / g.tot)}</b>.` }),
      NUM({ q: `(c) s = ${s}, n = ${n}, flat priors. Approximate posterior sd of μ?`, ans: s / Math.sqrt(n), h: '', s: [], e: `<b>${s / Math.sqrt(n)}</b>.` })] }; },
  green: () => { const { V, s1, r } = vcRand(), s = pick([8, 10]), sm = pick([.5, 1]);
    return { ref: 'Inspired by the quadratic-approximation section and the narrow-prior example', parts: [
      NUM({ q: `${vcBox(V, ['α', 'β'])}(a) Posterior sd of α? Round to 2 decimals.`, ans: s1, tol: .006, h: '', s: [], e: `<b>${f2(s1)}</b>.` }),
      NUM({ q: `Same matrix:${vcBox(V, ['α', 'β'])}(b) Correlation of α and β? Round to 2 decimals.`, ans: r, tol: .006, h: '', s: [], e: `<b>${f2(r)}</b>.` }),
      NUM({ q: `(c) σ = ${s}. A Normal prior on μ with sd ${sm} is worth how many observations?`, ans: Math.round((s / sm) ** 2), h: '', s: [], e: `(${s}/${sm})² = <b>${Math.round((s / sm) ** 2)}</b>.` })] }; },
  blue: () => { const L = lineFit(CTX4.sales), x = pick(L.xs), a0 = L.a - L.b * L.xbar, ps = (L.b * L.xbar - L.a) / (2 * L.b);
    return { ref: 'Inspired by practice problems 4M4–4M6 and 4H1, in a pricing setting', parts: [
      NUM({ q: `Weekly sales: μ = ${L.a} + (${L.b})(price − ${L.xbar}).<br><br>(a) Expected sales at R$ ${x}?`, ans: muAt(L, x), tol: .05, fa: fr(muAt(L, x), 1), h: '', s: [], e: `<b>${fr(muAt(L, x), 1)}</b>.` }),
      NUM({ q: `Same model.<br><br>(b) Uncentered intercept a in μ = a + β × price?`, ans: a0, tol: .05, fa: fr(a0, 1), h: '', s: [], e: `${L.a} − (${L.b} × ${L.xbar}) = <b>${fr(a0, 1)}</b>.` }),
      NUM({ q: `Same model.<br><br>(c) Revenue = price × μ. Which price maximizes expected revenue? Round to 2 decimals.`, ans: ps, tol: .006, h: '', s: [], e: `Revenue = p(a + βp) is a parabola in p with peak at −a / (2β) = <b>${f2(ps)}</b>.` })] }; },
  purple: () => { const [sa, sb, dx] = pick(SDMU), sm = Math.sqrt(sa * sa + (sb * dx) ** 2), sg = pick([4, 5, 6]), sy = Math.sqrt(sm * sm + sg * sg);
    return { ref: 'Inspired by practice problem 4H1', parts: [
      NUM({ q: `sd(α) = ${sa}, sd(β) = ${sb}, uncorrelated.<br><br>(a) sd of μ at x̄ + ${dx}? Round to 2 decimals.`, ans: sm, tol: .006, h: '', s: [], e: `<b>${f2(sm)}</b>.` }),
      MC({ q: `Same model, σ = ${sg}.<br><br>(b) sd of a new observation at that x?`, a: f2(sy), x: [f2(sm + sg), f2(sm * sm + sg * sg), f2(Math.max(sm, sg))], h: '', e: `<b>${f2(sy)}</b>: variances add, ${fr(sm * sm, 4)} + ${sg * sg} = ${fr(sm * sm + sg * sg, 4)}, and its square root lies between the larger sd and the sum of the two sds.` }),
      MC({ q: '(c) You collect 100 times more data. What happens to the two intervals at that x?', a: 'μ band: much narrower. Prediction interval: slightly narrower', x: ['μ band: slightly narrower. Prediction interval: much narrower', 'μ band: much narrower. Prediction interval: much narrower', 'μ band: unchanged. Prediction interval: much narrower'], h: '', e: 'Parameter uncertainty falls with n; σ does not.' })] }; },
  brown: () => { const Q = QUAD[0], m = 45, s = 15, z = -Q.b1 / (2 * Q.b2), x = m + s * z, zq = pick([1, -1]);
    return { ref: 'Inspired by practice problems 4H3–4H6', parts: [
      NUM({ q: `Weight has mean ${m} kg and sd ${s} kg.<br><br>(a) Standardized value of 67.5 kg?`, ans: 1.5, tol: .006, fa: '1.5', h: '', s: [], e: '<b>1.5</b>.' }),
      NUM({ q: `μ = ${Q.a} + ${Q.b1}z + (${Q.b2})z².<br><br>(b) μ at z = ${zq}?`, ans: Q.a + Q.b1 * zq + Q.b2, tol: .05, fa: fr(Q.a + Q.b1 * zq + Q.b2, 1), h: '', s: [], e: `<b>${fr(Q.a + Q.b1 * zq + Q.b2, 1)}</b>.` }),
      MC({ q: 'Same curve.<br><br>(c) Which calculation gives the weight in kg at which μ peaks?', a: `${m} + ${s} × ${Q.b1} / (2 × ${-Q.b2})`, x: [`${m} + ${Q.b1} / (2 × ${-Q.b2})`, `${s} × ${Q.b1} / (2 × ${-Q.b2})`, `(${m} + ${s} × ${Q.b1}) / (2 × ${-Q.b2})`], h: '', e: `<b>${m} + ${s} × ${Q.b1} / (2 × ${-Q.b2})</b> ≈ ${f1(x)} kg. The peak is at z = ${f2(z)}; convert back with weight = mean + z × sd.` })] }; },
};

// ---------- lessons ----------
const HW = [[33, 142], [36, 146], [38, 149], [40, 150], [41, 152], [43, 151], [44, 155], [45, 154], [46, 156], [47, 153], [49, 158], [50, 157], [52, 160], [54, 159], [56, 163], [58, 162]];
const CH4_LESSONS = {
white: `
${kt([['Additive effects', 'Many small independent fluctuations add up', 'sum of steps → Normal'], ['Small multiplicative effects', '(1 + a)(1 + b) ≈ 1 + a + b', 'product → ≈ Normal'], ['Large multiplicative effects', 'log turns products into sums', 'log(product) → Normal: log-normal'], ['Maximum entropy', 'Given only mean and variance, the Normal assumes least', 'justifies a Normal likelihood']])}
${panels([['After 4 steps', sumHist(2000, 4)], ['After 16 steps', sumHist(2000, 16)]])}
<p>Two reasons to use Normal distributions: many processes really produce them (sums), and when you only know a mean and a variance it is the most conservative choice. The raw data do not need to look Normal.</p>`,
yellow: `
${kt([['Likelihood', 'Distribution of each observation given parameters', 'y<sub>i</sub> ~ Normal(μ, σ)'], ['Prior', 'Distribution of a parameter before the data', 'μ ~ Normal(178, 20)'], ['Stochastic (~)', 'Left side is drawn from a distribution', 'y<sub>i</sub> ~ …'], ['Deterministic (=)', 'Left side is computed exactly', 'μ<sub>i</sub> = α + βx<sub>i</sub>'], ['i.i.d.', 'Independent and identically distributed', 'the likelihood is a product over i']])}
<div class="eq">Pr(μ, σ | y) ∝ Π<sub>i</sub> Normal(y<sub>i</sub> | μ, σ) × Normal(μ | 178, 20) × Uniform(σ | 0, 50)</div>
<p class="terms">y<sub>i</sub> = outcome of observation i · μ = mean · σ = standard deviation · Π<sub>i</sub> = product over all observations</p>
<p>Every model in this module is written the same way: one likelihood line, deterministic lines for μ, one prior per parameter.</p>`,
orange: `
${kt([['2-D grid', 'Every (μ, σ) pair', 'expand.grid(mu, sigma)'], ['Log-likelihood', 'Sum of log densities', 'sum(dnorm(y, mu, sigma, log = TRUE))'], ['Log-posterior', 'Log-likelihood + log-priors', 'LL + log prior μ + log prior σ'], ['Marginal posterior', 'One parameter, others summed out', 'sum over the other parameter']])}
<div class="eq">Pr(μ = m) = Σ<sub>σ</sub> Pr(μ = m, σ)</div>
<p class="terms">Σ<sub>σ</sub> = sum over all σ values in the grid</p>
<p>With flat priors and many observations, the posterior of μ centers on the sample mean with sd ≈ s / √n. The posterior of σ is right-skewed when n is small.</p>`,
green: `
${kt([['Mode (MAP)', 'Peak of the posterior', 'found by optimization'], ['Hessian', 'Curvature of the log-posterior at the mode', 'optim(…, hessian = TRUE)'], ['Variance-covariance matrix', 'Inverse of the Hessian of −log-posterior', 'vcov(m) · solve(H)'], ['Joint posterior samples', 'Draws from the multivariate Normal', 'MASS::mvrnorm(n, mode, V)']])}
<div class="eq">posterior ≈ MVNormal(mode, V),&nbsp;&nbsp; V = H<sup>−1</sup>,&nbsp;&nbsp; corr = cov / (sd<sub>1</sub> × sd<sub>2</sub>)</div>
<p class="terms">mode = vector of MAP values · V = variance-covariance matrix · H = Hessian of −log-posterior at the mode</p>
<p>Also called the <b>Laplace approximation</b> or quadratic approximation. Fast and accurate for roughly symmetric posteriors; poor for skewed ones.</p>`,
blue: `
${kt([['Linear model', 'The mean depends on a predictor', 'μ<sub>i</sub> = α + β(x<sub>i</sub> − x̄)'], ['Centering', 'Subtract x̄ from the predictor', 'α = mean outcome at x̄'], ['Prior predictive check', 'Simulate lines from the priors only', 'curve(a[i] + b[i] * (x − xbar))'], ['Sign-constrained prior', 'Rules out impossible slopes', 'β ~ Log-Normal(0, 1) · β = −Log-Normal(…)']])}
${panels([['β ~ Normal(0, 10)', xyPlot({ xr: [30, 60], yr: [-100, 400], xt: [30, 45, 60], yt: [0, 272], fns: Array.from({ length: 30 }, (_, i) => { const a = 178 + 20 * Math.sin(i * 7.1), b = 10 * Math.sin(i * 3.7 + 1) * 1.6; return { f: x => a + b * (x - 45), wd: 1, op: .35 }; }).concat([{ f: () => 0, color: 'var(--muted)', wd: 1 }, { f: () => 272, color: 'var(--muted)', wd: 1 }]), w: 200, h: 130 })], ['β ~ Log-Normal(0, 1)', xyPlot({ xr: [30, 60], yr: [-100, 400], xt: [30, 45, 60], yt: [0, 272], fns: Array.from({ length: 30 }, (_, i) => { const a = 178 + 20 * Math.sin(i * 7.1), b = Math.exp(Math.sin(i * 3.7 + 1)); return { f: x => a + b * (x - 45), wd: 1, op: .35 }; }).concat([{ f: () => 0, color: 'var(--muted)', wd: 1 }, { f: () => 272, color: 'var(--muted)', wd: 1 }]), w: 200, h: 130 })]])}
<p>Height on weight: the Normal slope prior allows negative heights and giants; the Log-Normal keeps lines inside 0–272 cm. For sales on price use the reflected version, so demand slopes down.</p>`,
purple: `
${kt([['Posterior of μ at x', 'Push every (α, β) sample through the line', 'post$a + post$b * (x − xbar)'], ['Credible band', 'Percentile interval of μ at each x', 'uncertainty in α and β'], ['Prediction interval', 'Interval for a new observation', 'adds σ: rnorm(n, mu, sigma)'], ['Posterior predictive simulation', 'Draw new y from the posterior', 'checks fit and forecasts']])}
${xyPlot({ xr: [30, 60], yr: [135, 170], xt: [30, 45, 60], yt: [140, 155, 170], pts: HW, bands: [[x => 154.6 + .9 * (x - 45) - 7, x => 154.6 + .9 * (x - 45) + 7, 'var(--green)', .14], [x => 154.6 + .9 * (x - 45) - 1 - .08 * Math.abs(x - 45), x => 154.6 + .9 * (x - 45) + 1 + .08 * Math.abs(x - 45), 'var(--green)', .45]], fns: [{ f: x => 154.6 + .9 * (x - 45) }], xl: 'weight (kg)', yl: 'height (cm)', w: 280, h: 160, label: 'regression line with narrow credible band and wide prediction interval' })}
<div class="eq">Var(μ<sub>x</sub>) = Var(α) + (x − x̄)² Var(β)&nbsp;&nbsp;·&nbsp;&nbsp;Var(y<sub>x</sub>) ≈ Var(μ<sub>x</sub>) + σ²</div>
<p class="terms">μ<sub>x</sub> = mean outcome at x · y<sub>x</sub> = a new observation at x · σ = residual sd · formula assumes α and β uncorrelated (centered x)</p>
<p>Dark band: where the average is. Light band: where new observations fall.</p>`,
brown: `
${kt([['Standardize', 'Mean 0, sd 1', 'z = (x − x̄) / sd(x)'], ['Polynomial regression', 'Powers of z as extra predictors', 'μ = α + β<sub>1</sub>z + β<sub>2</sub>z²'], ['Linear in parameters', 'Still a linear model', 'z² is just another column'], ['B-spline', 'Sum of local basis functions', 'μ = α + Σ w<sub>k</sub>B<sub>k</sub>'], ['Knot', 'Where a basis function starts or peaks', 'often placed at quantiles of x']])}
${xyPlot({ xr: [-2, 2], yr: [60, 170], xt: [-2, -1, 0, 1, 2], yt: [100, 150], fns: [{ f: z => 146 + 21.7 * z - 7.8 * z * z }], xl: 'z', yl: 'μ', w: 240, h: 140, label: 'quadratic curve' })}
<p class="terms">z = standardized predictor · β<sub>1</sub>, β<sub>2</sub> = linear and quadratic coefficients · B<sub>k</sub> = value of basis function k · w<sub>k</sub> = its weight</p>
<p>The vertex of α + β<sub>1</sub>z + β<sub>2</sub>z² is at z = −β<sub>1</sub>/(2β<sub>2</sub>). Polynomials bend the whole curve; splines bend it locally.</p>`,
black: `<p>The grading mixes every belt of this module, with and without R.</p><ul><li>10 questions at Level 2 and 3.</li><li>No hints.</li><li>8 correct earns the black belt, and every belt you have not earned yet.</li></ul>
<p><b>Same idea, other names.</b> Laplace approximation = quadratic approximation. Credible interval = posterior interval = compatibility interval. Posterior predictive simulation = posterior predictive distribution.</p>`,
};

const CH4_BELTS = [
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#C9CDCB', section: '4.1 Why the Normal distribution appears', skill: 'Sums, products and the Normal', blurb: 'Where bell curves come from.', gens: m4White, rgens: m4rWhite, boss: BOSS4.white, rnote: ['pos <- replicate(1e4, sum(runif(16, -1, 1)))', 'hist(pos)                      # bell-shaped', 'big <- replicate(1e4, prod(1 + runif(12, 0, 0.5)))', 'hist(log(big))                 # log-normal'] },
  { id: 'yellow', name: 'Yellow', color: '#F5C842', edge: '#C99A12', section: '4.2 Specifying a model', skill: 'Model specification', blurb: 'Likelihood, priors, ~ and =.', gens: m4Yellow, rgens: m4rYellow, boss: BOSS4.yellow, rnote: ['flist <- alist(', '  height ~ dnorm(mu, sigma),   # likelihood', '  mu ~ dnorm(178, 20),         # prior', '  sigma ~ dunif(0, 50)         # prior', ')', 'prior_h <- rnorm(1e4, rnorm(1e4, 178, 20), runif(1e4, 0, 50))'] },
  { id: 'orange', name: 'Orange', color: '#F28C38', edge: '#C2620F', section: '4.3 A Gaussian model of the outcome', skill: 'Two-parameter grid approximation', blurb: 'μ and σ together, then marginals.', gens: m4Orange, rgens: m4rOrange, boss: BOSS4.orange, rnote: ['post <- expand.grid(mu = seq(150, 160, length.out = 100), sigma = seq(7, 9, length.out = 100))', 'post$LL <- sapply(1:nrow(post), function(i) sum(dnorm(d$height, post$mu[i], post$sigma[i], log = TRUE)))', 'post$prod <- post$LL + dnorm(post$mu, 178, 20, TRUE) + dunif(post$sigma, 0, 50, TRUE)', 'post$prob <- exp(post$prod - max(post$prod))'] },
  { id: 'green', name: 'Green', color: '#2E9E61', edge: '#1F7A4D', section: '4.3 A Gaussian model of the outcome', skill: 'Laplace (quadratic) approximation', blurb: 'Mode, curvature, covariance.', gens: m4Green, rgens: m4rGreen, boss: BOSS4.green, rnote: ['nlp <- function(p) -(sum(dnorm(d$height, p[1], p[2], log = TRUE)) + dnorm(p[1], 178, 20, TRUE))', 'fit <- optim(c(150, 8), nlp, hessian = TRUE)', 'V <- solve(fit$hessian); sqrt(diag(V)); cov2cor(V)', 'post <- MASS::mvrnorm(1e4, fit$par, V)'] },
  { id: 'blue', name: 'Blue', color: '#3B82F6', edge: '#2563C9', section: '4.4 Linear prediction', skill: 'Linear regression and prior predictive checks', blurb: 'Centering and sensible slopes.', gens: m4Blue, rgens: m4rBlue, boss: BOSS4.blue, rnote: ['xbar <- mean(d$weight)', 'a <- rnorm(100, 178, 20); b <- rlnorm(100, 0, 1)', 'plot(NULL, xlim = range(d$weight), ylim = c(-100, 400))', 'for (i in 1:100) curve(a[i] + b[i] * (x - xbar), add = TRUE)'] },
  { id: 'purple', name: 'Purple', color: '#8B5CF6', edge: '#6B3FD6', section: '4.4 Linear prediction', skill: 'Posterior of the mean and prediction intervals', blurb: 'Where the average is vs where data fall.', gens: m4Purple, rgens: m4rPurple, boss: BOSS4.purple, rnote: ['mu_50 <- post$a + post$b * (50 - xbar)', 'quantile(mu_50, c(0.025, 0.975))          # 95% credible interval for μ', 'y_50 <- rnorm(nrow(post), mu_50, post$sigma)', 'quantile(y_50, c(0.025, 0.975))           # 95% prediction interval'] },
  { id: 'brown', name: 'Brown', color: '#8A5A34', edge: '#64401F', section: '4.5 Curves from lines', skill: 'Polynomials and splines', blurb: 'Nonlinear curves, linear models.', gens: m4Brown, rgens: m4rBrown, boss: BOSS4.brown, rnote: ['d$z <- (d$weight - mean(d$weight)) / sd(d$weight)', 'mu <- a + b1 * z + b2 * z^2                 # polynomial', 'B <- splines::bs(x, knots = k, degree = 3, intercept = TRUE)', 'mu <- a + B %*% w                           # spline'] },
  { id: 'black', name: 'Black', color: '#1C1F24', edge: '#000000', section: 'Module exam', skill: 'Grading', blurb: '10 mixed questions. Pass with 8.', gens: [], rgens: [], exam: true },
];

// ---------- Module 4 · context exercises (sports betting, business, pricing) ----------
const x4Sig = [['NFL', 13.5], ['NBA', 12], ['college football', 15]];
const x4Q = [[.6, .253], [.65, .385], [.7, .524], [.75, .674], [.8, .842]];   // p and Φ⁻¹(p)

addCtx(CH4_BELTS, 'white', [
  cq(1, 'A basketball game’s final margin is the sum of about 100 possessions’ point differences. Why is a Normal distribution a sensible model for margins?', 'Sums of many small independent effects tend to Normal',
    ['Point differences on each possession are Normal', 'Margins are bounded on both sides, like a Normal', 'The Normal is the only distribution defined by a mean and an sd'],
    'Central limit theorem.', 'Each possession adds a small, roughly independent amount. Their sum is approximately Normal, whatever the shape of each possession’s distribution.'),
  { d: 2, f: () => { const ctx = pick([['game margin', 'games', 'points', 12, 16], ['daily sales', 'days', 'units', 30, 25]]), [w, unit, u, sd, n0] = ctx, n = pick([n0, 36, 49, 64]), s = sd * Math.sqrt(n);
    return NUM({ q: `Each ${w} has sd ${sd} ${u}, independently. What is the sd of the total over ${n} ${unit}? Round to 1 decimal.`, ans: s, tol: .06, fa: fx(s, 1),
      h: 'Variances of independent terms add; sd grows with √n.', s: [`Variance = ${n} × ${sd}² = ${n * sd * sd}.`, `sd = ${sd} × √${n}.`], e: `<b>${fx(s, 1)}</b> ${u}. sd of a sum = σ√n, with σ = sd of each term and n = number of terms.` }); } },
], []);

addCtx(CH4_BELTS, 'yellow', [
  { d: 1, f: () => { const L = ['margin<sub>i</sub> ~ Normal(μ<sub>i</sub>, σ)', 'μ<sub>i</sub> = h + β (elo<sub>home,i</sub> − elo<sub>away,i</sub>) / 100', 'β ~ Normal(3, 1)', 'σ ~ Exponential(0.1)'], k = pick([0, 1, 2]), A = ['Likelihood', 'Linear model', 'Prior on β'][k];
    return MC({ q: `Model of home-team margins:<br>${L.join('<br>')}<br><br>What is the line <b>${L[k]}</b>?`, a: A, x: ['Likelihood', 'Linear model', 'Prior on β', 'Posterior on β'].filter(z => z !== A),
      h: '~ means “is distributed as”; = means “is defined as”.', e: `<b>${A}.</b> The likelihood describes the data, the linear model defines μ, and priors describe parameters before data.` }); } },
  { d: 2, f: () => { const n = 17, T = [7.5, 9.5, 10.5, 11.5], t = pick(T), O = T.map(v => fx(v / n, 2)), A = fx(t / n, 2);
    return MC({ q: `The win-totals market sets a team’s over/under at ${t} wins in ${n} games. Where would you center an informed prior for its per-game win probability?`, a: A, x: O.filter(z => z !== A),
      h: 'Expected wins = games × p. Half of 17 games is 8.5 wins, i.e. p = 0.5.', s: ['Each extra win out of 17 adds about 0.06 to p.'], e: `<b>${A}</b> = ${t} / ${n}. The market total is a prior, not data: it summarizes information available before the season.` }); } },
], []);

addCtx(CH4_BELTS, 'orange', [
  { d: 1, f: () => { const a = pick([50, 100, 200]), b = pick([20, 50, 100]);
    return NUM({ q: `You grid-approximate the posterior of a team’s average margin μ and its sd σ with ${a} values of μ and ${b} values of σ. How many (μ, σ) combinations must you evaluate?`, ans: a * b,
      h: 'Every μ is paired with every σ.', s: [`${a} × ${b}.`], e: `<b>${(a * b).toLocaleString('en-US')}</b>. Grids grow multiplicatively with each parameter.` }); } },
  { d: 2, f: () => { let v; do v = Array.from({ length: 4 }, () => rint(1, 9)); while (![10, 20, 25].includes(sum(v))); const t = sum(v), a = (v[0] + v[1]) / t;
    return NUM({ q: `Grid posterior for weekly sales: mean μ ∈ {400, 450}, sd σ ∈ {40, 60}. Unnormalized posterior values: (400, 40) = ${v[0]}, (400, 60) = ${v[1]}, (450, 40) = ${v[2]}, (450, 60) = ${v[3]}. What is the marginal posterior Pr(μ = 400)? Round to 2 decimals.`, ans: a, tol: .006,
      h: 'Sum over σ for μ = 400, then divide by the total.', s: [`${v[0]} + ${v[1]} = ${v[0] + v[1]}; total = ${t}.`], e: `<b>${f2(a)}</b>. Marginalizing = summing over the parameter you are not asking about.` }); } },
], []);

addCtx(CH4_BELTS, 'green', [
  { d: 2, f: () => { const sd = pick([6, 8, 10, 12]), n = pick([4, 9, 16, 36]), s = sd / Math.sqrt(n);
    return NUM({ q: `A player’s points per game have sd ${sd}. After ${n} games, with a flat prior, what is the approximate posterior sd of his average μ (Laplace approximation)? Round to 2 decimals.`, ans: s, tol: .006,
      h: 'The posterior sd of a mean is about σ / √n.', s: [`${sd} / √${n}.`], e: `<b>${f2(s)}</b>. σ = game-to-game sd, n = games played.` }); } },
  cq(1, 'In which case is the quadratic (Laplace) approximation most likely to be poor?', 'A premium price’s conversion rate after 1 sale in 20 visits',
    ['The average margin of a team over 300 regular-season games', 'The mean weekly sales of a single store over three full years', 'The average height of 500 adult basketball players'],
    'Where is the posterior far from a bell shape?', 'Near a boundary (a rate close to 0) with little data, the posterior is skewed; a symmetric Gaussian would put mass below 0.'),
], []);

addCtx(CH4_BELTS, 'blue', [
  { d: 1, f: () => { const h = pick([1.5, 2.5, 3]), b = pick([2.5, 3, 4]), d = pick([-50, 50, 100, 150]), mu = h + b * d / 100;
    return NUM({ q: `μ = h + β × (Elo<sub>home</sub> − Elo<sub>away</sub>) / 100, with home advantage h = ${h} points and β = ${b} points per 100 Elo. The home team is rated ${d > 0 ? d + ' points higher' : -d + ' points lower'}. What is the expected home margin?`, ans: mu, tol: .006, fa: fr(mu, 2),
      h: 'Plug the rating difference in hundreds.', s: [`${h} + ${b} × ${d / 100}.`], e: `<b>${fr(mu, 2)}</b> points. h = home advantage, β = points per 100 Elo, the difference is home minus away.` }); } },
  { d: 2, f: () => { const s = pick([20, 30, 50]), r = pick([4, 6, 10]), ch = 2 * s * r;
    return NUM({ q: `Prior for the slope of weekly sales on price: β ~ Normal(0, ${s}) units per R$. Prices in the data span R$ ${r}. A slope two prior sds away from 0 implies what change in weekly sales across that range (absolute value)?`, ans: ch,
      h: 'Change = slope × price range.', s: [`2 × ${s} × ${r}.`], e: `<b>${ch}</b> units. Compare with typical sales to judge whether the prior allows absurd curves. Also, half of this prior’s slopes are positive.` }); } },
], []);

addCtx(CH4_BELTS, 'purple', [
  { d: 2, f: () => { const [lg, sg] = pick(x4Sig); let sp, z; do { sp = pick([3, 4.5, 6, 7, 10, 18, 20, 24]); z = sp / sg; } while (Math.abs(z - 1) < .15 || Math.abs(z - 2) < .15); const p = pnorm5(z), B = ['0.50 to 0.84', '0.84 to 0.98', '0.98 to 1.00', '0.00 to 0.50'], k = z < 1 ? 0 : z < 2 ? 1 : 2;
    return MC({ q: `${lg} margins are about Normal(spread, ${sg}). A team is favored by ${sp} points. In which range is its win probability?`, a: B[k], x: B.filter((_, i) => i !== k),
      h: 'Win = margin above 0. How many sds of margin is the spread?', s: [`z = ${sp} / ${sg} ≈ ${f2(z)}. About 84% of a Normal lies below +1 sd and about 98% below +2 sd.`], e: `<b>${B[k]}</b>: the spread is ${f2(z)} sd of margin, so Pr(margin > 0) ≈ ${f2(p)}. Spread = expected margin, σ = sd of margins.` }); } },
  { d: 3, f: () => { const [lg, sg] = pick(x4Sig), [p, z] = pick(x4Q), sp = sg * z, A = 'It uses p itself instead of its z-value';
    return MC({ q: `Your ${lg} model gives a team a ${pc(p)} win probability; margins are Normal(spread, ${sg}). A colleague converts this to a point spread as ${p} × ${sg} = ${fr(p * sg, 2)} points. What is wrong?`, a: A, x: ['It should divide σ by p, not multiply', 'It should multiply the variance σ², not σ', 'Nothing, since spread equals p × σ'],
      h: 'Win probability = Φ(spread / σ), with Φ = standard Normal CDF. Invert it.', s: ['Check the formula at p = 0.5: what spread should a coin-flip team have?'], e: `<b>${A}.</b> Spread = σ × Φ⁻¹(p) = ${sg} × ${z} = ${fx(sp, 1)} points, where Φ⁻¹(p) is the standard Normal quantile of p. A 50% team has spread 0, not 0.5 × σ.` }); } },
], []);

addCtx(CH4_BELTS, 'brown', [
  { d: 2, f: () => { const a = pick([600, 800, 900]), b = pick([20, 25, 40]), p = a / (2 * b);
    return NUM({ q: `Weekly demand is q = ${a} − ${b} × price. Revenue R = price × q is a quadratic in price. Which price maximizes revenue? Round to 2 decimals.`, ans: p, tol: .006,
      h: 'R = a·price − b·price²; set dR/dprice = 0.', s: [`a − 2b·price = 0 → price = a / (2b).`, `${a} / (2 × ${b}).`], e: `<b>R$ ${f2(p)}</b>. a = demand at price 0, b = units lost per R$.` }); } },
  { d: 3, f: () => { const b1 = pick([2.4, 3, 3.6]), b2 = -pick([.05, .06]), pk = -b1 / (2 * b2);
    return NUM({ q: `A player’s rating by age is modeled as μ = α + β<sub>1</sub>·age + β<sub>2</sub>·age², with β<sub>1</sub> = ${b1} and β<sub>2</sub> = ${b2}. At what age does the curve peak? Round to 1 decimal.`, ans: pk, tol: .06, fa: fx(pk, 1),
      h: 'Peak of a parabola: −β<sub>1</sub> / (2β<sub>2</sub>).', s: [`−${b1} / (2 × ${b2}).`], e: `<b>${fx(pk, 1)}</b> years. β<sub>1</sub> = linear term, β<sub>2</sub> = curvature (negative: the curve bends down).` }); } },
], []);

// ---------- Module 4 · business exercises (elasticity, forecasting, pricing decisions) ----------
const Y4PARTS = [['log(Q<sub>i</sub>) ~ Normal(μ<sub>i</sub>, σ)', 'Likelihood of each week'], ['μ<sub>i</sub> = α + ε · log(P<sub>i</sub>)', 'Linear model for the mean'], ['ε ~ Normal(−1.5, 0.5)', 'Prior for the elasticity'], ['σ ~ Exponential(1)', 'Prior for the residual sd']];

addCtx(CH4_BELTS, 'white', [
  { d: 1, f: () => { const k = pick([16, 25, 36, 49]), s = pick([8, 10, 12, 15]);
    return NUM({ q: `A chain has ${k} stores. Each store’s weekly demand has sd ${s} units, independently of the others. What is the sd of total weekly demand?`, ans: s * Math.sqrt(k),
      h: 'Variances of independent parts add: sd(total) = sd × √n, with n = number of stores.', s: [`${s} × √${k}.`], e: `<b>${s * Math.sqrt(k)}</b> units: pooling stores makes total demand relatively more predictable.` }); } },
  { d: 3, f: () => { const a = pick([.03, .05, .06]), b = pick([.02, .04, .05]), e = pick([-1.5, -2, -2.5]), r = Math.pow((1 + a) * (1 + b), e), c = Math.round((1 - r) * 100), g = Math.round(((1 + a) * (1 + b) - 1) * 100), ch = n => `A ${n < 0 ? 'rise' : 'fall'} of about ${Math.abs(n)}%`;
    return MC({ q: `Price rises ${pc(a)} and then ${pc(b)}. With constant elasticity ε = ${e}, quantity scales by (P<sub>1</sub>/P<sub>0</sub>)<sup>ε</sup>. Roughly how does quantity change?`, a: ch(c), x: [ch(-c), ch(g), ch(Math.round(c * -e))],
      h: 'On the log scale the two price steps add, and the elasticity multiplies the total.', s: [`Total price change ≈ ${pc(a)} + ${pc(b)} = ${fr((a + b) * 100, 1)}%. Quantity changes by about ε × that.`], e: `<b>${ch(c)}</b>: quantity × ${f3(r)}. The shortcut ε × ${fr((a + b) * 100, 1)}% = ${fr(e * (a + b) * 100, 1)}% lands close; it is a first-order approximation that drifts as changes grow. ${ch(g)} ignores ε, and the price rise lowers demand when ε < 0.` }); } },
], []);

addCtx(CH4_BELTS, 'yellow', [
  { d: 1, f: () => { const [t, a] = pick(Y4PARTS);
    return MC({ q: `In a log-log demand model, what is this line?<br><b>${t}</b>`, a, x: Y4PARTS.map(z => z[1]).filter(z => z !== a),
      h: '~ means “is distributed as”; = means “is defined as”.', e: `<b>${a}.</b> The slope ε on log price is the price elasticity.` }); } },
  { d: 3, f: () => { const [m, s] = pick([[-1, 1], [-1.5, 1.5], [-1, .5], [-1.5, .75], [-2, 1], [-1.5, .5]]), z = Math.round(-m / s), p = 1 - pnorm5(z), O = ['About 0.5', 'About 0.16', 'About 0.025', 'About 0.001'], A = O[z];
    return MC({ q: `Prior for a price elasticity: ε ~ Normal(${m}, ${s}). Roughly what prior probability does it give to ε > 0 (demand rising with price)?`, a: A, x: O.filter(z => z !== A),
      h: 'How many prior sds above the mean is 0?', s: [`(0 − (${m})) / ${s} = ${z}. Rule of thumb: one tail beyond 1, 2 and 3 sd holds about 16%, 2.5% and 0.1% of a Normal.`], e: `<b>${A}</b> (exactly ${f3(p)}): 0 lies ${z} prior sd above the mean ${m}. ${p > .05 ? 'Too much mass on a wrong sign; tighten the prior or constrain it.' : 'A small mass on the wrong sign.'}` }); } },
], []);

addCtx(CH4_BELTS, 'orange', [
  { d: 1, f: () => { const na = pick([40, 50, 100]), ne = pick([30, 40, 60]), ns = pick([10, 20]);
    return NUM({ q: `A grid approximation of a log-log demand model uses ${na} values of α, ${ne} values of the elasticity ε and ${ns} values of σ. How many posterior evaluations does it need?`, ans: na * ne * ns,
      h: 'Every combination of the three grids.', s: [`${na} × ${ne} × ${ns}.`], e: `<b>${(na * ne * ns).toLocaleString('en-US')}</b>. Grids explode with parameters, which is why Laplace and MCMC exist.` }); } },
  { d: 3, f: () => { const E = [-2.5, -2, -1.5]; let w; do w = [[rint(1, 6), rint(2, 8), rint(1, 6)], [rint(1, 6), rint(2, 8), rint(1, 6)], [rint(1, 5), rint(1, 6), rint(1, 5)]]; while (![25, 40, 50].includes(sum(w.flat()))); const tot = sum(w.flat()), j = rint(0, 2), col = w[0][j] + w[1][j] + w[2][j], a = col / tot;
    return NUM({ q: `Joint grid posterior (unnormalized) for α (rows: 4.0, 4.5, 5.0) and elasticity ε (columns: ${E.join(', ')}):<br>${w.map(r => r.join(' · ')).join('<br>')}<br>What is the marginal posterior probability of ε = ${E[j]}? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Sum the column, divide by the grand total.', s: [`Column sum = ${col}, total = ${tot}.`], e: `<b>${f2(a)}</b>.` }); } },
], []);

addCtx(CH4_BELTS, 'green', [
  { d: 1, f: () => { const m = -rint(12, 25) / 10, s = pick([.1, .15, .2, .25]), lo = m - 1.96 * s;
    return NUM({ q: `The Laplace (quadratic) approximation of a SKU’s elasticity is Normal(${m}, ${s}). What is the lower end of the 95% interval? Round to 2 decimals.`, ans: lo, tol: .006, fa: f2(lo),
      h: 'Mean − 1.96 × sd.', s: [`${m} − 1.96 × ${s}.`], e: `<b>${f2(lo)}</b>.` }); } },
  { d: 3, f: () => { const [m, s] = pick([[-1.2, .2], [-1.4, .2], [-1.6, .2], [-1.3, .3], [-1.6, .3], [-1.4, .4], [-1.8, .4], [-1, .3]]), z = Math.round((-1 - m) / s), p = pnorm5(z), O = ['About 0.5', 'About 0.84', 'About 0.975', 'About 0.999'], A = O[z];
    return MC({ q: `The Laplace posterior of a SKU’s elasticity is Normal(${m}, ${s}). A price cut raises revenue only if ε < −1. Roughly what is Pr(ε < −1)?`, a: A, x: O.filter(x => x !== A),
      h: 'How many posterior sds above the mean is −1?', s: [`(−1 − (${m})) / ${s} = ${z}. About 84%, 97.5% and 99.9% of a Normal lie below +1, +2 and +3 sd.`], e: `<b>${A}</b> (exactly ${f2(p)}): −1 lies ${z} posterior sd above the mean ${m}, so most of the mass is below it.` }); } },
], []);

addCtx(CH4_BELTS, 'blue', [
  { d: 1, f: () => { const a = rint(400, 600), b = rint(2, 8), w = rint(55, 70);
    return NUM({ q: `Weekly sales follow a linear trend centered at week 26: μ = ${a} + ${b} × (week − 26). What is the forecast for week ${w}?`, ans: a + b * (w - 26),
      h: 'Plug in week − 26.', s: [`${a} + ${b} × ${w - 26}.`], e: `<b>${a + b * (w - 26)}</b> units. Centering makes the intercept the level at week 26.` }); } },
  { d: 2, f: () => { const m = pick([-1, -1.5]), s = pick([1, 1.5, 2]), lo = m - 2 * s, ch = lo * 10;
    return NUM({ q: `Prior ε ~ Normal(${m}, ${s}) for a price elasticity. Take the low end of its ±2 sd range. What % change in quantity would a 10% price increase imply there (%ΔQ ≈ ε × 10)?`, ans: ch, tol: .06, fa: f1e(ch),
      h: 'Low end = mean − 2 × sd. Then multiply by 10.', s: [`ε = ${fr(lo, 2)}.`], e: `<b>${f1e(ch)}%</b>. ${ch < -50 ? 'Losing more than half the volume on a 10% increase is implausible for most products: tighten the prior.' : 'Plausible, if aggressive.'}` }); } },
], []);

addCtx(CH4_BELTS, 'purple', [
  { d: 2, f: () => { const sm = pick([3, 5, 8]), s = pick([20, 30, 40]), sd = Math.sqrt(sm * sm + s * s), U = v => `About ${v} units`, A = U(Math.round(sd));
    return MC({ q: `Next week’s sales forecast: the posterior sd of the mean μ is ${sm} units and the residual sd σ is ${s}. Which is closest to the sd of the posterior predictive for next week?`, a: A, x: [U(s + sm), U(s - sm), U(sm)],
      h: 'Predictive variance = var(μ) + σ². Which term dominates?', s: [`${sm}² = ${sm * sm} is small next to ${s}² = ${s * s}.`], e: `<b>${A}</b>: the variance is ${sm * sm} + ${s * s} = ${sm * sm + s * s}, so the sd is ${f1e(sd)}, barely above σ. Process noise (σ) dominates parameter uncertainty; adding the two sds overstates the spread.` }); } },
  cq(1, 'To set safety stock for next week, which interval should you use?', 'The prediction interval for next week’s sales',
    ['The credible band for the average weekly sales', 'The interval of the elasticity coefficient', 'The range of last year’s weekly sales'],
    'Stock must cover an actual week, not the average week.', 'The prediction interval adds the week-to-week noise σ to the uncertainty in the mean; the band of the mean is far too narrow for stocking.'),
], []);

addCtx(CH4_BELTS, 'brown', [
  { d: 3, f: () => { const b = rint(6, 14) * 2, c = pick([.2, .25, .4, .5]), a = rint(100, 200), k = rint(0, 1), b2 = k ? 2 * b : b, c2 = k ? c : 2 * c, t = b / (2 * c), t2 = b2 / (2 * c2), lf = b * b / (4 * c), lf2 = b2 * b2 / (4 * c2);
    const O = ['Peak week and peak lift both halve', 'Peak week doubles, lift goes up 4×', 'Peak week and peak lift both double', 'Peak week halves, peak lift unchanged'], A = O[k];
    return MC({ q: `Weekly sales over the season are modeled as s = ${a} + ${b}t − ${c}t², with t = week of the season. ${k ? `A promotion doubles the linear coefficient to ${b2}` : `A shorter season doubles the curvature to ${c2}`}. What happens to the peak week t* and to the peak lift above ${a}?`, a: A, x: O.filter(z => z !== A),
      h: 'For a + bt − ct², the peak is at t* = b / (2c). Plug it back in to get the lift bt* − ct*².', s: ['The lift simplifies to b² / (4c). How does each formula react to the change?'], e: `<b>${A}.</b> t* = b / (2c) and lift = b² / (4c), with b = weekly growth term and c = curvature. Here t* goes from ${fr(t, 2)} to ${fr(t2, 2)} and the lift from ${fr(lf, 1)} to ${fr(lf2, 1)} units.` }); } },
  cq(1, 'Demand drops sharply once a price crosses R$ 99.90, and is roughly flat on each side. Which model term captures this?', 'A linear spline with a knot at R$ 99.90',
    ['A single straight line in price, fitted to all data', 'A quadratic term in price over the full range', 'A log transform of the quantity sold'],
    'You need a slope that can change at one known price.', 'A spline with a knot at the threshold lets the slope (and with a step term, the level) change there. A global polynomial would bend everywhere.'),
], []);


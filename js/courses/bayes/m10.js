// ================= Module 10 · Maximum Entropy and Generalized Linear Models =================
// running examples: orders routed to 5 warehouses (multiplicity); 2 draws of blue/white marbles; goals per match (Poisson); store conversion (logit link); daily orders (log link)
const s10 = x => (x < 0 ? `− ${fr(-x, 3)}` : `+ ${fr(x, 3)}`);
const ent10 = p => -sum(p.filter(x => x > 0).map(x => x * Math.log(x)));
const ilg10 = x => 1 / (1 + Math.exp(-x));
const lgt10 = p => Math.log(p / (1 - p));
const mult10 = n => fact(sum(n)) / n.reduce((s, k) => s * fact(k), 1);
const pois10 = (k, l) => l ** k * Math.exp(-l) / fact(k);
const pnorm10 = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
// 10 orders over 5 warehouses: from fully concentrated to perfectly flat
const BK10 = [[0, 0, 10, 0, 0], [0, 1, 8, 1, 0], [0, 2, 6, 2, 0], [1, 2, 4, 2, 1], [2, 2, 2, 2, 2]];
const bk10 = n => `(${n.join(', ')})`;
// two-outcome distributions over {p, 1 − p} and five-category distributions
const P2_10 = [.1, .2, .3, .4, .5];
// candidate distributions over (ww, bw, wb, bb) in 2 draws; all have expected blues = 1
const CAND10 = [
  { id: 'A', f: ['1/4', '1/4', '1/4', '1/4'], p: [1 / 4, 1 / 4, 1 / 4, 1 / 4] },
  { id: 'B', f: ['2/6', '1/6', '1/6', '2/6'], p: [2 / 6, 1 / 6, 1 / 6, 2 / 6] },
  { id: 'C', f: ['1/6', '2/6', '2/6', '1/6'], p: [1 / 6, 2 / 6, 2 / 6, 1 / 6] },
  { id: 'D', f: ['1/8', '4/8', '2/8', '1/8'], p: [1 / 8, 4 / 8, 2 / 8, 1 / 8] },
];
// a few non-binomial candidates with other expected values, for the expected-count drills
const EXP10 = [[.1, .2, .3, .4], [.25, .25, .25, .25], [.4, .1, .1, .4], [.05, .15, .2, .6], [.3, .3, .2, .2], [.09, .21, .21, .49]];
const ev10 = q => q[1] + q[2] + 2 * q[3];
const bin2_10 = p => [(1 - p) ** 2, p * (1 - p), (1 - p) * p, p * p];

// ---------- White · 10.1 Entropy and multiplicity ----------
const m10White = [
  cq(1, 'Information entropy H(p) = −Σ p<sub>i</sub> log p<sub>i</sub> measures…', 'The average surprise of a single distribution', ['The surprise from using one distribution for another', 'The spread of the outcome around its mean', 'How far a model’s predictions are from the data'],
    'Which distribution leaves you least sure about the next outcome?', 'Entropy is the expected value of −log p: high when outcomes are spread out, 0 when one outcome is certain. Divergence (Module 7) compares two distributions; entropy describes one.'),
  { d: 1, f: () => { const [p, q] = shuffle(P2_10).slice(0, 2), hi = Math.abs(p - .5) < Math.abs(q - .5) ? p : q, lab = v => `The (${v}, ${fr(1 - v, 1)}) outcome`;
    return MC({ q: `Two binary outcomes: one has probabilities (${p}, ${fr(1 - p, 1)}), the other (${q}, ${fr(1 - q, 1)}). Which has the higher entropy?`, a: lab(hi), x: [lab(hi === p ? q : p), 'Both have the same entropy', 'It depends on the log base'],
      h: 'Entropy H = −Σ p<sub>i</sub> log p<sub>i</sub> is highest when the outcome is hardest to predict.', s: ['For two outcomes, the closer the split is to 0.5 / 0.5, the harder it is to guess.'], e: `<b>${lab(hi)}</b>: its split is closer to 0.5 / 0.5, where two-outcome entropy peaks (log 2 ≈ 0.69 nats). Changing the log base rescales every entropy by the same factor, so it never changes the ranking.` }); } },
  { d: 1, f: () => { const ix = shuffle([0, 1, 2, 3, 4]).slice(0, 4).sort(), w = BK10[ix[3]];
    return MC({ q: '10 distinguishable orders are routed to 5 warehouses. Which counts per warehouse can be produced by the <b>most</b> different routings?', a: bk10(w), x: ix.slice(0, 3).map(i => bk10(BK10[i])),
      h: 'Multiplicity W = N! / (n<sub>1</sub>! ⋯ n<sub>5</sub>!), with N = total orders and n<sub>i</sub> = orders in warehouse i. Every option has the same N!, so compare the denominators.', s: ['A big count like 8! or 10! in the denominator wipes out most routings; small counts (1! = 1, 2! = 2) barely divide.'], e: `<b>${bk10(w)}</b>: the flattest spread. The denominator ∏ n<sub>i</sub>! is smallest when no warehouse holds many orders, so W is largest. (0, 0, 10, 0, 0) can happen in exactly 1 way.` }); } },
  cq(2, 'Why does the maximum entropy distribution tend to be the one you actually observe when many small, independent events pile up?', 'It can arise in the most ways', ['It carries the most information', 'It has the smallest variance', 'It is the most symmetric shape'],
    'Compare how many routings give (2, 2, 2, 2, 2) versus (0, 0, 10, 0, 0).', 'log W / N converges to the entropy as N grows. The flattest distribution consistent with the constraints has overwhelmingly more ways to happen.'),
  tq(2, 'The maximum entropy distribution is the one that adds the most assumptions beyond the known constraints.', false,
    'A flatter distribution claims less about which outcome happens.', 'False. It adds the <i>fewest</i> assumptions: anything less flat would encode information you do not have.'),
  { d: 2, f: () => { const n = pick(BK10.slice(1, 4)), up = Math.random() < .5, mx = Math.max(...n), mn = Math.min(...n.filter(k => k > 0)), ans = up ? 'It increases' : 'It decreases';
    return MC({ q: `The 10 orders landed as ${bk10(n)}. One order is moved <b>${up ? `from the busiest warehouse (${mx}) to the least busy one` : `from a warehouse holding ${mn} to the busiest one (${mx})`}</b>. What happens to the entropy of the shares?`, a: ans, x: [up ? 'It decreases' : 'It increases', 'It stays the same', 'It falls to zero'],
      h: 'Entropy measures how spread out the shares n<sub>i</sub> / N are, with n<sub>i</sub> = orders in warehouse i and N = 10.', s: ['Does the move make the shares flatter or more concentrated?'], e: `<b>${ans}.</b> Moving an order from a fuller to an emptier warehouse flattens the shares, which raises entropy; moving it toward the busiest one concentrates them, which lowers it. N stays 10 either way: entropy depends only on the shares.` }); } },
  cq(3, 'You know only that an outcome lies in one of 5 categories. The maximum entropy distribution is uniform. What changes if you also know the expected value?', 'It becomes the flattest shape that matches that mean', ['It stays uniform, since constraints never change it', 'It becomes a Normal centered on that mean', 'It puts all mass on the category nearest the mean'],
    'Maximum entropy is always "flattest given what you know".', 'Each constraint (a mean, a variance, a range) removes candidates. The winner is the flattest survivor: uniform with no constraints, other shapes with more.'),
  { d: 3, f: () => { const [i, j] = pick([[3, 4], [2, 3], [2, 4], [1, 2], [1, 3]]), a = BK10[i], b = BK10[j], r = mult10(b) / mult10(a);
    return MC({ q: `With 10 orders, ${bk10(b)} can be produced by ${r.toLocaleString('en-US')} times more routings than ${bk10(a)}. Now route 100 orders with the same shares (every count × 10). The ratio of routings…`, a: 'It grows exponentially with N', x: ['It stays the same as before', 'It shrinks back toward 1', 'It grows in proportion to N'],
      h: 'log W / N approaches the entropy H of the shares as N grows, with W = number of routings and N = number of orders.', s: ['So W ≈ e<sup>N·H</sup>, and the ratio of two W’s ≈ e<sup>N·(H<sub>1</sub> − H<sub>2</sub>)</sup>, with H<sub>1</sub>, H<sub>2</sub> = entropies of the two share vectors.'], e: '<b>It grows exponentially with N.</b> The ratio behaves like e<sup>N·ΔH</sup>, with ΔH = the entropy gap between the two share vectors. Ten times more orders raises the ratio roughly to the 10th power, which is why flat outcomes dominate for large N.' }); } },
];
const m10rWhite = [
  { d: 1, f: () => { const p = pick(P2_10), h = ent10([p, 1 - p]);
    return NUM({ q: 'Complete the code. What does the last line print?', v: code(`p <- c(${p}, ${fr(1 - p, 1)})`, '# TODO: H <- entropy of p in nats', 'round(H, 2)'), ans: +h.toFixed(2), tol: .006, fa: f2(h),
      h: 'Entropy is the average surprise: H = −Σ p<sub>i</sub> log p<sub>i</sub>, with natural logs.', s: [`The missing line has the shape ${ic('H <- -sum(p * ____)')}.`, SOL(`p <- c(${p}, ${fr(1 - p, 1)})`, 'H <- -sum(p * log(p))', 'round(H, 2)')], e: `<b>${f2(h)}</b> nats. Two outcomes can reach at most log 2 = 0.69.` }); } },
  { d: 1, f: () => { const n = pick(BK10.slice(1)), W = mult10(n);
    return NUM({ q: '10 distinguishable orders go to 5 warehouses. Complete the code. What does the last line print?', v: code(`n <- c(${n.join(', ')})    # orders per warehouse`, '# TODO: W <- number of routings that produce exactly these counts', 'W'), ans: W,
      h: 'Multiplicity: N! divided by the product of the n<sub>i</sub>! over warehouses.', s: [`Use ${ic('factorial()')} on the total and on each count.`, SOL(`n <- c(${n.join(', ')})`, 'W <- factorial(sum(n)) / prod(factorial(n))', 'W')], e: `<b>${W.toLocaleString('en-US')}</b> routings.` }); } },
  { d: 2, f: () => { const n = pick(BK10.slice(1, 4)), h = ent10(n.map(k => k / 10));
    return NUM({ q: 'Some warehouses may get no orders. Complete the code. What does the last line print?', v: code(`n <- c(${n.join(', ')})    # orders per warehouse`, '# TODO: p <- share of orders per warehouse', '# TODO: H <- entropy of p in nats, counting 0 × log(0) as 0', 'round(H, 2)'), ans: +h.toFixed(2), tol: .006, fa: f2(h),
      h: 'In R, 0 * log(0) is not a number, so empty warehouses must be handled before summing.', s: [`Normalize with ${ic('p <- n / sum(n)')}; then zero out or drop the empty cells, e.g. ${ic('p[p > 0]')}.`, SOL(`n <- c(${n.join(', ')})`, 'p <- n / sum(n)', 'H <- -sum(ifelse(p == 0, 0, p * log(p)))', 'round(H, 2)')], e: `<b>${f2(h)}</b> nats, below the flat log 5 = 1.61.` }); } },
  { d: 2, f: () => { const n = pick(BK10.slice(1)), v = Math.log(mult10(n)) / 10;
    return NUM({ q: 'Write the code yourself: for these counts, compute log(W) / N, where W is the number of routings and N the number of orders. Round to 2 decimals.', v: code(`n <- c(${n.join(', ')})`), ans: +v.toFixed(2), tol: .006, fa: f2(v),
      h: 'Two steps: the multiplicity W, then its natural log divided by the total count.', s: [`W is ${ic('factorial(sum(n)) / prod(factorial(n))')}.`, SOL(`n <- c(${n.join(', ')})`, 'W <- factorial(sum(n)) / prod(factorial(n))', 'round(log(W) / sum(n), 2)')], e: `<b>${f2(v)}</b>. As N grows this approaches the entropy of the shares, ${f2(ent10(n.map(k => k / 10)))}.` }); } },
  { d: 3, f: () => { const [i, j] = pick([[1, 4], [2, 4], [3, 4], [1, 3], [2, 3]]), a = BK10[i], b = BK10[j], ask = pick(['a', 'b']), right = ent10((ask === 'a' ? a : b).map(k => k / 10)),
      wrong = v => -sum(v.map(k => k > 0 ? k * Math.log(k) : 0));
    return NUM({ q: `This code should print the entropy (nats) of each count vector viewed as a distribution. It runs, but the output is wrong. What is the correct entropy of <b>${ask}</b>? Round to 2 decimals.`,
      v: code(`counts <- list(a = c(${a.join(', ')}), b = c(${b.join(', ')}))`, 'H <- sapply(counts, function(q) -sum(ifelse(q == 0, 0, q * log(q))))', 'round(H, 2)', '#>      a      b', `#> ${fx(wrong(a), 2).padStart(6)} ${fx(wrong(b), 2).padStart(6)}`), ans: +right.toFixed(2), tol: .006, fa: f2(right),
      h: 'Entropy is defined on probabilities. What goes into the function here?', s: [`The function body needs ${ic('q <- q / sum(q)')} before the entropy line.`, SOL(`counts <- list(a = c(${a.join(', ')}), b = c(${b.join(', ')}))`, 'H <- sapply(counts, function(q) { q <- q / sum(q); -sum(ifelse(q == 0, 0, q * log(q))) })', 'round(H, 2)')], e: `<b>${f2(right)}</b>. Without normalizing, the code computes −Σ n log n on raw counts, which can even be negative.` }); } },
  { d: 3, f: () => { const ord = shuffle([0, 1, 2, 3, 4]), k = ord.indexOf(4) + 1, lst = ord.map(i => `c(${BK10[i].join(', ')})`);
    return NUM({ q: 'Complete the code: write the entropy function (it receives counts, not shares). What does the last line print?', v: code(`stores <- list(${lst.slice(0, 2).join(', ')},`, `               ${lst.slice(2).join(', ')})`, '# TODO: H <- function(n) { ... } returning the entropy (nats) of the counts as shares', 'which.max(sapply(stores, H))'), ans: k,
      h: 'Inside the function: counts to shares, then −Σ p log p with 0 log 0 = 0.', s: [`Skeleton: ${ic('H <- function(n) { p <- n / sum(n); ____ }')}.`, SOL(`stores <- list(${lst.join(', ')})`, 'H <- function(n) { p <- n / sum(n); -sum(ifelse(p == 0, 0, p * log(p))) }', 'which.max(sapply(stores, H))')], e: `<b>${k}</b>: the flat (2, 2, 2, 2, 2) is the maximum entropy spread.` }); } },
];

// ---------- Yellow · 10.1.1 Maximum entropy distributions ----------
const m10Yellow = [
  cq(1, 'A continuous variable can take any real value and all you know is its mean and its (finite) variance. The maximum entropy distribution is…', 'Normal', ['Uniform', 'Exponential', 'Student-t'],
    'This is the justification for Gaussian likelihoods.', 'Among all distributions on the real line with a given variance, the Normal has the highest entropy: it is the most conservative choice.'),
  cq(1, 'A variable is always positive (e.g. time between orders) and all you know is its mean. The maximum entropy distribution is…', 'Exponential', ['Gamma', 'Log-normal', 'Half-normal'],
    'Positive support plus one constraint: the average.', 'Positive support with a fixed mean gives the exponential. Gamma and log-normal are maximum entropy only with a second constraint (on log x); the half-normal fixes E[x²], not E[x].'),
  { d: 1, f: () => { const w = pick([2, 5, 10, 20, 50]), k = pick([2, 3]);
    return MC({ q: `A delivery time is equally likely anywhere in a window of ${w} hours, Uniform(0, ${w}). The window is stretched to ${k * w} hours, Uniform(0, ${k * w}). What happens to the entropy?`, a: `It rises by log ${k}`, x: [`It is multiplied by ${k}`, 'It stays the same', `It falls by log ${k}`],
      h: 'For Uniform(a, b): H = log(b − a), with b − a = width of the window.', s: [`log(${k} × width) = log ${k} + log(width).`], e: `<b>It rises by log ${k}</b> (≈ ${f2(Math.log(k))} nats), whatever the starting width. A wider window is harder to predict, and the log turns “${k} times wider” into “+ log ${k}”.` }); } },
  { d: 2, f: () => { const s = pick([.5, 1, 2, 3, 5, 10]), [m1, m2] = pick([[0, 10], [100, 500], [5, 50]]);
    return MC({ q: `Two Normal distributions have the same σ = ${s}: Normal(${m1}, ${s}) and Normal(${m2}, ${s}). Which has the higher entropy?`, a: 'They have the same entropy', x: [`Normal(${m2}, ${s})`, `Normal(${m1}, ${s})`, 'It depends on how far apart the means are'],
      h: 'For a Normal: H = ½ log(2πeσ²), with σ = standard deviation.', s: ['Which parameters appear in that formula?'], e: '<b>They have the same entropy.</b> Shifting a distribution moves it without changing its shape, and entropy depends only on the shape: ½ log(2πeσ²) has no mean in it.' }); } },
  { d: 2, f: () => { const m = pick([.5, 2, 3, 5, 10]);
    return MC({ q: `Minutes between orders are positive with mean ${m}. Two candidates: an Exponential with mean ${m}, and a Uniform(0, ${2 * m}), which also has mean ${m}. Which has the higher entropy?`, a: `The Exponential with mean ${m}`, x: [`The Uniform on (0, ${2 * m})`, 'They have the same entropy', 'It depends on the value of the mean'],
      h: 'Maximum entropy: among all positive distributions with a fixed mean, one shape is the flattest.', s: ['The Uniform also adds a hard upper limit that you do not actually know.'], e: `<b>The Exponential with mean ${m}.</b> It is the maximum entropy distribution for a positive variable with a known mean, so no other candidate with that mean can beat it. Its entropy is 1 + log ${m}; the Uniform’s is log ${2 * m} = log 2 + log ${m}, lower by 1 − log 2 ≈ 0.31 for any mean.` }); } },
  cq(2, 'You choose a Gaussian likelihood for the residuals of a regression although you do not believe the errors are exactly Normal. The maximum entropy argument for this is…', 'It adds the fewest assumptions beyond a finite variance', ['It is the best-fitting likelihood for real residuals', 'The central limit theorem makes the residuals Normal', 'It is the only likelihood with a closed-form posterior'],
    'Think "most conservative", not "most accurate".', 'The Normal is the least informative distribution with a given variance. It is a safe default, not a claim about how the errors were generated.'),
  { d: 3, f: () => { const [a, b] = pick([[.5, 2], [1, 5], [2, 10], [1, 3]]), k = pick([2, 3]);
    return MC({ q: `Compare two entropy gaps, where the second number is σ: H[Normal(0, ${k * a})] − H[Normal(0, ${a})] and H[Normal(0, ${k * b})] − H[Normal(0, ${b})].`, a: 'The two gaps are equal', x: ['The first gap is larger', 'The second gap is larger', 'It depends on the units'],
      h: 'For a Normal: H = ½ log(2πeσ²) = ½ log(2πe) + log σ.', s: [`Each gap is log(${k}σ) − log σ.`], e: `<b>The two gaps are equal</b>: both are log ${k} ≈ ${f2(Math.log(k))} nats. Scaling σ by a factor c adds log c to the entropy, whatever σ you start from (and whatever units you use).` }); } },
  { d: 3, f: () => { const s = pick([1, 2, 5]);
    return MC({ q: `A Normal and a Uniform both have standard deviation ${s} (the Uniform has width ${s}√12). Which has the higher entropy, and does the gap depend on σ?`, a: 'The Normal, by a gap that is the same for any σ', x: ['The Normal, by a gap that grows with σ', 'The Uniform, by a gap that is the same for any σ', 'The Uniform, by a gap that grows with σ'],
      h: 'H(Normal) = ½ log(2πeσ²) = ½ log(2πe) + log σ. H(Uniform) = log(width) = log √12 + log σ.', s: ['Both contain + log σ. What is left after subtracting?', 'Maximum entropy: for a fixed variance on the real line, which shape is the flattest?'], e: '<b>The Normal, by a gap that is the same for any σ.</b> The log σ terms cancel, leaving ½ log(2πe) − log √12 ≈ 0.18 nats. With the same variance the Normal always wins: it is the maximum entropy distribution for a fixed variance.' }); } },
];
const m10rYellow = [
  { d: 1, f: () => { const s = pick([.5, 1, 2, 3]), h = .5 * Math.log(2 * Math.PI * Math.E * s * s);
    return NUM({ q: 'Complete the code. What does the last line print?', v: code(`s <- ${s}    # standard deviation`, '# TODO: H <- entropy (nats) of a Normal with sd s', 'round(H, 2)'), ans: +h.toFixed(2), tol: .006, fa: f2(h),
      h: 'For a Normal, H = ½ log(2πeσ²); the mean does not enter.', s: [`In R, e is ${ic('exp(1)')} and π is ${ic('pi')}.`, SOL(`s <- ${s}`, 'H <- 0.5 * log(2 * pi * exp(1) * s^2)', 'round(H, 2)')], e: `<b>${f2(h)}</b> nats.` }); } },
  { d: 2, f: () => { const m = pick([2, 4, 5, 10]), t = pick([1, 3, 6]), v = Math.exp(-t / m);
    return NUM({ q: 'You only know that waiting times are positive with mean m. Complete the simulation. About what does the last line print? Round to 2 decimals.', v: code(`m <- ${m}; t <- ${t}`, '# TODO: x <- 100,000 draws from the maximum entropy distribution for a positive time with mean m', 'round(mean(x > t), 2)'), ans: v, tol: .012, fa: f2(v),
      h: 'Positive support plus a known mean gives the Exponential. R parameterizes it by its rate.', s: [`${ic('rexp(1e5, rate = ____)')}, with rate = 1 / mean.`, SOL(`m <- ${m}; t <- ${t}`, 'x <- rexp(1e5, rate = 1 / m)', 'round(mean(x > t), 2)')], e: `About <b>${f2(v)}</b> = e<sup>−t/m</sup>.` }); } },
  { d: 2, f: () => { const r = pick([.5, .25, .2, .1]), h = 1 - Math.log(r);
    return NUM({ q: 'Entropy is the average of −log density. Complete the code. About what does the last line print? Round to 2 decimals.', v: code(`r <- ${r}`, 'x <- rexp(1e6, rate = r)', '# TODO: H <- Monte Carlo estimate of the entropy of this Exponential', 'round(H, 2)'), ans: h, tol: .02, fa: f2(h),
      h: 'Evaluate the log density at every draw, average, flip the sign.', s: [`${ic('dexp(x, rate = r, log = TRUE)')} gives the log density.`, SOL(`r <- ${r}`, 'x <- rexp(1e6, rate = r)', 'H <- -mean(dexp(x, rate = r, log = TRUE))', 'round(H, 2)')], e: `<b>≈ ${f2(h)}</b>, the exact 1 + log(mean) with mean 1 / r.` }); } },
  { d: 2, f: () => { const s = pick([1, 2, 3]), m = pick([1, 2, 4]), v = .5 * Math.log(2 * Math.PI * Math.E * s * s) - (1 + Math.log(m));
    return NUM({ q: `Write the code yourself: entropy (nats) of a Normal with sd ${s} minus the entropy of an Exponential with mean ${m}. Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Normal: ½ log(2πeσ²). Exponential with mean μ: 1 + log μ.', s: ['Write each entropy on its own line, then subtract.', SOL(`h_norm <- 0.5 * log(2 * pi * exp(1) * ${s}^2)`, `h_exp <- 1 + log(${m})`, 'round(h_norm - h_exp, 2)')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 3, f: () => { const w = pick([3, 5, 8]), h = Math.log(w);
    return NUM({ q: `This should estimate the entropy of Uniform(0, ${w}) by simulation. It runs, but the estimate is wrong. What is the correct entropy? Round to 2 decimals.`, v: code(`x <- runif(1e6, 0, ${w})`, `round(-mean(log(punif(x, 0, ${w}))), 2)`, '#> [1] 1'), ans: +h.toFixed(2), tol: .006, fa: f2(h),
      h: 'Entropy averages −log <i>density</i>. Which function returns the density?', s: [`Replace ${ic('punif')} (the CDF) with ${ic('dunif')}; for a Uniform the density is constant, 1/${w}.`, SOL(`x <- runif(1e6, 0, ${w})`, `round(-mean(log(dunif(x, 0, ${w}))), 2)`)], e: `<b>${f2(h)}</b> = log(${w}). The buggy line averages −log of a Uniform(0, 1) value, which is always about 1.` }); } },
  { d: 3, f: () => { const m = pick([2, 4, 5]), kind = pick(['Exponential', 'Normal', 'Uniform', 'Gamma']); let mi, q1, md, mn, q3, mx, sd;
      if (kind === 'Exponential') { mi = 0; q1 = m * Math.log(4 / 3); md = m * Math.log(2); mn = m; q3 = m * Math.log(4); mx = 13 * m; sd = m; }
      else if (kind === 'Normal') { mn = 3 * m; sd = m; mi = mn - 4.3 * sd; q1 = mn - .674 * sd; md = mn; q3 = mn + .674 * sd; mx = mn + 4.3 * sd; }
      else if (kind === 'Uniform') { mi = 0; q1 = m / 2; md = m; mn = m; q3 = 1.5 * m; mx = 2 * m; sd = 2 * m / Math.sqrt(12); }
      else { mi = .002 * m; q1 = .5757 * m; md = .8913 * m; mn = m; q3 = 1.3067 * m; mx = 4.5 * m; sd = m / Math.sqrt(3); }
    return MC({ q: '<code>x</code> holds 100,000 simulated values from one distribution (you do not have the data). Which distribution generated them?', v: code('summary(x); sd(x)', '#>    Min. 1st Qu.  Median    Mean 3rd Qu.    Max.', `#> ${[mi, q1, md, mn, q3, mx].map(v => fx(v, 2).padStart(7)).join(' ')}`, `#> [1] ${fx(sd, 2)}`),
      a: kind, x: ['Exponential', 'Normal', 'Uniform', 'Gamma'].filter(k => k !== kind),
      h: 'Check the support (minimum), the symmetry (median vs mean) and how sd compares with the mean.', s: ['Exponential: sd = mean, median ≈ 0.69 × mean. Normal: symmetric, can go below 0. Uniform: hard limits, sd = width / √12. Gamma with shape 3: sd = mean / √3.'], e: `<b>${kind}</b>.` }); } },
];

// ---------- Orange · 10.1.2 The binomial as maximum entropy ----------
const m10Orange = [
  { d: 1, f: () => { const q = pick(EXP10), e = ev10(q);
    return NUM({ q: `Two draws, each blue (b) or white (w). A distribution assigns Pr(ww, bw, wb, bb) = (${q.join(', ')}). What is the expected number of blue marbles? Round to 2 decimals.`, ans: e, tol: .006, fa: f2(e),
      h: 'Blues per outcome: ww = 0, bw = 1, wb = 1, bb = 2.', s: [`0 × ${q[0]} + 1 × ${q[1]} + 1 × ${q[2]} + 2 × ${q[3]}.`], e: `<b>${f2(e)}</b>.` }); } },
  { d: 1, f: () => { const p = pick([.3, .4, .6, .7, .8]), v = 2 * p * (1 - p);
    return NUM({ q: `Each draw is blue with probability ${p}, independently. What is the probability of exactly one blue in 2 draws? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Two orders give one blue: bw and wb.', s: [`2 × ${p} × ${fr(1 - p, 1)}.`], e: `<b>${f2(v)}</b>.` }); } },
  cq(1, 'The binomial is the maximum entropy distribution for a count of successes when…', 'Trials have two outcomes and only the mean count is fixed', ['Counts have no upper limit and only the mean is fixed', 'Trials have two outcomes and the variance is also fixed', 'Trials have known but different success probabilities'],
    'What do you know, and what do you not know, about the trials?', 'Two possible outcomes per trial and a fixed expected value: then the binomial (constant p) is the flattest distribution. It assumes nothing more.'),
  { d: 2, f: () => { const c = pick(CAND10.slice(1));
    return MC({ q: `Distribution ${c.id} over (ww, bw, wb, bb) is (${c.f.join(', ')}). Like the flat distribution A = (1/4, 1/4, 1/4, 1/4), its expected number of blues is 1. How does the entropy of ${c.id} compare with that of A?`, a: 'Lower than A’s', x: ['Higher than A’s', 'Equal to A’s', 'Zero, unlike A’s'],
      h: 'With four outcomes, entropy can be at most log 4, reached only by the flat distribution.', s: [`Is ${c.id} flat?`], e: `<b>Lower than A’s.</b> A spreads probability evenly over all four outcomes, so it has the largest possible entropy for four outcomes, log 4 ≈ 1.39. ${c.id} is uneven, so it falls below that even with the same expected value. A is also the binomial with p = 0.5.` }); } },
  { d: 2, f: () => { const E = pick([1.2, 1.4, 1.6]), p = E / 2, v = p * p;
    return NUM({ q: `You know only that 2 draws produce ${E} blue marbles on average. The maximum entropy distribution is binomial. What is Pr(bb)? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'For the binomial, expected count = n × p.', s: [`p = ${E} / 2 = ${fr(p, 2)}.`, `Pr(bb) = p² = ${fr(p, 2)}².`], e: `<b>${f2(v)}</b>.` }); } },
  tq(2, 'Among all distributions over (ww, bw, wb, bb) with expected blues equal to 1, the flat one (1/4 each) has the highest entropy, and it is the binomial with p = 0.5.', true,
    'Expand the binomial for n = 2, p = 0.5.', 'True. (1 − p)², p(1 − p), (1 − p)p, p² all equal 1/4 when p = 0.5.'),
  cq(3, 'You simulate 100,000 random distributions over (ww, bw, wb, bb), each forced to have expected blues = 1.4, and compute their entropies. The largest entropy you find…', 'Approaches the binomial with p = 0.7 from below', ['Exceeds the binomial with p = 0.7, given enough draws', 'Belongs to the flat distribution with 1/4 each', 'Approaches the binomial with p = 0.5 from below'],
    'The flat distribution has expected blues 1, not 1.4.', 'The binomial with p = 0.7 is the maximum entropy distribution under that constraint; random search can only approach it.'),
  { d: 3, f: () => { const [p, q] = shuffle(pick([[.3, .7], [.2, .8], [.6, .8], [.7, .9], [.4, .8], [.3, .6]])), sym = Math.abs(p + q - 1) < 1e-9, hi = Math.abs(p - .5) < Math.abs(q - .5) ? p : q, lab = v => `The distribution with p = ${v}`, same = 'Both have the same entropy', a = sym ? same : lab(hi);
    return MC({ q: `Two binomial sequence distributions for 2 draws over (ww, bw, wb, bb): one with p = ${p}, the other with p = ${q}, where p = probability of blue on each draw. Which has the higher entropy?`, a, x: [lab(p), lab(q), same].filter(o => o !== a),
      h: 'The 2 draws are independent, so the sequence entropy is twice the entropy of a single draw.', s: ['For one draw, which p makes the outcome hardest to predict? Swapping blue and white (p ↔ 1 − p) only relabels the outcomes.'], e: sym ? `<b>${same}.</b> p = ${p} and p = ${q} are mirror images: swapping blue and white turns one into the other, and relabeling outcomes never changes entropy.` : `<b>${lab(hi)}</b>: it is closer to 0.5, where each draw is hardest to predict. The sequence entropy is twice the per-draw entropy, so the ranking follows the distance |p − 0.5|.` }); } },
];
const m10rOrange = [
  { d: 1, f: () => { const q = pick(EXP10), e = ev10(q);
    return NUM({ q: 'Two draws, outcomes ordered as (ww, bw, wb, bb). Complete the code. What does the last line print?', v: code(`q <- c(${q.join(', ')})    # Pr(ww, bw, wb, bb)`, '# TODO: blues <- number of blue marbles in each outcome', 'sum(q * blues)'), ans: +e.toFixed(2), tol: .006, fa: fr(e, 2),
      h: 'Count the b’s in each label.', s: [`${ic('blues <- c(0, ____, ____, 2)')}.`, SOL(`q <- c(${q.join(', ')})`, 'blues <- c(0, 1, 1, 2)', 'sum(q * blues)')], e: `<b>${fr(e, 2)}</b> expected blues.` }); } },
  { d: 1, f: () => { const p = pick([.3, .4, .6, .7]), v = 1 - (1 - p) ** 2;
    return NUM({ q: 'Each draw is blue with probability p. Complete the code. What does the last line print?', v: code(`p <- ${p}`, '# TODO: p_any <- probability of at least one blue in 2 draws, using dbinom()', 'round(p_any, 2)'), ans: +v.toFixed(2), tol: .006, fa: f2(v),
      h: 'At least one = 1 − Pr(zero blues).', s: [`${ic('1 - dbinom(0, size = 2, prob = p)')}.`, SOL(`p <- ${p}`, 'p_any <- 1 - dbinom(0, size = 2, prob = p)', 'round(p_any, 2)')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 2, f: () => { const p = pick([.3, .6, .7, .8]), h = ent10(bin2_10(p));
    return NUM({ q: 'Complete the code. What does the last line print?', v: code(`p <- ${p}    # probability of blue on each draw`, '# TODO: q <- Pr(ww, bw, wb, bb) for 2 independent draws', '# TODO: H <- entropy of q (nats)', 'round(H, 2)'), ans: +h.toFixed(2), tol: .006, fa: f2(h),
      h: 'Multiply the per-draw probabilities in each sequence; then −Σ q log q.', s: [`${ic('q <- c((1 - p)^2, p * (1 - p), ____, p^2)')}.`, SOL(`p <- ${p}`, 'q <- c((1 - p)^2, p * (1 - p), (1 - p) * p, p^2)', 'H <- -sum(q * log(q))', 'round(H, 2)')], e: `<b>${f2(h)}</b>: the highest entropy among all distributions with expected blues ${fr(2 * p, 1)}.` }); } },
  { d: 2, f: () => { const ord = shuffle(CAND10), k = ord.findIndex(c => c.id === 'A'), nm = 'WXYZ', el = ord.map((c, j) => `${nm[j]} = c(${c.f.join(', ')})`);
    return MC({ q: 'All four distributions over (ww, bw, wb, bb) have expected blues = 1. Write code that prints the name of the one with the highest entropy. Which name does it print?', v: code(`cands <- list(${el.slice(0, 2).join(', ')},`, `              ${el.slice(2).join(', ')})`), a: nm[k], x: [0, 1, 2, 3].filter(j => j !== k).map(j => nm[j]),
      h: 'Apply an entropy function to every element, then take the name of the maximum.', s: [`${ic('names(which.max(sapply(cands, H)))')}, after defining H.`, SOL(`cands <- list(${el.join(', ')})`, 'H <- function(q) -sum(q * log(q))', 'names(which.max(sapply(cands, H)))')], e: `<b>${nm[k]}</b>: the flat distribution, which is the binomial with p = 0.5.` }); } },
  { d: 3, f: () => { const q = pick(EXP10.filter(v => Math.abs(ev10(v) - 1) > .01)), right = ev10(q), wrong = q[1] + 2 * q[2];
    return NUM({ q: 'This should print the expected number of blues for (ww, bw, wb, bb). It runs (with a warning), but the value is wrong. What is the correct expected number? Round to 2 decimals.', v: code(`q <- c(${q.join(', ')})`, 'sum(q * c(0, 1, 2))', `#> [1] ${fr(wrong, 2)}`), ans: +right.toFixed(2), tol: .006, fa: fr(right, 2),
      h: 'How many outcomes are there, and how many weights?', s: ['R recycles the 3 weights over 4 outcomes as (0, 1, 2, 0). The weights must be (0, 1, 1, 2).', SOL(`q <- c(${q.join(', ')})`, 'sum(q * c(0, 1, 1, 2))')], e: `<b>${fr(right, 2)}</b>. Silent recycling is a classic R bug: check vector lengths.` }); } },
  { d: 3, f: () => { const [i, j] = pick([[0, 3], [0, 1], [2, 3], [1, 3], [0, 2]]), A = CAND10[i], B = CAND10[j], d = ent10(A.p) - ent10(B.p);
    return NUM({ q: `Write the code yourself: entropy of candidate ${A.id} minus entropy of candidate ${B.id}. Round to 3 decimals.`, v: code(`${A.id} <- c(${A.f.join(', ')})    # Pr(ww, bw, wb, bb)`, `${B.id} <- c(${B.f.join(', ')})`), ans: +d.toFixed(3), tol: .0006, fa: f3(d),
      h: 'Define one entropy function and reuse it.', s: [`${ic('H <- function(q) -sum(q * log(q))')}.`, SOL(`${A.id} <- c(${A.f.join(', ')}); ${B.id} <- c(${B.f.join(', ')})`, 'H <- function(q) -sum(q * log(q))', `round(H(${A.id}) - H(${B.id}), 3)`)], e: `<b>${f3(d)}</b>. Both have expected blues = 1; the flatter one wins.` }); } },
];

// ---------- Green · 10.2.1 The exponential family ----------
const FAM10 = ['Normal', 'Binomial', 'Poisson', 'Exponential', 'Gamma'];
const FAMLAB10 = { Normal: 'Normal(μ, σ²)', Binomial: 'Binomial(n, p)', Poisson: 'Poisson(λ)', Exponential: 'Exponential(λ)', Gamma: 'Gamma(α, β)', 'Negative binomial': 'NegBin(μ, φ)', Bernoulli: 'Bernoulli(p)' };
const OUT10 = [
  ['Number of buyers among 50 visitors to a product page', 'Binomial'],
  ['Number of goals a team scores in a match', 'Poisson'],
  ['Number of orders a store receives per day (no fixed upper limit)', 'Poisson'],
  ['Minutes until the next customer arrives', 'Exponential'],
  ['Minutes until the first goal in a match', 'Exponential'],
  ['Adult height in cm', 'Normal'],
  ['Days until a machine’s 3rd breakdown', 'Gamma'],
  ['Number of free throws made out of 10 attempts', 'Binomial'],
  ['Residual of log-price around a regression line', 'Normal'],
];
const m10Green = [
  { d: 1, f: () => { const [o, a] = pick(OUT10);
    return MC({ q: `Which distribution is the natural (maximum entropy) default for: <b>${o}</b>?`, a: FAMLAB10[a], x: shuffle(FAM10.filter(f => f !== a)).slice(0, 3).map(f => FAMLAB10[f]),
      h: 'Ask: continuous or count? Bounded above? A waiting time?', e: `${a}. Counts out of a known n → Binomial; unbounded counts → Poisson; time to one event → Exponential; time to several events → Gamma; continuous with a finite variance → Normal.` }); } },
  { d: 1, f: () => { const l = pick([.7, .8, 1.4, 1.7, 2.3, 2.6]), k = Math.floor(l), lab = j => `${j} goal${j === 1 ? '' : 's'}`;
    return MC({ q: `A team scores Poisson(λ = ${l}) goals per match. Which number of goals is the <b>most likely</b>?`, a: lab(k), x: [0, 1, 2, 3].filter(j => j !== k).map(lab),
      h: 'Pr(Y = k) = λ<sup>k</sup> e<sup>−λ</sup> / k!, with Y = goals, k = a specific count and λ = expected goals. Compare neighbors with a ratio.', s: ['Pr(k) / Pr(k − 1) = λ / k: the probability keeps rising while λ / k > 1.'], e: `<b>${lab(k)}</b>. Each step up multiplies the probability by λ / k = ${l} / k, which stays above 1 only while k < ${l}. So the most likely count is the whole part of λ.` }); } },
  cq(1, 'For a Poisson distribution with rate λ…', 'Mean and variance are both λ', ['The mean is λ and the variance is λ²', 'The variance is fixed at 1', 'The mean is 1 / λ'],
    'One parameter controls both moments.', 'Mean = variance = λ. When the data’s variance is much larger than the mean (overdispersion), the Poisson is too narrow.'),
  { d: 2, f: () => { const [[n1, p1], [n2, p2]] = shuffle([[1000, .002], [500, .004], [2000, .001], [400, .005]]).slice(0, 2), N = v => v.toLocaleString('en-US'), big = n1 > n2 ? 'A' : 'B', small = big === 'A' ? 'B' : 'A';
    return MC({ q: `Store A has ${N(n1)} visitors who each convert with probability ${p1}; store B has ${N(n2)} visitors at ${p2}. Using the Poisson approximation, which store is more likely to have <b>zero</b> conversions?`, a: 'Both are about equally likely', x: [`Store ${big}, with more visitors`, `Store ${small}, with fewer visitors`, 'Neither: zero is impossible here'],
      h: 'Many trials, small p: Binomial(n, p) ≈ Poisson(λ = np), with n = visitors and p = conversion probability.', s: ['Compute λ = np for each store. What does Pr(0) = e<sup>−λ</sup> depend on?'], e: `<b>Both are about equally likely.</b> λ = ${N(n1)} × ${p1} = ${N(n2)} × ${p2} = 2 in both stores, and the Poisson depends only on λ, so Pr(0) ≈ e<sup>−2</sup> ≈ 0.14 in each. The Poisson is the binomial when n is huge and p small.` }); } },
  { d: 2, f: () => { const m = pick([2, 4, 5]), t = pick([1, 3, 5]), k = pick([2, 3]);
    return MC({ q: `Store A: time to the next order is Exponential with mean ${m} minutes. Store B: Exponential with mean ${k * m} minutes. Compare Pr(A waits more than ${t} minutes) with Pr(B waits more than ${k * t} minutes).`, a: 'Both probabilities are equal', x: ['The first probability is larger', 'The second probability is larger', `The second is the first divided by ${k}`],
      h: 'Pr(T > t) = e<sup>−t / mean</sup>, with T = waiting time and t = threshold.', s: ['Only the ratio t / mean enters. Compute it for each store.'], e: `<b>Both probabilities are equal</b>: e<sup>−${t}/${m}</sup> = e<sup>−${k * t}/${k * m}</sup>. Only the threshold measured in units of the mean matters, so rescaling time (minutes to hours, or a store ${k} times slower) changes nothing.` }); } },
  cq(2, 'Why is a Normal likelihood a poor choice for a count that is usually 0, 1 or 2?', 'It allows negative counts and ignores the mean–variance link', ['It cannot include predictors without a link function', 'Small counts always have a variance exactly equal to 1', 'It has lower entropy than the Poisson for any small count'],
    'Look at the support and at the mean–variance relationship.', 'Small counts are bounded at 0, discrete and more variable when the mean is larger. The Poisson (or binomial) builds all three facts in.'),
  tq(3, 'Every distribution in the exponential family (Normal, binomial, Poisson, exponential, gamma, …) is the maximum entropy distribution for some set of constraints.', true,
    'Each one corresponds to fixing certain expected values on a given support.', 'True. That is why GLMs built on this family are principled defaults: each likelihood is the flattest one consistent with what you assume.'),
  { d: 3, f: () => { const y = shuffle([0, 1, 1, 2, pick([2, 3]), pick([3, 4]), pick([5, 6, 8]), pick([9, 12])]), m = sum(y) / 8, v = sum(y.map(x => (x - m) ** 2)) / 7, sd = Math.sqrt(v);
    return MC({ q: `Weekly returns of one SKU: ${y.join(', ')}. Mean ≈ ${fr(m, 1)}, standard deviation ≈ ${fr(sd, 1)}. Which likelihood is the safer default for these counts?`, a: 'A gamma-Poisson likelihood', x: ['A plain Poisson likelihood', 'A binomial likelihood for the counts', 'A Normal likelihood for the counts'],
      h: 'A Poisson forces variance = mean. Square the sd to get the variance and compare.', s: [`Variance ≈ ${fr(sd, 1)}² ≈ ${fr(v, 0)}, against a mean of about ${fr(m, 1)}.`], e: `<b>A gamma-Poisson likelihood</b> (negative binomial). The variance (about ${fr(v, 1)}) is ${fr(v / m, 1)} times the mean, far above the 1 a Poisson allows: overdispersion. Counts with no fixed maximum rule out the binomial, and the Normal ignores the floor at 0.` }); } },
];
const m10rGreen = [
  { d: 1, f: () => { const l = pick([1.2, 1.5, 2.5]), k = pick([0, 1, 2, 3]), v = pois10(k, l);
    return NUM({ q: 'Goals per match average λ. Complete the code. What does the last line print? Round to 3 decimals.', v: code(`lambda <- ${l}; k <- ${k}`, '# TODO: pk <- probability of exactly k goals', 'round(pk, 3)'), ans: +v.toFixed(3), tol: .0006, fa: f3(v),
      h: 'Unbounded counts with a known average: Poisson.', s: [`${ic('dpois(k, lambda)')}.`, SOL(`lambda <- ${l}; k <- ${k}`, 'pk <- dpois(k, lambda)', 'round(pk, 3)')], e: `<b>${f3(v)}</b>.` }); } },
  { d: 1, f: () => { const m = pick([2, 4, 5, 10]), t = pick([1, 3, 5, 8]), v = Math.exp(-t / m);
    return NUM({ q: 'Complete the code. What does the last line print?', v: code(`m <- ${m}; t <- ${t}    # mean wait (minutes) and threshold`, '# TODO: p_long <- probability that the wait exceeds t', 'round(p_long, 2)'), ans: +v.toFixed(2), tol: .006, fa: f2(v),
      h: 'Survival = 1 − CDF; the Exponential is set by its rate.', s: [`${ic('1 - pexp(t, rate = 1 / m)')}, or ${ic('pexp(t, 1 / m, lower.tail = FALSE)')}.`, SOL(`m <- ${m}; t <- ${t}`, 'p_long <- 1 - pexp(t, rate = 1 / m)', 'round(p_long, 2)')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 2, f: () => { const y = shuffle([0, 0, 0, 1, 1, 2, pick([0, 3]), pick([0, 5, 7]), pick([1, 4]), pick([0, 9])]), m = sum(y) / 10, o0 = y.filter(v => v === 0).length / 10, d = o0 - Math.exp(-m);
    return NUM({ q: 'Daily returns of one SKU. Complete the code. What does the last line print?', v: code(`y <- c(${y.join(', ')})`, '# TODO: obs0 <- share of days with zero returns', '# TODO: pois0 <- Pr(0) under a Poisson with the same mean', 'round(obs0 - pois0, 2)'), ans: +d.toFixed(2), tol: .006, fa: f2(d),
      h: 'A Poisson with mean λ puts e<sup>−λ</sup> on zero.', s: [`${ic('obs0 <- mean(y == 0)')}; ${ic('pois0 <- dpois(0, mean(y))')}.`, SOL(`y <- c(${y.join(', ')})`, 'obs0 <- mean(y == 0)', 'pois0 <- dpois(0, mean(y))', 'round(obs0 - pois0, 2)')], e: `<b>${f2(d)}</b>. ${d > .1 ? 'Many more zeros than a Poisson expects: overdispersion or zero inflation.' : 'Zeros roughly as a Poisson expects.'}` }); } },
  { d: 2, f: () => { const r = pick([.5, 1, 2]), t = pick([1, 2, 3]), v = 1 - Math.exp(-r * t) * (1 + r * t);
    return NUM({ q: 'Breakdowns happen at a constant rate. Complete the code. What does the last line print?', v: code(`r <- ${r}; t <- ${t}    # breakdowns per day, days`, '# TODO: p2 <- probability that the 2nd breakdown happens within t days', 'round(p2, 2)'), ans: +v.toFixed(2), tol: .006, fa: f2(v),
      h: 'The wait for the 2nd event is the sum of two Exponential waits: a Gamma with shape 2.', s: [`${ic('pgamma(t, shape = 2, rate = r)')}.`, SOL(`r <- ${r}; t <- ${t}`, 'p2 <- pgamma(t, shape = 2, rate = r)', 'round(p2, 2)')], e: `<b>${f2(v)}</b>.` }); } },
  { d: 3, f: () => { const df = pick([48, 60, 96]), ratio = pick([2.2, 3.1, 4.4]), dev = +(ratio * df).toFixed(1), f = Math.sqrt(dev / df);
    return NUM({ q: 'Output of a Poisson GLM of daily SKU returns (you do not have the data). If you refit it as quasi-Poisson, by what factor do the standard errors grow? Round to 2 decimals.', v: code('m <- glm(returns ~ promo + weekday, family = poisson, data = d)', 'summary(m)', '#> ...', `#>     Residual deviance: ${fx(dev, 1)}  on ${df}  degrees of freedom`), ans: f, tol: .006, fa: f2(f),
      h: 'Deviance / degrees of freedom estimates the dispersion φ; standard errors scale by √φ.', s: [`φ ≈ ${fx(dev, 1)} / ${df}.`, SOL(`phi <- ${fx(dev, 1)} / ${df}`, 'round(sqrt(phi), 2)')], e: `<b>${f2(f)}</b>. A Poisson that ignores overdispersion is overconfident by this factor.` }); } },
  { d: 3, f: () => { const l = pick([1.3, 1.6, 2.4]), v = Math.exp(-l);
    return NUM({ q: `This should estimate the probability that a team averaging ${l} goals scores none. It runs, but the estimate is wrong. What is the correct probability? Round to 3 decimals.`, v: code(`goals <- rnorm(1e5, mean = ${l}, sd = 1)`, 'mean(goals == 0)', '#> [1] 0'), ans: +v.toFixed(3), tol: .0006, fa: f3(v),
      h: 'What kind of numbers does rnorm produce, and how often is one exactly 0?', s: ['Goals are counts: use the Poisson, by simulation with rpois or exactly with dpois.', SOL(`round(dpois(0, lambda = ${l}), 3)`)], e: `<b>${f3(v)}</b> = e<sup>−${l}</sup>.` }); } },
];

// ---------- Blue · 10.2.2 Link functions ----------
const m10Blue = [
  cq(1, 'Why does a GLM need a link function?', 'To keep each parameter inside its allowed range', ['To make the residuals Normal on the outcome scale', 'To make the outcome itself a linear function of x', 'To make the variance constant across predictor values'],
    'What range can α + βx take, and what range can a probability take?', 'α + βx lives on (−∞, ∞). The logit link maps probabilities there; the log link maps positive rates there. The inverse link brings predictions back.'),
  { d: 1, f: () => { const a = pick([-2, -1.5, -1, -.5]), b = pick([.3, .5, .8, 1.2]), x = pick([0, 1, 2]), eta = +(a + b * x).toFixed(2), ans = eta > 0 ? 'More than 0.5' : eta < 0 ? 'Less than 0.5' : 'Exactly 0.5';
    return MC({ q: `Conversion model: logit(p) = ${a} ${s10(b)} × x. At x = ${x}, is the conversion probability p above or below 0.5?`, a: ans, x: ['More than 0.5', 'Less than 0.5', 'Exactly 0.5', 'Less than 0'].filter(o => o !== ans),
      h: 'logit(p) = log-odds of p. Log-odds 0 means p = 0.5; positive log-odds mean p > 0.5.', s: [`Log-odds at x = ${x}: ${a} ${s10(b)} × ${x} = ${fr(eta, 2)}.`], e: `<b>${ans}</b>: the log-odds are ${fr(eta, 2)}. The inverse logit maps 0 to 0.5, negative values into (0, 0.5) and positive values into (0.5, 1); it never gives a probability below 0.` }); } },
  { d: 1, f: () => { const a = pick([.5, 1, 1.5, 2]), b = pick([.1, .2, -.2, .3]);
    return MC({ q: `Daily orders: log(λ) = ${a} ${s10(b)} × x, with λ = expected orders. When x rises by 1, λ…`, a: `Is multiplied by e<sup>${b}</sup>`, x: [`Changes by ${b} orders`, `Is multiplied by ${b}`, `Changes by e<sup>${b}</sup> orders`],
      h: 'Inverse of the log link: λ = e<sup>η</sup>, with η = the linear predictor.', s: [`Adding β = ${b} to η gives e<sup>η + β</sup> = e<sup>η</sup> × e<sup>β</sup>.`], e: `<b>Is multiplied by e<sup>${b}</sup></b> (≈ ${f2(Math.exp(b))}), roughly a ${Math.round(100 * b)}% change. On a log link, coefficients are relative effects; the change in orders also depends on the current λ.` }); } },
  { d: 2, f: () => { const p = pick([.2, .25, .75, .8, .9]), v = lgt10(p), o = x => (x < 0 ? '−' : '') + fx(Math.abs(x), 2);
    return MC({ q: `The log-odds of a probability of ${p} are logit(${p}) ≈ ${o(v)}. What are the log-odds of ${fr(1 - p, 2)}?`, a: o(-v), x: [o(1 / v), o(-1 / v), o(1 - v)],
      h: 'logit(p) = log(p / (1 − p)), with p / (1 − p) = the odds.', s: [`The odds of ${fr(1 - p, 2)} are the reciprocal of the odds of ${p}. What does the log do to a reciprocal?`], e: `<b>${o(-v)}</b>. The odds flip to their reciprocal, and log(1 / x) = −log x, so logit(1 − p) = −logit(p). The log-odds scale is symmetric around p = 0.5, which sits at log-odds 0.` }); } },
  { d: 2, f: () => { const b = pick([.4, .7, -.5, 1.1, -.9]), up = b > 0 ? 'above' : 'below';
    return MC({ q: `In a logistic regression the coefficient of x is ${b}. For a one-unit increase in x, the <b>odds</b>…`, a: `Are multiplied by a factor ${up} 1`, x: [`Are multiplied by a factor ${b > 0 ? 'below' : 'above'} 1`, `Are multiplied by exactly ${b}`, `Change by ${b} in absolute terms`],
      h: 'On the log-odds scale the change is additive (+β, with β = the coefficient); exponentiate to get the change in the odds.', s: [`Is e<sup>${b}</sup> above or below e<sup>0</sup> = 1?`], e: `<b>Are multiplied by a factor ${up} 1</b>: e<sup>${b}</sup> ≈ ${f2(Math.exp(b))}, since the coefficient is ${b > 0 ? 'positive' : 'negative'}. That factor is the odds ratio; it says nothing yet about how much the probability changes.` }); } },
  { d: 2, f: () => { const b = pick([.1, .15, -.2, .3, -.05]), sg = v => (v > 0 ? '+' : '−') + Math.abs(+v.toFixed(2)), A = v => `About ${sg(v)}%`;
    return MC({ q: `Poisson model with log link: coefficient of promo = ${b}. Roughly by what percent does the expected count change with promo?`, a: A(100 * b), x: [A(b), A(-100 * b), A(10 * b)],
      h: 'Log link: promo multiplies the expected count by e<sup>β</sup>, with β = the promo coefficient.', s: ['For small β, e<sup>β</sup> ≈ 1 + β, so the percent change ≈ 100 × β.'], e: `<b>${A(100 * b)}</b> (exactly ${f1(100 * (Math.exp(b) - 1))}%). For small β, e<sup>β</sup> − 1 ≈ β; the approximation drifts as |β| grows.` }); } },
  cq(3, 'In logit(p) = α + 0.5x, a one-unit increase in x changes the probability p by…', 'More near p = 0.5 than near 0 or 1', ['The same 0.5 near p = 0.5 and near 0 or 1', 'More near 0 or 1 than near p = 0.5', 'The same 0.125 at every value of p'],
    'The logistic curve is steepest in the middle.', 'The slope on the probability scale is βp(1 − p): 0.125 at p = 0.5, about 0.024 at p = 0.95. Only the log-odds change is constant.'),
  { d: 3, f: () => { const p = pick([.1, .3, .5, .8, .95]), b = pick([.4, .8, 1.2]), v = b * p * (1 - p);
    return NUM({ q: `logit(p) = α + ${b}x. At the current x, p = ${p}. What is the instantaneous change in p per unit of x (dp/dx)? Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'Derivative of the inverse logit: dp/dx = β p (1 − p).', s: [`${b} × ${p} × ${fr(1 - p, 2)}.`], e: `<b>${f3(v)}</b>. Its maximum, at p = 0.5, is β/4 = ${fr(b / 4, 3)}.` }); } },
];
const m10rBlue = [
  { d: 1, f: () => { const a = pick([-2, -1, -.5]), b = pick([.5, .8, 1.2]), x = pick([0, 1, 2]), p = ilg10(a + b * x);
    return NUM({ q: 'Logit model of conversion. Complete the code. What does the last line print?', v: code(`a <- ${a}; b <- ${b}; x <- ${x}`, '# TODO: p <- conversion probability at x (apply the inverse link)', 'round(p, 2)'), ans: +p.toFixed(2), tol: .006, fa: f2(p),
      h: 'The linear predictor a + b x is on the log-odds scale.', s: [`${ic('plogis(a + b * x)')} is the logistic function.`, SOL(`a <- ${a}; b <- ${b}; x <- ${x}`, 'p <- plogis(a + b * x)', 'round(p, 2)')], e: `<b>${f2(p)}</b>.` }); } },
  { d: 1, f: () => { const a = pick([1.1, 1.6, 2.3]), b = pick([.12, .25, -.18]), x = pick([1, 2, 4]), l = Math.exp(a + b * x);
    return NUM({ q: 'Poisson model of daily orders. Complete the code. What does the last line print?', v: code(`a <- ${a}; b <- ${b}; x <- ${x}`, '# TODO: lambda <- expected orders at x (apply the inverse link)', 'round(lambda, 2)'), ans: +l.toFixed(2), tol: .006, fa: f2(l),
      h: 'The log link: log(λ) = a + b x.', s: [`${ic('exp(a + b * x)')}.`, SOL(`a <- ${a}; b <- ${b}; x <- ${x}`, 'lambda <- exp(a + b * x)', 'round(lambda, 2)')], e: `<b>${f2(l)}</b> expected orders.` }); } },
  { d: 2, f: () => { const a = pick([-1.2, -.8, -2.1]), b = pick([.35, .62, -.47, .9]), k = pick([2, 3]), v = Math.exp(k * b);
    return NUM({ q: `Logistic regression output (you do not have the data). By what factor do the <b>odds</b> of buying change when x rises by ${k} units? Round to 2 decimals.`, v: code('m <- glm(buy ~ x, family = binomial, data = d)', 'coef(m)', '#> (Intercept)           x', `#> ${fx(a, 2).padStart(11)} ${fx(b, 2).padStart(11)}`), ans: v, tol: .006, fa: f2(v),
      h: 'Each unit adds b to the log-odds; exponentiate the total change.', s: [`${k} units add ${k} × ${b} to the log-odds.`, SOL(`b <- ${b}`, `round(exp(${k} * b), 2)`)], e: `<b>${f2(v)}</b> = e<sup>${k}b</sup>: the one-unit odds ratio to the power ${k}.` }); } },
  { d: 2, f: () => { const a = pick([1.1, 1.6, 2.3]), b = pick([.12, .25, -.18]), x = pick([1, 2, 4]), w = pick([5, 7]), l = w * Math.exp(a + b * x);
    return NUM({ q: `Poisson regression output (you do not have the data). How many orders do you expect in ${w} days at x = ${x}? Round to 1 decimal.`, v: code('m <- glm(orders ~ x, family = poisson, data = d)', 'coef(m)', '#> (Intercept)           x', `#> ${fx(a, 2).padStart(11)} ${fx(b, 2).padStart(11)}`), ans: l, tol: .06, fa: f1e(l),
      h: 'Daily expected orders come from the inverse link; then scale to the window.', s: [`Daily λ = exp(${a} ${s10(b)} × ${x}).`, SOL(`a <- ${a}; b <- ${b}`, `round(${w} * exp(a + b * ${x}), 1)`)], e: `<b>${f1e(l)}</b> orders.` }); } },
  { d: 3, f: () => { const a = pick([-2, -1.5, -1]), b = pick([.3, .4, .5]), n = pick([500, 800]), right = n * ilg10(a + 2 * b), wrong = n * (a + 2 * b);
    return NUM({ q: `${n} visitors will see the page at x = 2. This code should print the expected number of buyers, but the result is wrong. What is the correct number? Round to 1 decimal.`, v: code('m <- glm(buy ~ x, family = binomial, data = d)', `coef(m)          # (Intercept) ${a}   x ${b}`, `${n} * predict(m, newdata = data.frame(x = 2))`, '#>      1', `#> ${fx(wrong, 1)}`), ans: right, tol: .06, fa: f1e(right),
      h: 'What scale does predict() return for a glm by default?', s: [`Add ${ic('type = "response"')} (or wrap in plogis) to get a probability.`, SOL(`a <- ${a}; b <- ${b}`, `round(${n} * plogis(a + b * 2), 1)`)], e: `<b>${f1e(right)}</b>. The default <code>type = "link"</code> returns log-odds (${fr(a + 2 * b, 2)}), which can even be negative.` }); } },
  { d: 2, f: () => { const p = pick([.2, .4, .7, .9]), b = pick([.5, 1, -.7]), v = ilg10(lgt10(p) + b);
    return NUM({ q: 'A treatment adds b to the log-odds. Complete the code. What does the last line print?', v: code(`p0 <- ${p}; b <- ${b}`, '# TODO: eta0 <- log-odds of p0', '# TODO: p1 <- probability after adding b to the log-odds', 'round(p1, 2)'), ans: +v.toFixed(2), tol: .006, fa: f2(v),
      h: 'Go to the log-odds scale, add, come back.', s: [`${ic('qlogis()')} is the logit; ${ic('plogis()')} is its inverse.`, SOL(`p0 <- ${p}; b <- ${b}`, 'eta0 <- qlogis(p0)', 'p1 <- plogis(eta0 + b)', 'round(p1, 2)')], e: `<b>${f2(v)}</b>.` }); } },
];

// ---------- Purple · 10.2.2–10.2.3 Interpreting GLM coefficients ----------
const m10Purple = [
  cq(1, 'In logit(p) = α + β<sub>x</sub>x + β<sub>z</sub>z there is no x × z term. The effect of x on the <b>probability</b>…', 'Varies with z, since p varies with z', ['Is the same at every z, since there is no x × z term', 'Equals β<sub>x</sub> × 0.25 at every value of z', 'Varies with z on the log-odds scale too'],
    'Write the derivative of p with respect to x.', 'On the outcome scale every predictor interacts with every other through the link: an implicit interaction. On the log-odds scale the effect is constant.'),
  { d: 1, f: () => { const b = pick([.6, .8, 1.2, 2]), v = b / 4;
    return NUM({ q: `A logistic coefficient is ${b}. Using the "divide by 4" rule, what is the <b>largest</b> possible change in probability per unit of x? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'p(1 − p) peaks at 0.25, when p = 0.5.', s: [`${b} × 0.25.`], e: `<b>${f2(v)}</b>: about ${pc(v)} points at most, and less away from p = 0.5.` }); } },
  { d: 2, f: () => { const [a1, a2] = shuffle(pick([[0, 3], [0, -3], [1, 3], [-1, -3], [-1, 3], [1, -3]])), b = pick([.5, 1]), win = Math.abs(a1) < Math.abs(a2) ? a1 : a2, lab = v => `The segment with α = ${v}`;
    return MC({ q: `Two customer segments follow logit(p) = α ${s10(b)}x, one with α = ${a1} and one with α = ${a2}. In which segment does p rise more when x goes from 0 to 1?`, a: lab(win), x: [lab(win === a1 ? a2 : a1), 'Both rise by the same amount', `Both rise by exactly ${b}/4`],
      h: 'The slope of p on x is β p (1 − p), with β = the coefficient: largest where p is near 0.5, i.e. log-odds near 0.', s: ['Which segment’s log-odds, between x = 0 and x = 1, stay closer to 0?'], e: `<b>${lab(win)}</b>: its log-odds stay nearer 0, where the logistic curve is steepest. The same β moves p a lot in the middle and little near 0 or 1 (compression). β/4 = ${fr(b / 4, 3)} is only the upper bound of the slope.` }); } },
  { d: 2, f: () => { const p0 = pick([.9, .95, .98]), b = pick([1, 2]), g = Math.round(100 * (1 - p0)), pt = n => `${n} percentage points`;
    return MC({ q: `A segment already converts at p = ${p0}. A treatment adds ${b} to the log-odds. The gain in conversion is…`, a: `Under ${pt(g)}`, x: [`More than ${pt(g)}`, `About ${pt(25 * b)}`, 'The same as at p = 0.5'],
      h: 'Add on the log-odds scale, then convert back: the result is still a probability.', s: [`Can a probability that starts at ${p0} rise by more than ${fr(1 - p0, 2)}?`], e: `<b>Under ${pt(g)}</b> (exactly ${fr(100 * (ilg10(lgt10(p0) + b) - p0), 1)}). p cannot exceed 1, so the gain is capped by the ${g} points left. Near the ceiling, a big log-odds effect barely moves p (compression).` }); } },
  tq(2, 'In a logistic regression, a coefficient of 1 raises the probability by the same amount for every customer.', false,
    'Try p = 0.5 and p = 0.95.', 'False. The same log-odds shift is about 0.23 at p = 0.5 and about 0.03 at p = 0.95.'),
  cq(2, 'z affects a binary outcome but is independent of x. You drop z from a logistic regression. The coefficient of x on the log-odds scale…', 'Shrinks toward 0', ['Stays the same', 'Grows away from 0', 'Changes sign'],
    'In a linear Gaussian model nothing would happen. GLMs are different.', 'Omitting any predictor of the outcome adds unexplained variation that the link compresses, attenuating the other coefficients (non-collapsibility). Omitted variable bias without confounding.'),
  cq(3, 'Poisson model log(λ) = α + β<sub>x</sub>x + β<sub>z</sub>z, no product term. The effect of x on the expected <b>count</b> (not on log λ)…', 'Is larger where z makes λ larger', ['Is the same at every value of z', 'Equals β<sub>x</sub> at every value of z', 'Is zero unless there is an x × z term'],
    'The log link makes effects multiplicative.', 'The relative effect e<sup>β<sub>x</sub></sup> is constant, so the absolute effect scales with the baseline count.'),
  { d: 3, f: () => { const a = pick([.5, 1]), g = pick([.3, .5]), b = pick([.2, .3]), gz = fr(2 * g, 1), ans = `e<sup>${gz}</sup> times larger at z = 2`;
    return MC({ q: `log(λ) = ${a} ${s10(b)}x ${s10(g)}z, with λ = expected orders and no x × z term. Compare the extra orders that x = 1 brings (versus x = 0) at z = 0 and at z = 2.`, a: ans, x: [`e<sup>${b}</sup> times larger at z = 2`, `e<sup>${gz}</sup> times larger at z = 0`, 'The same at both values of z'],
      h: 'On the log link, x = 1 multiplies λ by e<sup>β<sub>x</sub></sup>, so the extra orders = λ(x = 0) × (e<sup>β<sub>x</sub></sup> − 1), with β<sub>x</sub> = coefficient of x.', s: [`λ(x = 0) is e<sup>${a}</sup> at z = 0 and e<sup>${a} + ${gz}</sup> at z = 2. Take the ratio.`], e: `<b>${ans}.</b> The factor (e<sup>${b}</sup> − 1) is the same at both z, but it multiplies a baseline that is e<sup>${gz}</sup> ≈ ${f2(Math.exp(2 * g))} times higher. A log link creates an interaction on the count scale without a product term.` }); } },
];
const m10rPurple = [
  { d: 1, f: () => { const a = pick([-2, 0, 2]), b = pick([.5, 1]), v = ilg10(a + b) - ilg10(a);
    return NUM({ q: 'logit(p) = a + b x. Complete the code. What does the last line print?', v: code(`a <- ${a}; b <- ${b}`, '# TODO: dp <- change in p when x goes from 0 to 1', 'round(dp, 3)'), ans: +v.toFixed(3), tol: .0006, fa: f3(v),
      h: 'Compute p at both values of x on the probability scale, then subtract.', s: [`${ic('plogis(a + b) - plogis(____)')}.`, SOL(`a <- ${a}; b <- ${b}`, 'dp <- plogis(a + b) - plogis(a)', 'round(dp, 3)')], e: `<b>${f3(v)}</b>. The same b gives different changes for different a.` }); } },
  { d: 2, f: () => { const a = pick([-2, -1, 0, 1.5]), b = pick([.4, .8, 1.2]), p = ilg10(a), v = b * p * (1 - p);
    return NUM({ q: 'Complete the code: the instantaneous effect of x on p at baseline log-odds a. What does the last line print?', v: code(`a <- ${a}; b <- ${b}`, '# TODO: me <- dp/dx at log-odds a', 'round(me, 3)'), ans: +v.toFixed(3), tol: .0006, fa: f3(v),
      h: 'dp/dx = b × p × (1 − p), and p(1 − p) is the logistic density at a.', s: [`${ic('b * dlogis(a)')}, or compute p first with plogis.`, SOL(`a <- ${a}; b <- ${b}`, 'me <- b * dlogis(a)', 'round(me, 3)')], e: `<b>${f3(v)}</b>.` }); } },
  { d: 2, f: () => { const a = pick([.5, 1]), g = pick([.3, .5]), z = pick([1, 2]), b = pick([.2, .3]), v = Math.exp(a + g * z) * (Math.exp(b) - 1);
    return NUM({ q: 'log(λ) = a + bx·x + bz·z, no product term. Complete the code. What does the last line print?', v: code(`a <- ${a}; bx <- ${b}; bz <- ${g}; z <- ${z}`, '# TODO: lam0 <- expected orders at x = 0', '# TODO: extra <- extra expected orders when x = 1', 'round(extra, 2)'), ans: +v.toFixed(2), tol: .006, fa: f2(v),
      h: 'On the log link, x multiplies λ by e<sup>bx</sup>.', s: [`${ic('lam0 <- exp(a + bz * z)')}; extra = lam0 × (e<sup>bx</sup> − 1).`, SOL(`a <- ${a}; bx <- ${b}; bz <- ${g}; z <- ${z}`, 'lam0 <- exp(a + bz * z)', 'extra <- lam0 * (exp(bx) - 1)', 'round(extra, 2)')], e: `<b>${f2(v)}</b> extra orders at z = ${z}.` }); } },
  { d: 3, f: () => { const eta = Array.from({ length: 6 }, () => rint(-30, 30) / 10), b = pick([.5, .8, 1.2]), v = b * sum(eta.map(e => ilg10(e) * (1 - ilg10(e)))) / 6, em = sum(eta) / 6;
    return NUM({ q: 'Six customers’ fitted log-odds of buying, and the coefficient of x. Complete the code: the <b>average marginal effect</b> of x on the probability. What does the last line print?', v: code(`eta <- c(${eta.join(', ')})`, `b <- ${b}`, '# TODO: ame <- average over customers of dp/dx', 'round(ame, 3)'), ans: +v.toFixed(3), tol: .0006, fa: f3(v),
      h: 'Compute b p<sub>i</sub>(1 − p<sub>i</sub>) for every customer, then average.', s: [`${ic('dlogis(eta)')} gives p(1 − p) for each row.`, SOL(`eta <- c(${eta.join(', ')}); b <- ${b}`, 'ame <- mean(b * dlogis(eta))', 'round(ame, 3)')], e: `<b>${f3(v)}</b>. Plugging in the mean log-odds instead gives ${f3(b * ilg10(em) * (1 - ilg10(em)))}, the effect at an average customer.` }); } },
  { d: 2, f: () => { const a = pick([-1, 0]), bx = pick([1, 1.5]), bz = pick([1.5, 2]), v = (ilg10(a + bx + bz) - ilg10(a + bz)) - (ilg10(a + bx) - ilg10(a));
    return NUM({ q: 'logit(p) = a + bx·x + bz·z, no x × z term. Complete the code. What does the last line print?', v: code(`a <- ${a}; bx <- ${bx}; bz <- ${bz}`, '# TODO: eff_z0 <- change in p from x = 0 to x = 1 when z = 0', '# TODO: eff_z1 <- the same change when z = 1', 'round(eff_z1 - eff_z0, 3)'), ans: +v.toFixed(3), tol: .0006, fa: f3(v),
      h: 'Compute each effect on the probability scale with plogis.', s: [`${ic('eff_z1 <- plogis(a + bx + bz) - plogis(a + bz)')}.`, SOL(`a <- ${a}; bx <- ${bx}; bz <- ${bz}`, 'eff_z0 <- plogis(a + bx) - plogis(a)', 'eff_z1 <- plogis(a + bx + bz) - plogis(a + bz)', 'round(eff_z1 - eff_z0, 3)')], e: `<b>${f3(v)}</b>, not 0: the link creates an interaction on the probability scale.` }); } },
  { d: 3, f: () => { const a = pick([-2, -1, 1]), b = pick([.4, .8, 1.2]), p = ilg10(a), right = b * p * (1 - p), wrong = b * p;
    return NUM({ q: 'This should print the marginal effect of x on p at baseline log-odds a. It runs, but the value is wrong. What is the correct value? Round to 3 decimals.', v: code(`a <- ${a}; b <- ${b}`, 'round(b * plogis(a), 3)', `#> [1] ${f3(wrong)}`), ans: +right.toFixed(3), tol: .0006, fa: f3(right),
      h: 'The derivative of the logistic curve is not the curve itself.', s: [`dp/dx = b p (1 − p): use ${ic('dlogis(a)')}, not ${ic('plogis(a)')}.`, SOL(`a <- ${a}; b <- ${b}`, 'round(b * dlogis(a), 3)')], e: `<b>${f3(right)}</b>.` }); } },
];

// ---------- Brown · 10.2.4–10.3 Relative vs absolute effects, comparing GLMs, priors ----------
const orp10 = (p0, or) => { const o = p0 / (1 - p0) * or; return o / (1 + o); };
const m10Brown = [
  cq(1, 'An odds ratio of 3 for a treatment is a…', 'Relative effect: the odds are tripled', ['Absolute effect: probability rises 3 points', 'Relative effect: the probability triples', 'Absolute effect: the odds rise by 3'],
    'Does it tell you the size of the change in probability?', 'Odds ratios, risk ratios and rate ratios are relative. The absolute effect (risk difference) also depends on the base rate.'),
  { d: 1, f: () => { const p0 = pick([.001, .002, .005, .01]), or = pick([2, 3, 5]), x = 100 * (or - 1) * p0, F = v => `Roughly +${+v.toFixed(3)} points`;
    return MC({ q: `A rare event has baseline probability ${p0}. A factor has odds ratio ${or}. Roughly how many <b>percentage points</b> does the probability rise?`, a: F(x), x: [F(10 * x), F(x / 10), F(100 * or * p0)],
      h: 'For a rare outcome, odds ≈ probability, so the new probability ≈ odds ratio × baseline.', s: [`New p ≈ ${or} × ${p0}. The rise is the new p minus the old one, × 100 for points.`], e: `<b>${F(x)}</b>: p goes from ${p0} to about ${+(or * p0).toFixed(3)} (exactly ${fx(orp10(p0, or), 5)}). A huge relative effect, a tiny absolute one.` }); } },
  { d: 2, f: () => { const or = pick([2, 3, 4]), p1 = or / (1 + or), v = 100 * (p1 - .5);
    return NUM({ q: `Baseline probability 0.5, odds ratio ${or}. By how many percentage points does the probability rise? Round to 1 decimal.`, ans: v, tol: .06, fa: f1(v),
      h: 'Probability 0.5 means odds 1. Multiply the odds by the odds ratio, then convert back with p = odds / (1 + odds).', s: [`New odds = 1 × ${or} = ${or}; p<sub>1</sub> = ${or} / ${or + 1}.`], e: `<b>${f1(v)}</b> points (0.5 → ${f3(p1)}). The same odds ratio means very different absolute changes at different base rates: at a 1% base rate it would add only about ${or - 1} point${or === 2 ? '' : 's'}.` }); } },
  cq(2, 'A positive scale parameter (e.g. σ) has a known prior mean and nothing else is assumed. The maximum entropy prior is…', 'Exponential with that mean', ['Half-normal with that mean', 'Uniform from 0 to twice the mean', 'Half-Cauchy with that median'],
    'Positive support, one constraint on the mean.', 'The same logic that picks likelihoods picks priors: Exponential(rate = 1 / mean) is the flattest positive distribution with that mean.'),
  tq(2, 'The WAIC of a binomial model fit to one row per department is directly comparable with the WAIC of the same model fit to one row per applicant.', false,
    'Count the observations, and look at the log C(n, k) term.', 'False. Aggregation changes the number of observations and adds the multiplicity term log C(n, k) to each row’s log-likelihood. Only compare models fit to the same rows of the same outcome.'),
  { d: 3, f: () => { const n = pick([10, 12, 20]), k = pick([3, 4, 5]), ans = 'No, it is the same constant for any p';
    return MC({ q: `One aggregated row has ${k} successes out of ${n}. Its deviance (−2 × log-likelihood) is lower than the summed deviance of the ${n} 0/1 rows by 2 × log C(${n}, ${k}), where C(${n}, ${k}) counts the orderings of ${k} successes among ${n}. Does that gap depend on the fitted probability p?`, a: ans, x: ['Yes, it shrinks as p approaches k / n', 'Yes, it grows with the number of parameters', 'No, it is always exactly zero'],
      h: 'Write both log-likelihoods. Aggregated row: log C(n, k) + k log p + (n − k) log(1 − p). The n 0/1 rows: only the last two terms. Here n = trials, k = successes.', s: ['Which of those terms contains p?'], e: `<b>${ans}.</b> log C(${n}, ${k}) depends only on the data, so it shifts every model fit to the aggregated rows by the same amount. The binomial coefficient is a multiplicity again. Comparing models within one data format is fine; comparing an aggregated model with a long-format one is not.` }); } },
  { d: 3, f: () => { const [p0, p1] = pick([[.1, .2], [.2, .3], [.5, .6], [.05, .1], [.8, .9]]), v = (p1 / (1 - p1)) / (p0 / (1 - p0));
    return NUM({ q: `What odds ratio moves a probability from ${p0} to ${p1}? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Odds ratio = odds after / odds before.', s: [`odds before = ${fr(p0 / (1 - p0), 4)}; after = ${fr(p1 / (1 - p1), 4)}.`], e: `<b>${f2(v)}</b>. A 10-point gain needs a bigger odds ratio near the ceiling than in the middle.` }); } },
  cq(3, 'You put a Normal(0, 10) prior on an intercept on the log-odds scale. On the probability scale, the implied prior…', 'Piles its mass near 0 and 1', ['Is nearly uniform between 0 and 1', 'Is concentrated tightly around 0.5', 'Is Normal on the probability scale'],
    'Log-odds beyond ±3 mean probabilities below 0.05 or above 0.95.', 'A "flat-looking" prior on the link scale is very informative on the outcome scale. Something like Normal(0, 1.5) is close to uniform on p. Always check priors on the outcome scale.'),
];
const m10rBrown = [
  { d: 1, f: () => { const b = pick([.18, .32, -.25, .45]), v = Math.exp(b);
    return NUM({ q: 'Poisson regression of daily orders (you do not have the data). What is the rate ratio of promo days to other days? Round to 2 decimals.', v: code('m <- glm(orders ~ promo, family = poisson, data = d)', 'coef(m)', '#> (Intercept)       promo', `#>        2.10 ${fx(b, 2).padStart(11)}`), ans: v, tol: .006, fa: f2(v),
      h: 'On the log link, a coefficient is a log rate ratio.', s: [`Exponentiate ${b}.`, SOL(`round(exp(${b}), 2)`)], e: `<b>${f2(v)}</b>: a relative effect.` }); } },
  { d: 1, f: () => { const p0 = pick([.1, .2, .25, .4]), or = pick([2, 3]), o = or * p0 / (1 - p0), p1 = o / (1 + o);
    return NUM({ q: 'A discount multiplies the odds of purchase by or. Complete the code. What does the last line print?', v: code(`p0 <- ${p0}; or <- ${or}`, '# TODO: p1 <- purchase probability with the discount', 'round(p1, 3)'), ans: +p1.toFixed(3), tol: .0006, fa: f3(p1),
      h: 'Probability → odds, multiply, odds → probability.', s: [`${ic('o1 <- or * p0 / (1 - p0)')}; then p1 = o1 / (1 + o1).`, SOL(`p0 <- ${p0}; or <- ${or}`, 'o1 <- or * p0 / (1 - p0)', 'p1 <- o1 / (1 + o1)', 'round(p1, 3)')], e: `<b>${f3(p1)}</b>.` }); } },
  { d: 2, f: () => { const p0 = pick([.002, .01, .3, .5]), or = pick([2, 3]), v = 100 * (orp10(p0, or) - p0);
    return NUM({ q: 'Absolute effect of an odds ratio. Complete the code. What does the last line print?', v: code(`p0 <- ${p0}; or <- ${or}`, '# TODO: p1 <- probability after applying the odds ratio, via the log-odds scale', '# TODO: pts <- change in percentage points', 'round(pts, 2)'), ans: +v.toFixed(2), tol: .006, fa: f2(v),
      h: 'Multiplying the odds by OR = adding log(OR) to the log-odds.', s: [`${ic('p1 <- plogis(qlogis(p0) + log(or))')}.`, SOL(`p0 <- ${p0}; or <- ${or}`, 'p1 <- plogis(qlogis(p0) + log(or))', 'pts <- 100 * (p1 - p0)', 'round(pts, 2)')], e: `<b>${f2(v)}</b> points.` }); } },
  { d: 2, f: () => { const n = pick([10, 12, 20]), k = pick([3, 4, 5]), v = 2 * Math.log(fact(n) / (fact(k) * fact(n - k)));
    return NUM({ q: `One aggregated row has ${k} successes out of ${n}. Its deviance is lower than the summed deviance of the ${n} 0/1 rows by twice the log of the number of orderings. Complete the code. What does the last line print?`, v: code(`n <- ${n}; k <- ${k}`, '# TODO: gap <- 2 × log(number of orderings of k successes among n)', 'round(gap, 2)'), ans: +v.toFixed(2), tol: .006, fa: f2(v),
      h: 'The number of orderings is the binomial coefficient C(n, k).', s: [`${ic('lchoose(n, k)')} returns its log directly.`, SOL(`n <- ${n}; k <- ${k}`, 'gap <- 2 * lchoose(n, k)', 'round(gap, 2)')], e: `<b>${f2(v)}</b>. That is why aggregated and long-format models have different AIC/WAIC.` }); } },
  { d: 3, f: () => { const s = pick([10, 5, 1.5]), v = 2 * pnorm10(-lgt10(.95) / s);
    return NUM({ q: `Write the code yourself: an intercept on the log-odds scale has prior Normal(0, ${s}). What share of the implied prior on the probability falls below 0.05 or above 0.95? Round to 2 decimals (simulation or exact).`, ans: v, tol: .011, fa: f2(v),
      h: 'p < 0.05 or p > 0.95 exactly when |log-odds| > qlogis(0.95).', s: [`Simulate ${ic(`a <- rnorm(1e5, 0, ${s})`)} and average ${ic('plogis(a) < 0.05 | plogis(a) > 0.95')}, or use pnorm.`, SOL(`s <- ${s}`, 'round(2 * pnorm(-qlogis(0.95) / s), 2)')], e: `<b>${f2(v)}</b>. ${s >= 5 ? 'A "vague" prior on the link scale piles up at extreme probabilities.' : 'Close to flat on the probability scale.'}` }); } },
  { d: 3, f: () => { const a1 = rint(1900, 2300) / 10, a2 = rint(48000, 52000) / 10;
    return MC({ q: 'An analyst runs this and concludes that m1 is far better than m2. What is wrong?', v: code('m1 <- glm(cbind(y, n - y) ~ x, family = binomial, data = agg)   # one row per store', 'm2 <- glm(buy ~ x + z, family = binomial, data = visits)        # one row per visit', 'AIC(m1, m2)', '#>    df    AIC', `#> m1  2  ${fx(a1, 1)}`, `#> m2  3 ${fx(a2, 1)}`),
      a: 'The two models are fit to different rows', x: ['AIC should be divided by the sample size', 'm2 pays a penalty for its extra predictor', 'Binomial models cannot be compared by AIC'],
      h: 'What does AIC sum over?', s: ['AIC sums log-likelihood terms over rows; aggregating changes the rows and adds log C(n, k) per row.'], e: 'Compare only models of the same outcome on the same rows. Refit m2 on the aggregated data (or m1 on the visits) first.' }); } },
];

// ---------- stripe challenges ----------
const BOSS10 = {
  white: () => { const n = pick(BK10.slice(1, 4));
    return { ref: 'Inspired by section 10.1 (five ways to spread 10 units over 5 categories)', parts: [
      MC({ q: '10 distinguishable orders go to 5 warehouses.<br><br>(a) How many routings give the counts (0, 0, 10, 0, 0)?', a: '1', x: ['5', '10', '50'], h: '', e: '<b>1</b>: every order must go to the third warehouse, so there is a single routing (10! / 10! = 1).' }),
      MC({ q: `(b) The flat shares (0.2, 0.2, 0.2, 0.2, 0.2) have entropy log 5 ≈ 1.61 nats. The counts ${bk10(n)}, as shares ${bk10(n.map(k => k / 10))}, have entropy…`, a: 'Below 1.61 nats', x: ['Above 1.61 nats', 'Exactly 1.61 nats', 'Exactly 0 nats'], h: '', e: '<b>Below 1.61 nats.</b> For 5 categories the flat distribution is the maximum; any less even spread scores lower, and only a single certain category scores 0.' }),
      MC({ q: '(c) Which set of counts can be produced in the most ways?', a: '(2, 2, 2, 2, 2)', x: ['(1, 2, 4, 2, 1)', '(0, 2, 6, 2, 0)', '(0, 0, 10, 0, 0)'], h: '', e: '113,400 ways: the flattest, maximum entropy distribution.' })] }; },
  yellow: () => { const s = pick([1, 2, 3]);
    return { ref: 'Inspired by section 10.1.1 (the Normal as the flattest distribution with a given variance)', parts: [
      MC({ q: `Two distributions with standard deviation ${s}: a Normal and a Uniform (width ${s}√12).<br><br>(a) Which has the higher entropy?`, a: 'The Normal distribution', x: ['The Uniform distribution', 'Both have equal entropy', 'It depends on the sd'], h: '', e: '<b>The Normal distribution.</b> On the real line with a fixed variance, the Normal is the maximum entropy distribution.' }),
      MC({ q: `(b) Double both standard deviations to ${2 * s}. The gap between the two entropies…`, a: 'It stays exactly the same', x: ['It doubles along with the sd', 'It shrinks toward zero', 'It grows by log 2'], h: '', e: '<b>It stays exactly the same.</b> Doubling σ adds log 2 to both entropies, so the gap (≈ 0.18 nats) does not move.' }),
      MC({ q: '(c) Within the generalized normal family (density ∝ exp(−|x/α|<sup>β</sup>)), holding the variance fixed, entropy is highest at…', a: 'β = 2, the Normal', x: ['β = 1, the Laplace', 'β → ∞, the Uniform', 'Every β gives the same entropy'], h: '', e: 'Any other shape with the same variance assumes more.' })] }; },
  orange: () => { const q = [.1, .2, .2, .5], hb = ent10(bin2_10(.7)), hq = ent10(q);
    return { ref: 'Inspired by section 10.1.2 (two draws, expected blues = 1.4)', parts: [
      NUM({ q: '2 draws, expected blues = 1.4, maximum entropy distribution.<br><br>(a) Probability p of blue on each draw?', ans: .7, tol: .001, fa: '0.7', h: '', s: [], e: '<b>0.7</b> = 1.4 / 2.' }),
      MC({ q: '(b) Which distribution over (ww, bw, wb, bb) is that binomial?', a: '(0.09, 0.21, 0.21, 0.49)', x: ['(0.1, 0.2, 0.2, 0.5)', '(0.25, 0.25, 0.25, 0.25)', '(0.04, 0.16, 0.16, 0.64)'], h: '', e: '<b>(0.09, 0.21, 0.21, 0.49)</b> = (0.3², 0.3 × 0.7, 0.7 × 0.3, 0.7²).' }),
      MC({ q: '(c) The distribution (0.1, 0.2, 0.2, 0.5) also has expected blues 1.4. Compared with the binomial, its entropy is…', a: 'Slightly lower than the binomial’s', x: ['Slightly higher than the binomial’s', 'Exactly equal to the binomial’s', 'Far higher than the binomial’s'], h: '', e: `<b>Slightly lower than the binomial’s</b> (${f3(hq)} vs ${f3(hb)}). Under that constraint the binomial is the maximum entropy distribution, so nothing with expected blues 1.4 beats it.` })] }; },
  green: () => { const l = pick([1.3, 1.6, 2.2]);
    return { ref: 'Inspired by section 10.2.1 (choosing a likelihood from the exponential family)', parts: [
      MC({ q: '(a) Goals scored by a team in a match. Default likelihood?', a: 'Poisson', x: ['Normal', 'Binomial', 'Exponential'], h: '', e: 'Counts with no fixed maximum.' }),
      MC({ q: `(b) With λ = ${l}, which is more likely?`, a: 'Scoring exactly one goal', x: ['Scoring exactly zero goals', 'Both are equally likely', 'It depends on the opponent'], h: '', e: `<b>Scoring exactly one goal</b>: Pr(1) / Pr(0) = λ = ${l}, which is above 1.` }),
      MC({ q: '(c) Minutes until the first goal. Default likelihood?', a: 'Exponential', x: ['Poisson', 'Gamma with shape 3', 'Binomial'], h: '', e: 'Waiting time to one event with a constant rate.' })] }; },
  blue: () => { const a = pick([-1.5, -1]), b = pick([.6, .9]), x = 2, eta = +(a + b * x).toFixed(2), pa = eta > 0 ? 'More than 0.5' : 'Less than 0.5';
    return { ref: 'Inspired by section 10.2.2 (logit and log links), applied to conversion and orders', parts: [
      MC({ q: `logit(p) = ${a} ${s10(b)} × x.<br><br>(a) At x = ${x}, is p above or below 0.5?`, a: pa, x: ['More than 0.5', 'Less than 0.5', 'Exactly 0.5', 'Less than 0'].filter(o => o !== pa), h: '', e: `<b>${pa}</b>: the log-odds are ${fr(eta, 2)}, and log-odds 0 is p = 0.5.` }),
      MC({ q: '(b) For one more unit of x, the odds are…', a: `Multiplied by e<sup>${b}</sup>`, x: [`Multiplied by exactly ${b}`, `Increased by exactly ${b}`, `Increased by e<sup>${b}</sup>`], h: '', e: `<b>Multiplied by e<sup>${b}</sup></b> ≈ ${f2(Math.exp(b))}: the odds ratio.` }),
      MC({ q: '(c) Orders: log(λ) = 1.2 + 0.15 × x. Going from x = 0 to x = 2, λ…', a: 'Is multiplied by e<sup>0.3</sup>', x: ['Rises by 0.3 orders', 'Is multiplied by e<sup>0.15</sup>', 'Is multiplied by 0.3'], h: '', e: '<b>Is multiplied by e<sup>0.3</sup></b> ≈ 1.35: two units add 2 × 0.15 = 0.3 to log λ, a relative change of about 35%.' })] }; },
  purple: () => { const b = pick([.8, 1, 1.5]), d1 = ilg10(b) - .5, d2 = ilg10(lgt10(.95) + b) - .95;
    return { ref: 'Inspired by section 10.2.2 (compression near the ceiling)', parts: [
      MC({ q: `A treatment adds ${b} to the log-odds.<br><br>(a) For a customer at p = 0.5, the gain in probability is…`, a: `A bit less than ${f3(b / 4)}`, x: [`A bit more than ${f3(b / 4)}`, `Exactly equal to ${f3(b / 4)}`, `About four times ${f3(b / 4)}`], h: '', e: `<b>A bit less than ${f3(b / 4)}</b> (${f3(d1)}). β/4 is the slope at p = 0.5, the steepest point; over a whole step the curve flattens, so the gain is a little smaller.` }),
      MC({ q: '(b) For a customer at p = 0.95, the gain is…', a: 'Much smaller than in (a)', x: ['About the same as in (a)', 'Somewhat larger than in (a)', 'About half as large as (a)'], h: '', e: `<b>Much smaller than in (a)</b> (${f3(d2)} vs ${f3(d1)}): p cannot pass 1, so at most 0.05 is left.` }),
      MC({ q: '(c) The model has no treatment × segment term. What explains (a) ≠ (b)?', a: 'The link compresses changes near 0 and 1', x: ['The log-odds effect differs between segments', 'Sampling noise in the two segment estimates', 'Segment confounds the treatment assignment'], h: '', e: 'Constant on the log-odds scale, variable on the probability scale.' })] }; },
  brown: () => { const p0 = pick([.005, .01]), v1 = 100 * (orp10(p0, 3) - p0), v2 = 100 * (orp10(.5, 3) - .5), x = 200 * p0, F = v => `About +${+v.toFixed(2)} points`;
    return { ref: 'Inspired by section 10.2.4 (absolute and relative differences)', parts: [
      MC({ q: `Odds ratio 3.<br><br>(a) Roughly how many percentage points does the probability rise at baseline ${p0}?`, a: F(x), x: [F(10 * x), F(x / 10), F(25)], h: '', e: `<b>${F(x)}</b> (exactly ${f2(v1)}): for a rare outcome, odds ≈ probability, so p roughly triples, from ${p0} to about ${+(3 * p0).toFixed(3)}.` }),
      NUM({ q: '(b) Percentage-point increase at baseline 0.5? Round to 1 decimal.', ans: v2, tol: .06, fa: f1(v2), h: '', s: [], e: `<b>${f1(v2)}</b>.` }),
      MC({ q: '(c) What should a report on a rare-event risk factor show?', a: 'Odds ratio plus absolute changes at real base rates', x: ['Odds ratio alone, as it does not depend on base rates', 'Absolute change at a 50% base rate, alone', 'Odds ratio plus its p-value and interval'], h: '', e: 'Relative effects are portable; absolute effects drive decisions.' })] }; },
};

// ---------- lessons ----------
const H10 = BK10.map(n => ent10(n.map(k => k / 10)));
const CH10_LESSONS = {
white: `
${kt([['Entropy (Shannon)', 'Uncertainty of a distribution: its average surprise', 'H(p) = −Σ p<sub>i</sub> log p<sub>i</sub>'], ['Multiplicity', 'Number of ways (microstates) that produce the same counts', 'W = N! / (n<sub>1</sub>! ⋯ n<sub>k</sub>!)'], ['Maximum entropy principle', 'Among distributions that satisfy what you know, choose the flattest', 'maximize H subject to constraints'], ['Nats vs bits', 'Units of entropy: natural log vs log base 2', 'bits = nats / log 2']])}
<div class="eq">(1 / N) · log W &nbsp;→&nbsp; H(p) &nbsp;&nbsp;as N grows</div>
<p class="terms">N = number of units · W = multiplicity of the counts · H(p) = entropy of the proportions p<sub>i</sub> = n<sub>i</sub> / N</p>
${tbl(['10 orders over 5 warehouses', 'Ways W', 'Entropy H'], BK10.map((n, i) => [bk10(n), mult10(n).toLocaleString('en-US'), f2(H10[i])]), 4)}
<p style="margin-top:10px">The flattest spread can happen in 113,400 ways; the fully concentrated one in 1. With thousands of units the gap becomes astronomical, so the maximum entropy distribution is simply the one nature almost always produces. It is also the honest choice: it adds no information you do not have.</p>`,
yellow: `
${kt([['Differential entropy', 'Entropy of a continuous density', 'H = −E[log f(x)]'], ['Constraint', 'What you are willing to assume: range, mean, variance', 'removes candidate distributions'], ['Generalized normal', 'Family with shape β; β = 2 is the Normal', 'f ∝ exp(−|x/α|<sup>β</sup>)']])}
${tbl(['What you know', 'Maximum entropy distribution', 'Entropy'], [['Bounded range [a, b]', 'Uniform', 'log(b − a)'], ['Positive, known mean μ', 'Exponential', '1 + log μ'], ['Real line, known variance σ²', 'Normal', '½ log(2πeσ²)'], ['Two outcomes, known expected count', 'Binomial', '(Orange belt)'], ['Unbounded count, known mean', 'Poisson', '(Green belt)']])}
<p class="terms">a, b = range limits · μ = mean · σ = standard deviation · e = 2.718</p>
<p style="margin-top:10px">With σ = 1, the Normal has entropy 1.42 and the Uniform with the same variance 1.24. The 0.18 gap holds for any σ. A Gaussian likelihood is not a claim that errors <i>are</i> Normal; it is the least committal choice once you accept a finite variance.</p>`,
orange: `
<p>Two draws from a bag of blue (b) and white (w) marbles. Four candidate distributions over (ww, bw, wb, bb), all with expected blues = 1:</p>
${tbl(['Candidate', 'ww', 'bw', 'wb', 'bb', 'Entropy'], CAND10.map(c => [c.id, ...c.f, f2(ent10(c.p))]), 0)}
<div class="eq">Pr(ww, bw, wb, bb) = ((1 − p)², p(1 − p), (1 − p)p, p²) &nbsp;&nbsp;with&nbsp;&nbsp; E[blues] = 2p</div>
<p class="terms">p = probability of blue on each draw · E[blues] = expected number of blue marbles in 2 draws</p>
<p>A is the binomial with p = 0.5 and wins. With expected blues 1.4 the winner is the binomial with p = 0.7 (entropy ${f3(ent10(bin2_10(.7)))}). Simulate thousands of random distributions with the same expected value: none beats it. If you only know there are two outcomes per trial and their average count, the binomial is the safest likelihood.</p>`,
green: `
${kt([['Exponential family', 'Distributions whose log density is linear in a few sufficient statistics', 'Normal, binomial, Poisson, exponential, gamma, …'], ['Overdispersion', 'Variance larger than the model allows', 'Poisson: var / mean ≫ 1'], ['Gamma-Poisson', 'Poisson with a gamma-distributed rate', 'a.k.a. negative binomial']])}
${tbl(['Distribution', 'Outcome', 'Example', 'Mean / variance'], [['Normal', 'Continuous, real line', 'Residual of log-price', 'μ / σ²'], ['Binomial', 'Successes out of known n', 'Buyers among 50 visitors', 'np / np(1 − p)'], ['Poisson', 'Count, no known maximum', 'Goals per match', 'λ / λ'], ['Exponential', 'Waiting time to one event', 'Minutes to first goal', '1/λ / 1/λ²'], ['Gamma', 'Waiting time to k events', 'Days to 3rd breakdown', 'k/λ / k/λ²']])}
<div class="eq">Pr(Y = k) = λ<sup>k</sup> e<sup>−λ</sup> / k!</div>
<p class="terms">Y = count · k = a specific count · λ = expected count (rate)</p>
<p>Each member is the maximum entropy distribution under its own constraints. Pick by the nature of the outcome, not by the histogram. The Poisson is the binomial with a huge, unknown n and a small p.</p>`,
blue: `
${kt([['Linear predictor', 'η = α + βx, any real number', 'η'], ['Link function', 'Maps the parameter’s range to the real line', 'g(p) = η'], ['Logit link', 'For probabilities', 'log(p / (1 − p)) = η'], ['Log link', 'For positive rates and counts', 'log λ = η'], ['Inverse link', 'Back to the outcome scale', 'p = 1 / (1 + e<sup>−η</sup>), λ = e<sup>η</sup>']])}
${xyPlot({ xr: [-5, 5], yr: [0, 1], xt: [-4, -2, 0, 2, 4], yt: [0, .5, 1], fns: [{ f: x => ilg10(x), color: 'var(--green)' }], xl: 'log-odds η', yl: 'p', w: 260, h: 150, label: 'logistic curve mapping log-odds to probability' })}
${tbl(['Log-odds', '−3', '−1', '0', '1', '3'], [['Probability', '0.05', '0.27', '0.50', '0.73', '0.95']])}
<p style="margin-top:10px">Logit: a coefficient adds to the log-odds; e<sup>β</sup> is the odds ratio. Log: a coefficient multiplies the rate by e<sup>β</sup>, roughly a 100β% change when β is small. In ML vocabulary the inverse logit is the sigmoid, and logistic regression is a one-neuron network.</p>`,
purple: `
${kt([['Compression', 'Near 0 or 1, large log-odds changes barely move p', 'ceiling and floor effects'], ['Implicit interaction', 'Effect of x on p depends on all other predictors', 'dp/dx = βp(1 − p)'], ['Divide-by-4 rule', 'Upper bound of the change in p per unit of x', 'β / 4'], ['Non-collapsibility', 'Dropping an independent predictor attenuates the others', 'omitted variable bias without confounding']])}
<div class="eq">dp/dx = β · p · (1 − p) &nbsp;&nbsp;|&nbsp;&nbsp; Δλ = λ · (e<sup>β</sup> − 1)</div>
<p class="terms">p = current probability · β = coefficient on the link scale · λ = current expected count</p>
${xyPlot({ xr: [-2, 6], yr: [0, 1], xt: [-2, 0, 2, 4, 6], yt: [0, .5, 1], fns: [{ f: x => ilg10(x), color: 'var(--ink)', wd: 1.5 }, { f: x => ilg10(x + 1), color: 'var(--green)' }], xl: 'baseline log-odds', yl: 'p', w: 260, h: 150, label: 'probability before and after adding 1 to the log-odds' })}
<p class="terms">Dark: before · green: after adding 1 to the log-odds. The vertical gap is 0.23 at baseline 0 and 0.03 at baseline 3.</p>
<p>Coefficients on the link scale are not effects on the outcome. Report effects as predicted differences (counterfactual contrasts) at meaningful baselines, and don’t compare logistic coefficients across models with different predictors as if they were the same quantity.</p>`,
brown: `
${kt([['Relative effect', 'Proportional change', 'odds ratio e<sup>β</sup>, rate ratio'], ['Absolute effect', 'Change on the outcome scale', 'risk difference p<sub>1</sub> − p<sub>0</sub>'], ['Base rate', 'Probability without the factor', 'decides the absolute effect'], ['Maximum entropy prior', 'Flattest prior consistent with what you assume', 'positive with known mean → Exponential']])}
${tbl(['Base rate', 'With odds ratio 3', 'Absolute change'], [['0.001', fx(orp10(.001, 3), 4), `+${f2(100 * (orp10(.001, 3) - .001))} pts`], ['0.05', f3(orp10(.05, 3)), `+${f1(100 * (orp10(.05, 3) - .05))} pts`], ['0.5', f3(orp10(.5, 3)), `+${f1(100 * (orp10(.5, 3) - .5))} pts`]])}
<p style="margin-top:10px"><b>Comparing GLMs.</b> Information criteria still work, but only for models of the same outcome on the same rows. Aggregating 0/1 rows into binomial counts adds log C(n, k) to each row and changes the number of observations, so the two versions’ WAIC or PSIS are not comparable.</p>
<p><b>Priors through a link.</b> Normal(0, 10) on the log-odds puts most prior mass at p &lt; 0.05 or p &gt; 0.95. Simulate the prior on the outcome scale before trusting it.</p>`,
black: `<p>The grading mixes every belt of this module, with and without R.</p><ul><li>10 questions at Level 2 and 3.</li><li>No hints.</li><li>8 correct earns the black belt, and every belt you have not earned yet.</li></ul>
<p><b>Same idea, other names.</b> Entropy = Shannon entropy = information entropy. Multiplicity = number of microstates. Maximum entropy = MaxEnt. Inverse logit = logistic = sigmoid = expit. Logit = log-odds. Logistic regression = binomial GLM. Poisson regression = log-linear model. Rate ratio = incidence rate ratio (IRR). Gamma-Poisson = negative binomial. Absolute effect = risk difference; relative effect = risk ratio, odds ratio. Implicit interaction = compression = ceiling/floor effect. Non-collapsibility = omitted-variable attenuation in nonlinear models.</p>`
};

const CH10_BELTS = [
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#C9CDCB', section: '10.1 Maximum entropy', skill: 'Entropy and multiplicity', blurb: 'The flattest outcome has the most ways to happen.', gens: m10White, rgens: m10rWhite, boss: BOSS10.white, rnote: ['n <- c(1, 2, 4, 2, 1)', 'W <- factorial(sum(n)) / prod(factorial(n))   # multiplicity', 'p <- n / sum(n)', '-sum(ifelse(p == 0, 0, p * log(p)))           # entropy, nats'] },
  { id: 'yellow', name: 'Yellow', color: '#F5C842', edge: '#C99A12', section: '10.1 Maximum entropy', skill: 'Maximum entropy distributions', blurb: 'Uniform, exponential, Normal: the flattest given what you know.', gens: m10Yellow, rgens: m10rYellow, boss: BOSS10.yellow, rnote: ['0.5 * log(2 * pi * exp(1) * s^2)               # H of Normal(., s)', 'x <- rexp(1e6, rate = 1/mu)', '-mean(dexp(x, rate = 1/mu, log = TRUE))         # ~ 1 + log(mu)'] },
  { id: 'orange', name: 'Orange', color: '#F28C38', edge: '#C2620F', section: '10.1 Maximum entropy', skill: 'Why the binomial is maximum entropy', blurb: 'Two outcomes and a known average.', gens: m10Orange, rgens: m10rOrange, boss: BOSS10.orange, rnote: ['p <- 0.7', 'q <- c((1 - p)^2, p * (1 - p), (1 - p) * p, p^2)   # ww, bw, wb, bb', 'sum(q * c(0, 1, 1, 2))                           # expected blues = 1.4', '-sum(q * log(q))'] },
  { id: 'green', name: 'Green', color: '#2E9E61', edge: '#1F7A4D', section: '10.2 Generalized linear models', skill: 'The exponential family and likelihood choice', blurb: 'Pick the likelihood from the outcome.', gens: m10Green, rgens: m10rGreen, boss: BOSS10.green, rnote: ['dpois(0:3, lambda = 1.5)                 # goals', '1 - pexp(5, rate = 1/4)                  # wait > 5 min', 'var(y) / mean(y)                         # >> 1: overdispersion', 'glm(cbind(y, n - y) ~ x, family = binomial, data = d)'] },
  { id: 'blue', name: 'Blue', color: '#3B82F6', edge: '#2563C9', section: '10.2 Generalized linear models', skill: 'Link functions: logit and log', blurb: 'From any real number to a valid parameter.', gens: m10Blue, rgens: m10rBlue, boss: BOSS10.blue, rnote: ['m <- glm(buy ~ x, family = binomial, data = d)', 'exp(coef(m))                             # odds ratios', 'predict(m, nd, type = "response")        # probabilities (default is log-odds)', 'plogis(eta); qlogis(p)                   # inverse logit, logit'] },
  { id: 'purple', name: 'Purple', color: '#8B5CF6', edge: '#6B3FD6', section: '10.2 Generalized linear models', skill: 'Interpreting GLM coefficients', blurb: 'Compression, implicit interactions, attenuation.', gens: m10Purple, rgens: m10rPurple, boss: BOSS10.purple, rnote: ['eta <- predict(m)                        # log-odds per row', 'mean(dlogis(eta) * coef(m)["x"])          # average marginal effect', 'plogis(a + bx + bz) - plogis(a + bz)     # effect of x at z = 1'] },
  { id: 'brown', name: 'Brown', color: '#8A5A34', edge: '#64401F', section: '10.2–10.3 Effects, comparison and priors', skill: 'Relative vs absolute effects and comparing GLMs', blurb: 'Odds ratios, base rates and maximum entropy priors.', gens: m10Brown, rgens: m10rBrown, boss: BOSS10.brown, rnote: ['p1 <- plogis(qlogis(p0) + log(or)); p1 - p0   # absolute change', '2 * lchoose(n, k)                        # aggregated vs 0/1 deviance gap', 'sigma <- rexp(1e4, 1)                    # max-ent prior, mean 1', 'p <- plogis(rnorm(1e4, 0, 1.5)); hist(p) # prior on the outcome scale'] },
  { id: 'black', name: 'Black', color: '#1C1F24', edge: '#000000', section: 'Module exam', skill: 'Grading', blurb: '10 mixed questions. Pass with 8.', gens: [], rgens: [], exam: true },
];


// ---------- Module 10 · context exercises (distributions for sports scores, logit ratings, overdispersion; pricing) ----------
const x10pat = [[2, 2, 2], [3, 2, 1], [4, 1, 1], [6, 0, 0], [3, 3, 0], [4, 2, 0]];
const x10share = [[.6, .3, .1], [.5, .4, .1], [.7, .25, .05], [.55, .35, .1], [.45, .45, .1]];
const x10lik = [['Goals scored by one team in an NHL game', 'Poisson'], ['Made free throws out of 10 attempts', 'Binomial'], ['Minutes until the first goal of a match', 'Exponential'],
  ['NBA points per game, variance far above the mean', 'Negative binomial'], ['Whether the home team wins the game', 'Bernoulli'], ['Orders placed at a store in one day', 'Poisson'],
  ['Visitors who buy, out of 50 who saw the price', 'Binomial'], ['Days until a subscriber cancels the plan', 'Exponential'], ['MLB runs per game, variance about twice the mean', 'Negative binomial']];
const x10cats = ['Poisson', 'Binomial', 'Exponential', 'Negative binomial', 'Bernoulli'];

// ---------- White · entropy and multiplicity ----------
addCtx(CH10_BELTS, 'white', [
  { d: 1, f: () => { const n = pick(x10pat), ans = 'Shuffling goals within a period changes nothing';
    return MC({ q: `Six goals in a hockey game are split across the three periods as (${n.join(', ')}). Treating goals as distinct, the number of ways is W = 6! / (n<sub>1</sub>! n<sub>2</sub>! n<sub>3</sub>!), with n<sub>i</sub> = goals in period i. Why divide by the n<sub>i</sub>!?`, a: ans, x: ['Each period must contain at least one goal', 'Goals in the same period are not independent', 'The three periods have different lengths'],
      h: '6! counts every ordering of the six distinct goals.', s: ['If two goals both fall in the same period, does swapping them create a new split?'], e: `<b>${ans}.</b> 6! counts all orderings; the n<sub>i</sub>! orderings inside each period describe the same split, so they are divided out. Here W = ${mult10(n)}; even splits have the most ways, which is why maximum entropy favors flat distributions.` }); } },
  { d: 2, f: () => { const [p, q] = shuffle(x10share).slice(0, 2), flat = p[0] < q[0] ? p : q, lab = v => `The team with shares (${v.join(', ')})`;
    return MC({ q: `Two NFL teams’ points come from touchdowns, field goals and other plays in shares (${p.join(', ')}) and (${q.join(', ')}). Which team’s scoring mix has the higher entropy −Σ p log p, with p = share of each scoring type?`, a: lab(flat), x: [lab(flat === p ? q : p), 'Both teams have the same entropy', 'It depends on the total points scored'],
      h: 'Higher entropy = harder to predict where the next points come from.', s: ['Compare how dominant the largest share is in each mix.'], e: `<b>${lab(flat)}</b>: its shares are closer to equal. Equal shares would give the maximum, log 3 ≈ 1.10. Total points do not enter: entropy depends only on the shares.` }); } },
], [
  { d: 1, f: () => { const n = pick([[3, 2, 1], [4, 1, 1], [2, 2, 2], [3, 3, 0]]), W = mult10(n);
    return NUM({ q: 'Six sales go to three channels. Fill in the blank. What does the last line print?', v: code(`n <- c(${n.join(', ')})    # sales per channel`, 'W <- factorial(sum(n)) / ____', 'W'), ans: W,
      h: 'The denominator removes the orderings inside each channel.', s: [`The blank is a product over channels of ${ic('factorial(n)')}.`, SOL(`n <- c(${n.join(', ')})`, 'W <- factorial(sum(n)) / prod(factorial(n))', 'W')], e: `<b>${W}</b> ways.` }); } },
  { d: 2, f: () => { const a = pick([[.34, .33, .33], [.3, .35, .35]]), b = pick([[.6, .3, .1], [.5, .4, .1], [.8, .1, .1]]), sw = Math.random() < .5, p1 = sw ? b : a, p2 = sw ? a : b, d = ent10(p1) - ent10(p2);
    return NUM({ q: 'Shares of three price tiers in two markets. Complete the function. What does the last line print?', v: code('H <- function(p) {', '  # TODO: entropy of the shares p (nats)', '}', `p1 <- c(${p1.join(', ')})`, `p2 <- c(${p2.join(', ')})`, 'round(H(p1) - H(p2), 2)'), ans: +d.toFixed(2), tol: .006, fa: f2(d),
      h: 'A positive answer means market 1 is the less predictable one.', s: [`The body is ${ic('-sum(p * log(p))')}.`, SOL('H <- function(p) -sum(p * log(p))', `p1 <- c(${p1.join(', ')})`, `p2 <- c(${p2.join(', ')})`, 'round(H(p1) - H(p2), 2)')], e: `<b>${f2(d)}</b> nats.` }); } },
]);

// ---------- Yellow · maximum entropy distributions ----------
addCtx(CH10_BELTS, 'yellow', [
  cq(1, 'You know only that the time between goals in hockey is positive with a known average. Which distribution has maximum entropy?', 'Exponential with that mean',
    ['Normal with that mean and unit variance', 'Uniform between zero and twice the mean', 'Poisson with that mean, rounded to minutes'],
    'Continuous, positive, fixed mean.', 'Among positive continuous distributions with a fixed mean, the exponential is the flattest. The Normal is maximum entropy for a fixed mean and variance on the whole real line.'),
  { d: 2, f: () => { const mu = pick([15, 20, 25]), t = pick([5, 10, 15, 20]), past = pick([10, 15, 20]);
    return MC({ q: `Goals arrive on average every ${mu} minutes (exponential waiting times). There has been no goal for the last ${past} minutes. Compared with the start of play, the probability of no goal in the next ${t} minutes is…`, a: 'The same as at the start', x: ['Lower than at the start', 'Higher than at the start', 'Half as large as at the start'],
      h: 'The exponential is memoryless: P(wait > s + t | wait > s) = P(wait > t), with s = minutes already waited and t = window.', s: ['A constant scoring rate means the process does not remember how long it has been since the last goal.'], e: `<b>The same as at the start</b>: e<sup>−${t}/${mu}</sup> either way. A constant rate (the maximum entropy choice for a positive waiting time with a known mean) has no memory, so no goal is ever “overdue”.` }); } },
], [
  { d: 1, f: () => { const mu = pick([15, 20, 25]), t = pick([5, 10, 20]), p = Math.exp(-t / mu);
    return NUM({ q: 'Goals arrive with exponential gaps. Complete the code. What does the last line print?', v: code(`mu <- ${mu}    # mean minutes between goals`, `t <- ${t}`, '# TODO: p_none <- probability of no goal in the next t minutes, using pexp()', 'round(p_none, 2)'), ans: +p.toFixed(2), tol: .006, fa: f2(p),
      h: 'pexp gives P(wait ≤ t). No goal in t minutes means the wait is longer than t.', s: [`${ic('1 - pexp(t, rate = ____)')}.`, SOL(`mu <- ${mu}; t <- ${t}`, 'p_none <- 1 - pexp(t, rate = 1 / mu)', 'round(p_none, 2)')], e: `<b>${f2(p)}</b>.` }); } },
  { d: 3, f: () => { const mu = pick([12, 15, 20]), w = pick([30, 45, 60]), l = w / mu, p = 1 - Math.exp(-l) * (1 + l);
    return NUM({ q: `Write the code yourself: gaps between goals are exponential with mean ${mu} minutes. What is the probability of <b>at least two</b> goals in a ${w}-minute window? Round to 3 decimals.`, ans: p, tol: .0006, fa: f3(p),
      h: 'Exponential gaps with mean μ make the goal count Poisson with rate window / μ.', s: [`λ = ${w} / ${mu}; you need ${ic('1 - ppois(1, lambda)')}.`, SOL(`lambda <- ${w} / ${mu}`, 'round(1 - ppois(1, lambda), 3)')], e: `<b>${f3(p)}</b>. Exponential waiting times and Poisson counts are two views of the same process.` }); } },
]);

// ---------- Orange · why the binomial is maximum entropy ----------
addCtx(CH10_BELTS, 'orange', [
  cq(1, 'Each free throw is made or missed, with the same expected rate every attempt. Which maximum entropy distribution fits makes in 10 attempts?', 'Binomial with 10 trials',
    ['Poisson with no upper limit', 'Normal centered on the mean', 'Uniform over 0 to 10'],
    'Two outcomes per trial, a fixed number of trials, a known average.', 'With two outcomes and a known expected count, the binomial is the flattest distribution consistent with the constraints.'),
  { d: 2, f: () => { const n = pick([5, 6]), p = pick([.7, .75, .8, .85]), ans = `The miss can be on any of the ${n} attempts`;
    return MC({ q: `A shooter makes free throws with probability ${p}. The probability of exactly ${n - 1} makes in ${n} attempts is ${n} × ${p}<sup>${n - 1}</sup> × ${fr(1 - p, 2)}. Where does the factor ${n} come from?`, a: ans, x: [`Each of the ${n} attempts adds variance`, 'It makes the probabilities sum to 1', 'It is the expected number of attempts'],
      h: 'p<sup>k</sup>(1 − p)<sup>n − k</sup> is the probability of one specific sequence, with n = attempts, k = makes and p = make probability.', s: [`How many different sequences have exactly one miss in ${n} attempts?`], e: `<b>${ans}.</b> Each sequence with one miss has probability ${p}<sup>${n - 1}</sup> × ${fr(1 - p, 2)}, and there are C(${n}, ${n - 1}) = ${n} such sequences. The binomial coefficient is a multiplicity: it counts the orderings that give the same count.` }); } },
  { d: 3, f: () => { const E = pick([1.2, 1.4, 1.6, 1.8]), p = E / 2, v = p * p;
    return NUM({ q: `A logit-rated player takes 2 shots per possession, with expected makes ${E}. Under the maximum entropy (binomial) distribution, what is P(2 makes)? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Expected makes = 2p, with p = make probability per shot.', s: [`p = ${E} / 2 = ${p}.`, `P(2) = p².`], e: `<b>${f2(v)}</b>.` }); } },
], [
  { d: 1, f: () => { const p = pick([.7, .75, .8, .9]), n = pick([5, 6]), k = n - 1, v = choose(n, k) * p ** k * (1 - p);
    return NUM({ q: 'Complete the code. What does the last line print? Round to 3 decimals.', v: code(`n <- ${n}; p <- ${p}    # free throws and make probability`, `k <- ${k}`, '# TODO: pk <- probability of exactly k makes', 'round(pk, 3)'), ans: +v.toFixed(3), tol: .0006, fa: f3(v),
      h: 'A fixed number of two-outcome trials with a constant rate: binomial.', s: [`${ic('dbinom(k, size = n, prob = p)')}.`, SOL(`n <- ${n}; p <- ${p}; k <- ${k}`, 'pk <- dbinom(k, size = n, prob = p)', 'round(pk, 3)')], e: `<b>${f3(v)}</b>.` }); } },
  { d: 2, f: () => { const n = pick([8, 10, 12]), p = pick([.5, .75, .8]), v = n * p * (1 - p);
    return NUM({ q: `Write the code yourself: using <code>dbinom</code> over every possible count (not a shortcut formula), compute the <b>variance</b> of the number of makes in ${n} free throws with make probability ${p}. Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: 'Variance = Σ Pr(k) × (k − mean)², with mean = Σ Pr(k) × k.', s: [`${ic(`k <- 0:${n}; pk <- dbinom(k, ${n}, ${p})`)}, then the mean, then the weighted squared deviations.`, SOL(`k <- 0:${n}; pk <- dbinom(k, ${n}, ${p})`, 'm <- sum(pk * k)', 'round(sum(pk * (k - m)^2), 2)')], e: `<b>${f2(v)}</b> = n p (1 − p).` }); } },
]);

// ---------- Green · choosing the likelihood; overdispersion ----------
addCtx(CH10_BELTS, 'green', [
  { d: 1, f: () => { const [t, a] = pick(x10lik);
    return MC({ q: `Which likelihood fits this outcome best?<br><b>${t}</b>`, a: FAMLAB10[a], x: shuffle(x10cats.filter(c => c !== a)).slice(0, 3).map(f => FAMLAB10[f]),
      h: 'Count with a maximum → binomial; count without one → Poisson; extra variance → negative binomial; yes/no → Bernoulli; positive waiting time → exponential.', e: `<b>${a}.</b>` }); } },
  { d: 2, f: () => { const mu = pick([100, 110, 120]), phi = pick([50, 100, 200]), v = mu + mu * mu / phi;
    return NUM({ q: `NBA points per game follow a negative binomial with mean μ = ${mu} and shape φ = ${phi}. Var = μ + μ²/φ. What is the variance? Round to 1 decimal.`, ans: v, tol: .06, fa: fr(v, 1),
      h: 'μ = mean, φ = shape (larger φ, closer to Poisson).', s: [`${mu}² / ${phi} = ${fr(mu * mu / phi, 2)}.`], e: `<b>${fr(v, 1)}</b>, versus ${mu} under a Poisson.` }); } },
  cq(3, 'Goals per NHL game have mean 3.0 and variance 4.2 across games. What does that suggest for the likelihood?', 'Overdispersion: consider a negative binomial',
    ['Underdispersion: switch to a binomial model', 'Perfect Poisson fit, since the mean is about 3', 'A Normal likelihood, since goals are counts'],
    'Poisson forces variance = mean.', 'Variance above the mean means extra heterogeneity (team strength, game state). A gamma-Poisson (negative binomial) adds a parameter for it.'),
], [
  { d: 2, f: () => { const m = pick([2.5, 3, 4]), r = pick([1.4, 1.5, 2]), v = +(m * r).toFixed(2), phi = m * m / (v - m);
    return NUM({ q: 'Goals per game across a season (you do not have the data). Find the negative binomial shape φ that matches this mean and variance, using Var = μ + μ²/φ. Round to 2 decimals.', v: code('c(mean = mean(goals), var = var(goals))', '#>  mean   var', `#> ${fx(m, 2)}  ${fx(v, 2)}`), ans: phi, tol: .006, fa: f2(phi),
      h: 'Solve Var = μ + μ²/φ for φ.', s: ['φ = μ² / (Var − μ).', SOL(`mu <- ${m}; v <- ${v}`, 'round(mu^2 / (v - mu), 2)')], e: `<b>${f2(phi)}</b>. Smaller φ means more overdispersion; φ → ∞ is the Poisson.` }); } },
  { d: 1, f: () => { const mu = pick([4.5, 5, 105, 110]), phi = pick([10, 20, 100]), s = Math.sqrt(mu + mu * mu / phi);
    return NUM({ q: 'Complete the code. What does the last line print? Round to 2 decimals.', v: code(`mu <- ${mu}; phi <- ${phi}    # negative binomial mean and shape`, '# TODO: v <- variance of this negative binomial', 'round(sqrt(v), 2)'), ans: +s.toFixed(2), tol: .006, fa: f2(s),
      h: 'Gamma-Poisson variance: the Poisson part plus an extra term.', s: [`${ic('v <- mu + mu^2 / phi')}.`, SOL(`mu <- ${mu}; phi <- ${phi}`, 'v <- mu + mu^2 / phi', 'round(sqrt(v), 2)')], e: `<b>${f2(s)}</b>, versus √μ = ${f2(Math.sqrt(mu))} for a Poisson.` }); } },
]);

// ---------- Blue · link functions ----------
addCtx(CH10_BELTS, 'blue', [
  { d: 1, f: () => { const h = pick([.2, .3, .4]), sh = pick([.5, .2, -.1, .8]), sa = pick([.3, 0, .6, -.2]), x = +(h + sh - sa).toFixed(2), O = ['The home team is favored', 'The away team is favored', 'It is an even 50/50 game', 'Cannot tell without the curve'], ans = x > 0 ? O[0] : x < 0 ? O[1] : O[2];
    return MC({ q: `Bernoulli logit ratings: logit P(home win) = home + s<sub>home</sub> − s<sub>away</sub>, with home = ${h}, s<sub>home</sub> = ${sh}, s<sub>away</sub> = ${sa}. Who is favored?`, a: ans, x: O.filter(o => o !== ans),
      h: 'home = home advantage, s = team strength, all on the log-odds scale. Log-odds 0 ↔ probability 0.5.', s: [`Add them: ${h} ${s10(sh)} ${s10(-sa)}.`], e: `<b>${ans}</b>: the log-odds are ${fr(x, 2)}, so P(home win) is ${x > 0 ? 'above' : x < 0 ? 'below' : 'exactly'} 0.5. The inverse logit is increasing, so the sign of the log-odds decides who is favored; no curve values are needed.` }); } },
  { d: 2, f: () => { const b0 = pick([.9, 1, 1.1]), at = pick([.1, .2, .3]), df = pick([-.1, 0, .1]), dd = pick([.1, .2]), pc0 = Math.round(100 * dd);
    return MC({ q: `NHL log-linear Poisson: log λ = ${b0} + attack − defense, with attack = ${at} and the opponent’s defense = ${df}. The opponent improves its defense rating by ${dd}. Expected goals λ…`, a: `Fall by about ${pc0}%`, x: [`Rise by about ${pc0}%`, `Fall by ${dd} goals`, `Fall by about ${dd}%`],
      h: 'Defense enters log λ with a minus sign, and λ = e<sup>log λ</sup>.', s: [`Lowering log λ by ${dd} multiplies λ by e<sup>−${dd}</sup> ≈ 1 − ${dd}.`], e: `<b>Fall by about ${pc0}%</b>: λ is multiplied by e<sup>−${dd}</sup> ≈ ${f2(Math.exp(-dd))}. On a log link a rating change is a relative effect on expected goals, whatever the starting λ.` }); } },
], [
  { d: 1, f: () => { const h = pick([.2, .3, .4]), sh = pick([.5, .3, .1]), sa = pick([.2, .4, .6]), p = ilg10(h + sh - sa);
    return NUM({ q: 'Logit team ratings. Complete the code. What does the last line print?', v: code(`home <- ${h}; s_home <- ${sh}; s_away <- ${sa}`, '# TODO: p_home <- probability that the home team wins', 'round(p_home, 3)'), ans: +p.toFixed(3), tol: .0006, fa: f3(p),
      h: 'logit P(home win) = home + s_home − s_away.', s: [`Wrap the log-odds in ${ic('plogis()')}.`, SOL(`home <- ${h}; s_home <- ${sh}; s_away <- ${sa}`, 'p_home <- plogis(home + s_home - s_away)', 'round(p_home, 3)')], e: `<b>${f3(p)}</b>.` }); } },
  { d: 2, f: () => { const i0 = pick([.95, 1.05]), hm = pick([.1, .15]), ah = pick([.1, .2]), dh = pick([0, .1]), aa = pick([0, .15]), da = pick([-.1, .05]), lh = Math.exp(i0 + hm + ah - da), la = Math.exp(i0 + aa - dh), v = lh + la;
    return NUM({ q: 'Write the code yourself: in a log-linear Poisson model, log λ<sub>home</sub> = intercept + home + attack<sub>home</sub> − defense<sub>away</sub> and log λ<sub>away</sub> = intercept + attack<sub>away</sub> − defense<sub>home</sub>. What is the expected total number of goals? Round to 2 decimals.', v: code(`intercept <- ${i0}; home <- ${hm}`, `att_h <- ${ah}; def_h <- ${dh}    # home team`, `att_a <- ${aa}; def_a <- ${da}    # away team`), ans: v, tol: .006, fa: f2(v),
      h: 'Build each log-rate, exponentiate each, then add the two rates.', s: [`${ic('lam_h <- exp(intercept + home + att_h - def_a)')}.`, SOL(`intercept <- ${i0}; home <- ${hm}; att_h <- ${ah}; def_h <- ${dh}; att_a <- ${aa}; def_a <- ${da}`, 'lam_h <- exp(intercept + home + att_h - def_a)', 'lam_a <- exp(intercept + att_a - def_h)', 'round(lam_h + lam_a, 2)')], e: `<b>${f2(v)}</b> goals (${f2(lh)} + ${f2(la)}). Rates add; log-rates do not.` }); } },
]);

// ---------- Purple · interpreting GLM coefficients ----------
addCtx(CH10_BELTS, 'purple', [
  { d: 1, f: () => { const [p1, p2] = shuffle([.5, .7, .9]).slice(0, 2), b = pick([.3, .5]), win = Math.abs(p1 - .5) < Math.abs(p2 - .5) ? p1 : p2, lab = v => `The team starting at ${v}`;
    return MC({ q: `Two teams’ ratings both rise by ${b} on the log-odds scale. One had win probability ${p1}, the other ${p2}. Which team’s win probability increases more?`, a: lab(win), x: [lab(win === p1 ? p2 : p1), 'Both gain the same amount', 'It depends on the opponent'],
      h: 'The slope of p on the log-odds is p(1 − p), with p = current win probability.', s: ['p(1 − p) is 0.25 at 0.5, 0.21 at 0.7 and 0.09 at 0.9.'], e: `<b>${lab(win)}</b>: it is closer to 0.5, where the logistic curve is steepest. The same log-odds change moves probability less near 0 or 1 (compression).` }); } },
  cq(2, 'In a Poisson goals model, a power-play bonus multiplies the scoring rate by 1.2. In goals per game, the bonus is…', 'Larger for high-scoring teams, whose base rate is higher',
    ['The same for every team, since it is a single coefficient', 'Larger for low-scoring teams, which have more room to grow', 'Zero for teams that never score on the power play anyway'],
    'exp(β) multiplies λ.', 'Extra goals = λ(e<sup>β</sup> − 1), so a team with higher λ gains more. A log link creates interactions on the outcome scale without a product term.'),
  { d: 3, f: () => { const l = pick([3.4, 3.8, 2.4]), b = pick([.1, .15, .2]), ap = +(l * b).toFixed(2), A = v => `About ${v} goals`;
    return MC({ q: `A team scores λ = ${l} goals per game. A home-ice coefficient β = ${b} on the log scale adds roughly how many goals per game?`, a: A(ap), x: [A(b), A(fr(l + b, 2)), A(fr(b / l, 3))],
      h: 'Extra goals = λ(e<sup>β</sup> − 1), with λ = baseline rate and β = coefficient.', s: ['For small β, e<sup>β</sup> − 1 ≈ β.'], e: `<b>${A(ap)}</b> (exactly ${f2(l * (Math.exp(b) - 1))}). β = ${b} is roughly a ${Math.round(100 * b)}% lift, and ${Math.round(100 * b)}% of ${l} goals is about ${ap}. The same β adds more goals for a team with a higher λ.` }); } },
], [
  { d: 1, f: () => { const p0 = pick([.5, .8, .9]), b = pick([.3, .5]), d = ilg10(lgt10(p0) + b) - p0;
    return NUM({ q: 'A loyalty bonus adds b to the log-odds of conversion. Complete the code. What does the last line print?', v: code(`p0 <- ${p0}; b <- ${b}`, '# TODO: p1 <- conversion with the bonus', 'round(p1 - p0, 3)'), ans: +d.toFixed(3), tol: .0006, fa: f3(d),
      h: 'Shift on the log-odds scale, then convert back.', s: [`${ic('plogis(qlogis(p0) + b)')}.`, SOL(`p0 <- ${p0}; b <- ${b}`, 'p1 <- plogis(qlogis(p0) + b)', 'round(p1 - p0, 3)')], e: `<b>${f3(d)}</b>. Smaller near the ceiling: compression.` }); } },
  { d: 2, f: () => { const w = pick([2.2, 2.6]), s = pick([3.4, 3.6, 4]), b = pick([.1, .2]), d = (s - w) * (Math.exp(b) - 1);
    return NUM({ q: `Write the code yourself: a weak team scores λ = ${w} goals per game and a strong team λ = ${s}. A home-ice coefficient β = ${b} (log link) applies to both. How many more extra goals per game does the strong team gain than the weak team? Round to 3 decimals.`, ans: d, tol: .0006, fa: f3(d),
      h: 'Extra goals = λ(e<sup>β</sup> − 1) for each team; then take the difference.', s: [`${ic('lambda * (exp(b) - 1)')} on a vector of both rates.`, SOL(`lambda <- c(weak = ${w}, strong = ${s}); b <- ${b}`, 'extra <- lambda * (exp(b) - 1)', 'round(diff(extra), 3)')], e: `<b>${f3(d)}</b>: one coefficient, different absolute effects.` }); } },
]);

// ---------- Brown · relative vs absolute effects; comparing GLMs ----------
addCtx(CH10_BELTS, 'brown', [
  { d: 1, f: () => { const p0 = pick([.1, .2, .5]), or = pick([2, 3]), o = or * p0 / (1 - p0), p1 = o / (1 + o);
    return NUM({ q: `A discount multiplies the odds of purchase by ${or} (odds ratio). Baseline conversion is ${p0}. What is the conversion with the discount? Round to 3 decimals.`, ans: p1, tol: .0006, fa: f3(p1),
      h: 'New odds = OR × p0 / (1 − p0); then p = odds / (1 + odds).', s: [`Odds = ${or} × ${fr(p0 / (1 - p0), 4)} = ${fr(o, 4)}.`], e: `<b>${f3(p1)}</b>.` }); } },
  cq(2, 'A promo doubles the odds of purchase (OR = 2). For which customer is the absolute gain in probability largest?', 'One whose baseline probability is 0.40',
    ['One whose baseline probability is 0.02', 'One whose baseline probability is 0.95', 'All three gain the same probability'],
    'Compute the new probability for each.', '0.02 → 0.039, 0.40 → 0.571, 0.95 → 0.974. A constant odds ratio means very different absolute effects; pricing decisions need the absolute ones.'),
  cq(3, 'PSIS-LOO for MLB runs: the negative binomial model beats the Poisson by 25 elpd units (SE 6). What happens if you price run totals with the Poisson?', 'Its intervals are too narrow, so big totals look rare',
    ['Its intervals are too wide, so every total looks likely', 'Nothing changes, since both models share the same mean', 'Run totals cannot be priced with any count model'],
    'Which model allows more variance?', 'The Poisson ignores overdispersion, so it puts too little probability on big and small totals: overconfident prices on overs and unders.'),
], [
  { d: 2, f: () => { const p0 = [pick([.02, .05]), pick([.3, .4, .5]), pick([.9, .95])], or = pick([2, 3]), g = p0.map(p => orp10(p, or) - p), v = 100 * Math.max(...g);
    return NUM({ q: `Write the code yourself: a promo multiplies the odds of purchase by ${or}. For the three customer baselines below, what is the <b>largest</b> gain in percentage points? Round to 1 decimal.`, v: code(`p0 <- c(${p0.join(', ')})`), ans: v, tol: .06, fa: f1e(v),
      h: 'Vectorize the odds conversion over the three baselines, then take the max.', s: [`${ic(`p1 <- plogis(qlogis(p0) + log(${or}))`)}.`, SOL(`p0 <- c(${p0.join(', ')})`, `p1 <- plogis(qlogis(p0) + log(${or}))`, 'round(100 * max(p1 - p0), 1)')], e: `<b>${f1e(v)}</b> points, for the customer near 0.5. Same odds ratio, very different absolute effects.` }); } },
  { d: 2, f: () => { const d = rint(100, 300) / 10, se = rint(40, 90) / 10, lo = d - 1.96 * se;
    return NUM({ q: 'Model comparison by PSIS-LOO for MLB runs (you do not have the data). What is the lower end of the approximate 95% interval for the elpd advantage of the negative binomial? Round to 1 decimal.', v: code('loo_compare(loo_pois, loo_nb)', '#>          elpd_diff se_diff', '#> loo_nb         0.0     0.0', `#> loo_pois   ${fx(-d, 1).padStart(6)} ${fx(se, 1).padStart(7)}`), ans: lo, tol: .06, fa: f1e(lo),
      h: 'The Poisson is d units worse; treat the difference as approximately Normal with sd = se_diff.', s: [`${d} − 1.96 × ${se}.`, SOL(`d <- ${d}; se <- ${se}`, 'round(d - 1.96 * se, 1)')], e: `<b>${f1e(lo)}</b>. ${lo > 0 ? 'Still above 0: the negative binomial is clearly better.' : 'The interval reaches 0: the preference is uncertain.'}` }); } },
]);

// ---------- Module 10 · business exercises (demand distributions, links, elasticity, forecasting) ----------
const y10ent = p => -sum(p.map(x => x > 0 ? x * Math.log(x) : 0));
const y10split = [[[2, 2, 2], [6, 0, 0]], [[3, 2, 1], [4, 1, 1]], [[2, 2, 1, 1], [3, 1, 1, 1]], [[2, 1, 1], [4, 0, 0]]];
const y10mult = c => fact(sum(c)) / c.reduce((m, k) => m * fact(k), 1);
const y10eta = [[-1.1, .25], [0, .5], [1.1, .75], [-2.2, .1], [2.2, .9]];   // logit value → probability

addCtx(CH10_BELTS, 'white', [
  { d: 1, f: () => { const [a, b] = pick(y10split), ma = y10mult(a), mb = y10mult(b);
    return MC({ q: `A week’s ${sum(a)} units of a slow SKU sold over ${a.length} days. Treating units as distinct, which daily pattern can occur in <b>more</b> orderings (unit-to-day assignments)?`, a: `(${a.join(', ')})`, x: [`(${b.join(', ')})`, 'Both equally often'],
      h: 'Multiplicity W = N! / (n₁! n₂! ⋯), with N = total units and nᵢ = units on day i. Both patterns share the same N!.', s: ['Which pattern has the smaller product of factorials in the denominator?'], e: `<b>(${a.join(', ')})</b>: ${ma} orderings vs ${mb}. Even spreads have small factorials in the denominator, so they can happen in more ways. That is why maximum entropy favors them when nothing else is known.` }); } },
  { d: 2, f: () => { const p = pick([[.5, .3, .2], [.6, .3, .1], [.4, .4, .2], [.7, .2, .1]]), m = fr(p[1] + p[2], 1);
    return MC({ q: `Market shares of three brands in a category: ${p.join(', ')}. The two smaller brands merge, so the market becomes two brands with shares ${p[0]} and ${m}. What happens to the entropy of the shares?`, a: 'It falls', x: ['It rises', 'It stays the same', 'It rises if the new shares are equal'],
      h: 'H = −Σ pᵢ log pᵢ, with pᵢ = share of brand i. Fewer categories cap it lower.', s: ['The maximum for k brands is log k: log 3 ≈ 1.10 for three, log 2 ≈ 0.69 for two. Merging also removes a distinction you could be uncertain about.'], e: '<b>It falls.</b> Merging two categories always lowers entropy: you no longer need to guess which of the two brands a buyer picks. Even a 50/50 result does not escape it: (0.5, 0.3, 0.2) → (0.5, 0.5) goes from about 1.03 to 0.69 nats.' }); } },
], [
  { d: 2, f: () => { const [a, b] = pick(y10split), r = y10mult(a) / y10mult(b);
    return NUM({ q: 'Write the code yourself: how many times more orderings produce the daily counts a than the counts b? Round to 1 decimal.', v: code(`a <- c(${a.join(', ')})    # units of a slow SKU per day`, `b <- c(${b.join(', ')})`), ans: r, tol: .06, fa: f1e(r),
      h: 'Compute the multiplicity of each count vector, then divide.', s: [`A helper: ${ic('W <- function(n) factorial(sum(n)) / prod(factorial(n))')}.`, SOL(`a <- c(${a.join(', ')}); b <- c(${b.join(', ')})`, 'W <- function(n) factorial(sum(n)) / prod(factorial(n))', 'round(W(a) / W(b), 1)')], e: `<b>${f1e(r)}</b> times. Even spreads can happen in many more ways.` }); } },
  { d: 3, f: () => { const p = pick([[.25, .25, .25, .25], [.4, .3, .2, .1], [.7, .1, .1, .1], [.5, .2, .2, .1]]), H = y10ent(p), wrong = H / Math.log(10);
    return NUM({ q: 'This should print the entropy of four price-tier shares <b>in nats</b>. It runs, but the number is wrong. What is the correct value? Round to 2 decimals.', v: code(`p <- c(${p.join(', ')})`, 'round(-sum(p * log10(p)), 2)', `#> [1] ${fx(wrong, 2)}`), ans: +H.toFixed(2), tol: .006, fa: f2(H),
      h: 'Nats use the natural logarithm.', s: [`Use ${ic('log(p)')}; equivalently, multiply the base-10 result by log(10).`, SOL(`p <- c(${p.join(', ')})`, 'round(-sum(p * log(p)), 2)')], e: `<b>${f2(H)}</b> nats = ${fx(wrong, 2)} × 2.303.` }); } },
]);

addCtx(CH10_BELTS, 'yellow', [
  cq(1, 'You model the time between online orders. You know only that it is positive and has a mean of 12 minutes. The maximum entropy distribution is…', 'Exponential with mean 12 minutes',
    ['Normal with mean 12 and sd 12', 'Uniform between 0 and 24 minutes', 'Poisson with mean 12 orders'],
    'Positive, continuous, fixed mean.', 'Among positive continuous distributions with a given mean, the exponential has maximum entropy. It also means orders arrive at a constant rate.'),
  { d: 2, f: () => { const m = pick([10, 12, 15, 20]);
    return MC({ q: `Time between orders is exponential with mean ${m} minutes. Is the probability of <b>no</b> order in the next ${m} minutes above or below 0.5?`, a: 'Below 0.5 for any mean', x: ['Exactly 0.5 for any mean', 'Above 0.5 for any mean', 'It depends on the mean'],
      h: 'P(T > t) = e<sup>−t/m</sup>, with T = waiting time, t = minutes ahead and m = mean time between orders. Here t = m.', s: ['e<sup>−1</sup> = 1/e, and e ≈ 2.7 is larger than 2.', 'Or think of the shape: the exponential is right-skewed, so its median is below its mean.'], e: '<b>Below 0.5 for any mean</b>: P(T > m) = e<sup>−1</sup> ≈ 0.37. The long right tail pulls the mean above the median (≈ 0.69 × mean), so most waits are shorter than average.' }); } },
], [
  { d: 1, f: () => { const m = pick([10, 20]), t = pick([10, 20, 30]), p = 1 - Math.exp(-t / m);
    return NUM({ q: 'Fill in the blank. What does the last line print? Round to 3 decimals.', v: code(`m <- ${m}     # mean minutes between orders`, `pexp(${t}, rate = ____)    # P(next order within ${t} minutes)`), ans: p, tol: .0006, fa: f3(p),
      h: 'R’s Exponential uses the rate, not the mean.', s: ['rate = 1 / mean.', SOL(`m <- ${m}`, `pexp(${t}, rate = 1 / m)`)], e: `<b>${f3(p)}</b>.` }); } },
  { d: 2, f: () => { const mu = pick([200, 350, 500]), sd = pick([30, 40, 60]), s = mu + 1.2815516 * sd;
    return NUM({ q: 'Weekly demand forecast with known mean and sd (a Normal is the maximum entropy choice). Complete the code. What does the last line print?', v: code(`mu <- ${mu}; sd <- ${sd}`, '# TODO: stock <- stock level that covers demand with 90% probability', 'round(stock, 1)'), ans: s, tol: .06, fa: f1e(s),
      h: 'You need the 90th percentile of Normal(mu, sd).', s: [`${ic('qnorm(0.9, mean = mu, sd = sd)')}, or mu + qnorm(0.9) × sd.`, SOL(`mu <- ${mu}; sd <- ${sd}`, 'stock <- qnorm(0.9, mean = mu, sd = sd)', 'round(stock, 1)')], e: `<b>${f1e(s)}</b> units; ${fr(s - mu, 1)} of them is safety stock.` }); } },
]);

addCtx(CH10_BELTS, 'orange', [
  { d: 1, f: () => { const n = pick([4, 5, 6]), p = pick([.1, .2, .3]), q = fr(1 - p, 1);
    return MC({ q: `${n} visitors see a product at a fixed price; each buys with probability ${p}, independently. If one more visitor arrives (${n + 1} in total, same ${p}), the probability that <b>nobody</b> buys…`, a: `Is multiplied by ${q}`, x: [`Is multiplied by ${p}`, `Is multiplied by ${fr(1 + p, 1)}`, 'Stays the same'],
      h: 'Pr(nobody buys) = (1 − p)<sup>n</sup>, with n = visitors and p = purchase probability.', s: ['The new visitor must also not buy, independently of the others.'], e: `<b>Is multiplied by ${q}</b>: (1 − p)<sup>${n + 1}</sup> = (1 − p)<sup>${n}</sup> × (1 − p). Each extra independent visitor is one more chance that somebody buys.` }); } },
  cq(2, 'Why is the binomial a natural likelihood for purchases out of n visitors at one price?', 'Given two outcomes and a fixed mean, it has maximum entropy',
    ['It is the only distribution for counts bounded between 0 and n', 'It allows each visitor to have their own conversion probability', 'It makes the conversion rate known exactly after a few visits'],
    'What constraints does the data impose?', 'Each visit is buy or not, and the expected number of buyers is fixed. Under those constraints the binomial assumes the least. Varying rates across visitors would call for a mixture (beta-binomial).'),
], [
  { d: 2, f: () => { const n = pick([10, 20]), p = pick([.1, .15, .2]), v = 1 - (1 - p) ** n - n * p * (1 - p) ** (n - 1);
    return NUM({ q: 'Complete the code. What does the last line print? Round to 3 decimals.', v: code(`n <- ${n}; p <- ${p}    # visitors and conversion at this price`, '# TODO: p2 <- probability of at least 2 buyers', 'round(p2, 3)'), ans: +v.toFixed(3), tol: .0006, fa: f3(v),
      h: 'At least 2 = 1 − Pr(0) − Pr(1).', s: [`${ic('1 - pbinom(1, n, p)')} does it in one call.`, SOL(`n <- ${n}; p <- ${p}`, 'p2 <- 1 - pbinom(1, n, p)', 'round(p2, 3)')], e: `<b>${f3(v)}</b>.` }); } },
  { d: 3, f: () => { const n = pick([400, 900, 1600]), p = pick([.04, .05, .1]), right = Math.sqrt(n * p * (1 - p)), wrong = Math.sqrt(n * p);
    return NUM({ q: `Tomorrow’s orders come from ${n} visitors who each buy with probability ${p}. This should print the sd of the number of orders. It runs, but the value is wrong. What is the correct sd? Round to 2 decimals.`, v: code(`n <- ${n}; p <- ${p}`, 'round(sqrt(n * p), 2)', `#> [1] ${f2(wrong)}`), ans: +right.toFixed(2), tol: .006, fa: f2(right),
      h: 'Which distribution counts buyers among a known number of visitors, and what is its variance?', s: ['The binomial variance is n p (1 − p); sqrt(n p) is the Poisson sd.', SOL(`n <- ${n}; p <- ${p}`, 'round(sqrt(n * p * (1 - p)), 2)')], e: `<b>${f2(right)}</b>. With small p the Poisson is close, but not equal.` }); } },
]);

const Y10LIK = [['Daily units of a slow-moving SKU, many zeros, variance well above the mean', 'Negative binomial'], ['Purchases out of 500 visitors at a test price', 'Binomial'],
  ['Days until a subscriber cancels after a price increase', 'Exponential'], ['Weekly revenue of a large store, roughly symmetric', 'Normal'], ['Orders per hour at a call center, variance close to the mean', 'Poisson']];
addCtx(CH10_BELTS, 'green', [
  { d: 1, f: () => { const [t, a] = pick(Y10LIK);
    return MC({ q: `Which likelihood fits this outcome best?<br><b>${t}</b>`, a: FAMLAB10[a], x: shuffle(['Negative binomial', 'Binomial', 'Exponential', 'Normal', 'Poisson'].filter(z => z !== a)).slice(0, 3).map(f => FAMLAB10[f]),
      h: 'Bounded count, unbounded count, positive waiting time, or symmetric continuous?', e: `<b>${a}.</b>` }); } },
  { d: 2, f: () => { const mu = pick([2, 3, 4, 5]), ph = pick([1, 2, 4]), v = mu + mu * mu / ph;
    return NUM({ q: `Daily units of an SKU follow a negative binomial with mean μ = ${mu} and dispersion φ = ${ph}. Variance = μ + μ²/φ. What is the variance?`, ans: v, tol: .001, fa: fr(v, 2),
      h: 'μ = mean daily units, φ = dispersion (smaller φ, more overdispersion).', s: [`${mu} + ${mu * mu}/${ph}.`], e: `<b>${fr(v, 2)}</b>, vs ${mu} under a Poisson. Forecast intervals and safety stock must be wider.` }); } },
], [
  { d: 2, f: () => { const mu = pick([1.5, 2, 3]), r = pick([2, 3, 4]), sz = mu / (r - 1);
    return NUM({ q: 'You want simulated daily demand with mean mu and variance r times the mean. Which value must fill the blank? Round to 2 decimals.', v: code(`mu <- ${mu}; r <- ${r}`, 'y <- rnbinom(1e5, mu = mu, size = ____)', 'var(y) / mean(y)    # should be close to r'), ans: sz, tol: .006, fa: f2(sz),
      h: 'In R, size is the shape φ: Var = μ + μ²/φ.', s: ['Set μ + μ²/φ = r μ and solve for φ.', SOL(`mu <- ${mu}; r <- ${r}`, 'size <- mu / (r - 1)', 'size', 'y <- rnbinom(1e5, mu = mu, size = size)', 'var(y) / mean(y)')], e: `<b>${f2(sz)}</b> = μ / (r − 1).` }); } },
  { d: 3, f: () => { const l = pick([.5, 1, 1.5]), p0 = Math.exp(-l), v = 1 - Math.pow(1 - p0, 7) - 7 * p0 * Math.pow(1 - p0, 6);
    return NUM({ q: `Write the code yourself: daily demand is Poisson with mean ${l}, independent across days. What is the probability of <b>at least two</b> zero-sales days in a 7-day week? Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'Two layers: Pr(zero) on one day from the Poisson, then the count of zero days in a week.', s: [`${ic(`p0 <- dpois(0, ${l})`)}; zero days ~ Binomial(7, p0).`, SOL(`p0 <- dpois(0, ${l})`, 'round(1 - pbinom(1, 7, p0), 3)')], e: `<b>${f3(v)}</b>.` }); } },
]);

addCtx(CH10_BELTS, 'blue', [
  { d: 1, f: () => { const e = -pick([1.2, 1.5, 2, 2.5]), r = pick([1.05, 1.1]), dp = Math.round((r - 1) * 100), ap = +(-e * dp).toFixed(1);
    return MC({ q: `Poisson model with log link: log λ = α + ε log P, with ε = ${e} the price elasticity and P = price. Roughly how does expected demand λ change after a ${dp}% price increase?`, a: `It falls by about ${ap}%`, x: [`It rises by about ${ap}%`, `It falls by about ${-e}%`, `It falls by about ${dp}%`],
      h: 'λ scales with P<sup>ε</sup>: a 1% price change moves λ by about ε%.', s: [`ε × %ΔP = ${e} × ${dp}%.`], e: `<b>It falls by about ${ap}%</b> (exactly ${f1e(100 * (Math.pow(r, e) - 1))}%). The elasticity ε is the % change in demand per 1% change in price; the linear rule is close for small price changes.` }); } },
  { d: 3, f: () => { const b = pick([.2, .25, .4, .5]), a = pick([4, 5, 6, 8]), p = a / b;
    return NUM({ q: `Purchase probability at price P: logit(p) = ${a} − ${b} P. At what price does half of the visitors buy (the median willingness to pay)? Round to 2 decimals.`, ans: p, tol: .006, fa: f2(p),
      h: 'p = 0.5 when the log-odds are 0.', s: [`${a} − ${b} P = 0.`, `P = ${a} / ${b}.`], e: `<b>${f2(p)}</b>. Above it, most visitors do not buy.` }); } },
], [
  { d: 3, f: () => { const a = pick([2, 3, 4]), b = pick([.1, .2]), q = pick([.3, .5, .7]), P = (a - lgt10(q)) / b;
    return NUM({ q: `Write the code yourself: a logit demand curve has logit(p) = ${a} − ${b} × price. At what price is the purchase probability ${q}? Round to 2 decimals.`, ans: P, tol: .006, fa: f2(P),
      h: 'Invert the link: set the log-odds equal to logit(q) and solve for the price.', s: ['price = (a − qlogis(q)) / b.', SOL(`a <- ${a}; b <- ${b}; q <- ${q}`, 'round((a - qlogis(q)) / b, 2)')], e: `<b>${f2(P)}</b>.` }); } },
  { d: 2, f: () => { const e = -pick([1.2, 1.5, 2]), r = pick([.9, 1.1]), ch = (Math.pow(r, e) - 1) * 100;
    return NUM({ q: 'Log-link demand model with coefficient eps on log(price). Complete the code. What does the last line print?', v: code(`eps <- ${e}`, `r <- ${r}            # new price / old price`, '# TODO: pct <- percent change in expected units', 'round(pct, 1)'), ans: +ch.toFixed(1), tol: .06, fa: f1e(ch),
      h: 'With log(λ) = α + ε log(price), λ scales with price<sup>ε</sup>.', s: [`${ic('100 * (r^eps - 1)')}.`, SOL(`eps <- ${e}; r <- ${r}`, 'pct <- 100 * (r^eps - 1)', 'round(pct, 1)')], e: `<b>${f1e(ch)}</b>%.` }); } },
]);

addCtx(CH10_BELTS, 'purple', [
  { d: 1, f: () => { const e = -pick([1.4, 1.8, 2.2]), ap = +(-e * 5).toFixed(1);
    return MC({ q: `In a Poisson regression of units on log(price), the coefficient on log(price) is ${e}. After a 5% price cut, expected units…`, a: `Rise by about ${ap}%`, x: [`Fall by about ${ap}%`, `Rise by about ${-e}%`, 'Rise by about 5%'],
      h: 'The coefficient on log(price) is the elasticity ε: a 1% price change moves units by about ε%.', s: [`ε × %ΔP = ${e} × (−5%).`], e: `<b>Rise by about ${ap}%</b> (exactly ${f1e(100 * (Math.pow(.95, e) - 1))}%). A negative elasticity times a price cut means more units; the linear rule is close for small price changes.` }); } },
  { d: 2, f: () => { const p0 = pick([.02, .03, .04, .05]), OR = pick([1.5, 2, 2.5]), x = pc(OR * p0);
    return MC({ q: `A logit model of conversion gives the coupon an odds ratio exp(β) = ${OR}. Baseline conversion is ${pc(p0)}. Conversion with the coupon is…`, a: `A bit below ${x}`, x: [`A bit above ${x}`, `Exactly equal to ${x}`, `Below the baseline ${pc(p0)}`],
      h: 'Odds = p / (1 − p), with p = conversion. For a rare outcome the odds are almost equal to the probability.', s: [`So multiplying the odds by ${OR} roughly multiplies p by ${OR}. Converting back, p = odds / (1 + odds): is that above or below the odds?`], e: `<b>A bit below ${x}</b>: exactly ${fx(100 * orp10(p0, OR), 2)}%. At low base rates the odds ratio is close to a risk ratio, but converting the new odds back to a probability always lands slightly under odds ratio × baseline.` }); } },
], [
  { d: 3, f: () => { const b = pick([.18, .26, .41]), se = pick([.04, .06, .08]), lo = 100 * (Math.exp(b - 1.96 * se) - 1);
    return NUM({ q: 'Poisson regression of daily units on a promotion flag (you do not have the data). What is the lower end of the approximate 95% interval for the percent lift in expected units? Round to 1 decimal.', v: code('m <- glm(units ~ promo, family = poisson, data = d)', 'summary(m)$coefficients["promo", 1:2]', '#>   Estimate Std. Error', `#> ${fx(b, 4).padStart(10)} ${fx(se, 4).padStart(10)}`), ans: lo, tol: .06, fa: f1e(lo),
      h: 'Build the interval on the log scale, then transform its end into a percent change.', s: [`Lower log end = ${b} − 1.96 × ${se}; then 100 × (e<sup>end</sup> − 1).`, SOL(`b <- ${b}; se <- ${se}`, 'round(100 * (exp(b - 1.96 * se) - 1), 1)')], e: `<b>${f1e(lo)}</b>%. Transform the interval ends; do not add ± a percent to the estimate.` }); } },
  { d: 2, f: () => { const a = pick([1, 1.5, 2]), bt = -pick([.05, .08, .1]), P = pick([10, 15, 20]), p = ilg10(a + bt * P), e = bt * P * (1 - p);
    return NUM({ q: 'Logit demand: logit(p) = a + beta × price. Complete the code. What does the last line print?', v: code(`a <- ${a}; beta <- ${bt}; P <- ${P}`, '# TODO: p <- purchase probability at price P', '# TODO: eps <- price elasticity of p at P', 'round(eps, 2)'), ans: +e.toFixed(2), tol: .006, fa: f2(e),
      h: 'Elasticity = (dp/dP) × P / p; for a logit, dp/dP = beta p (1 − p).', s: [`So ${ic('eps <- beta * P * (1 - p)')}.`, SOL(`a <- ${a}; beta <- ${bt}; P <- ${P}`, 'p <- plogis(a + beta * P)', 'eps <- beta * P * (1 - p)', 'round(eps, 2)')], e: `<b>${f2(e)}</b>: it changes along the curve.` }); } },
]);

addCtx(CH10_BELTS, 'brown', [
  { d: 2, f: () => { const p0 = pick([.02, .03, .05]), x = Math.round(100 * p0), d = 100 * (orp10(p0, 2) - p0), pt = v => `About ${v} percentage points`;
    return MC({ q: `A coupon has odds ratio 2 in every segment. In the high-intent segment (40% baseline) it adds about 17 percentage points. In the low-intent segment, baseline conversion is ${pc(p0)}. Roughly how many percentage points does the coupon add there?`, a: pt(x), x: [pt(2 * x), pt(x / 2), pt(17)],
      h: 'For a rare outcome, odds ≈ probability, so an odds ratio of 2 roughly doubles p.', s: [`Doubling ${pc(p0)} gives about ${pc(2 * p0)}. The gain is the difference.`], e: `<b>${pt(x)}</b> (exactly ${f2(d)}). Same odds ratio, very different absolute effects: the base rate decides the gain in points.` }); } },
  cq(3, 'For daily SKU demand, a negative binomial beats a Poisson by ΔELPD = 45 (SE 9) in PSIS-LOO. What changes in the forecast?', 'The mean barely moves but prediction intervals get wider',
    ['The mean forecast doubles while intervals stay the same', 'Nothing: both models give the same predictive distribution', 'Intervals get narrower since the fit is better'],
    'Overdispersion mostly affects the spread.', 'Both models can share the same mean structure; the negative binomial adds variance. Safety stock built from Poisson intervals would be too small.'),
], [
  { d: 3, f: () => { const e = -pick([1.5, 2, 2.5]), r = pick([1.1, 1.2]), right = 100 * (Math.pow(r, e) - 1), wrong = e * (r - 1) * 100;
    return NUM({ q: `Log-link demand with elasticity eps. This should print the exact percent change in expected units after raising the price by ${Math.round((r - 1) * 100)}%. It runs, but the value is only an approximation. What is the exact value? Round to 1 decimal.`, v: code(`eps <- ${e}; r <- ${r}    # new price / old price`, 'round(eps * (r - 1) * 100, 1)', `#> [1] ${fx(wrong, 1)}`), ans: right, tol: .06, fa: f1e(right),
      h: 'With a log link, λ scales with price<sup>ε</sup>; the linear rule ε × %ΔP is only a first-order approximation.', s: [`${ic('100 * (r^eps - 1)')}.`, SOL(`eps <- ${e}; r <- ${r}`, 'round(100 * (r^eps - 1), 1)')], e: `<b>${f1e(right)}</b>%, versus the approximation ${fx(wrong, 1)}%.` }); } },
  { d: 1, f: () => { const l0 = pick([40, 60, 80]), e = -pick([1.5, 2]), d = l0 * (Math.pow(1.1, e) - 1);
    return NUM({ q: 'Absolute effect of a 10% price increase under a log-link demand model. Complete the code. What does the last line print?', v: code(`lambda0 <- ${l0}    # expected units per day now`, `eps <- ${e}`, '# TODO: delta <- change in expected units per day', 'round(delta, 1)'), ans: +d.toFixed(1), tol: .06, fa: f1e(d),
      h: 'New λ = λ0 × 1.1<sup>ε</sup>; the change is the difference.', s: [`${ic('lambda0 * (1.1^eps - 1)')}.`, SOL(`lambda0 <- ${l0}; eps <- ${e}`, 'delta <- lambda0 * (1.1^eps - 1)', 'round(delta, 1)')], e: `<b>${f1e(d)}</b> units per day.` }); } },
]);


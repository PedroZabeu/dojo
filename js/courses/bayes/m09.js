// ================= Module 9 · Markov Chain Monte Carlo =================
// running examples: a 10-state target with weight proportional to the state (Metropolis),
// a Normal(0, 1) target for HMC, and a sales-on-price regression fit with Stan / brms
const m9z = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const m9ar = (n, rho, s, m = 0) => { const x = [m + s * m9z()]; for (let i = 1; i < n; i++) x.push(m + rho * (x[i - 1] - m) + s * m9z()); return x; };
const m9sticky = n => { const x = [m9z()]; for (let i = 1; i < n; i++) x.push(Math.random() < .05 ? m9z() : x[i - 1]); return x; };
const m9wild = n => m9ar(n, .9, 60).map(v => Math.random() < .04 ? v + pick([-1, 1]) * rint(600, 1200) : v);
const M9TR = { good: () => m9ar(120, .15, 1), small: () => m9ar(120, .995, .13), big: () => m9sticky(120) };
function m9trace(series, o = {}) {
  const W = o.w || 210, H = o.h || 84, L = o.ax ? 34 : 6, R = W - 6, T = 6, B = H - 6, n = series[0].length;
  const all = series.flat(), lo = Math.min(-3, ...all), hi = Math.max(3, ...all);
  const X = i => (L + (R - L) * i / (n - 1)).toFixed(1), Y = v => (B - (B - T) * (v - lo) / (hi - lo)).toFixed(1);
  const cols = ['var(--ink)', 'var(--green)', 'var(--marble)', '#C2620F'];
  return `<svg class="plot" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="${o.label || 'trace plot'}">
    <line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="#C9CDCB"/>
    ${o.ax ? `<text x="${L - 4}" y="${T + 8}" text-anchor="end" class="ax">${Math.round(hi)}</text><text x="${L - 4}" y="${B}" text-anchor="end" class="ax">${Math.round(lo)}</text>` : ''}
    ${series.map((s, k) => `<polyline points="${s.map((v, i) => X(i) + ',' + Y(v)).join(' ')}" fill="none" stroke="${cols[k]}" stroke-width="1.1" stroke-opacity=".8"/>`).join('')}
  </svg>`;
}
// a short Metropolis chain on states 1–10 (for acceptance-rate questions)
const m9chain = (len = 8) => { const x = [rint(3, 8)]; for (let i = 1; i < len; i++) { const c = x[i - 1], j = c + pick([-1, 1]); x.push(j >= 1 && j <= 10 && Math.random() < Math.min(1, j / c) * .8 ? j : c); } return x; };
const m9acc = x => sum(x.slice(1).map((v, i) => v !== x[i] ? 1 : 0)) / (x.length - 1);
// Normal-Normal full conditional: [prior mean, prior sd, data sd, n, sample mean]
const M9NN = [[0, 1, 2, 4, 1.5], [10, 2, 4, 16, 12], [0, .5, 1, 4, .8], [5, 1, 3, 9, 7], [0, 2, 2, 4, 3]];
const m9nn = () => { const [m0, s0, sg, n, yb] = pick(M9NN), pr = 1 / s0 ** 2 + n / sg ** 2; return { m0, s0, sg, n, yb, pr, mean: (m0 / s0 ** 2 + n * yb / sg ** 2) / pr, sd: Math.sqrt(1 / pr) }; };
// one leapfrog step for U(q) = q²/2 (standard Normal target), so dU/dq = q
const m9leap = () => { const q = pick([.5, 1, 1.5, -1, 2]), p = pick([.4, -.6, 1, -1.2]), e = pick([.1, .2, .25, .5]), ph = p - e / 2 * q, q1 = q + e * ph, p1 = ph - e / 2 * q1; return { q, p, e, ph, q1, p1 }; };
const c9_leapQ = (o, lead, boss) => { const a = o.q1 > o.q ? `Above ${o.q}` : `Below ${o.q}`;
  return MC({ q: `${lead}Start: θ = ${o.q}, p = ${o.p}, step size ε = ${o.e}. Half-step the momentum, then full-step the position. Where does θ end up?`, a, x: [o.q1 > o.q ? `Below ${o.q}` : `Above ${o.q}`, `Exactly ${o.q}`],
    h: boss ? '' : 'p<sub>½</sub> = p − (ε/2) dU/dθ, then θ′ = θ + ε p<sub>½</sub>, where p = momentum and ε = step size. Only the sign of p<sub>½</sub> matters here.', s: boss ? [] : [`p<sub>½</sub> = ${o.p} − ${o.e / 2} × ${o.q} = ${fr(o.ph, 4)}.`],
    e: `<b>${a}</b>: p<sub>½</sub> = ${fr(o.ph, 4)}, so θ′ = ${f3(o.q1)}.${Math.sign(o.ph) !== Math.sign(o.p) ? ' The half-step reversed the momentum: the gradient pulled harder than the initial push.' : ' The gradient pulls the momentum toward the mode at 0, but not enough to reverse it.'}` }); };
const C9_ESS = [{ r: .5, k: 3 }, { r: .6, k: 4 }, { r: .8, k: 9 }, { r: .9, k: 19 }];
const c9_about = v => `About ${Math.round(v).toLocaleString('en-US')}`;
const c9_rhatQ = (o, lead, boss) => { const sd = Math.sqrt(o.W), O = ['About 1.00, so the chains agree', 'Clearly above 1.01, so the chains disagree', 'Clearly below 1, so the chains are too alike'], a = o.R > 1.01 ? O[1] : O[0];
  return MC({ q: `${lead}Four chains of ${o.n} draws. Within-chain variance W = ${o.W} (sd ${sd}). Chain means: ${vec7(o.means.map(v => fr(v, 3)))}. What does R-hat look like?`, a, x: O.filter(t => t !== a),
    h: boss ? '' : 'R-hat compares the spread between the chain means with the spread within each chain. It is 1 when the chains agree and grows when they do not.', s: boss ? [] : [`Within each chain the draws spread with sd ${sd}. How far apart are the chain means, relative to that?`],
    e: `<b>${a}</b>: R-hat = ${f2(o.R)}. ${o.R > 1.01 ? 'The chain means differ by a sizeable fraction of the within-chain sd: do not trust these draws.' : 'The chain means differ by a tiny fraction of the within-chain sd. R-hat cannot fall meaningfully below 1.'}` }); };
const m9rhat = () => { const W = pick([1, 4]), n = 500, means = pick([[0, .02, -.01, .01], [0, .1, .5, .6], [-.3, .2, .9, .1], [1, 1.02, .98, 1.01]]).map(v => v * Math.sqrt(W)), vm = sdv(means), vp = (n - 1) / n * W + vm; return { W, n, means, vm, R: Math.sqrt(vp / W) }; };
const M9LBL = ['A', 'B', 'C'];

// ---------- White · 9.1 The Metropolis algorithm ----------
const m9White = [
  cq(1, 'MCMC is needed because…', 'Likelihood × prior is easy to evaluate, but hard to normalize or sample', ['The posterior mode is easy to find, but its height is hard to evaluate', 'Grid approximation is biased, even for a single-parameter model', 'The prior must be updated one observation at a time, which is slow'],
    'What happens to a grid with 20 parameters and 100 values each?', 'A grid needs 100<sup>20</sup> points and the quadratic approximation can fail for skewed or multilevel posteriors. MCMC only needs likelihood × prior, evaluated point by point, to produce draws from the posterior.'),
  cq(1, 'In a Markov chain, where the chain goes next depends on…', 'Only its current state', ['Its whole history', 'Nothing: each draw is independent', 'The final state it will reach'],
    'The Markov property is “memorylessness”.', 'The proposal and the accept/reject decision use only the current position. Consecutive draws are correlated, but the chain still converges to the target distribution.'),
  { d: 1, f: () => { const k = rint(3, 9), j = k + pick([-1, 1]), a = Math.min(1, j / k);
    return NUM({ q: `A target over states 1–10 has unnormalized weight p̃(k) = k. The chain is at state ${k} and proposes state ${j}. What is the acceptance probability? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'α = min(1, p̃(proposal) / p̃(current)).', s: [`${j} / ${k} = ${fr(j / k)}.`], e: `<b>${f2(a)}</b>. ${j > k ? 'Uphill moves are always accepted.' : 'Downhill moves are accepted in proportion to the density ratio.'}` }); } },
  tq(1, 'With a symmetric proposal, a move to a point with higher posterior density is always accepted.', true,
    'Compute min(1, ratio) when the ratio is above 1.', 'True. Only downhill moves can be rejected, and even they are accepted with probability equal to the density ratio. That is what lets the chain visit the tails.'),
  cq(2, 'Why does Metropolis work with the <b>unnormalized</b> posterior (likelihood × prior)?', 'The normalizing constant cancels in the acceptance ratio', ['The normalizing constant is estimated from the accepted draws', 'The normalizing constant equals 1 when the prior is flat', 'The normalizing constant is absorbed into the proposal sd'],
    'Write p(θ′ | y) / p(θ | y) with the denominator p(y) explicit.', 'p(θ′ | y) / p(θ | y) = [p(y | θ′) p(θ′) / p(y)] / [p(y | θ) p(θ) / p(y)]. The p(y) cancels, so you never compute it.'),
  { d: 2, f: () => { const s = rint(2, 9), sh = s / 55;
    return MC({ q: `Same target: p̃(k) = k on states 1–10. In a long run, what share of iterations does the chain spend in state ${s}?`, a: `${s}/55`, x: [`${s}/10`, '1/10', `${s}/45`],
      h: 'The chain visits each state in proportion to its normalized target probability.', s: ['Normalize: divide each weight by the total weight 1 + 2 + … + 10.'], e: `<b>${s}/55</b> ≈ ${f3(sh)}, since 1 + 2 + … + 10 = 55. The stationary distribution of the chain is the target, not a uniform spread over the states.` }); } },
  { d: 2, f: () => { const L0 = -rint(2000, 3000) / 10, dl = pick([-.5, -1.2, -2.3, .4, -.1]), L1 = +(L0 + dl).toFixed(1), a = dl > 0 ? 'Exactly 1' : `exp(${fr(dl, 1)})`;
    return MC({ q: `The log posterior (up to a constant) is ${f1d(L0)} at the current θ and ${f1d(L1)} at the proposal. What is the acceptance probability?`, a, x: [dl > 0 ? `exp(${fr(dl, 1)})` : 'Exactly 1', `exp(${fr(-dl, 1)})`, `${f1d(L1)} / ${f1d(L0)}`],
      h: 'Work on the log scale: α = min(1, exp(log p̃(θ′) − log p̃(θ))), where p̃ = unnormalized posterior, θ = current value, θ′ = proposal.', s: [`Difference: ${f1d(L1)} − (${f1d(L0)}) = ${fr(dl, 1)}.`],
      e: `<b>${a}</b>${dl > 0 ? ': the proposal has a higher log posterior, so the move is always accepted.' : ` ≈ ${f3(Math.exp(dl))}: the proposal is downhill, so it is accepted with probability equal to the density ratio.`} A ratio of log densities means nothing. Samplers work with log densities because raw densities underflow to 0.` }); } },
  cq(3, 'A proposal is rejected. What goes into the chain for this iteration?', 'The current value, recorded again', ['Nothing: the iteration is skipped', 'The rejected proposal', 'A new proposal, until one is accepted'],
    'Repeated values are how the chain spends more time in high-density regions.', 'Recording the current value again is part of the algorithm. Skipping rejected iterations under-weights the high-density states the chain refuses to leave.'),
  { d: 3, f: () => { const a = rint(5, 10), b = rint(1, a - 1), r = a / b;
    return NUM({ q: `Same target: p̃(k) = k. After a long run, how many times more often is state ${a} visited than state ${b}? Round to 2 decimals.`, ans: r, tol: .006, fa: f2(r),
      h: 'Visit frequencies follow the target weights.', s: [`${a} / ${b}.`], e: `<b>${f2(r)}</b>. Only ratios of p̃ matter, never its total.` }); } },
];
const m9rWhite = [
  // F1 · complete: acceptance probability
  { d: 1, f: () => { const k = rint(3, 9), j = k + pick([-1, 1]), a = Math.min(1, j / k);
    return NUM({ q: 'Metropolis on states 1–10 with unnormalized weights 1, 2, …, 10. Complete the missing line, then report the value printed. Round to 2 decimals.', v: code('w <- 1:10', `cur <- ${k}; prop <- ${j}`, '# TODO: acceptance probability alpha for the move cur -> prop', 'round(alpha, 2)'), ans: a, tol: .006, fa: f2(a),
      h: 'Accept with probability equal to the ratio of the target weights, capped at 1.', s: ['alpha <- min(1, ____ / ____)', SOL('w <- 1:10', `cur <- ${k}; prop <- ${j}`, 'alpha <- min(1, w[prop] / w[cur])', 'round(alpha, 2)')], e: `<b>${f2(a)}</b>. ${j > k ? 'Uphill moves are always accepted.' : 'Downhill moves are accepted with probability equal to the ratio.'}` }); } },
  // F1 · complete: normalize to the stationary distribution
  { d: 1, f: () => { const s = rint(1, 10);
    return NUM({ q: `Same target (weights 1–10). Complete the code so it prints the long-run share of iterations the chain spends in state ${s}. Round to 3 decimals.`, v: code('w <- 1:10', '# TODO: turn the weights into target probabilities p', `round(p[${s}], 3)`), ans: s / 55, tol: .0006, fa: f3(s / 55),
      h: 'A long Metropolis run visits each state in proportion to its normalized weight.', s: ['p <- w / ____', SOL('w <- 1:10', 'p <- w / sum(w)', `round(p[${s}], 3)`)], e: `<b>${f3(s / 55)}</b>. The stationary distribution of the chain is the normalized target.` }); } },
  // F4 · read the output: visit shares are proportional to weights
  { d: 1, f: () => { const sh = pick([[.2, .5, .3], [.1, .3, .6], [.25, .25, .5], [.4, .2, .4]]), w1 = pick([2, 4, 5]), ask = rint(2, 3), a = w1 * sh[ask - 1] / sh[0];
    return NUM({ q: `A long Metropolis run on three states printed its visit shares. State 1 has unnormalized weight ${w1}. What is the unnormalized weight of state ${ask}?`, v: code('table(chain) / length(chain)', '#> chain', '#>    1    2    3', `#> ${sh.map(v => v.toFixed(2)).join(' ')}`), ans: a, tol: .006, fa: fr(a, 2),
      h: 'Visit shares are proportional to the weights; only ratios matter.', s: [`weight ${ask} / weight 1 = share ${ask} / share 1.`, SOL(`share <- c(${sh.join(', ')})`, `${w1} * share[${ask}] / share[1]`)], e: `<b>${fr(a, 2)}</b>. The chain never needs the normalizing constant, so you can only recover weights up to a common factor.` }); } },
  // F1 · complete: log-scale acceptance
  { d: 2, f: () => { const L0 = -rint(2000, 3000) / 10, dl = pick([-.5, -1.2, -2.3, .4, -.1]), L1 = +(L0 + dl).toFixed(1), a = Math.min(1, Math.exp(L1 - L0));
    return NUM({ q: 'Log posterior of a price elasticity at the current value and at the proposal. Complete the accept probability on the log scale (do not exponentiate the log posteriors separately). Round to 3 decimals.', v: code(`lp_cur  <- ${f1d(L0)}`, `lp_prop <- ${f1d(L1)}`, '# TODO: alpha, computed from the difference of log posteriors', 'round(alpha, 3)'), ans: a, tol: .0006, fa: f3(a),
      h: 'A ratio of densities is a difference of log densities.', s: ['alpha <- min(1, exp(____))', SOL(`lp_cur  <- ${f1d(L0)}`, `lp_prop <- ${f1d(L1)}`, 'alpha <- min(1, exp(lp_prop - lp_cur))', 'round(alpha, 3)')], e: `<b>${f3(a)}</b>. <code>exp(${f1d(L0)})</code> underflows to 0 in double precision, which is why samplers work with differences of logs.` }); } },
  // F2 · write it yourself: another target shape
  { d: 2, f: () => { const c = rint(3, 6), up = Math.random() < .5, j = up ? c + 1 : c - 1, a = Math.min(1, j * j / (c * c));
    return NUM({ q: `States 1–8 have unnormalized weight w(k) = k². The chain is at state ${c} and proposes state ${j}. Write the R code that computes the acceptance probability. Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'Build the weight vector, then use the Metropolis rule.', s: ['w <- (1:8)^2', SOL('w <- (1:8)^2', `round(min(1, w[${j}] / w[${c}]), 3)`)], e: `<b>${f3(a)}</b>.` }); } },
  // F3 · find the bug: acceptance rate counted the wrong way
  { d: 2, f: () => { const x = m9chain(8), mv = sum(x.slice(1).map((v, i) => v !== x[i] ? 1 : 0)), a = mv / 7;
    return NUM({ q: 'This code should print the acceptance rate of a Metropolis chain (8 states → 7 transitions), but the number is wrong. What is the correct acceptance rate? Round to 2 decimals.', v: code(`x <- c(${x.join(', ')})`, 'mean(diff(x) == 0)', `#> [1] ${fr(1 - a, 4)}`), ans: a, tol: .006, fa: f2(a),
      h: 'An accepted proposal is a transition where the state changed.', s: ['The code counts transitions where the chain stayed.', SOL(`x <- c(${x.join(', ')})`, 'round(mean(diff(x) != 0), 2)')], e: `<b>${f2(a)}</b>. Rejections repeat the current value, so a repeated value is a rejection, not an acceptance.` }); } },
  // F1 · complete: transition matrix entry
  { d: 2, f: () => { const i = rint(2, 9), kind = pick(['up', 'down', 'stay']), up = .5 * Math.min(1, (i + 1) / i), dn = .5 * Math.min(1, (i - 1) / i), a = kind === 'up' ? up : kind === 'down' ? dn : 1 - up - dn, col = kind === 'up' ? i + 1 : kind === 'down' ? i - 1 : i;
    return NUM({ q: `Metropolis on states 1–10 (weights 1–10). Each iteration proposes a step of −1 or +1 with probability 1/2 each; proposals outside 1–10 are rejected. Complete the transition matrix and report P[${i}, ${col}]. Round to 3 decimals.`, v: code('w <- 1:10', 'P <- matrix(0, 10, 10)', 'for (i in 1:10) for (j in c(i - 1, i + 1)) {', '  if (j >= 1 && j <= 10) P[i, j] <- NA   # TODO: replace NA with the move probability i -> j', '}', 'diag(P) <- 1 - rowSums(P)', `round(P[${i}, ${col}], 3)`), ans: a, tol: .0006, fa: f3(a),
      h: 'Move probability = probability of proposing j × probability of accepting it.', s: ['P[i, j] <- 0.5 * ____', SOL('w <- 1:10', 'P <- matrix(0, 10, 10)', 'for (i in 1:10) for (j in c(i - 1, i + 1)) {', '  if (j >= 1 && j <= 10) P[i, j] <- 0.5 * min(1, w[j] / w[i])', '}', 'diag(P) <- 1 - rowSums(P)', `round(P[${i}, ${col}], 3)`)], e: `<b>${f3(a)}</b>. ${kind === 'stay' ? 'The diagonal collects the rejected downhill proposals.' : 'Proposal probability × acceptance probability.'}` }); } },
  // F2 · write it yourself: check stationarity
  { d: 3, f: () => { const s = rint(1, 10);
    return NUM({ q: `Build the transition matrix P of the previous Metropolis chain (states 1–10, weights 1–10, ±1 proposals with probability 1/2, out-of-range proposals rejected). Let p = w / sum(w). Compute p %*% P and report element ${s}. Round to 3 decimals.`, ans: s / 55, tol: .0006, fa: f3(s / 55),
      h: 'Fill the off-diagonal moves first, then the diagonal so each row sums to 1.', s: ['If p is stationary, one step of the chain leaves it unchanged.', SOL('w <- 1:10', 'P <- matrix(0, 10, 10)', 'for (i in 1:10) for (j in c(i - 1, i + 1))', '  if (j >= 1 && j <= 10) P[i, j] <- 0.5 * min(1, w[j] / w[i])', 'diag(P) <- 1 - rowSums(P)', 'p <- w / sum(w)', `round((p %*% P)[${s}], 3)`)], e: `<b>${f3(s / 55)}</b> = ${s}/55, the same as p[${s}]: p %*% P = p. That is detailed balance at work, and why the chain samples the target.` }); } },
  // F3 · find the bug: inverted ratio
  { d: 3, f: () => { const i = rint(2, 9), j = i + pick([-1, 1]), right = .5 * Math.min(1, j / i), wrong = .5 * Math.min(1, i / j);
    return NUM({ q: `This code should print the probability of moving from state ${i} to state ${j} in the Metropolis chain (weights 1–10, ±1 proposals with probability 1/2). It printed ${fr(wrong, 4)}. What is the correct value? Round to 3 decimals.`, v: code('w <- 1:10', `i <- ${i}; j <- ${j}`, '0.5 * min(1, w[i] / w[j])', `#> [1] ${fr(wrong, 4)}`), ans: right, tol: .0006, fa: f3(right),
      h: 'Which weight belongs in the numerator: the one you move to, or the one you leave?', s: ['The ratio is inverted.', SOL('w <- 1:10', `i <- ${i}; j <- ${j}`, 'round(0.5 * min(1, w[j] / w[i]), 3)')], e: `<b>${f3(right)}</b>. With the ratio inverted, the chain would favor low-weight states.` }); } },
  // F5 · pick the line
  { d: 1, f: () => RMC({ q: '<code>post()</code> returns the unnormalized posterior. Which line is the Metropolis accept step?', a: 'if (runif(1) < post(prop) / post(cur)) cur <- prop', x: ['if (runif(1) > post(prop) / post(cur)) cur <- prop', 'if (runif(1) < post(cur) / post(prop)) cur <- prop', 'if (runif(1) < post(prop) - post(cur)) cur <- prop'],
      h: 'Accept with probability equal to the density ratio (capped at 1).', e: 'A uniform draw below the ratio happens with probability min(1, ratio). Flipping the inequality or the ratio favors worse values; a difference of densities is not a probability.' }) },
  { d: 2, f: () => RMC({ q: '<code>lp()</code> returns the log posterior. Which accept step is numerically safe?', a: 'if (log(runif(1)) < lp(prop) - lp(cur)) cur <- prop', x: ['if (runif(1) < lp(prop) / lp(cur)) cur <- prop', 'if (runif(1) < exp(lp(prop)) / exp(lp(cur))) cur <- prop', 'if (lp(prop) - lp(cur) > 0) cur <- prop'],
      h: 'Compare on the log scale; avoid exponentiating large negative numbers.', e: 'log(u) < difference of log densities is the same test without underflow. A ratio of log densities is meaningless; <code>exp()</code> of −800 is 0 in double precision; accepting only uphill moves is an optimizer.' }) },
  // F2 · write it yourself: burn-in and visit share
  { d: 3, f: () => { const x = m9chain(12), b = 2, rest = x.slice(b), s = pick(rest), k = rest.filter(v => v === s).length, r = k / rest.length;
    return NUM({ q: `A Metropolis chain produced these 12 states: ${x.join(', ')}. Discard the first ${b} as warmup and write the code for the share of the remaining draws equal to ${s}. Round to 2 decimals.`, ans: r, tol: .006, fa: f2(r),
      h: 'Negative indexing drops elements; a logical vector averages to a share.', s: ['x[-(1:2)]', SOL(`x <- c(${x.join(', ')})`, `round(mean(x[-(1:${b})] == ${s}), 2)`)], e: `<b>${f2(r)}</b>. With so few draws the share is far from ${s}/55; real chains need thousands of iterations.` }); } },
];

// ---------- Yellow · 9.2 Tuning the proposal and Metropolis–Hastings ----------
const m9Yellow = [
  cq(1, 'The random-walk proposal step size is much too <b>small</b>. What do you see?', 'High acceptance, but slow, highly autocorrelated moves', ['Low acceptance, with long runs of repeated values', 'High acceptance, and nearly independent consecutive draws', 'Moderate acceptance, but draws biased toward the prior'],
    'Tiny steps barely change the density.', 'High acceptance is not a goal in itself. Tiny steps explore slowly, so the effective sample size is small.'),
  cq(1, 'The random-walk proposal step size is much too <b>large</b>. What do you see?', 'Low acceptance, with long runs of repeated values', ['High acceptance, but slow, highly autocorrelated moves', 'High acceptance, and nearly independent consecutive draws', 'Moderate acceptance, but draws biased toward the tails'],
    'Where do giant jumps from the center of a posterior usually land?', 'Long flat stretches in the trace are the signature of a step size that is too large.'),
  { d: 1, f: () => { const N = pick([1000, 2000, 5000]), a = Math.round(N * pick([.08, .23, .44, .71, .95]));
    return NUM({ q: `A Metropolis run of ${N.toLocaleString('en-US')} iterations accepted ${a.toLocaleString('en-US')} proposals. What is the acceptance rate? Round to 2 decimals.`, ans: a / N, tol: .006, fa: f2(a / N),
      h: 'Accepted / iterations.', s: [`${a} / ${N}.`], e: `<b>${f2(a / N)}</b>.` }); } },
  { d: 2, f: () => { const keys = shuffle(['good', 'small', 'big']), ask = pick(['small', 'big', 'good']), want = M9LBL[keys.indexOf(ask)],
      qtxt = { small: 'a step size that is too small', big: 'a step size that is too large', good: 'a well-tuned step size' }[ask];
    return MC({ q: `Three Metropolis chains target the same Normal posterior. Which trace comes from ${qtxt}?`, v: panels(keys.map((k, i) => [`Trace ${M9LBL[i]}`, m9trace([M9TR[k]()], { label: 'trace plot ' + M9LBL[i] })])),
      a: `Trace ${want}`, x: M9LBL.filter(l => l !== want).map(l => `Trace ${l}`).concat(['They are indistinguishable']),
      h: 'Too small: slow smooth wandering. Too large: flat stretches. Well tuned: a dense band around a stable center.', e: `Trace ${want}. A healthy trace looks like stationary noise (a “hairy caterpillar”), with no long flat runs and no slow drift.` }); } },
  cq(2, 'For a random-walk Metropolis sampler, which acceptance rate is a common tuning target?', 'About 0.44 in one dimension, about 0.23 in many', ['About 0.8 in one dimension, about 0.65 in many', 'About 0.23 in one dimension, about 0.44 in many', 'About 0.95 in every dimension, to avoid waste'],
    'Too high means tiny steps; too low means wasted proposals.', 'These are the classic optimal-scaling results (Roberts, Gelman and Gilks). HMC samplers like Stan target a much higher rate, about 0.8 by default.'),
  tq(2, 'Consecutive Metropolis draws are independent samples from the posterior.', false,
    'Each draw starts from the previous one.', 'False. They are autocorrelated. You still get valid estimates, but the information content is the effective sample size, not the raw number of draws.'),
  { d: 2, f: () => { const r = pick([.6, .8, 1.5, .9]), [qf, qb] = pick([[.3, .2], [.4, .1], [.25, .5], [.2, .3]]), a = Math.min(1, r * qb / qf);
    return NUM({ q: `Metropolis–Hastings with an asymmetric proposal. Target ratio p̃(θ′)/p̃(θ) = ${r}. Proposal densities: q(θ′ | θ) = ${qf} (forward) and q(θ | θ′) = ${qb} (reverse). What is the acceptance probability? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'α = min(1, [p̃(θ′) q(θ | θ′)] / [p̃(θ) q(θ′ | θ)]).', s: [`${r} × ${qb} / ${qf} = ${fr(r * qb / qf)}.`], e: `<b>${f2(a)}</b>. The Hastings correction penalizes moves the proposal makes too easy.` }); } },
  { d: 3, f: () => { const [x, xp] = pick([[2, 1.6], [1, 1.25], [4, 3], [.5, .8]]), r = pick([.7, .9, 1.1]), a = Math.min(1, r * xp / x);
    return NUM({ q: `A positive parameter is proposed on the log scale: θ′ = θ × e<sup>ε</sup>, ε ~ Normal(0, 0.3). The Hastings correction for this proposal is θ′/θ. Current θ = ${x}, proposal θ′ = ${xp}, target ratio p̃(θ′)/p̃(θ) = ${r}. Acceptance probability? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Multiply the target ratio by the correction θ′/θ, then cap at 1.', s: [`${xp} / ${x} = ${fr(xp / x)}.`, `${r} × ${fr(xp / x)} = ${fr(r * xp / x)}.`], e: `<b>${f2(a)}</b>. Without the correction, the chain would be biased toward small values of θ.` }); } },
  cq(3, 'You use an asymmetric proposal but forget the Hastings correction. The chain…', 'Converges to a distribution skewed toward the proposal', ['Converges to the right distribution, but more slowly', 'Converges only if the proposal sd is small enough', 'Converges to the right one after a longer warmup'],
    'Detailed balance needs the flow from θ to θ′ to equal the flow back.', 'The correction restores detailed balance. Without it the stationary distribution is no longer the posterior, and no number of iterations fixes that.'),
];
const m9rYellow = [
  // F1 · complete: acceptance rate
  { d: 1, f: () => { const acc = Array.from({ length: 10 }, () => Math.random() < .45 ? 1 : 0); acc[0] = 1; acc[1] = 0; const a = sum(acc) / 10;
    return NUM({ q: 'Accept (1) / reject (0) record of a Metropolis chain for an NHL save percentage. Complete the code and report the acceptance rate.', v: code(`acc <- c(${acc.join(', ')})`, '# TODO: acceptance rate', 'rate'), ans: a, tol: .006, fa: f2(a),
      h: 'The share of ones.', s: ['rate <- ____(acc)', SOL(`acc <- c(${acc.join(', ')})`, 'rate <- mean(acc)', 'rate')], e: `<b>${f2(a)}</b>. For random-walk Metropolis in one dimension, about 0.44 is a common target.` }); } },
  // F2 · write it yourself: acceptance rate from the chain itself
  { d: 1, f: () => { const n = 11, ch = [-1.5]; for (let i = 1; i < n; i++) ch.push(Math.random() < .4 ? +(ch[i - 1] + pick([-.1, .1])).toFixed(1) : ch[i - 1]); if (ch[1] === ch[0]) ch[1] = +(ch[0] + .1).toFixed(1); if (ch[3] !== ch[2]) ch[3] = ch[2];
    const m = ch.slice(1).filter((v, i) => v !== ch[i]).length;
    return NUM({ q: `A Metropolis chain for a price elasticity produced: ${ch.join(', ')}. No accept/reject record was saved. Write the code that recovers the acceptance rate from the chain.`, ans: m / 10, tol: .006, fa: fr(m / 10, 1),
      h: 'A rejected proposal repeats the previous value.', s: ['Look at successive differences.', SOL(`chain <- c(${ch.join(', ')})`, 'mean(diff(chain) != 0)')], e: `<b>${fr(m / 10, 1)}</b>: ${m} of 10 transitions moved.` }); } },
  // F1 · complete: Hastings ratio
  { d: 2, f: () => { const r = pick([.6, .8, 1.5, .9]), [qf, qb] = pick([[.3, .2], [.4, .1], [.25, .5], [.2, .3]]), a = Math.min(1, r * qb / qf);
    return NUM({ q: 'Metropolis–Hastings with an asymmetric proposal. Complete the acceptance probability, then report it. Round to 2 decimals.', v: code(`r  <- ${r}    # post(prop) / post(cur)`, `qf <- ${qf}    # q(prop | cur): density of the forward move`, `qb <- ${qb}    # q(cur | prop): density of the reverse move`, '# TODO: alpha with the Hastings correction', 'round(alpha, 2)'), ans: a, tol: .006, fa: f2(a),
      h: 'Moves the proposal makes easy must be penalized.', s: ['alpha <- min(1, r * ____ / ____)', SOL(`r <- ${r}; qf <- ${qf}; qb <- ${qb}`, 'alpha <- min(1, r * qb / qf)', 'round(alpha, 2)')], e: `<b>${f2(a)}</b>. Target ratio × q(reverse) / q(forward).` }); } },
  // F3 · find the bug: swapped proposal densities
  { d: 2, f: () => { const r = pick([.6, .8, .9]), [qf, qb] = pick([[.3, .2], [.4, .1], [.25, .5], [.2, .3]]), right = Math.min(1, r * qb / qf), wrong = Math.min(1, r * qf / qb);
    if (Math.abs(right - wrong) < .005) return m9rYellow[3].f();
    return NUM({ q: 'This Metropolis–Hastings step printed the wrong acceptance probability. What should it be? Round to 2 decimals.', v: code(`r  <- ${r}    # post(prop) / post(cur)`, `qf <- ${qf}    # q(prop | cur)`, `qb <- ${qb}    # q(cur | prop)`, 'min(1, r * qf / qb)', `#> [1] ${fr(wrong, 4)}`), ans: right, tol: .006, fa: f2(right),
      h: 'Which proposal density goes in the numerator?', s: ['The forward and reverse densities are swapped.', SOL(`r <- ${r}; qf <- ${qf}; qb <- ${qb}`, 'round(min(1, r * qb / qf), 2)')], e: `<b>${f2(right)}</b>. The numerator uses the density of the reverse move.` }); } },
  // F4 · read the output: tuning runs
  { d: 2, f: () => { const acc = [rint(93, 98) / 100, rint(40, 47) / 100, rint(2, 6) / 100];
    return MC({ q: 'You tried three proposal sds on a one-parameter posterior and printed the acceptance rates. Which sd do you keep?', v: code('data.frame(sd = sd_try, acc = acc_rate)', '#>     sd  acc', `#> 1 0.05 ${acc[0].toFixed(2)}`, `#> 2 0.50 ${acc[1].toFixed(2)}`, `#> 3 5.00 ${acc[2].toFixed(2)}`),
      a: '0.50', x: ['0.05', '5.00', 'Any of the three'],
      h: 'For one parameter, a random-walk sampler mixes best near 0.44.', e: '0.50. With 0.05 almost everything is accepted but the chain crawls; with 5 almost everything is rejected and the chain sits still.' }); } },
  // F1 · complete: log-normal proposal correction
  { d: 3, f: () => { const [x, xp] = pick([[2, 1.6], [1, 1.25], [4, 3], [.5, .8]]), r = pick([.7, .9, 1.1]), a = Math.min(1, r * xp / x);
    return NUM({ q: 'A positive parameter λ is proposed on the log scale (log λ′ = log λ + noise), so the Hastings correction is λ′/λ. Complete and report the acceptance probability. Round to 2 decimals.', v: code(`cur  <- ${x}`, `prop <- ${xp}`, `r    <- ${r}      # post(prop) / post(cur)`, '# TODO: alpha including the Hastings correction', 'round(alpha, 2)'), ans: a, tol: .006, fa: f2(a),
      h: 'Multiply the target ratio by the correction, then cap at 1.', s: ['alpha <- min(1, r * ____)', SOL(`cur <- ${x}; prop <- ${xp}; r <- ${r}`, 'alpha <- min(1, r * prop / cur)', 'round(alpha, 2)')], e: `<b>${f2(a)}</b>. Without the correction the chain drifts toward small λ.` }); } },
  // F2 · write it yourself: log scale + correction
  { d: 3, f: () => { const cur = pick([20, 25, 40]), prop = pick([24, 30, 32, 50]), dl = pick([-.7, -.3, -.1, .2]), L0 = -rint(400, 600) / 10, L1 = +(L0 + dl).toFixed(1), a = Math.min(1, Math.exp(L1 - L0) * prop / cur);
    return NUM({ q: `You sample a store’s mean weekly demand λ with a log-scale random walk (Hastings correction λ′/λ). Current λ = ${cur} with log posterior ${f1d(L0)}; proposal λ′ = ${prop} with log posterior ${f1d(L1)}. Write the code for the acceptance probability. Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'Turn the log-posterior difference into a ratio, then apply the correction.', s: ['alpha = min(1, exp(Δ log posterior) × λ′/λ)', SOL(`lp_cur <- ${f1d(L0)}; lp_prop <- ${f1d(L1)}`, `cur <- ${cur}; prop <- ${prop}`, 'round(min(1, exp(lp_prop - lp_cur) * prop / cur), 3)')], e: `<b>${f3(a)}</b>.` }); } },
  // F3 · find the bug: unique() is not acceptance
  { d: 3, f: () => { let x, a, wrong; do { x = m9chain(10); a = m9acc(x); wrong = new Set(x).size / x.length; } while (Math.abs(a - wrong) < .02);
    return NUM({ q: 'A colleague estimated the acceptance rate of this chain as the share of distinct values. What is the actual acceptance rate? Round to 2 decimals.', v: code(`x <- c(${x.join(', ')})`, 'length(unique(x)) / length(x)', `#> [1] ${fr(wrong, 4)}`), ans: a, tol: .006, fa: f2(a),
      h: 'A chain can revisit a value after moving away; distinct values do not count moves.', s: ['Count the transitions where the state changed.', SOL(`x <- c(${x.join(', ')})`, 'round(mean(diff(x) != 0), 2)')], e: `<b>${f2(a)}</b>.` }); } },
  // F5 · pick the line
  { d: 1, f: () => RMC({ q: 'Which line draws a random-walk proposal with step size (proposal sd) 0.5?', a: 'prop <- cur + rnorm(1, 0, 0.5)', x: ['prop <- rnorm(1, 0, 0.5)', 'prop <- cur * rnorm(1, 0, 0.5)', 'prop <- cur + runif(1, 0, 0.5)'],
      h: 'Center the proposal at the current value.', e: 'A Normal step centered at the current value is symmetric, so no Hastings correction is needed. <code>runif(1, 0, 0.5)</code> only moves up.' }) },
  { d: 2, f: () => RMC({ q: 'The elasticity ε must stay negative. Which proposal keeps it negative?', a: 'eps_prop <- -exp(log(-eps) + rnorm(1, 0, 0.1))',
      x: ['eps_prop <- -exp(log(-eps)) + rnorm(1, 0, 0.1)', 'eps_prop <- -exp(log(eps) + rnorm(1, 0, 0.1))', 'eps_prop <- exp(-log(-eps) + rnorm(1, 0, 0.1))'],
      h: 'Walk on log(−ε), then map back.', e: 'log(−ε) is unconstrained; −exp(·) is always negative. Adding the noise after mapping back can cross 0, log(ε) does not exist for ε < 0, and the last option is positive. Remember the Hastings correction for the asymmetric proposal.' }) },
];

// ---------- Orange · 9.2 Gibbs sampling and high dimensions ----------
const m9Orange = [
  cq(1, 'Gibbs sampling updates the parameters by…', 'Drawing each parameter from its full conditional, in turn', ['Proposing all parameters jointly, then accepting or rejecting', 'Setting each parameter to its conditional mode, in turn', 'Drawing each parameter from its marginal posterior, in turn'],
    'Full conditional = distribution of one parameter with every other parameter fixed.', 'Each update is an exact draw from a conditional, so nothing is ever rejected. Setting each parameter to its conditional mode is an optimizer, and the marginals are what you are trying to learn.'),
  tq(1, 'In Gibbs sampling every draw is accepted.', true,
    'Is there an accept/reject step when you draw directly from the conditional?', 'True. Gibbs is Metropolis–Hastings with a proposal equal to the full conditional, which makes the acceptance probability exactly 1.'),
  cq(1, 'What does Gibbs sampling usually require?', 'Conditionals you can draw from directly', ['A log posterior you can differentiate', 'Marginals you can draw from directly', 'Parameters that are independent a priori'],
    'You must be able to draw from each conditional directly.', 'Conjugate pairs (Beta–Binomial, Normal–Normal, Gamma–Poisson) give closed-form conditionals. That restricts which priors you can use. Tools like BUGS and JAGS are built on it.'),
  { d: 2, f: () => { const a = pick([1, 2]), b = pick([1, 2]), n = pick([10, 20]), k = rint(2, n - 2), m = (a + k) / (a + b + n);
    return NUM({ q: `In a Gibbs step, the conversion rate p has prior Beta(${a}, ${b}) and the data are ${k} conversions in ${n} visits. The full conditional is Beta(${a} + ${k}, ${b} + ${n - k}). What is its mean? Round to 3 decimals.`, ans: m, tol: .0006, fa: f3(m),
      h: 'Mean of Beta(α, β) = α / (α + β).', s: [`α = ${a + k}, β = ${b + n - k}.`, `${a + k} / ${a + b + n}.`], e: `<b>${f3(m)}</b>.` }); } },
  { d: 2, f: () => { const o = m9nn();
    return NUM({ q: `Gibbs step for a mean μ with σ fixed at ${o.sg}. Prior μ ~ Normal(${o.m0}, ${o.s0}). Data: n = ${o.n}, sample mean ${o.yb}. What is the mean of the full conditional of μ? Round to 2 decimals.`, ans: o.mean, tol: .006, fa: f2(o.mean),
      h: 'Precision-weighted average: (m₀/s₀² + n ȳ/σ²) / (1/s₀² + n/σ²).', s: [`Precision = 1/${o.s0 ** 2} + ${o.n}/${o.sg ** 2} = ${fr(o.pr)}.`, `Numerator = ${fr(o.m0 / o.s0 ** 2)} + ${fr(o.n * o.yb / o.sg ** 2)}.`], e: `<b>${f2(o.mean)}</b>.` }); } },
  cq(2, 'Two parameters are strongly correlated in the posterior (r = 0.99). Gibbs sampling…', 'Takes tiny zig-zag steps and mixes very slowly', ['Is unaffected, because every draw is accepted', 'Rejects most draws, so values repeat often', 'Jumps between the two ends of the diagonal'],
    'Each update can only move along one axis while the other is fixed.', 'With high posterior correlation the conditionals are narrow, so each step is small. Reparameterizing (e.g. centering predictors) or using HMC helps.'),
  { d: 2, f: () => { const D = pick([16, 25, 100, 400, 900]);
    return NUM({ q: `Draws from a ${D}-dimensional standard Normal posterior. About how far from the mode (the origin) is a typical draw?`, ans: Math.sqrt(D), tol: .3, fa: String(Math.sqrt(D)),
      h: 'The squared distance is a sum of D squared standard Normals, each with mean 1.', s: [`Expected squared distance ≈ ${D}.`, `Distance ≈ √${D}.`], e: `About <b>${Math.sqrt(D)}</b>. The mode is the single most probable point, yet almost no draw lands near it.` }); } },
  tq(3, 'In a high-dimensional posterior, most draws lie close to the mode.', false,
    'Volume grows fast with distance from the center.', 'False. This is concentration of measure: the probability mass sits in a thin shell (the typical set) far from the mode. Methods that hunt for the mode miss where the mass is.'),
  cq(3, 'Why does random-walk Metropolis struggle in high dimensions?', 'Random steps leave the typical set, so most are rejected', ['Random steps stay too close to the mode, so it never moves', 'The acceptance ratio overflows when there are many parameters', 'Proposals must be drawn from conjugate full conditionals'],
    'Picture a thin shell in 100 dimensions and a random step.', 'Almost every random direction points out of the shell. Step sizes must shrink as dimension grows, and the chain slows to a crawl. HMC follows the shell using the gradient.'),
];
const m9rOrange = [
  // F1 · complete: Beta full conditional
  { d: 1, f: () => { const a = pick([1, 2, 3]), b = pick([1, 2, 5]), n = pick([10, 20, 40]), k = rint(2, n - 2), m = (a + k) / (a + b + n);
    return NUM({ q: 'Gibbs step for a conversion rate p with a Beta(a, b) prior and k conversions in n visits. Complete the shapes of the full conditional and report its mean. Round to 3 decimals.', v: code(`a <- ${a}; b <- ${b}; k <- ${k}; n <- ${n}`, '# TODO: shape1 and shape2 of the full conditional of p', 'round(shape1 / (shape1 + shape2), 3)'), ans: m, tol: .0006, fa: f3(m),
      h: 'Successes add to the first shape, failures to the second.', s: ['shape1 <- a + ____; shape2 <- b + ____', SOL(`a <- ${a}; b <- ${b}; k <- ${k}; n <- ${n}`, 'shape1 <- a + k; shape2 <- b + n - k', 'round(shape1 / (shape1 + shape2), 3)')], e: `<b>${f3(m)}</b>.` }); } },
  // F2 · write it yourself: Beta-Binomial wins
  { d: 1, f: () => { const a = pick([2, 3, 5]), b = pick([2, 3, 5]), W = rint(5, 12), L = rint(3, 10), m = (a + W) / (a + b + W + L);
    return NUM({ q: `A team’s win probability has prior Beta(${a}, ${b}); this season it went ${W}–${L}. Write the code for the mean of the distribution a Gibbs sampler would draw p from. Round to 3 decimals.`, ans: m, tol: .0006, fa: f3(m),
      h: 'The full conditional is Beta(a + wins, b + losses).', s: ['Mean of Beta(α, β) = α / (α + β).', SOL(`a <- ${a}; b <- ${b}; W <- ${W}; L <- ${L}`, 'round((a + W) / (a + b + W + L), 3)')], e: `<b>${f3(m)}</b>.` }); } },
  // F1 · complete: Normal-Normal conditional mean
  { d: 2, f: () => { const o = m9nn();
    return NUM({ q: 'Gibbs step for a mean μ with σ known and a Normal(m0, s0) prior. Complete the conditional mean and report it. Round to 2 decimals.', v: code(`m0 <- ${o.m0}; s0 <- ${o.s0}; sigma <- ${o.sg}; n <- ${o.n}; ybar <- ${o.yb}`, 'prec <- 1/s0^2 + n/sigma^2', '# TODO: conditional mean of mu (precision-weighted)', 'round(m, 2)'), ans: o.mean, tol: .006, fa: f2(o.mean),
      h: 'Weight the prior mean by its precision and the sample mean by the data precision.', s: ['m <- (m0/s0^2 + ____) / prec', SOL(`m0 <- ${o.m0}; s0 <- ${o.s0}; sigma <- ${o.sg}; n <- ${o.n}; ybar <- ${o.yb}`, 'prec <- 1/s0^2 + n/sigma^2', 'm <- (m0/s0^2 + n*ybar/sigma^2) / prec', 'round(m, 2)')], e: `<b>${f2(o.mean)}</b>.` }); } },
  // F3 · find the bug: variance passed as sd
  { d: 2, f: () => { let o; do { o = m9nn(); } while (Math.abs(o.sd - 1 / o.pr) < .005);
    return NUM({ q: 'This code should print the sd that the Gibbs update passes to <code>rnorm()</code> for μ. What should it print? Round to 3 decimals.', v: code(`s0 <- ${o.s0}; sigma <- ${o.sg}; n <- ${o.n}`, 'prec <- 1/s0^2 + n/sigma^2', 'round(1 / prec, 3)        # sd of the conditional', `#> [1] ${f3(1 / o.pr)}`), ans: o.sd, tol: .0006, fa: f3(o.sd),
      h: '1 / precision is a variance.', s: ['rnorm() takes a standard deviation.', SOL(`s0 <- ${o.s0}; sigma <- ${o.sg}; n <- ${o.n}`, 'prec <- 1/s0^2 + n/sigma^2', 'round(sqrt(1 / prec), 3)')], e: `<b>${f3(o.sd)}</b> = √(1/precision).` }); } },
  // F1 · complete: Gamma-Poisson conditional
  { d: 2, f: () => { const a = pick([10, 20]), b = pick([1, 2]), y = Array.from({ length: 5 }, () => rint(8, 16)), m = (a + sum(y)) / (b + 5);
    return NUM({ q: 'Gibbs step for a store’s daily demand rate λ: Poisson likelihood, Gamma(shape a, rate b) prior. Complete and report the mean of the full conditional. Round to 2 decimals.', v: code(`y <- c(${y.join(', ')})     # units sold per day`, `a <- ${a}; b <- ${b}`, '# TODO: shape and rate of the Gamma full conditional of lambda', 'round(shape / rate, 2)'), ans: m, tol: .006, fa: f2(m),
      h: 'Counts add to the shape; the number of days adds to the rate.', s: ['shape <- a + ____; rate <- b + ____', SOL(`y <- c(${y.join(', ')})`, `a <- ${a}; b <- ${b}`, 'shape <- a + sum(y); rate <- b + length(y)', 'round(shape / rate, 2)')], e: `<b>${f2(m)}</b> units per day.` }); } },
  // F3 · find the bug: swapped Beta shapes
  { d: 3, f: () => { const a = pick([2, 3]), b = pick([2, 5]); let W, L; do { W = rint(5, 12); L = rint(3, 10); } while (W === L || a + W === a + L); const right = (a + W) / (a + b + W + L), wrong = (a + L) / (a + b + W + L);
    return NUM({ q: 'This code should print the mean of the Gibbs conditional for a team’s win probability. What is the correct value? Round to 3 decimals.', v: code(`a <- ${a}; b <- ${b}       # Beta prior`, `W <- ${W}; L <- ${L}       # wins, losses`, 'round((a + L) / (a + b + W + L), 3)', `#> [1] ${f3(wrong)}`), ans: right, tol: .0006, fa: f3(right),
      h: 'Which count adds to the first shape of the Beta for the win probability?', s: ['Wins belong with a.', SOL(`a <- ${a}; b <- ${b}; W <- ${W}; L <- ${L}`, 'round((a + W) / (a + b + W + L), 3)')], e: `<b>${f3(right)}</b>. The buggy line estimates the loss probability.` }); } },
  // F2 · write it yourself: Gibbs autocorrelation → ESS
  { d: 3, f: () => { const rho = pick([.7, .8, .9, .95]), N = pick([2000, 5000]), r2 = rho * rho, e = Math.round(N * (1 - r2) / (1 + r2));
    return NUM({ q: `A two-variable Gibbs sampler targets a bivariate Normal with correlation ρ = ${rho}. The x-chain is an AR(1) with lag-1 autocorrelation ρ². Write the code for the approximate effective sample size of ${N} draws, ESS ≈ N(1 − r)/(1 + r) with r the lag-1 autocorrelation. Round to a whole number.`, ans: e, tol: 1, fa: String(e),
      h: 'First compute r = ρ², then the ESS formula.', s: ['r <- rho^2', SOL(`rho <- ${rho}; N <- ${N}`, 'r <- rho^2', 'round(N * (1 - r) / (1 + r))')], e: `About <b>${e}</b>. Strong posterior correlation makes Gibbs zig-zag in tiny steps.` }); } },
  // F4 · read the output: autocorrelation of a Gibbs chain
  { d: 3, f: () => { const r = pick([.9, .95, .98]), N = pick([4000, 5000]), e = Math.round(N * (1 - r) / (1 + r));
    return NUM({ q: `A Gibbs chain for a store-level elasticity printed its lag-1 autocorrelation. Treating it as an AR(1), about how many effective draws do the ${N} draws give? Round to a whole number.`, v: code('N <- length(x)', `#> N = ${N}`, 'cor(x[-1], x[-N])', `#> [1] ${r}`), ans: e, tol: 1, fa: String(e),
      h: 'ESS ≈ N(1 − r)/(1 + r), with r the lag-1 autocorrelation.', s: [SOL(`N <- ${N}; r <- ${r}`, 'round(N * (1 - r) / (1 + r))')], e: `About <b>${e}</b>.` }); } },
  // F5 · pick the line
  { d: 1, f: () => RMC({ q: 'Prior Beta(a, b), data k successes in n trials. Which line is the Gibbs update for p?', a: 'p <- rbeta(1, a + k, b + n - k)', x: ['p <- rbeta(1, a + n, b + k)', 'p <- dbeta(p, a + k, b + n - k)', 'p <- rbeta(1, a + k, b + n)'],
      h: 'Draw (r…), do not evaluate (d…); successes and failures go to different shapes.', e: 'The full conditional is Beta(a + k, b + n − k).' }) },
  { d: 2, f: () => RMC({ q: 'Prior μ ~ Normal(m0, s0), σ known, n observations with mean ybar, and <code>prec &lt;- 1/s0^2 + n/sigma^2</code>. Which line is the Gibbs update for μ?', a: 'mu <- rnorm(1, (m0/s0^2 + n*ybar/sigma^2) / prec, sqrt(1/prec))',
      x: ['mu <- rnorm(1, (m0/s0^2 + n*ybar/sigma^2) / prec, 1/prec)', 'mu <- rnorm(1, (m0/s0 + n*ybar/sigma) / prec, sqrt(1/prec))', 'mu <- rnorm(1, (m0*s0^2 + n*ybar*sigma^2) / prec, sqrt(1/prec))'],
      h: '<code>rnorm</code> takes a standard deviation; weights are precisions.', e: 'Precision-weighted mean and sd = √(1/precision).' }) },
];

// ---------- Green · 9.3 Hamiltonian Monte Carlo ----------
const m9Green = [
  cq(1, 'What does Hamiltonian Monte Carlo (HMC) use that random-walk Metropolis does not?', 'The gradient of the log posterior', ['The second derivative at the posterior mode', 'Full conditionals from conjugate priors', 'Independent proposals drawn from the prior'],
    'Think of a ball rolling on a surface.', 'HMC treats −log posterior as a landscape and simulates physics on it. Proposals can be far away and still have high acceptance.'),
  cq(1, 'In HMC, the potential energy U(θ) is…', 'The negative log posterior', ['The posterior density itself', 'The kinetic energy of the momentum', 'The negative log likelihood only'],
    'High probability should be low energy.', 'U(θ) = −log p̃(θ), prior included. Valleys of U are the high-density regions. The particle speeds up going downhill and slows down going uphill.'),
  { d: 1, f: () => { const q = pick([.5, 1, 1.5, -1, 2]), p = pick([.4, -.6, 1, -1.2]), H = q * q / 2 + p * p / 2;
    return NUM({ q: `Target: standard Normal, so U(θ) = θ²/2 and kinetic energy K(p) = p²/2. At θ = ${q} with momentum p = ${p}, what is the total energy H = U + K? Round to 3 decimals.`, ans: H, tol: .0006, fa: f3(H),
      h: 'Add the two energies.', s: [`U = ${q}² / 2 = ${fr(q * q / 2)}.`, `K = (${p})² / 2 = ${fr(p * p / 2)}.`], e: `<b>${f3(H)}</b>. An exact trajectory keeps H constant.` }); } },
  { d: 2, f: () => c9_leapQ(m9leap(), `Leapfrog step for U(θ) = θ²/2, so dU/dθ = θ. `, false) },
  { d: 2, f: () => { const L = pick([10, 25, 50]), N = pick([1000, 2000]);
    return NUM({ q: `Each HMC iteration takes ${L} leapfrog steps, and you run ${N.toLocaleString('en-US')} iterations. About how many gradient evaluations is that?`, ans: L * N,
      h: 'One gradient per leapfrog step.', s: [`${L} × ${N}.`], e: `<b>${(L * N).toLocaleString('en-US')}</b>. Each HMC draw costs more than a Metropolis draw, but it is worth far more effective samples.` }); } },
  cq(2, 'The HMC step size ε is too large. What happens?', 'Energy errors grow, so proposals fail and divergences appear', ['Energy is conserved, but trajectories end up too short', 'The sampler ignores the gradient and acts like a random walk', 'Every proposal is accepted, but the chain moves slowly'],
    'Large steps on a curved surface overshoot.', 'The leapfrog integrator becomes inaccurate, H is no longer conserved and proposals fail. Stan tunes ε during warmup to hit a target acceptance rate.'),
  cq(2, 'What does the No-U-Turn Sampler (NUTS) choose automatically?', 'The trajectory length', ['The number of chains', 'The target acceptance rate', 'Which parameters to sample'],
    'A trajectory that is too long returns to where it began.', 'It stops when the path starts to turn back on itself. NUTS extends the path until a U-turn, so you do not hand-tune the number of leapfrog steps. It is the default in Stan, PyMC and NumPyro.'),
  { d: 3, f: () => { const H0 = rint(120, 240) / 10, dl = pick([.05, .2, .5, 1.2, -.1]), H1 = H0 + dl, a = dl < 0 ? 'Exactly 1' : `exp(${fr(-dl, 2)})`;
    return MC({ q: `An HMC trajectory starts with total energy H = ${f1d(H0)} and ends with H = ${fr(H1, 2)}. What is the acceptance probability?`, a, x: [dl < 0 ? `exp(${fr(-dl, 2)})` : 'Exactly 1', `exp(${fr(dl, 2)})`, `${H0.toFixed(2)} / ${H1.toFixed(2)}`],
      h: 'α = min(1, exp(H<sub>start</sub> − H<sub>end</sub>)), where H = total energy (potential + kinetic). Lower energy means higher probability.', s: [`H<sub>start</sub> − H<sub>end</sub> = ${fr(-dl, 2)}.`],
      e: `<b>${a}</b>${dl < 0 ? ': the energy fell, so the proposal is always accepted.' : ` ≈ ${f3(Math.exp(-dl))}: the energy rose by ${fr(dl, 2)}, an integration error, so the proposal can be rejected.`} Energy error is the only reason HMC rejects; mind the sign, which is the opposite of the log posterior.` }); } },
  tq(3, 'HMC can sample discrete parameters directly, such as the number of components in a mixture.', false,
    'What does HMC need from every parameter?', 'False. HMC needs gradients, so all parameters must be continuous. Discrete parameters are summed out of the likelihood (marginalized) instead.'),
];
const m9rGreen = [
  // F1 · complete: kinetic energy
  { d: 1, f: () => { const q = pick([.5, 1, 1.5, -1, 2]), p = pick([.4, -.6, 1, -1.2]), H = q * q / 2 + p * p / 2;
    return NUM({ q: 'HMC for a standard Normal target. Complete the kinetic energy (unit mass) and report the Hamiltonian. Round to 3 decimals.', v: code('U <- function(q) q^2 / 2', '# TODO: kinetic energy K(p)', `q <- ${q}; p <- ${p}`, 'round(U(q) + K(p), 3)'), ans: H, tol: .0006, fa: f3(H),
      h: 'With unit mass the kinetic energy has the same shape as U.', s: ['K <- function(p) ____', SOL('U <- function(q) q^2 / 2', 'K <- function(p) p^2 / 2', `q <- ${q}; p <- ${p}`, 'round(U(q) + K(p), 3)')], e: `<b>${f3(H)}</b>.` }); } },
  // F1 · complete: position step
  { d: 2, f: () => { const o = m9leap();
    return NUM({ q: 'One leapfrog step for U(q) = q²/2. The momentum half step is done; complete the position step and report the new q. Round to 3 decimals.', v: code('grad_U <- function(q) q', `q <- ${o.q}; p <- ${o.p}; eps <- ${o.e}`, 'p <- p - eps / 2 * grad_U(q)', '# TODO: full position step', 'round(q, 3)'), ans: o.q1, tol: .0006, fa: f3(o.q1),
      h: 'The position moves by step size × momentum.', s: ['q <- q + ____', SOL('grad_U <- function(q) q', `q <- ${o.q}; p <- ${o.p}; eps <- ${o.e}`, 'p <- p - eps / 2 * grad_U(q)', 'q <- q + eps * p', 'round(q, 3)')], e: `<b>${f3(o.q1)}</b>.` }); } },
  // F3 · find the bug: second half step at the old position
  { d: 2, f: () => { const o = m9leap(), wrong = o.ph - o.e / 2 * o.q;
    return NUM({ q: 'This leapfrog step should end with the momentum p′, but it printed the wrong value. What is the correct p′? Round to 3 decimals.', v: code('grad_U <- function(q) q', `q0 <- ${o.q}; p <- ${o.p}; eps <- ${o.e}`, 'p <- p - eps / 2 * grad_U(q0)', 'q <- q0 + eps * p', 'p <- p - eps / 2 * grad_U(q0)', 'round(p, 3)', `#> [1] ${f3(wrong)}`), ans: o.p1, tol: .0006, fa: f3(o.p1),
      h: 'Where should the second momentum half step evaluate the gradient?', s: ['At the new position.', SOL('grad_U <- function(q) q', `q0 <- ${o.q}; p <- ${o.p}; eps <- ${o.e}`, 'p <- p - eps / 2 * grad_U(q0)', 'q <- q0 + eps * p', 'p <- p - eps / 2 * grad_U(q)', 'round(p, 3)')], e: `<b>${f3(o.p1)}</b>. Using the old gradient breaks the symmetry that keeps the energy error small.` }); } },
  // F1 · complete: HMC acceptance
  { d: 2, f: () => { const H0 = rint(120, 240) / 10, dl = pick([.05, .2, .5, 1.2, -.1]), H1 = +(H0 + dl).toFixed(2), a = Math.min(1, Math.exp(H0 - H1));
    return NUM({ q: 'An HMC trajectory starts and ends with these total energies. Complete the acceptance probability. Round to 3 decimals.', v: code(`H0 <- ${f1d(H0)}    # energy at the start`, `H1 <- ${H1}    # energy at the end`, '# TODO: acceptance probability alpha', 'round(alpha, 3)'), ans: a, tol: .0006, fa: f3(a),
      h: 'A rise in energy is penalized exponentially.', s: ['alpha <- min(1, exp(____))', SOL(`H0 <- ${f1d(H0)}; H1 <- ${H1}`, 'alpha <- min(1, exp(H0 - H1))', 'round(alpha, 3)')], e: `<b>${f3(a)}</b>. An exact trajectory conserves H and is always accepted.` }); } },
  // F2 · write it yourself: two leapfrog steps
  { d: 3, f: () => { const q0 = pick([1, 1.5, -1, 2]), p0 = pick([.5, -.4, 1]), e = pick([.2, .25, .5]); let q = q0, p = p0; for (let i = 0; i < 2; i++) { p -= e / 2 * q; q += e * p; p -= e / 2 * q; }
    return NUM({ q: `Write a leapfrog function for U(q) = q²/2 (so dU/dq = q) and apply it twice, starting from q = ${q0}, p = ${p0}, step size ε = ${e}. What is q after the two steps? Round to 3 decimals.`, ans: q, tol: .0006, fa: f3(q),
      h: 'Each step: half momentum, full position, half momentum (at the new position).', s: ['leap <- function(q, p, eps) { … ; c(q, p) }', SOL('leap <- function(q, p, eps) {', '  p <- p - eps / 2 * q', '  q <- q + eps * p', '  p <- p - eps / 2 * q', '  c(q, p)', '}', `s <- leap(${q0}, ${p0}, ${e})`, `s <- leap(s[1], s[2], ${e})`, 'round(s[1], 3)')], e: `<b>${f3(q)}</b>.` }); } },
  // F2 · write it yourself: gradient of U for a Normal mean
  { d: 3, f: () => { const y = Array.from({ length: 5 }, () => rint(-20, 40) / 10), mu = pick([0, .5, 1]), g = -sum(y.map(v => v - mu));
    return NUM({ q: `Data y = ${y.join(', ')}, model y ~ Normal(μ, 1) with a flat prior, and U(μ) = −Σ log Normal(y | μ, 1). Write grad_U and evaluate it at μ = ${mu}. Round to 2 decimals.`, ans: g, tol: .006, fa: f2(g),
      h: 'd/dμ of −(y − μ)²/2 is (y − μ); U carries a minus sign.', s: ['grad_U <- function(mu) -sum(____)', SOL(`y <- c(${y.join(', ')})`, 'grad_U <- function(mu) -sum(y - mu)', `round(grad_U(${mu}), 2)`)], e: `<b>${f2(g)}</b>. ${g < 0 ? 'Negative: U decreases as μ grows, so the particle is pushed up.' : 'Positive: U grows with μ, so the particle is pushed down.'}` }); } },
  // F4 · read the output: leapfrog cost
  { d: 2, f: () => { const nl = pick([15, 31, 63, 127]), it = pick([1000, 2000]), ch = 4, tot = nl * it * ch;
    return NUM({ q: `A Stan run printed the average number of leapfrog steps per post-warmup iteration. With ${ch} chains of ${it} post-warmup iterations, how many gradient evaluations did sampling take?`, v: code('mean(sampler_params$n_leapfrog__)', `#> [1] ${nl}`), ans: tot, fa: tot.toLocaleString('en-US'),
      h: 'One gradient per leapfrog step.', s: [SOL(`${nl} * ${it} * ${ch}`)], e: `<b>${tot.toLocaleString('en-US')}</b>. ${nl === 127 ? 'An average of 127 means trees of depth 7: a hard geometry worth reparameterizing.' : 'Cost grows with the trajectory length NUTS chooses.'}` }); } },
  // F2 · write it yourself: gradient w.r.t. elasticity
  { d: 3, f: () => { const x = [-.1, 0, .1], al = 3, e = -pick([1, 2]), yv = x.map(v => +(al + e * v + pick([-.1, .1, .05])).toFixed(2)), s = pick([.5, 1]), g = sum(yv.map((v, i) => (v - al - e * x[i]) * x[i])) / (s * s);
    return NUM({ q: `Log-log demand: log units = ${al} + ε·(log price) + error, error ~ Normal(0, ${s}). Centered log prices: −0.1, 0, 0.1; log units: ${yv.join(', ')}. Write the code for the gradient of the log-likelihood with respect to ε at ε = ${e}. Round to 3 decimals.`, ans: g, tol: .0006, fa: f3(g),
      h: 'd/dε of −(y − α − εx)²/(2σ²) is (y − α − εx)·x/σ².', s: ['sum(residual * x) / sigma^2', SOL('x <- c(-0.1, 0, 0.1)', `y <- c(${yv.join(', ')})`, `alpha <- ${al}; eps <- ${e}; sigma <- ${s}`, 'round(sum((y - alpha - eps * x) * x) / sigma^2, 3)')], e: `<b>${f3(g)}</b>. ${g > 0 ? 'Positive: increasing ε raises the likelihood.' : g < 0 ? 'Negative: decreasing ε raises the likelihood.' : 'Zero: ε is at the maximum.'}` }); } },
  // F5 · pick the line
  { d: 1, f: () => RMC({ q: '<code>log_post(theta)</code> returns the unnormalized log posterior. Which line defines the HMC potential energy?', a: 'U <- function(theta) -log_post(theta)', x: ['U <- function(theta) log_post(theta)', 'U <- function(theta) exp(-log_post(theta))', 'U <- function(theta) 1 / log_post(theta)'],
      h: 'Low energy should mean high density.', e: 'U = −log p̃(θ). Its gradient is what the leapfrog integrator uses.' }) },
  { d: 2, f: () => RMC({ q: 'NHL goals model in Stan. Which line is the vectorized likelihood (faster than a loop)?', a: 'goals ~ poisson_log(home + att[h] - def[a]);',
      x: ['goals ~ poisson(home + att[h] - def[a]);', 'goals ~ poisson_log(home + att - def);', 'goals ~ poisson_log(home + att[a] - def[h]);'],
      h: 'One statement for all games, on the log scale, indexed by the home and away team of each game.', e: '<code>poisson_log</code> takes the log rate directly; plain <code>poisson</code> would need exp(); the ratings must be indexed by game.' }) },
];

// ---------- Blue · 9.4 Fitting models with Stan and brms ----------
const m9Blue = [
  cq(1, 'A Stan program declares inputs, unknowns and probability statements in which blocks?', '<code>data</code>, <code>parameters</code> and <code>model</code>', ['<code>input</code>, <code>output</code> and <code>fit</code>', '<code>prior</code>, <code>likelihood</code> and <code>posterior</code>', '<code>data</code>, <code>priors</code> and <code>likelihood</code>'],
    'Observed values, unknown values, and how they relate.', 'Optional blocks add transformed data, transformed parameters and generated quantities (e.g. posterior predictions). brms and rstanarm write this program for you from an R formula.'),
  { d: 1, f: () => { const c = pick([2, 3, 4]), I = pick([1000, 2000, 3000]), W = I / 2;
    return NUM({ q: `You run ${c} chains with ${I.toLocaleString('en-US')} iterations each, ${W.toLocaleString('en-US')} of them warmup. How many posterior draws do you keep?`, ans: c * (I - W),
      h: 'Warmup draws are discarded in every chain.', s: [`${c} × (${I} − ${W}).`], e: `<b>${(c * (I - W)).toLocaleString('en-US')}</b>.` }); } },
  cq(1, 'What happens during warmup?', 'The sampler tunes its step size, and those draws are discarded', ['The model is compiled and checked for syntax errors', 'The prior is fitted to the data before sampling starts', 'The chain collects the draws used for the posterior summary'],
    'Why can’t you use those first draws?', 'The step size and mass matrix are adapted while the chain moves into the typical set. Warmup is more than “burn-in”: Stan changes the step size and metric during it, so those draws do not come from a valid Markov chain on the posterior.'),
  { d: 2, f: () => { const c = pick([2, 4]), I = pick([2000, 4000]), W = I / 2, t = pick([2, 5]);
    return NUM({ q: `${c} chains, ${I.toLocaleString('en-US')} iterations each, ${W.toLocaleString('en-US')} warmup, thinning ${t} (keep every ${t}th draw). How many draws do you keep?`, ans: c * (I - W) / t,
      h: 'Drop warmup, then keep one in every thinning interval.', s: [`${c} × ${I - W} / ${t}.`], e: `<b>${(c * (I - W) / t).toLocaleString('en-US')}</b>. With HMC, thinning rarely helps: it throws information away.` }); } },
  cq(2, 'Why run several chains instead of one long chain?', 'You can check that chains from different starts agree', ['Several chains give a more accurate posterior mode', 'Each chain explores a different part of the posterior', 'Stan needs one chain for each parameter block'],
    'What would you compare between chains?', 'If the chains disagree, at least one has not converged. R-hat formalizes this comparison. Parallel chains also use several CPU cores.'),
  tq(2, 'Running chains in parallel on several cores changes the posterior you get.', false,
    'Each chain is the same algorithm on the same model.', 'False. Parallel chains only save wall-clock time. The draws follow the same distribution.'),
  { d: 2, f: () => { const T = pick([20, 45, 90]), cores = pick([1, 2, 4]), w = Math.ceil(4 / cores) * T;
    return NUM({ q: `Each chain takes ${T} seconds. You run 4 chains on ${cores} core${cores > 1 ? 's' : ''}. About how many seconds of wall-clock sampling time? (Ignore compilation.)`, ans: w,
      h: 'Each core runs one chain at a time.', s: [`${Math.ceil(4 / cores)} round${Math.ceil(4 / cores) > 1 ? 's' : ''} of ${T} s.`], e: `<b>${w}</b> s.` }); } },
  cq(3, 'The quadratic approximation and HMC give almost the same posterior for a linear regression. Why?', 'The posterior is close to multivariate Normal', ['HMC uses the quadratic approximation internally', 'The priors were flat, so both ignore the prior', 'Both methods find the same posterior mode'],
    'When does a Normal approximation fail?', 'They diverge for skewed posteriors (variance parameters, small samples, bounded parameters) and multilevel models. Then HMC is the reliable one.'),
  cq(3, 'In Stan you declare <code>real&lt;lower=0&gt; sigma;</code>. How does the sampler handle the constraint?', 'It samples log σ and adds the Jacobian term', ['It rejects every negative proposal for σ', 'It truncates the posterior at 0 after sampling', 'It reflects negative proposals back above 0'],
    'HMC moves on the whole real line.', 'Constrained parameters are transformed to unconstrained space. Without the declaration, σ could wander negative and the likelihood would fail.'),
];
const m9rBlue = [
  // F2 · kept draws
  { d: 1, f: () => { const c = pick([2, 3, 4]), I = pick([2000, 3000, 4000]), W = pick([500, 1000]), n = c * (I - W);
    return NUM({ q: `A weekly demand model is fit with ${c} chains, iter = ${I} and warmup = ${W} per chain. Write the R expression for the number of posterior draws you can use.`, ans: n, fa: n.toLocaleString('en-US'),
      h: 'Warmup draws are discarded in every chain.', s: [SOL(`chains <- ${c}; iter <- ${I}; warmup <- ${W}`, 'chains * (iter - warmup)')], e: `<b>${n.toLocaleString('en-US')}</b>.` }); } },
  // F4 · read Stan code: count parameters
  { d: 2, f: () => { const K = rint(2, 6);
    return NUM({ q: 'How many parameters does this Stan program sample?', v: code('data { int N; int K; matrix[N, K] X; vector[N] y; }', `// K = ${K}`, 'parameters { real a; vector[K] b; real<lower=0> sigma; }', 'model { y ~ normal(a + X * b, sigma); }'), ans: K + 2,
      h: 'Count a, every element of b, and sigma.', s: [`1 + ${K} + 1.`], e: `<b>${K + 2}</b>.` }); } },
  // F2 · posterior probability from draws
  { d: 2, f: () => { const v = Array.from({ length: 10 }, () => -rint(6, 16) / 10); v[0] = -.8; v[1] = -1.3; const k = v.filter(x => x > -1).length;
    return NUM({ q: `A brms fit printed these 10 posterior draws of a product’s price elasticity: ${v.join(', ')}. A small price increase raises revenue when ε > −1. Write the code for the posterior probability of that event.`, ans: k / 10, tol: .001, fa: fr(k / 10, 1),
      h: 'Revenue elasticity is 1 + ε. Turn the condition into a logical vector and average it.', s: [SOL(`eps <- c(${v.join(', ')})`, 'mean(eps > -1)')], e: `<b>${fr(k / 10, 1)}</b>. Decisions use the whole posterior, not only its mean.` }); } },
  // F2 · forecast from trend draws
  { d: 3, f: () => { const a = [rint(96, 104), rint(96, 104), rint(96, 104), rint(96, 104)], b = [pick([1.5, 2]), pick([2, 2.5]), pick([1, 1.5]), pick([2, 3])], w = pick([8, 10, 12]), p = a.map((v, i) => v + b[i] * w), m = sum(p) / 4;
    return NUM({ q: `Four posterior draws of a linear sales trend: intercepts a = ${a.join(', ')} (units at week 0) and slopes b = ${b.join(', ')} (units per week), in matching order. Write the code for the posterior mean forecast at week ${w}. Round to 2 decimals.`, ans: m, tol: .006, fa: fr(m, 2),
      h: 'Forecast with each draw first, then average.', s: ['pred <- a + b * week', SOL(`a <- c(${a.join(', ')}); b <- c(${b.join(', ')})`, `round(mean(a + b * ${w}), 2)`)], e: `<b>${fr(m, 2)}</b> units. The spread of the four forecasts is the parameter part of the forecast uncertainty.` }); } },
  // F4 · read fixef output
  { d: 3, f: () => { const e = -pick([1.2, 1.5, 1.8, 2.2]), se = pick([.1, .15, .2]), dp = pick([-10, 5, 10]), ch = (Math.pow(1 + dp / 100, e) - 1) * 100;
    return NUM({ q: `fixef() of a brms log-log demand model, fit on data you do not have. Using the posterior mean elasticity, by what percent do units change after a ${dp > 0 ? dp + '% price increase' : -dp + '% price cut'}? Round to 1 decimal.`, v: code('fixef(fit)', '#>             Estimate Est.Error  Q2.5 Q97.5', `#> Intercept       4.61      0.05  4.51  4.71`, `#> logprice       ${e.toFixed(2)}      ${se.toFixed(2)} ${(e - 2 * se).toFixed(2)} ${(e + 2 * se).toFixed(2)}`), ans: ch, tol: .06, fa: f1e(ch),
      h: 'In a log-log model, units scale with (P₁/P₀)^ε.', s: [`(1 ${dp > 0 ? '+' : '−'} ${Math.abs(dp) / 100})^(${e}).`, SOL(`eps <- ${e}`, `round(100 * ((1 + ${dp / 100})^eps - 1), 1)`)], e: `<b>${f1e(ch)}%</b>.` }); } },
  // F4 · read ranef output
  { d: 3, f: () => { const mu = -pick([1.4, 1.6, 1.8]), off = [pick([-.3, -.1]), pick([.1, .2]), pick([.3, .4])], j = rint(0, 2), st = ['S01', 'S02', 'S03'][j], eps = mu + off[j], ch = (Math.pow(1.05, eps) - 1) * 100;
    return NUM({ q: `A brms model with a store-varying elasticity, (log(price) | store). The population elasticity is ${mu}. Using the printed offsets, by what percent do units change in store ${st} after a 5% price increase? Round to 1 decimal.`, v: code('ranef(fit)$store[, "Estimate", "logprice"]', '#>  S01  S02  S03', `#> ${off.map(v => (v >= 0 ? ' ' : '') + v.toFixed(2)).join(' ')}`), ans: ch, tol: .06, fa: f1e(ch),
      h: 'Store elasticity = population elasticity + store offset.', s: [`ε = ${mu} + (${off[j]}) = ${fr(eps, 2)}.`, SOL(`eps <- ${mu} + ${off[j]}`, 'round(100 * (1.05^eps - 1), 1)')], e: `<b>${f1e(ch)}%</b>.` }); } },
  // F2 · Monte Carlo error between runs
  { d: 2, f: () => { const s = pick([1.5, 3, 6]), e = pick([400, 1000, 1600]), d = Math.sqrt(2) * s / Math.sqrt(e);
    return NUM({ q: `Two runs of the same Stan model with different seeds give posterior means that differ. Each has posterior sd ${s} and ESS ${e}. Write the code for the standard deviation of the difference between the two means (each mean has MCSE = sd/√ESS). Round to 3 decimals.`, ans: d, tol: .0006, fa: f3(d),
      h: 'Variances of independent errors add.', s: ['sqrt(mcse^2 + mcse^2)', SOL(`s <- ${s}; ess <- ${e}`, 'mcse <- s / sqrt(ess)', 'round(sqrt(2) * mcse, 3)')], e: `<b>${f3(d)}</b>. Differences of this size between seeds are Monte Carlo noise, not a modeling error.` }); } },
  // F5 · pick the line
  { d: 1, f: () => RMC({ q: 'Which call fits sales on price by HMC with 4 chains?', a: 'brm(sales ~ price, data = d, family = gaussian(), chains = 4)', x: ['lm(sales ~ price, data = d, family = gaussian(), chains = 4)', 'brm(price ~ sales, data = d, family = gaussian(), chains = 4)', 'glm(sales ~ price, data = d, family = gaussian(), chains = 4)'],
      h: 'brms takes an R formula and writes the Stan program.', e: '<code>brm()</code> compiles a Stan model from the formula and samples with NUTS.' }) },
  { d: 2, f: () => RMC({ q: 'Which line belongs in the Stan <code>model</code> block of a linear regression?', a: 'y ~ normal(a + b * x, sigma);', x: ['y ~ normal(a + b * x, sigma^2);', 'y = normal(a + b * x, sigma);', 'y ~ normal(a, b * x + sigma);'],
      h: 'A sampling statement: data ~ distribution(parameters).', e: 'Stan’s <code>normal</code> takes a standard deviation, like R’s <code>dnorm</code>; = is not a sampling statement.' }) },
  { d: 2, f: () => RMC({ q: 'Which brms argument sets a Normal(0, 1) prior on the slopes and an Exponential(1) prior on σ?', a: 'prior = c(prior(normal(0, 1), class = b), prior(exponential(1), class = sigma))',
      x: ['prior = c(prior(normal(0, 1), class = Intercept), prior(exponential(1), class = sigma))', 'prior = c(prior(normal(0, 1), class = b), prior(exponential(1), class = sd))', 'prior = c(prior(normal(0, 1), class = sigma), prior(exponential(1), class = b))'],
      h: 'Each prior names its class of parameter.', e: 'Slopes are class <code>b</code> and the residual sd is class <code>sigma</code>; class <code>sd</code> is for group-level sds.' }) },
];

// ---------- Purple · 9.5 Convergence diagnostics ----------
const m9Purple = [
  cq(1, 'R-hat (the potential scale reduction factor) compares…', 'Between-chain and within-chain variance', ['The acceptance rate and its target value', 'Posterior variance and prior variance', 'Bulk and tail effective sample sizes'],
    'If all chains explore the same distribution, their means agree.', 'R-hat ≈ 1 when chains agree. Current guidance (Vehtari et al., 2021) flags values above 1.01.'),
  cq(1, 'A healthy trace plot looks like…', 'Overlapping noise around one stable level', ['A smooth line that trends slowly upward', 'Chains at different levels that never meet', 'Long flat stretches with sudden jumps'],
    'Stationary and well mixed.', 'A “hairy caterpillar”: stationary, overlapping noise from every chain. Trends mean the chain has not reached the typical set; separated chains mean non-convergence; flat stretches mean sticky sampling.'),
  { d: 2, f: () => { const N = pick([1000, 2000, 4000]), rho = pick([.5, .8, .9, -.3]), ess = N * (1 - rho) / (1 + rho), a = c9_about(ess);
    return MC({ q: `A chain of ${N.toLocaleString('en-US')} draws behaves like an AR(1) process with lag-1 autocorrelation ρ = ${rho}. Its effective sample size is N(1 − ρ)/(1 + ρ), where N = draws. The ESS is closest to…`, a, x: [c9_about(N * (1 - rho)), c9_about(N), c9_about(N * (1 + rho) / (1 - rho))],
      h: 'Simplify the factor (1 − ρ)/(1 + ρ) to a simple fraction first.', s: [`(1 − ${rho}) / (1 + ${rho}) = ${fr(1 - rho, 2)} / ${fr(1 + rho, 2)}.`], e: `<b>${a}</b>: ${N} × ${fr(1 - rho, 2)} / ${fr(1 + rho, 2)}.${rho < 0 ? ' Negative autocorrelation makes the ESS larger than N.' : ' Positive autocorrelation makes each draw worth less than an independent one.'}` }); } },
  { d: 2, f: () => c9_rhatQ(m9rhat(), '', false) },
  tq(2, 'The effective sample size can be larger than the number of draws.', true,
    'What if consecutive draws were negatively correlated?', 'True. Anti-correlated draws (common with HMC) estimate the mean better than independent ones, so ESS > N is possible.'),
  cq(2, 'A rank plot (also “trank plot”) shows, for each chain, a histogram of the ranks of its draws among all chains. Converged chains give…', 'Flat histograms for every chain', ['Bell-shaped histograms for every chain', 'Histograms shaped like the posterior', 'One tall bar at the middle rank per chain'],
    'If chains are exchangeable, each one should get high and low ranks equally often.', 'A chain stuck high gets mostly high ranks. Rank plots expose differences that trace plots hide when chains overlap visually.'),
  { d: 3, f: () => { const sd = pick([.4, 1.2, 2.5]), ess = pick([100, 400, 1600, 2500]), m = sd / Math.sqrt(ess);
    return NUM({ q: `A posterior has sd ${sd} and the bulk ESS of its draws is ${ess.toLocaleString('en-US')}. What is the Monte Carlo standard error of the posterior mean? Round to 3 decimals.`, ans: m, tol: .0006, fa: f3(m),
      h: 'MCSE = sd / √ESS.', s: [`√${ess} = ${Math.sqrt(ess)}.`], e: `<b>${f3(m)}</b>: the simulation noise in the reported mean, separate from posterior uncertainty.` }); } },
  cq(3, 'Bulk ESS is fine but tail ESS is low. What is unreliable?', 'The 90% interval endpoints', ['The posterior mean and median', 'The R-hat of the parameter', 'Nothing: only bulk ESS matters'],
    'Tail ESS measures how well the chain samples the 5% and 95% quantiles.', 'Bulk ESS drives the precision of means and medians; tail ESS the precision of interval limits. Aim for at least ~100 per chain for both.'),
  cq(2, 'R-hat is 1.15 for a key parameter. Which response is <b>not</b> a fix?', 'Thin the chains', ['Run longer chains', 'Use stronger priors', 'Reparameterize'],
    'Which option only discards draws?', 'Thinning cannot make disagreeing chains agree. Longer runs, better priors or a better parameterization address the cause.'),
];
const m9rPurple = [
  // F1 · complete: ESS
  { d: 1, f: () => { const N = pick([1000, 2000, 4000]), rho = pick([.5, .8, .9, -.3]), ess = Math.round(N * (1 - rho) / (1 + rho));
    return NUM({ q: 'Draws of an MLB run-scoring rate behave like an AR(1). Complete the effective sample size and report it.', v: code(`n <- ${N}; rho <- ${rho}     # draws, lag-1 autocorrelation`, '# TODO: effective sample size (AR(1) approximation)', 'round(ess)'), ans: ess, tol: 1, fa: String(ess),
      h: 'Positive autocorrelation shrinks the information; negative inflates it.', s: ['ess <- n * (1 - rho) / ____', SOL(`n <- ${N}; rho <- ${rho}`, 'ess <- n * (1 - rho) / (1 + rho)', 'round(ess)')], e: `<b>${ess.toLocaleString('en-US')}</b>.` }); } },
  // F1 · complete: MCSE
  { d: 1, f: () => { const sd = pick([.4, 1.2, 2.5, 40]), ess = pick([100, 400, 1600, 2500]), m = sd / Math.sqrt(ess);
    return NUM({ q: 'Monte Carlo error of a posterior mean (next week’s demand forecast or an elasticity). Complete and report it. Round to 3 decimals.', v: code(`sd_post <- ${sd}; ess <- ${ess}`, '# TODO: Monte Carlo standard error of the posterior mean', 'round(mcse, 3)'), ans: m, tol: .0006, fa: f3(m),
      h: 'Like a standard error, with the effective sample size in place of n.', s: ['mcse <- sd_post / ____', SOL(`sd_post <- ${sd}; ess <- ${ess}`, 'mcse <- sd_post / sqrt(ess)', 'round(mcse, 3)')], e: `<b>${f3(m)}</b>.` }); } },
  // F1 · complete: R-hat
  { d: 2, f: () => { const o = m9rhat();
    return NUM({ q: 'Four chains of 500 draws. Complete the pooled variance and report R-hat. Round to 2 decimals.', v: code(`n <- ${o.n}; W <- ${o.W}                  # draws per chain, within-chain variance`, `m <- c(${o.means.map(v => fr(v, 3)).join(', ')})   # chain means`, '# TODO: pooled estimate of the posterior variance, vp', 'round(sqrt(vp / W), 2)'), ans: o.R, tol: .006, fa: f2(o.R),
      h: 'vp mixes the within-chain variance and the variance between chain means.', s: ['vp <- (n - 1) / n * W + ____', SOL(`n <- ${o.n}; W <- ${o.W}`, `m <- c(${o.means.map(v => fr(v, 3)).join(', ')})`, 'vp <- (n - 1) / n * W + var(m)', 'round(sqrt(vp / W), 2)')], e: `<b>${f2(o.R)}</b>. ${o.R > 1.01 ? 'Above 1.01: the chains disagree.' : 'Close to 1: the chains agree.'}` }); } },
  // F3 · find the bug: inverted R-hat
  { d: 2, f: () => { let o; do { o = m9rhat(); } while (o.R < 1.02); const wrong = 1 / o.R;
    return NUM({ q: 'This R-hat code printed a value below 1, which should never happen. What is the correct R-hat? Round to 2 decimals.', v: code(`n <- ${o.n}; W <- ${o.W}`, `m <- c(${o.means.map(v => fr(v, 3)).join(', ')})`, 'vp <- (n - 1) / n * W + var(m)', 'round(sqrt(W / vp), 2)', `#> [1] ${f2(wrong)}`), ans: o.R, tol: .006, fa: f2(o.R),
      h: 'R-hat compares the pooled variance with the within-chain variance.', s: ['The ratio is upside down.', SOL(`n <- ${o.n}; W <- ${o.W}`, `m <- c(${o.means.map(v => fr(v, 3)).join(', ')})`, 'vp <- (n - 1) / n * W + var(m)', 'round(sqrt(vp / W), 2)')], e: `<b>${f2(o.R)}</b>.` }); } },
  // F2 · R-hat from chain summaries
  { d: 3, f: () => { const n = 1000, mu = pick([[0, .1, .05, .6], [1, 1.02, .98, 1.01], [-.2, .3, .1, 0]]), s2 = pick([[1, 1.1, .9, 1], [.8, 1.2, 1, 1]]), W = sum(s2) / 4, vp = (n - 1) / n * W + sdv(mu), R = Math.sqrt(vp / W);
    return NUM({ q: `Four chains of ${n} draws for a store elasticity. Chain means: ${mu.join(', ')}. Chain variances: ${s2.join(', ')}. Write the code for R-hat (W = mean of the chain variances). Round to 2 decimals.`, ans: R, tol: .006, fa: f2(R),
      h: 'W from the chain variances, the between part from the chain means.', s: ['vp <- (n - 1) / n * W + var(means)', SOL(`n <- ${n}`, `means <- c(${mu.join(', ')}); s2 <- c(${s2.join(', ')})`, 'W <- mean(s2)', 'vp <- (n - 1) / n * W + var(means)', 'round(sqrt(vp / W), 2)')], e: `<b>${f2(R)}</b>.` }); } },
  // F4 · read acf output → ESS
  { d: 3, f: () => { const r = pick([[.6, .36, .2, .1, -.02], [.8, .64, .5, .4, .3], [.4, .15, .05, -.01, .0], [.7, .5, .35, .2, .1]]), N = pick([2000, 4000]); let s = 0; for (const v of r) { if (v <= 0) break; s += v; } const e = Math.round(N / (1 + 2 * s));
    return NUM({ q: `acf() of ${N} draws of a price elasticity printed the autocorrelations at lags 1–5. Estimate ESS ≈ N / (1 + 2 Σ ρ<sub>k</sub>), summing the lags until the first non-positive one. Round to a whole number.`, v: code('acf(x, lag.max = 5, plot = FALSE)$acf[-1]', `#> [1] ${r.map(v => v.toFixed(2)).join(' ')}`), ans: e, tol: 1, fa: String(e),
      h: 'Add the autocorrelations while they stay positive.', s: [SOL(`N <- ${N}; r <- c(${r.join(', ')})`, 'k <- which(r <= 0)[1]; if (!is.na(k)) r <- r[seq_len(k - 1)]', 'round(N / (1 + 2 * sum(r)))')], e: `About <b>${e}</b> effective draws.` }); } },
  // F4 · read the diagnostics table
  { d: 2, f: () => { const pars = ['b_Intercept', 'b_price', 'sigma'], bad = rint(0, 2),
      rows = pars.map((p, i) => [p, i === bad ? fr(rint(104, 130) / 100, 2) : '1.00', i === bad ? String(rint(8, 60)) : String(rint(1800, 3900)), i === bad ? String(rint(15, 90)) : String(rint(1500, 3000))]);
    return MC({ q: 'Which parameter shows a convergence problem?', v: tbl(['Parameter', 'Rhat', 'Bulk_ESS', 'Tail_ESS'], rows), a: pars[bad], x: pars.filter((_, i) => i !== bad).concat(['None of them']),
      h: 'Look for R-hat above 1.01 and ESS below about 400 in total.', e: `${pars[bad]}: R-hat ${rows[bad][1]} and a tiny ESS. Do not report its estimate until the cause is fixed.` }); } },
  // F4 · count unconverged parameters
  { d: 1, f: () => { const r = Array.from({ length: 8 }, () => pick([1.000, 1.001, 1.004, 1.012, 1.020, 1.050])), k = r.filter(v => v > 1.01).length;
    return NUM({ q: 'R-hat of eight store-level elasticities, as printed. How many fail the common R-hat ≤ 1.01 rule?', v: code('round(rhat, 3)', `#> ${r.map(v => v.toFixed(3)).join(' ')}`), ans: k,
      h: 'Count values strictly above 1.01.', s: [SOL(`rhat <- c(${r.map(v => v.toFixed(3)).join(', ')})`, 'sum(rhat > 1.01)')], e: `<b>${k}</b>.` }); } },
  // F5 · pick the line
  { d: 1, f: () => RMC({ q: 'Which call returns a table with mean, sd, quantiles, R-hat, bulk ESS and tail ESS for every parameter?', a: 'posterior::summarise_draws(as_draws_df(fit))', x: ['posterior::subset_draws(as_draws_df(fit))', 'posterior::rhat(as_draws_df(fit)$b_price)', 'bayesplot::mcmc_trace(as_draws_df(fit))'],
      h: 'The <code>posterior</code> package handles draws from any sampler.', e: '<code>subset_draws</code> only selects draws, <code>rhat</code> returns a single diagnostic and <code>mcmc_trace</code> draws a plot.' }) },
  { d: 2, f: () => RMC({ q: 'Which bayesplot call draws rank histograms for <code>b_price</code>, overlaid by chain?', a: 'mcmc_rank_overlay(as_draws_array(fit), pars = "b_price")', x: ['mcmc_trace(as_draws_array(fit), pars = "b_price")', 'mcmc_hist_by_chain(as_draws_array(fit), pars = "b_price")', 'mcmc_intervals(as_draws_array(fit), pars = "b_price")'],
      h: 'Look for “rank” in the function name.', e: 'Rank plots show whether every chain covers the same range of ranks.' }) },
];

// ---------- Brown · 9.5 Pathologies: divergences, wild chains, non-identifiability ----------
const m9Brown = [
  cq(1, 'A divergent transition in HMC means…', 'The trajectory blew up where the curvature is high', ['Two chains converged to different posterior modes', 'The step size became too small to make progress', 'A proposal crossed a constraint such as σ < 0'],
    'The leapfrog integrator assumes the surface is smooth at the scale of one step.', 'Divergences flag regions the sampler skips, which biases the draws. Even a few deserve attention.'),
  cq(1, 'You fit a model with flat priors to 2 observations. The chains show huge spikes (±1,000s). Most direct fix?', 'Use weakly informative priors', ['Run 100 times more iterations', 'Raise adapt_delta to 0.99', 'Use flat priors on a wider range'],
    'With almost no data, what keeps the sampler from drifting to extreme values?', 'Flat priors leave vast flat regions with no gradient to guide the sampler. Even weak priors like Normal(0, 10) on a standardized scale tame the chain without dominating the data.'),
  cq(2, 'Model: y ~ Normal(a₁ + a₂, σ) with flat priors on a₁ and a₂. What do the chains for a₁ and a₂ show?', 'They wander, while their sum is estimated well', ['Both converge to half of the sample mean of y', 'They are precise, while their sum is poorly estimated', 'They diverge to ±∞ and the sampler stops'],
    'The data can only inform the sum.', 'High R-hat and low ESS for each, a precise sum. a₁ and a₂ are not identified: infinitely many pairs give the same likelihood. Priors on each make them identified; the posterior of the sum is unaffected.'),
  { d: 2, f: () => { const mu = pick([2, 5, -1]), tau = pick([.5, 1.5, 3]), z = pick([-1.2, .4, 1.8, -.3]), th = mu + tau * z;
    return NUM({ q: `Non-centered parameterization: θ = μ + τ z with z ~ Normal(0, 1). For μ = ${mu}, τ = ${tau}, z = ${z}, what is θ? Round to 2 decimals.`, ans: th, tol: .006, fa: f2(th),
      h: 'Scale z by τ and shift by μ.', s: [`${mu} + ${tau} × ${z}.`], e: `<b>${f2(th)}</b>. θ has the same distribution as with θ ~ Normal(μ, τ), but the sampler now works on z.` }); } },
  cq(2, 'Hierarchical models often produce a “funnel”: when the group sd τ is small, the group effects are squeezed near the mean. The standard fix is…', 'A non-centered parameterization', ['A centered parameterization', 'A flat prior on the group sd τ', 'A larger step size during warmup'],
    'The geometry is hard because θ’s scale depends on τ.', 'Sample z ~ Normal(0, 1) and set θ = μ + τ z. Non-centering removes that dependence, so one step size works everywhere. This is the usual cure for divergences in multilevel models.'),
  tq(2, 'If R-hat is 1.00, divergent transitions can be safely ignored.', false,
    'R-hat checks agreement between chains, not whether they visit every region.', 'False. All chains can agree while skipping the same high-curvature region. Divergences are a separate warning.'),
  { d: 1, f: () => { const N = pick([2000, 4000]), D = rint(1, 60), s = D / N;
    return NUM({ q: `After warmup, ${D} of ${N.toLocaleString('en-US')} transitions were divergent. What share is that? Round to 4 decimals.`, ans: s, tol: .00006, fa: fx(s, 4),
      h: 'Divergent / total.', s: [`${D} / ${N}.`], e: `<b>${fx(s, 4)}</b>. Small, but not zero: investigate before trusting the tails.` }); } },
  cq(3, 'Raising <code>adapt_delta</code> from 0.8 to 0.99 in Stan…', 'Forces smaller steps, removing some divergences', ['Forces larger steps, so sampling runs faster', 'Raises the acceptance rate by changing the prior', 'Doubles the number of chains run in parallel'],
    'adapt_delta is the target acceptance rate during adaptation.', 'A higher target forces smaller steps. If divergences persist, the geometry needs fixing (priors or reparameterization), not more tuning.'),
  cq(3, 'Gelman’s “folk theorem of statistical computing” says…', 'Computational problems often signal a problem with the model', ['Computational problems are usually fixed by more iterations', 'Computational problems mean the sampler needs retuning', 'Computational problems vanish once priors are made flat'],
    'Wild chains, divergences and non-identified parameters are symptoms.', 'Slow or failing samplers usually point to weak identification, bad priors or awkward geometry. Fix the model first, then the sampler settings.'),
];
const m9rBrown = [
  // F1 · complete: divergence share
  { d: 1, f: () => { const div = Array.from({ length: 20 }, () => Math.random() < .1 ? 1 : 0); div[3] = 1; const s = sum(div) / 20;
    return NUM({ q: 'Divergence flags (1 = divergent) from 20 post-warmup iterations of a hierarchical elasticity model. Complete and report the share of divergent transitions.', v: code(`div <- c(${div.join(', ')})`, '# TODO: share of divergent transitions', 'share'), ans: s, tol: .006, fa: f2(s),
      h: 'Average a 0/1 vector.', s: ['share <- ____(div)', SOL(`div <- c(${div.join(', ')})`, 'share <- mean(div)', 'share')], e: `<b>${f2(s)}</b>. Even a few divergences mean the sampler missed part of the posterior.` }); } },
  // F1 · complete: non-centered parameterization
  { d: 2, f: () => { const mu = -pick([1.2, 1.5, 1.8]), tau = pick([.2, .3, .5]), z = pick([-1.5, -1, .5, 1, 2]), e = mu + tau * z;
    return NUM({ q: 'Non-centered store elasticity. Complete the line that builds the store’s elasticity from the standardized effect z. Round to 2 decimals.', v: code(`mu  <- ${mu}     # average elasticity`, `tau <- ${tau}      # sd of store elasticities`, `z   <- ${z}       # standardized store effect`, '# TODO: store elasticity eps_store', 'round(eps_store, 2)'), ans: e, tol: .006, fa: f2(e),
      h: 'Shift and scale a standard Normal draw.', s: ['eps_store <- mu + ____', SOL(`mu <- ${mu}; tau <- ${tau}; z <- ${z}`, 'eps_store <- mu + tau * z', 'round(eps_store, 2)')], e: `<b>${f2(e)}</b>.` }); } },
  // F1 · complete: sum-to-zero ratings
  { d: 2, f: () => { const att = Array.from({ length: 5 }, () => rint(-5, 15) / 10), j = rint(1, 5), m = sum(att) / 5, a = att[j - 1] - m;
    return NUM({ q: 'Team attack ratings are not identified with an intercept. Complete the line that makes them sum to zero, then report team ' + j + '’s rating. Round to 2 decimals.', v: code(`att <- c(${att.join(', ')})`, '# TODO: center the ratings so they sum to zero', `round(att0[${j}], 2)`), ans: a, tol: .006, fa: f2(a),
      h: 'Subtract the same constant from every rating.', s: ['att0 <- att - ____', SOL(`att <- c(${att.join(', ')})`, 'att0 <- att - mean(att)', `round(att0[${j}], 2)`)], e: `<b>${f2(a)}</b>: read relative to an average team.` }); } },
  // F2 · non-identified pair
  { d: 3, f: () => { const S = pick([1.2, 1.5, .8]), a1 = [-.4, .3, 1.1, 2, -1.2, .6], nz = [.02, -.01, .03, -.02, .01, -.03], a2 = a1.map((v, i) => +(S - v + nz[i]).toFixed(2)), su = a1.map((v, i) => v + a2[i]), s1 = Math.sqrt(sdv(a1)), ss = Math.sqrt(sdv(su));
    return NUM({ q: `In a marketing mix model, TV and radio always run together. Six posterior draws: β<sub>TV</sub> = ${a1.join(', ')}; β<sub>radio</sub> = ${a2.join(', ')}. Write the code for the posterior sd of β<sub>TV</sub> + β<sub>radio</sub>. Round to 3 decimals.`, ans: ss, tol: .0006, fa: f3(ss),
      h: 'Sum draw by draw, then take the sd.', s: [`sd(β_TV) alone is ${f3(s1)}.`, SOL(`tv <- c(${a1.join(', ')})`, `radio <- c(${a2.join(', ')})`, 'round(sd(tv + radio), 3)')], e: `<b>${f3(ss)}</b>, far below the ${f3(s1)} of each coefficient: only the sum is identified.` }); } },
  // F2 · ABC accept count
  { d: 1, f: () => { const o = x9abc();
    return NUM({ q: `ABC for a team that won ${o.obs} of 15 games, tolerance ${o.tol}. Simulated wins for 8 prior draws: ${o.sim.join(', ')}. Write the code that counts the accepted draws.`, ans: o.k,
      h: 'Accept when |simulated − observed| ≤ tolerance.', s: [SOL(`sim <- c(${o.sim.join(', ')})`, `sum(abs(sim - ${o.obs}) <= ${o.tol})`)], e: `<b>${o.k}</b>.` }); } },
  // F1 · complete: ABC posterior mean
  { d: 3, f: () => { const o = x9abc();
    return NUM({ q: 'ABC rejection for a team’s win probability. Complete the selection of accepted prior draws and report the ABC posterior mean. Round to 2 decimals.', v: code(`p   <- c(${o.p.join(', ')})    # prior draws`, `sim <- c(${o.sim.join(', ')})    # simulated wins in 15 games`, `obs <- ${o.obs}; tol <- ${o.tol}`, '# TODO: kept = prior draws whose simulation is within tol of obs', 'round(mean(kept), 2)'), ans: o.m, tol: .006, fa: f2(o.m),
      h: 'Index p with a logical condition on sim.', s: ['kept <- p[____]', SOL(`p <- c(${o.p.join(', ')})`, `sim <- c(${o.sim.join(', ')})`, `obs <- ${o.obs}; tol <- ${o.tol}`, 'kept <- p[abs(sim - obs) <= tol]', 'round(mean(kept), 2)')], e: `<b>${f2(o.m)}</b>.` }); } },
  // F3 · find the bug: strict inequality drops boundary draws
  { d: 3, f: () => { let o, wrongK; do { o = x9abc(); wrongK = o.sim.filter(s => Math.abs(s - o.obs) < o.tol).length; } while (wrongK === 0 || wrongK === o.k);
    const wrong = sum(o.p.filter((_, i) => Math.abs(o.sim[i] - o.obs) < o.tol)) / wrongK;
    if (Math.abs(wrong - o.m) < .006) return m9rBrown[6].f();
    return NUM({ q: `ABC with tolerance “within ${o.tol} win${o.tol > 1 ? 's' : ''}” (distance ≤ ${o.tol}). This code printed the wrong posterior mean. What is the correct value? Round to 2 decimals.`, v: code(`p   <- c(${o.p.join(', ')})`, `sim <- c(${o.sim.join(', ')})`, `obs <- ${o.obs}; tol <- ${o.tol}`, 'round(mean(p[abs(sim - obs) < tol]), 2)', `#> [1] ${f2(wrong)}`), ans: o.m, tol: .006, fa: f2(o.m),
      h: 'Should a simulation exactly tol away be kept?', s: ['The comparison drops the boundary draws.', SOL(`p <- c(${o.p.join(', ')})`, `sim <- c(${o.sim.join(', ')})`, `obs <- ${o.obs}; tol <- ${o.tol}`, 'round(mean(p[abs(sim - obs) <= tol]), 2)')], e: `<b>${f2(o.m)}</b>.` }); } },
  // F5 · pick the line
  { d: 1, f: () => RMC({ q: 'Which brms call asks for a smaller step size to remove a few divergences?', a: 'brm(..., control = list(adapt_delta = 0.99))', x: ['brm(..., control = list(max_treedepth = 15))', 'brm(..., warmup = 50, iter = 2000)', 'brm(..., control = list(adapt_delta = 0.5))'],
      h: 'A higher target acceptance rate means smaller steps.', e: 'Default is 0.8. Lowering it makes steps larger and divergences more likely; max_treedepth allows longer trajectories but does not shrink steps.' }) },
  { d: 2, f: () => RMC({ q: 'Which Stan fragment is the non-centered version of <code>theta ~ normal(mu, tau);</code>?', a: 'parameters { vector[J] z; } transformed parameters { vector[J] theta = mu + tau * z; } model { z ~ std_normal(); }',
      x: ['parameters { vector[J] z; } transformed parameters { vector[J] theta = mu + z; } model { z ~ normal(0, tau); }', 'parameters { vector[J] z; } transformed parameters { vector[J] theta = mu + tau * z; } model { theta ~ std_normal(); }', 'parameters { vector[J] theta; } transformed parameters { vector[J] z = (theta - mu) / tau; } model { z ~ std_normal(); }'],
      h: 'Sample a standard Normal and build θ from it.', e: 'z must have a std_normal prior and theta = mu + tau * z.' }) },
  { d: 2, f: () => RMC({ q: 'Baseline weekly demand α (log scale) has a flat prior and only two weeks of data; the chains drift to absurd values. Units are around 50 per week. Which Stan line fixes it?', a: 'alpha ~ normal(log(50), 1);',
      x: ['alpha ~ uniform(-1e6, 1e6);', 'alpha ~ normal(50, 1000);', 'alpha ~ normal(log(50), 0.001);'],
      h: 'A weakly informative prior on the scale of the parameter.', e: 'log(50) is the right center on the log scale; sd 1 rules out absurd values without pinning α. The others are flat, on the wrong scale, or so tight the data cannot move them.' }) },
];

// ---------- stripe challenges ----------
const BOSS9 = {
  white: () => { const [s, t] = pick([[2, 1], [6, 3], [9, 3], [8, 2], [10, 5]]), k = pick([2, 4, 5, 10]), rt = s / t;
    return { ref: 'Inspired by practice problem 9H5 (a Metropolis sampler with a new target)', parts: [
      MC({ q: `A target over states 1–10 now has weight p̃(k) = k² instead of k.<br><br>(a) What must change in the Metropolis code?`, a: 'Only the weight vector: w <- (1:10)^2', x: ['The proposal must become asymmetric', 'Nothing: the chain does not depend on the weights', 'Weights must be normalized to sum to 1 first'], h: '', e: 'The algorithm only uses ratios of p̃.' }),
      MC({ q: `(b) Same target p̃(k) = k². In a long run, how many times more often is state ${s} visited than state ${t}?`, a: String(rt * rt), x: [String(rt), String(s * s - t * t), String(rt ** 3)], h: '', s: [], e: `<b>${rt * rt}</b>: (${s}/${t})². Visit frequencies follow the target weights.` }),
      NUM({ q: `(c) The chain is at state ${k} and proposes ${k - 1}. Acceptance probability? Round to 2 decimals.`, ans: (k - 1) ** 2 / k ** 2, tol: .006, fa: f2((k - 1) ** 2 / k ** 2), h: '', s: [], e: `(${k - 1}/${k})² = <b>${f2((k - 1) ** 2 / k ** 2)}</b>.` })] }; },
  yellow: () => { const r = pick([.6, .8]), x = pick([2, 4]), xp = x * .75;
    return { ref: 'Inspired by practice problem 9E1 (requirements of the simple Metropolis algorithm)', parts: [
      MC({ q: '(a) The simple Metropolis acceptance ratio p̃(θ′)/p̃(θ) is valid only when the proposal is…', a: 'Symmetric in θ and θ′', x: ['Gaussian with a fixed sd', 'Independent of the current θ', 'Centered at the posterior mode'], h: '', e: 'q(θ′ | θ) = q(θ | θ′). Any symmetric proposal works, Gaussian or not; otherwise add the Hastings correction.' }),
      NUM({ q: `(b) Log-scale proposal for a positive parameter: θ = ${x}, θ′ = ${xp}, p̃(θ′)/p̃(θ) = ${r}. Acceptance probability with the correction θ′/θ? Round to 2 decimals.`, ans: Math.min(1, r * xp / x), tol: .006, fa: f2(Math.min(1, r * xp / x)), h: '', s: [], e: `<b>${f2(Math.min(1, r * xp / x))}</b>.` }),
      MC({ q: '(c) Acceptance rate 0.98 on a one-parameter posterior. Best move?', a: 'Increase the step size', x: ['Decrease the step size', 'Keep it: higher acceptance is always better', 'Switch off the Hastings correction'], h: '', e: 'Aim for roughly 0.44 in one dimension.' })] }; },
  orange: () => { const n = 20, k = rint(5, 15), D = pick([100, 400]);
    return { ref: 'Inspired by practice problem 9E2 (how Gibbs sampling gains efficiency, and its limits)', parts: [
      NUM({ q: `(a) Prior Beta(1, 1), ${k} successes in ${n} trials. Mean of the Gibbs conditional for p? Round to 3 decimals.`, ans: (1 + k) / (2 + n), tol: .0006, fa: f3((1 + k) / (2 + n)), h: '', s: [], e: `<b>${f3((1 + k) / (2 + n))}</b>.` }),
      MC({ q: '(b) You replace the Beta prior with a Normal prior on logit(p). Can you still use plain Gibbs?', a: 'No: the conditional has no standard form', x: ['Yes: any prior works with plain Gibbs', 'Yes: the full conditional is still a Beta', 'No: p becomes a discrete parameter'], h: '', e: 'Conjugacy is what made the draw exact.' }),
      NUM({ q: `(c) A ${D}-parameter standard Normal posterior. Typical distance of a draw from the mode?`, ans: Math.sqrt(D), tol: .3, fa: String(Math.sqrt(D)), h: '', s: [], e: `<b>${Math.sqrt(D)}</b>.` })] }; },
  green: () => { const o = m9leap();
    return { ref: 'Inspired by practice problems 9E3 and 9H7 (HMC by hand)', parts: [
      MC({ q: '(a) Which parameter type can HMC <b>not</b> sample directly?', a: 'Discrete parameters', x: ['Positive parameters', 'Correlated parameters', 'Parameters with Normal priors'], h: '', e: 'No gradient, no HMC. Marginalize them out.' }),
      c9_leapQ(o, '(b) U(θ) = θ²/2. ', true),
      (() => { const P = Math.abs(o.p), a = Math.abs(o.p1) < P ? `Smaller than ${P}` : `Larger than ${P}`;
        return MC({ q: `(c) Same step, finished with the second momentum half-step. Compared with its size at the start (|p| = ${P}), the size of the momentum at the end is…`, a, x: [Math.abs(o.p1) < P ? `Larger than ${P}` : `Smaller than ${P}`, `Still exactly ${P}`], h: '', s: [],
          e: `<b>${a}</b>: p goes from ${o.p} to ${f3(o.p1)}. H = U + K stays nearly constant, so when |θ| grows (U up) the momentum shrinks, and when |θ| falls it grows.` }); })()] }; },
  blue: () => { const c = 4, I = pick([2000, 3000]), K = rint(2, 5);
    return { ref: 'Inspired by practice problem 9M3 (how much warmup is enough)', parts: [
      NUM({ q: `(a) ${c} chains, ${I} iterations each, warmup = 500. Draws kept?`, ans: c * (I - 500), h: '', s: [], e: `<b>${(c * (I - 500)).toLocaleString('en-US')}</b>.` }),
      MC({ q: '(b) You cut warmup from 1,000 to 50 iterations. Most likely result?', a: 'Worse adaptation, so lower ESS and more warnings', x: ['Identical results, only obtained much faster', 'A different prior is used during the sampling', 'More divergences, but a higher ESS overall'], h: '', e: 'Warmup is when the sampler learns the geometry: expect lower ESS, divergences or bad R-hat.' }),
      NUM({ q: `(c) Stan parameters block: real a; vector[${K}] b; real<lower=0> sigma;. How many parameters are sampled?`, ans: K + 2, h: '', s: [], e: `<b>${K + 2}</b>.` })] }; },
  purple: () => { const o = m9rhat(), N = 2000, rho = pick([.6, .5]);
    return { ref: 'Inspired by practice problems 9E4–9E7 (ESS, R-hat, trace and rank plots)', parts: [
      NUM({ q: `(a) ${N} draws, lag-1 autocorrelation ${rho}. AR(1) ESS = N(1 − ρ)/(1 + ρ)? Round to the nearest whole number.`, ans: N * (1 - rho) / (1 + rho), tol: 1, fa: String(Math.round(N * (1 - rho) / (1 + rho))), h: '', s: [], e: `<b>${Math.round(N * (1 - rho) / (1 + rho))}</b>.` }),
      c9_rhatQ(o, '(b) ', true),
      MC({ q: '(c) In a rank plot, one chain’s histogram is piled up on high ranks. That chain…', a: 'Is sampling a different region', x: ['Is mixing better than the others', 'Has the highest ESS of the four', 'Is fine: rank plots are noisy'], h: '', e: 'Converged chains give flat, overlapping rank histograms.' })] }; },
  brown: () => { const N = 4000, D = rint(5, 40), mu = pick([1, 3]), tau = pick([.2, 2]), z = pick([-1.5, .7]);
    return { ref: 'Inspired by practice problems 9M1 and 9H1 (priors that tame or fail to tame a chain)', parts: [
      MC({ q: '(a) A prior is Cauchy(0, 1) and there is no likelihood. Trace of the draws?', a: 'Mostly near 0, with rare enormous excursions', x: ['A tight band around 0, like a Normal would give', 'A slow drift that never comes back toward 0', 'Long flat runs at a few repeated values'], h: '', e: 'The Cauchy has thick tails and no finite mean. That is not a sampler failure.' }),
      NUM({ q: `(b) ${D} divergent transitions out of ${N}. Share? Round to 4 decimals.`, ans: D / N, tol: .00006, fa: fx(D / N, 4), h: '', s: [], e: `<b>${fx(D / N, 4)}</b>.` }),
      NUM({ q: `(c) Non-centered: μ = ${mu}, τ = ${tau}, z = ${z}. θ? Round to 2 decimals.`, ans: mu + tau * z, tol: .006, fa: f2(mu + tau * z), h: '', s: [], e: `<b>${f2(mu + tau * z)}</b>.` })] }; },
};

// ---------- lessons ----------
const m9visits = () => { const w = Array.from({ length: 10 }, (_, i) => i + 1), c = Array(10).fill(0); let cur = 10;
  for (let i = 0; i < 20000; i++) { const j = cur + (Math.random() < .5 ? -1 : 1); if (j >= 1 && j <= 10 && Math.random() < w[j - 1] / w[cur - 1]) cur = j; c[cur - 1]++; }
  return c.map(v => +(v / 20000).toFixed(2)); };
const CH9_LESSONS = {
white: `
${kt([['MCMC', 'Markov chain Monte Carlo: draws from the posterior via a Markov chain', 'only needs likelihood × prior'], ['Target', 'The distribution you want to sample (the posterior)', 'known up to a constant: p̃(θ)'], ['Proposal', 'A candidate next value', 'θ′ = θ + random step'], ['Acceptance probability', 'Chance of moving to the proposal', 'α = min(1, p̃(θ′) / p̃(θ))'], ['Stationary distribution', 'Where the chain spends its time in the long run', 'equals the target']])}
<div class="eq">α = min(1, p̃(θ′) / p̃(θ))</div>
<p class="terms">θ = current value · θ′ = proposed value · p̃ = unnormalized posterior (likelihood × prior) · α = probability of accepting θ′</p>
<p>Ten states with weight p̃(k) = k. A Metropolis chain of 20,000 steps, simulated now, moving ±1 at each step:</p>
${bars(Array.from({ length: 10 }, (_, i) => String(i + 1)), m9visits(), 9)}
<p class="terms">Bars: share of iterations in each state · target: k / 55, from 0.02 (state 1) to 0.18 (state 10)</p>
<p>The chain never computes the total 55. It only compares two weights at a time, and a rejected proposal records the current state again. That is enough for visit frequencies to match the target.</p>`,
yellow: `
${kt([['Step size', 'Proposal sd of a random-walk sampler', 'the main tuning knob'], ['Acceptance rate', 'Share of proposals accepted', '≈ 0.44 (1 parameter) to ≈ 0.23 (many)'], ['Autocorrelation', 'Correlation between draws k steps apart', 'high → fewer effective draws'], ['Metropolis–Hastings', 'Metropolis with an asymmetric proposal', 'adds the Hastings correction'], ['Detailed balance', 'Flow θ → θ′ equals flow θ′ → θ', 'guarantees the right target']])}
<div class="eq">α = min(1, [p̃(θ′) q(θ | θ′)] / [p̃(θ) q(θ′ | θ)])</div>
<p class="terms">q(θ′ | θ) = density of proposing θ′ from θ · q(θ | θ′) = density of the reverse move · with a symmetric q the two cancel</p>
${panels([['Step too small', m9trace([M9TR.small()], { label: 'slowly wandering trace' })], ['Well tuned', m9trace([M9TR.good()], { label: 'stationary noisy trace' })], ['Step too large', m9trace([M9TR.big()], { label: 'trace with long flat runs' })]])}
<p>Same target, three step sizes. Too small: nearly every proposal is accepted, but the chain drifts slowly. Too large: most proposals are rejected, so the value repeats in flat runs. Well tuned: stationary noise, which is what you want.</p>`,
orange: `
${kt([['Gibbs sampling', 'Update one parameter at a time from its full conditional', 'never rejects'], ['Full conditional', 'Distribution of one parameter given all others and the data', 'p(θ<sub>j</sub> | θ<sub>−j</sub>, y)'], ['Conjugate prior', 'Prior whose posterior has the same family', 'Beta–Binomial, Normal–Normal, Gamma–Poisson'], ['Typical set', 'Where the probability mass actually is', 'a thin shell, far from the mode in high dimensions'], ['Concentration of measure', 'In D dimensions, draws sit ≈ √D from the mode', 'the mode is atypical']])}
<div class="eq">μ | σ, y ~ Normal( (m₀/s₀² + n ȳ/σ²) / P , √(1/P) ),&nbsp;&nbsp; P = 1/s₀² + n/σ²</div>
<p class="terms">μ = mean being updated · σ = data sd (held fixed in this step) · m₀, s₀ = prior mean and sd · n = observations · ȳ = sample mean · P = posterior precision</p>
${tbl(['Dimensions D', 'Typical distance from the mode'], [['1', '≈ 1'], ['10', '≈ 3.2'], ['100', '≈ 10'], ['1,000', '≈ 31.6']])}
<p>Gibbs is efficient when every conditional is conjugate, but slow with correlated parameters and limited to convenient priors. In high dimensions random proposals leave the thin typical set, which is why modern samplers use gradients.</p>`,
green: `
${kt([['HMC', 'Hamiltonian Monte Carlo: simulate a frictionless particle on −log posterior', 'distant proposals, high acceptance'], ['Potential energy', 'U(θ) = −log p̃(θ)', 'valleys = high density'], ['Momentum, kinetic energy', 'Random push p ~ Normal(0, 1), K = p²/2', 'redrawn every iteration'], ['Leapfrog integrator', 'Discrete simulation of the trajectory', 'step size ε, L steps'], ['NUTS', 'No-U-Turn Sampler', 'chooses L automatically'], ['Energy error', 'H<sub>end</sub> − H<sub>start</sub>', 'only source of rejection']])}
<div class="eq">H(θ, p) = U(θ) + K(p)&nbsp;&nbsp;·&nbsp;&nbsp;p ← p − (ε/2) ∇U(θ);&nbsp; θ ← θ + ε p;&nbsp; p ← p − (ε/2) ∇U(θ)</div>
<p class="terms">θ = position (parameters) · p = momentum · U = potential energy · K = kinetic energy · H = total energy · ε = step size · ∇U = gradient of U</p>
${xyPlot({ xr: [-3, 3], yr: [0, 4.5], xt: [-2, 0, 2], yt: [2, 4], fns: [{ f: x => x * x / 2 }], xl: 'θ', yl: 'U(θ)', w: 260, h: 150, label: 'potential energy bowl for a standard Normal target' })}
<p>For a Normal target U is a bowl. The particle rolls through the bottom (high density) and slows down on the walls (tails). Accept with probability min(1, e<sup>H<sub>start</sub> − H<sub>end</sub></sup>), which is close to 1 when ε is small enough.</p>`,
blue: `
${kt([['Stan', 'Probabilistic programming language with NUTS', 'interfaces: cmdstanr, rstan, CmdStanPy'], ['brms, rstanarm', 'R formula interfaces that write Stan for you', 'brm(y ~ x, data = d)'], ['Program blocks', 'data, parameters, model (+ transformed…, generated quantities)', 'declare, then state probabilities'], ['Warmup', 'Adaptation phase; draws discarded', 'default: half of iter'], ['Chains', 'Independent runs from different starts', 'default: 4'], ['Thinning', 'Keep every t-th draw', 'rarely useful with HMC']])}
<div class="eq">draws kept = chains × (iter − warmup) / thin</div>
<p class="terms">chains = independent runs · iter = iterations per chain · warmup = adaptation iterations per chain · thin = keep every thin-th draw</p>
${code('data       { int N; vector[N] price; vector[N] sales; }', 'parameters { real a; real b; real<lower=0> sigma; }', 'model {', '  a ~ normal(0, 1); b ~ normal(0, 0.5); sigma ~ exponential(1);', '  sales ~ normal(a + b * price, sigma);', '}')}
<p>The same model in brms: <code>brm(sales ~ price, data = d, prior = c(prior(normal(0, 0.5), class = b), prior(exponential(1), class = sigma)))</code>. The first call compiles C++, so it is slow; sampling itself is fast.</p>`,
purple: `
${kt([['Trace plot', 'Draws over iterations, one line per chain', 'want: overlapping, stationary noise'], ['Rank plot', 'Histogram of each chain’s ranks among all draws', 'want: flat, overlapping bars'], ['R-hat', 'Between- vs within-chain variance', 'flag if > 1.01'], ['Bulk ESS', 'Effective draws for means and medians', '≥ ~100 per chain'], ['Tail ESS', 'Effective draws for interval limits', '≥ ~100 per chain'], ['MCSE', 'Monte Carlo standard error', 'sd / √ESS']])}
<div class="eq">R̂ = √[ ((n − 1)/n · W + B/n) / W ]&nbsp;&nbsp;·&nbsp;&nbsp;ESS ≈ N / (1 + 2 Σ<sub>k</sub> ρ<sub>k</sub>)</div>
<p class="terms">n = draws per chain · W = mean within-chain variance · B/n = variance of the chain means · N = total draws · ρ<sub>k</sub> = autocorrelation at lag k</p>
${panels([['Converged (R̂ ≈ 1.00)', m9trace([m9ar(120, .2, 1), m9ar(120, .2, 1), m9ar(120, .2, 1)], { label: 'three overlapping chains' })], ['Not converged (R̂ ≫ 1)', m9trace([m9ar(120, .3, .5, -1.6), m9ar(120, .3, .5, 1.6), m9ar(120, .3, .5, 0)], { label: 'three chains at different levels' })]])}
<p>Check diagnostics for every parameter before reading any estimate. Report the MCSE when precision of a number matters.</p>`,
brown: `
${kt([['Divergent transition', 'Trajectory blew up in high curvature', 'biased draws; never ignore'], ['Funnel', 'Group effects squeezed when their sd is small', 'classic in multilevel models'], ['Non-centered parameterization', 'θ = μ + τ z, z ~ Normal(0, 1)', 'cures most funnels'], ['Weakly informative prior', 'Rules out absurd values, lets the data speak', 'Normal(0, 1) on standardized scales'], ['Non-identifiability', 'Different parameter values give the same likelihood', 'e.g. only a₁ + a₂ is informed'], ['adapt_delta', 'Target acceptance during warmup', 'raise to 0.95–0.99 → smaller steps']])}
<div class="eq">θ = μ + τ z,&nbsp;&nbsp; z ~ Normal(0, 1)</div>
<p class="terms">θ = group effect · μ = population mean · τ = population sd · z = standardized group effect</p>
${panels([['Flat priors, 2 observations', m9trace([m9wild(120)], { ax: true, label: 'wild chain with huge spikes' })], ['Weakly informative priors', m9trace([m9ar(120, .2, 1)], { ax: true, label: 'tamed chain' })]])}
<p>Folk theorem of statistical computing: when the sampler struggles, look at the model first. Most problems come from flat priors, unidentified parameters or awkward geometry.</p>`,
black: `<p>The grading mixes every belt of this module, with and without R.</p><ul><li>10 questions at Level 2 and 3.</li><li>No hints.</li><li>8 correct earns the black belt, and every belt you have not earned yet.</li></ul>
<p><b>Same idea, other names.</b> A sampler that moves between discrete states with min(1, ratio) is the Metropolis algorithm. A “wild” chain is an unconverged chain, usually from flat priors. n_eff = effective sample size (ESS), now split into bulk and tail ESS. A “trank plot” is a rank plot (bayesplot: <code>mcmc_rank_overlay</code>). Easy-to-use HMC interfaces include brms, rstanarm, cmdstanr, PyMC and NumPyro, all running NUTS. Burn-in ≈ warmup, although warmup in Stan also adapts the sampler.</p>`
};

const CH9_BELTS = [
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#C9CDCB', section: '9.1 The Metropolis algorithm', skill: 'Metropolis sampling', blurb: 'Propose, compare, accept or stay.', gens: m9White, rgens: m9rWhite, boss: BOSS9.white, rnote: ['w <- 1:10; cur <- 10; x <- numeric(1e4)', 'for (i in seq_along(x)) {', '  prop <- cur + sample(c(-1, 1), 1)', '  if (prop %in% 1:10 && runif(1) < w[prop] / w[cur]) cur <- prop', '  x[i] <- cur', '}', 'table(x) / length(x)            # ≈ w / sum(w)'] },
  { id: 'yellow', name: 'Yellow', color: '#F5C842', edge: '#C99A12', section: '9.2 Metropolis algorithms', skill: 'Proposal tuning and Metropolis–Hastings', blurb: 'Step size, acceptance, Hastings correction.', gens: m9Yellow, rgens: m9rYellow, boss: BOSS9.yellow, rnote: ['prop <- cur + rnorm(1, 0, step)', 'if (log(runif(1)) < lp(prop) - lp(cur)) cur <- prop', '# asymmetric proposal: add log q(cur | prop) - log q(prop | cur)', 'mean(diff(x) != 0)              # acceptance rate'] },
  { id: 'orange', name: 'Orange', color: '#F28C38', edge: '#C2620F', section: '9.2 Metropolis algorithms', skill: 'Gibbs sampling and high dimensions', blurb: 'Full conditionals and the typical set.', gens: m9Orange, rgens: m9rOrange, boss: BOSS9.orange, rnote: ['p  <- rbeta(1, a + k, b + n - k)               # Beta-Binomial conditional', 'prec <- 1/s0^2 + n/sigma^2', 'mu <- rnorm(1, (m0/s0^2 + n*ybar/sigma^2) / prec, sqrt(1/prec))', 'x <- matrix(rnorm(1e4 * 100), ncol = 100); mean(sqrt(rowSums(x^2)))   # ≈ 10'] },
  { id: 'green', name: 'Green', color: '#2E9E61', edge: '#1F7A4D', section: '9.3 Hamiltonian Monte Carlo', skill: 'Hamiltonian Monte Carlo', blurb: 'Gradients, leapfrog steps, NUTS.', gens: m9Green, rgens: m9rGreen, boss: BOSS9.green, rnote: ['U <- function(q) -log_post(q); grad_U <- function(q) -grad_log_post(q)', 'p <- rnorm(1); H0 <- U(q) + p^2 / 2', 'for (l in 1:L) { p <- p - eps/2 * grad_U(q); q <- q + eps * p; p <- p - eps/2 * grad_U(q) }', 'if (runif(1) < exp(H0 - (U(q) + p^2 / 2))) cur <- q'] },
  { id: 'blue', name: 'Blue', color: '#3B82F6', edge: '#2563C9', section: '9.4 Fitting models with HMC software', skill: 'Fitting models with Stan and brms', blurb: 'Blocks, chains, warmup, draws.', gens: m9Blue, rgens: m9rBlue, boss: BOSS9.blue, rnote: ['fit <- brm(sales ~ price, data = d, chains = 4, cores = 4,', '           iter = 2000, warmup = 1000,', '           prior = c(prior(normal(0, 0.5), class = b), prior(exponential(1), class = sigma)))', 'draws <- as_draws_df(fit)          # 4,000 rows'] },
  { id: 'purple', name: 'Purple', color: '#8B5CF6', edge: '#6B3FD6', section: '9.5 Convergence diagnostics and troubleshooting', skill: 'Convergence diagnostics', blurb: 'Trace and rank plots, R-hat, ESS.', gens: m9Purple, rgens: m9rPurple, boss: BOSS9.purple, rnote: ['summary(fit)                        # Rhat, Bulk_ESS, Tail_ESS', 'posterior::summarise_draws(as_draws_df(fit))', 'bayesplot::mcmc_trace(as_draws_array(fit))', 'bayesplot::mcmc_rank_overlay(as_draws_array(fit))'] },
  { id: 'brown', name: 'Brown', color: '#8A5A34', edge: '#64401F', section: '9.5 Convergence diagnostics and troubleshooting', skill: 'Divergences, wild chains, identifiability', blurb: 'When the sampler signals a model problem.', gens: m9Brown, rgens: m9rBrown, boss: BOSS9.brown, rnote: ['np <- nuts_params(fit); sum(subset(np, Parameter == "divergent__")$Value)', 'fit2 <- update(fit, control = list(adapt_delta = 0.99))', '# non-centered: z ~ std_normal(); theta = mu + tau * z;', 'prior(normal(0, 1), class = Intercept)    # weakly informative'] },
  { id: 'black', name: 'Black', color: '#1C1F24', edge: '#000000', section: 'Module exam', skill: 'Grading', blurb: '10 mixed questions. Pass with 8.', gens: [], rgens: [], exam: true },
];

// ---------- Module 9 · context exercises (Bayesian sports models: ABC, MCMC, Stan tuning; pricing) ----------
const x9H = [.2, .25, .3, .4, .5, .6];
const x9pair = () => { const hc = pick(x9H); let hp; do { hp = pick(x9H.concat([.1, .15, .45])); } while (hp === hc); return { hc, hp, a: Math.min(1, hp / hc) }; };
// ABC rejection: prior draws of a win probability, simulated wins out of 15
const x9abc = () => { const obs = rint(7, 10), tol = pick([1, 2]), p = [], sim = [];
  for (let i = 0; i < 8; i++) { const pi = rint(25, 80) / 100; p.push(pi); sim.push(Math.max(0, Math.min(15, Math.round(15 * pi + rint(-2, 2))))); }
  let acc = p.filter((_, i) => Math.abs(sim[i] - obs) <= tol);
  if (!acc.length) { sim[0] = obs; acc = p.filter((_, i) => Math.abs(sim[i] - obs) <= tol); }
  return { obs, tol, p, sim, acc, k: acc.length, m: sum(acc) / acc.length }; };
const x9chains = shifted => { const s = [0, 1, 2, 3].map(() => m9ar(120, .15, 1)); if (shifted) s[rint(0, 3)] = s[0].map(v => v + 4); return s; };

// ---------- White · Metropolis sampling + ABC ----------
addCtx(CH9_BELTS, 'white', [
  { d: 1, f: () => { const o = x9pair();
    return NUM({ q: `A Metropolis chain samples a hockey team’s scoring rate λ (goals per game). The unnormalized posterior height is ${o.hc} at the current λ and ${o.hp} at the proposed λ. What is the probability of accepting the proposal? Round to 2 decimals.`, ans: o.a, tol: .006, fa: f2(o.a),
      h: 'Acceptance probability = min(1, height at proposal / height at current).', s: [`${o.hp} / ${o.hc} = ${fr(o.hp / o.hc, 3)}.`], e: `<b>${f2(o.a)}</b>. ${o.hp > o.hc ? 'Uphill moves are always accepted.' : 'Downhill moves are accepted only sometimes, which lets the chain explore the tails.'}` }); } },
  { d: 2, f: () => { const o = x9abc();
    return NUM({ q: `ABC for a team that won ${o.obs} of 15 games. Each draw takes p from the prior, simulates 15 games and is kept if |simulated wins − ${o.obs}| ≤ ${o.tol}.<br>p: ${o.p.join(', ')}<br>simulated wins: ${o.sim.join(', ')}<br>How many draws are accepted?`, ans: o.k,
      h: 'Compare each simulated count with the observed one.', s: [`Accepted p: ${o.acc.join(', ')}.`], e: `<b>${o.k}</b>. The accepted p values approximate the posterior, without ever writing down the likelihood.` }); } },
  cq(2, 'Approximate Bayesian Computation (ABC) is useful for a sports model when…', 'You can simulate games but cannot write the likelihood',
    ['You have no prior and want a purely frequentist estimate instead', 'The posterior is a known Beta distribution with an exact formula', 'The data are too large to fit in memory on a single machine'],
    'ABC replaces the likelihood with simulation.', 'ABC draws parameters from the prior, simulates data and keeps draws whose simulations are close to the observed data. It only needs a simulator.'),
], []);

// ---------- Yellow · proposal tuning and acceptance rate ----------
addCtx(CH9_BELTS, 'yellow', [
  cq(1, 'A Metropolis chain for a player’s free-throw percentage accepts 98% of its proposals. What does that signal?', 'The steps are tiny, so the chain moves slowly',
    ['The chain has converged and can be stopped now', 'The steps are huge, so the chain rarely moves', 'The posterior is flat over the whole interval'],
    'What kind of proposal is almost always accepted?', 'Proposals very close to the current value have almost the same height, so they are accepted, but the chain crawls. Increase the step size.'),
  { d: 2, f: () => { const r = pick([.5, .6, .8, 1.2]), q1 = pick([.2, .4, .5]), q2 = pick([.25, .4, .5, .8]), h = r * q2 / q1, a = Math.min(1, h);
    return NUM({ q: `Metropolis–Hastings for a conversion rate with an asymmetric proposal. Posterior ratio post(new) / post(old) = ${r}; proposal densities q(old | new) = ${q2}, q(new | old) = ${q1}. What is the acceptance probability? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Hastings ratio = [post(new) / post(old)] × [q(old | new) / q(new | old)].', s: [`${r} × ${q2} / ${q1} = ${fr(h, 3)}.`], e: `<b>${f2(a)}</b>, capped at 1. The correction removes the bias of proposing some moves more often than their reverse.` }); } },
  { d: 3, f: () => { const ad = pick([.8, .9]);
    return MC({ q: `Stan reports divergent transitions in an NBA team-ratings model run with adapt_delta = ${ad}. What does raising adapt_delta to 0.99 do?`, a: 'Targets a higher acceptance rate with smaller steps',
      x: ['Doubles the number of iterations after warmup', 'Allows longer trajectories in each iteration of NUTS', 'Runs the chains in parallel on more cores'],
      h: 'adapt_delta is the target acceptance rate used to tune the step size.', e: 'A higher target forces a smaller step size, which follows curved posteriors more carefully. It costs speed and may not fix a badly parameterized model.' }); } },
], []);

// ---------- Orange · Gibbs sampling and high dimensions ----------
addCtx(CH9_BELTS, 'orange', [
  cq(1, 'Why is Gibbs sampling convenient for a Beta-Binomial model of a team’s win probability?', 'Each draw comes from a known Beta, so none is rejected',
    ['It needs no prior distribution, since the data dominate', 'It accepts about half of the proposals by its design', 'It works best when the parameters are strongly correlated'],
    'Conjugate prior + likelihood → known posterior family.', 'With p ~ Beta(a, b) and W wins in N games, p | W ~ Beta(a + W, b + N − W). Gibbs draws from it directly, with no rejections.'),
  { d: 2, f: () => { const a = pick([1, 2, 5, 10]), b = pick([1, 2, 5, 10]), N = pick([10, 12, 20]), W = rint(3, N - 3), m = (a + W) / (a + b + N);
    return NUM({ q: `Prior p ~ Beta(${a}, ${b}) for a team’s win probability, and the team won ${W} of ${N} games. What is the mean of the full conditional Beta(a + W, b + N − W)? Round to 2 decimals.`, ans: m, tol: .006, fa: f2(m),
      h: 'Mean of Beta(α, β) is α / (α + β).', s: [`α = ${a + W}, β = ${b + N - W}.`, `${a + W} / ${a + b + N}.`], e: `<b>${f2(m)}</b>. a and b act like prior wins and losses (here ${a} and ${b}).` }); } },
  cq(3, 'A player-rating model has 450 parameters, one per player. Why does random-walk Metropolis struggle?', 'Most random proposals land outside the high-mass region',
    ['There are too few parameters for the chain to explore well', 'Each player’s posterior is always bimodal in such models', 'Metropolis cannot handle more than 100 parameters at once'],
    'Think about the typical set in high dimensions.', 'In high dimensions the probability mass sits in a thin shell. Random jumps almost always leave it and get rejected, so the chain barely moves. HMC uses gradients to stay on the shell.'),
], []);

// ---------- Green · Hamiltonian Monte Carlo ----------
addCtx(CH9_BELTS, 'green', [
  cq(1, 'An NHL model has 64 team ratings (attack and defense). Why does Stan’s HMC handle it better than random-walk Metropolis?', 'It follows the gradient, so long moves are still accepted',
    ['It ignores the prior, which removes half of the parameters', 'It draws each team rating independently of all the others', 'It needs no warmup, so all draws come from the posterior'],
    'What extra information does HMC use?', 'HMC simulates a particle moving on the log-posterior surface. Gradients steer long trajectories through the typical set with high acceptance.'),
  { d: 2, f: () => { const pc = pick([5, 12, 20, 35]);
    return MC({ q: `Stan warns that ${pc}% of transitions in an NFL scoring model hit max_treedepth = 10. What does this mean?`, a: 'NUTS stopped early, so sampling is less efficient',
      x: ['The posterior draws are invalid and must be discarded', 'The model has too few parameters for the amount of data', 'The four chains converged to four different modes'],
      h: 'Tree depth caps the number of leapfrog steps per iteration.', e: 'Hitting the cap means NUTS stopped early, so the sampler is less efficient. Draws are still valid if R-hat and ESS look fine; raise max_treedepth or reparameterize.' }); } },
  { d: 3, f: () => { const k = pick([8, 10, 11, 12]);
    return NUM({ q: `With max_treedepth = ${k}, NUTS can use up to about 2<sup>${k}</sup> leapfrog steps (gradient evaluations) per iteration. How many is that?`, ans: 2 ** k,
      h: 'Each extra level of depth doubles the trajectory.', s: [`2<sup>${k}</sup>.`], e: `<b>${2 ** k}</b>. Raising the depth by one doubles the worst-case cost per iteration.` }); } },
], []);

// ---------- Blue · fitting models with Stan ----------
addCtx(CH9_BELTS, 'blue', [
  { d: 1, f: () => { const it = pick([2000, 3000, 4000]), wu = pick([500, 1000]), ch = pick([2, 4]), n = ch * (it - wu);
    return NUM({ q: `An NHL Poisson model runs ${ch} chains with iter = ${it} and warmup = ${wu}. How many posterior draws are kept in total?`, ans: n,
      h: 'Warmup draws are discarded in each chain.', s: [`${ch} × (${it} − ${wu}).`], e: `<b>${n.toLocaleString('en-US')}</b>.` }); } },
  cq(2, 'Two analysts run the same Stan model of NBA scores on the same data and get posterior means of 112.41 and 112.38. Why?', 'MCMC draws are random, so different seeds differ slightly',
    ['One of them must have specified the model incorrectly in Stan', 'Stan rounds the output differently on each operating system', 'The data must have changed between the two runs somehow'],
    'Is MCMC deterministic?', 'Monte Carlo error. Setting the same seed reproduces the run; more draws (higher ESS) shrink the difference.'),
  tq(2, 'Running 4 chains on 4 cores instead of 1 core changes the posterior, not just the running time.', false,
    'Cores decide where chains run.', 'False. Chains are independent; parallel cores only finish them sooner.'),
], []);

// ---------- Purple · convergence diagnostics ----------
addCtx(CH9_BELTS, 'purple', [
  { d: 1, f: () => { const sh = Math.random() < .5;
    return MC({ q: 'Four chains for the home-advantage parameter of an NHL goals model. What does the trace plot suggest?', v: m9trace(x9chains(sh), { w: 280, h: 110 }),
      a: sh ? 'One chain is in another region, so no convergence' : 'The chains overlap and agree, so they look converged',
      x: [sh ? 'The chains overlap and agree, so they look converged' : 'One chain is in another region, so no convergence', 'The chains move slowly, so the step size is too small', 'Every chain is stuck at a single repeated value'],
      h: 'Look for overlapping, stationary “hairy caterpillars”.', e: sh ? 'One chain sits apart from the others, so R-hat will be high. Do not use these draws.' : 'Stationary chains that overlap are what convergence looks like. Still check R-hat and ESS.' }); } },
  { d: 2, f: () => { const n = 4000, r = pick(C9_ESS.map(o => o.r)), e = n * (1 - r) / (1 + r), a = c9_about(e);
    return MC({ q: `${n} draws of an MLB team’s run-scoring rate have lag-1 autocorrelation ρ = ${r} (and decay like an AR(1)). Approximate ESS = n(1 − ρ)/(1 + ρ), where n = draws. How many independent draws is this chain worth, roughly?`, a, x: C9_ESS.filter(o => o.r !== r).map(o => c9_about(n / o.k)),
      h: 'Turn (1 − ρ)/(1 + ρ) into a simple fraction such as 1/3 or 1/9.', s: [`${fr(1 - r, 2)} / ${fr(1 + r, 2)} ≈ 1/${C9_ESS.find(o => o.r === r).k}.`], e: `<b>${a}</b> independent draws’ worth of information: ${n} × ${fr(1 - r, 2)} / ${fr(1 + r, 2)}.` }); } },
  cq(3, 'In an NFL ratings model, one team’s attack parameter has R-hat = 1.08 and bulk ESS = 90. What should you do before using it to price a game?', 'Run longer or reparameterize until R-hat ≈ 1',
    ['Use the posterior mean, since R-hat below 1.1 is always fine', 'Drop that team from the data and refit the others', 'Report the median instead of the mean to fix it'],
    'R-hat compares between- and within-chain variance.', 'R-hat 1.08 means the chains still disagree, and 90 effective draws give a noisy estimate. Common targets: R-hat < 1.01 and ESS in the hundreds or more.'),
], []);

// ---------- Brown · divergences, identifiability, ABC limits ----------
addCtx(CH9_BELTS, 'brown', [
  cq(1, 'A goals model has an intercept plus an attack rating for every team. Chains drift and R-hat is huge. What is the usual fix?', 'Constrain the ratings to sum to zero across teams',
    ['Remove the intercept and the prior on every attack rating', 'Increase the number of iterations to 100,000', 'Fit each team’s attack rating in a separate model'],
    'Adding c to every attack and subtracting c from the intercept gives the same predictions.', 'The model is not identified: only differences are learned. Centering the ratings (sum-to-zero) or fixing a reference team pins the scale.'),
  { d: 2, f: () => { const tol = pick(['0', 'a very large value']);
    return MC({ q: `ABC for a team’s win probability uses a tolerance of ${tol}. What happens?`, a: tol === '0' ? 'Accepted draws are exact but very few' : 'Accepted draws drift back toward the prior',
      x: [tol === '0' ? 'Accepted draws drift back toward the prior' : 'Accepted draws are exact but very few', 'The posterior collapses on the observed wins', 'The simulator stops needing a prior at all'],
      h: 'Tolerance trades accuracy for the number of accepted draws.', e: tol === '0' ? 'Only exact matches survive: correct but slow, and impossible with continuous data.' : 'If everything is accepted, the data filter nothing and you get the prior back. Pick the smallest tolerance that keeps enough draws.' }); } },
  cq(3, 'A hierarchical model of NBA team ratings with few games per team shows divergent transitions. Which change most directly targets the cause?', 'A non-centered parameterization of the team effects',
    ['Dropping the hierarchical prior and using flat priors', 'Halving the number of warmup iterations', 'Reporting only chains that had no divergences'],
    'Divergences come from a funnel-shaped posterior.', 'When the group sd is small, team effects are squeezed into a narrow neck. Writing effect = σ × z with z ~ Normal(0, 1) removes the funnel.'),
], []);

// ---------- Module 9 · business exercises (elasticity, forecasting, MMM, pricing decisions) ----------
const y9dens = () => { const a = pick([.12, .2, .25, .3, .4]), b = pick([.06, .1, .15, .24, .36, .5]); return { a, b, acc: Math.min(1, b / a) }; };

addCtx(CH9_BELTS, 'white', [
  { d: 1, f: () => { const { a, b, acc } = y9dens(), e0 = -pick([1.2, 1.5, 1.8]), e1 = fr(e0 + pick([-.2, .2]), 1);
    return NUM({ q: `A Metropolis chain samples a price elasticity ε. The unnormalized posterior is ${a} at the current value ε = ${e0} and ${b} at the proposal ε = ${e1}. What is the probability of accepting the move? Round to 2 decimals.`, ans: acc, tol: .006, fa: f2(acc),
      h: 'Accept with probability min(1, post(proposal) / post(current)).', s: [`${b} / ${a} = ${fr(b / a, 3)}.`], e: `<b>${f2(acc)}</b>. ${acc === 1 ? 'Uphill moves are always accepted.' : 'Downhill moves are accepted only sometimes, which lets the chain explore.'}` }); } },
  { d: 3, f: () => { const w = [rint(1, 4), rint(3, 8), rint(1, 5)], j = rint(0, 2), ls = [20, 25, 30], a = w[j] / sum(w);
    return NUM({ q: `A store’s mean daily demand λ is 20, 25 or 30 units, with unnormalized posterior weights ${w.join(', ')}. A long Metropolis chain over these three values has run for 100,000 steps. What share of the steps do you expect it to spend at λ = <b>${ls[j]}</b>? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'In the long run, time spent at each value is proportional to its posterior weight.', s: [`${w[j]} / (${w.join(' + ')}).`], e: `<b>${f2(a)}</b>. The chain’s visit frequencies are the posterior.` }); } },
], []);

addCtx(CH9_BELTS, 'yellow', [
  cq(1, 'A Metropolis chain for an SKU’s price elasticity accepts 96% of its proposals, with proposal sd 0.001. What should you change?', 'Use a larger proposal sd; the steps are tiny',
    ['Use a smaller proposal sd; too many moves pass', 'Nothing: a high acceptance rate means convergence', 'Drop the prior on the elasticity entirely'],
    'High acceptance with tiny steps means slow exploration.', 'Tiny steps are almost always accepted but barely move. A random-walk sampler mixes best at moderate acceptance (roughly 20–50%).'),
  { d: 3, f: () => { const cur = pick([20, 25, 40]), prop = pick([24, 30, 32, 50]), r = pick([.5, .6, .8, .9]), acc = Math.min(1, r * prop / cur);
    return NUM({ q: `You sample a store’s mean weekly demand λ > 0 with a log-normal random walk (propose log λ' = log λ + noise). This proposal is asymmetric: q(λ | λ') / q(λ' | λ) = λ' / λ. Current λ = ${cur}, proposal λ' = ${prop}, posterior ratio post(λ') / post(λ) = ${r}. Acceptance probability? Round to 2 decimals.`, ans: acc, tol: .006, fa: f2(acc),
      h: 'Metropolis–Hastings: min(1, posterior ratio × proposal correction).', s: [`${r} × ${prop}/${cur} = ${fr(r * prop / cur, 3)}.`], e: `<b>${f2(acc)}</b>. Without the Hastings correction the sampler would be biased toward small λ.` }); } },
], []);

addCtx(CH9_BELTS, 'orange', [
  { d: 2, f: () => { const a = pick([2, 3, 5]), b = pick([18, 27, 45]), n = pick([100, 200, 400]), k = rint(Math.round(n * .04), Math.round(n * .12)), m = (a + k) / (a + b + n);
    return NUM({ q: `Gibbs sampling for the conversion rate θ at a new price. Prior Beta(${a}, ${b}) from past tests; ${k} of ${n} visitors bought. The full conditional of θ is Beta(a + k, b + n − k). What is its mean? Round to 3 decimals.`, ans: m, tol: .0006, fa: f3(m),
      h: 'Mean of Beta(α, β) = α / (α + β), with a, b = prior shapes, k = purchases, n = visitors.', s: [`Beta(${a + k}, ${b + n - k}).`, `${a + k} / ${a + b + n}.`], e: `<b>${f3(m)}</b>. Gibbs draws from this distribution directly, with no rejections.` }); } },
  cq(3, 'A hierarchical model estimates a separate price elasticity for each of 2,000 SKUs. Why does a random-walk Metropolis sampler struggle?', 'Random steps in high dimensions mostly land in low-density regions',
    ['Elasticities are negative, so Metropolis cannot sample them', 'Metropolis can only handle models with fewer than 100 parameters', 'Each SKU’s posterior is always flat in hierarchical models of this size'],
    'Think about where the probability mass sits in 2,000 dimensions.', 'The mass concentrates in a thin shell far from the mode; random proposals rarely stay in it, so the step size must shrink and mixing collapses. HMC follows the gradient instead.'),
], []);

addCtx(CH9_BELTS, 'green', [
  cq(1, 'A marketing mix model has 40 parameters (adstock and saturation per channel). Why is Hamiltonian Monte Carlo preferred to Metropolis?', 'Gradients let it make long moves that are still accepted',
    ['It needs no priors on the adstock or saturation parameters', 'It gives exact posteriors without drawing any random samples', 'It only works when the advertising channels are uncorrelated'],
    'What extra information does HMC use?', 'HMC simulates a particle moving on the log-posterior surface. The gradient guides it, so it travels far with high acceptance even in many dimensions.'),
  { d: 2, f: () => { const k = pick([6, 7, 8, 10]), t = pick([.5, 1, 2]), it = 1000, s = Math.pow(2, k) * t * it / 1000;
    return NUM({ q: `A hierarchical elasticity model hits tree depth ${k} on every iteration, so HMC takes 2<sup>${k}</sup> leapfrog steps per iteration. Each step (one gradient evaluation) takes ${t} ms. How many seconds do ${it} iterations take?`, ans: s, tol: .01, fa: fr(s, 1),
      h: 'Steps per iteration × time per step × iterations.', s: [`2<sup>${k}</sup> = ${Math.pow(2, k)}.`, `${Math.pow(2, k)} × ${t} ms × ${it} = ${Math.pow(2, k) * t * it} ms.`], e: `<b>${fr(s, 1)}</b> seconds. Deep trees signal a hard geometry; reparameterizing is usually cheaper than more time.` }); } },
], []);

addCtx(CH9_BELTS, 'blue', [
  { d: 1, f: () => { const c = pick([2, 4]), it = pick([2000, 3000]), w = pick([500, 1000]), k = c * (it - w);
    return NUM({ q: `A weekly demand forecasting model runs ${c} chains of ${it} iterations each, with ${w} warmup iterations per chain. How many posterior draws can you use for the forecast?`, ans: k,
      h: 'Warmup draws are discarded.', s: [`${c} × (${it} − ${w}).`], e: `<b>${k.toLocaleString('en-US')}</b> draws.` }); } },
  { d: 2, f: () => { const v = Array.from({ length: 10 }, () => -rint(6, 16) / 10), k = v.filter(x => x > -1).length;
    return NUM({ q: `Ten posterior draws of a product’s price elasticity: ${v.join(', ')}. A price increase raises revenue when ε > −1. What is the posterior probability that a small price increase raises revenue?`, ans: k / 10, tol: .001, fa: fr(k / 10, 1),
      h: 'Revenue = P × Q; its elasticity is 1 + ε. Count draws above −1.', s: [`${k} of 10 draws are above −1.`], e: `<b>${fr(k / 10, 1)}</b>. Decisions use the whole posterior, not just its mean.` }); } },
], []);

addCtx(CH9_BELTS, 'purple', [
  cq(1, 'In a marketing mix model, one of four chains for the TV adstock parameter sits around 0.8 while the other three sit around 0.3. Before using the model to forecast sales, you should…', 'Not trust it: the chains disagree, so R-hat is far above 1',
    ['Average the four chains and report the pooled posterior mean', 'Keep only the chain closest to your prior belief', 'Use it: three chains out of four agree with each other'],
    'Chains started in different places must end up in the same distribution.', 'Disagreeing chains mean the sampler has not converged (or the posterior is multimodal). Diagnose and fix before forecasting.'),
  { d: 2, f: () => { const r = pick(C9_ESS.map(o => o.r)), k = C9_ESS.find(o => o.r === r).k, opt = m => `About ${(1000 * m).toLocaleString('en-US')} draws`, a = opt(k);
    return MC({ q: `Draws of a price elasticity have lag-1 autocorrelation ${r}. Using ESS ≈ N (1 − ρ) / (1 + ρ), with N = draws and ρ = autocorrelation, how many draws do you need for an effective sample size of about 1,000?`, a, x: C9_ESS.filter(o => o.r !== r).map(o => opt(o.k)),
      h: 'Each draw is worth (1 − ρ)/(1 + ρ) of an independent draw. Turn that into a simple fraction.', s: [`${fr(1 - r, 2)} / ${fr(1 + r, 2)} ≈ 1/${k}, so N ≈ ${k} × 1,000.`], e: `<b>${a}</b>: each draw is worth about 1/${k} of an independent one. Strong autocorrelation multiplies the cost of a reliable elasticity estimate.` }); } },
], []);

addCtx(CH9_BELTS, 'brown', [
  cq(2, 'A hierarchical elasticity model with ε<sub>store</sub> ~ Normal(μ, τ) gives divergences when τ is small. What usually fixes it?', 'Non-centered form, sampling standardized store effects',
    ['Centered form with a much larger number of iterations', 'Removing the prior on τ so the data can decide', 'Fitting each store separately with flat priors'],
    'The funnel between τ and the store elasticities is the problem.', 'Writing ε = μ + τ·z and sampling z ~ Normal(0, 1) instead of ε removes the funnel geometry, so HMC no longer needs tiny steps near τ ≈ 0.'),
  { d: 3, f: () => { const S = pick([.8, 1.2, 1.5]), a = pick([-.4, .3, 1.1, 2]), r = S - a;
    return NUM({ q: `In a marketing mix model, TV and radio spend always move together (same flights). The posterior of β<sub>TV</sub> + β<sub>radio</sub> is tight around ${S}, but each coefficient wanders. In one draw β<sub>TV</sub> = ${a}. What is β<sub>radio</sub> in that draw, approximately?`, ans: r, tol: .006, fa: fr(r, 2),
      h: 'Only the sum is identified.', s: [`${S} − ${a}.`], e: `About <b>${fr(r, 2)}</b>. The data identify the combined effect; to separate them you need variation in the mix or informative priors.` }); } },
], []);


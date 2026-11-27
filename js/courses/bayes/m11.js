// ================= Module 11 · Binomial and Poisson Regression =================
// running examples: offer conversion (buy / not buy) vs discount, store conversions split by channel,
// daily orders vs price, orders logged over different windows, brand choice, months until a customer churns
const il11 = x => 1 / (1 + Math.exp(-x));
const lg11 = p => Math.log(p / (1 - p));
const s11 = x => (x < 0 ? `− ${fr(-x, 3)}` : `+ ${fr(x, 3)}`);
const f4 = x => fx(x, 4);
const sm11 = v => { const m = Math.max(...v), e = v.map(x => Math.exp(x - m)), s = sum(e); return e.map(x => x / s); };
const dpois11 = (k, l) => Math.exp(-l) * l ** k / fact(k);
// Simpson tables: [channel, A visitors, A buys, B visitors, B buys]; A wins in every channel, loses overall
const SIMP11 = [
  [['Email', 20, 16, 80, 60], ['Social', 80, 16, 20, 3]],
  [['App', 30, 21, 90, 54], ['Web', 90, 18, 30, 4]],
  [['Store', 25, 20, 75, 54], ['Online', 75, 12, 25, 3]],
];
const simp11 = () => { const t = pick(SIMP11), A = [sum(t.map(r => r[2])), sum(t.map(r => r[1]))], B = [sum(t.map(r => r[4])), sum(t.map(r => r[3]))];
  return { t, aA: A[0] / A[1], aB: B[0] / B[1], d: t.map(r => r[2] / r[1] - r[4] / r[3]), w: t.map(r => r[1] + r[3]), html: tbl(['Channel', 'A: buys / visitors', 'B: buys / visitors'], t.map(r => [r[0], `${r[2]} / ${r[1]}`, `${r[4]} / ${r[3]}`])) }; };
// churn data: months observed and churned (1) or still active (0)
const churn11 = () => { const n = 6, m = Array.from({ length: n }, () => rint(2, 24)), c = Array.from({ length: n }, (_, i) => i < 3 ? 1 : (Math.random() < .5 ? 1 : 0));
  return { m, c: shuffle(c) }; };
// no-R helpers: probability and log-odds ranges, small fractions, count labels
const C11_PB = ['Between 0 and 0.2', 'Between 0.2 and 0.5', 'Between 0.5 and 0.8', 'Between 0.8 and 1'];
const c11_pb = p => C11_PB[p < .2 ? 0 : p < .5 ? 1 : p < .8 ? 2 : 3];
const c11_pbMC = (q, p, h, s, e) => lettered(MC({ q, a: c11_pb(p), x: C11_PB.filter(t => t !== c11_pb(p)), h, s, e }));
const C11_LB = ['Between −3 and −1', 'Between −1 and 0', 'Between 0 and 1', 'Between 1 and 3'];
const c11_lb = x => C11_LB[x < -1 ? 0 : x < 0 ? 1 : x < 1 ? 2 : 3];
const c11_lbMC = o => { const m = MC({ ...o, a: c11_lb(o.x0), x: C11_LB.filter(t => t !== c11_lb(o.x0)) }); m.choices.sort((u, v) => C11_LB.indexOf(u.t) - C11_LB.indexOf(v.t)); return m; };
const c11_q = x => { for (let d = 1; d <= 12; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return d === 1 ? `${Math.round(x)}` : `${Math.round(x * d)}/${d}`; return fr(x, 3); };
const c11_n = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const C11_PBH = 'Log-odds 0 means p = 0.5, and the sign tells you the side. p = 0.8 means odds 4, which is log-odds of about 1.4 (and −1.4 for p = 0.2).';

// ---------- White · 11.1 Logistic regression ----------
const m11White = [
  cq(1, 'The outcome is whether a customer bought (1) or not (0) after seeing an offer. Which likelihood and link fit it?', 'Bernoulli likelihood with a logit link', ['Normal likelihood with an identity link', 'Poisson likelihood with a log link', 'Bernoulli likelihood with a log link'],
    'The outcome has only two values and the parameter is a probability.', 'A 0/1 outcome is a binomial count with one trial. The logit link maps the probability p ∈ (0, 1) to the whole real line, where the linear model lives.'),
  { d: 1, f: () => { const p = pick([.1, .2, .25, .4, .6, .75, .8, .9]), o = p / (1 - p);
    return NUM({ q: `The probability of purchase is ${p}. What are the odds p / (1 − p)? Round to 3 decimals.`, ans: o, tol: .0006, fa: f3(o),
      h: 'Odds compare the chance of the event with the chance of no event.', s: [`${p} / ${fr(1 - p, 2)}.`], e: `<b>${f3(o)}</b>. Odds above 1 mean the event is more likely than not.` }); } },
  { d: 1, f: () => { const x = pick([-3, -2, -1, -.5, .5, 1, 2, 3]), p = il11(x);
    return c11_pbMC(`The linear predictor (log-odds) is ${x}. In which range is the probability?`, p,
      'The inverse logit maps log-odds to a probability, keeping the order.', [C11_PBH],
      `<b>${c11_pb(p)}</b>: the inverse logit gives p = ${f3(p)}. ${x > 0 ? 'Positive' : 'Negative'} log-odds put p ${x > 0 ? 'above' : 'below'} 0.5, and only log-odds beyond ±1.4 pass 0.2 or 0.8.`); } },
  tq(1, 'With a logit link, predicted probabilities stay between 0 and 1 for any value of the linear predictor.', true,
    'Look at the inverse logit as x → ±∞.', 'True. 1 / (1 + e<sup>−x</sup>) approaches 0 and 1 but never crosses them. A linear probability model has no such guarantee.'),
  { d: 2, f: () => { const [a, b] = pick([[-2, .1], [-1.5, .05]]), x = Math.round((pick([-1, -.5, .5, 1, 2]) - a) / b), eta = +(a + b * x).toFixed(2), p = il11(eta);
    return c11_pbMC(`logit(p) = ${a} + ${b} × discount, with the discount in percentage points. In which range is the purchase probability at a ${x}-point discount?`, p,
      'Compute the log-odds first, then place them on the S-curve.', [`${a} + ${b} × ${x} = ${eta}.`, C11_PBH],
      `<b>${c11_pb(p)}</b>: the log-odds are ${eta}, so p = ${f3(p)}.`); } },
  cq(2, 'Prior α ~ Normal(0, 10) on the logit scale. What does it imply for the probability p = logit⁻¹(α)?', 'Most mass piles up near 0 and 1', ['A flat prior on p between 0 and 1', 'A prior concentrated at p = 0.5', 'A Normal prior on p with sd 10'],
    'logit⁻¹(±5) is already 0.007 and 0.993.', 'A wide prior on the log-odds is not flat on the probability scale. Something like Normal(0, 1.5) is roughly flat on p. Always check priors on the outcome scale.'),
  cq(2, 'In a logistic regression, why does a one-unit increase in x not change p by a constant amount?', 'The logit link is nonlinear in p', ['The coefficient β changes with x', 'The outcome data are only 0 or 1', 'It does: the change is always β'],
    'Picture the S-shaped curve and its slope at different heights.', 'dp/dx = β p (1 − p). Near the floor or the ceiling there is little room to move, so every predictor interacts with the others through p.'),
  { d: 3, f: () => { const b = pick([.4, .8, 1.2]), p = pick([.5, .2, .1, .9]), s = b * p * (1 - p);
    return NUM({ q: `β = ${b} on the logit scale. Near a point where p = ${p}, by how much does p change per unit of x (the local slope)? Round to 3 decimals.`, ans: s, tol: .0006, fa: f3(s),
      h: 'The slope of the inverse logit is β p (1 − p).', s: [`${b} × ${p} × ${fr(1 - p, 2)}.`], e: `<b>${f3(s)}</b>. The maximum, at p = 0.5, is β / 4 (the “divide-by-4 rule”).` }); } },
  { d: 3, f: () => { const [a, b] = pick([[-2.5, .1], [-2, .1], [-1.5, .1], [-2, .05], [-1.5, .05]]), D = Math.round(-a / b), p = pick([.3, .4, .6, .7]), x = (lg11(p) - a) / b;
    const R = [`Between −${D} and 0 points`, `Between 0 and ${D} points`, `Between ${D} and ${2 * D} points`, `Between ${2 * D} and ${3 * D} points`], k = x < D ? 1 : 2;
    return MC({ q: `logit(p) = ${a} + ${b} × discount, with the discount in points. Which range contains the discount that gives a purchase probability of ${p}?`, a: R[k], x: R.filter((_, i) => i !== k),
      h: 'Find the discount where the log-odds are 0, so p = 0.5.', s: [`${a} + ${b} × ${D} = 0. At 0 points the log-odds are ${a}; at ${2 * D} points they are ${-a}, which is p ≈ ${f2(il11(-a))}.`],
      e: `<b>${R[k]}</b>: the exact discount is ${f1d(x)} points. A target ${p < .5 ? 'below' : 'above'} 0.5 needs log-odds ${p < .5 ? 'below' : 'above'} 0, and the ends of that range, log-odds ${a} and ${-a}, are p ≈ ${f2(il11(a))} and ${f2(il11(-a))}.` }); } },
];
const m11rWhite = [
  { d: 1, f: () => RMC({ q: 'Column <code>buy</code> is 0/1 and <code>disc</code> is the discount. Which call fits a logistic regression?', a: 'glm(buy ~ disc, family = binomial, data = d)', x: ['glm(buy ~ disc, family = gaussian, data = d)', 'glm(buy ~ disc, family = poisson, data = d)', 'glm(disc ~ buy, family = binomial, data = d)'],
      h: 'glm needs the binomial family; its default link is the logit.', e: 'Without <code>family</code>, glm fits a Gaussian model, which is the same as lm.' }) },
  { d: 1, f: () => { const x = pick([-2, -1.5, -1, -.5, .5, 1, 1.5, 2]), p = il11(x);
    return NUM({ q: 'Complete the TODO line <b>without</b> <code>plogis()</code>. What does the last line print? Round to 3 decimals.', v: code(`eta <- ${x}          # log-odds of purchase`, '# TODO: turn eta into a probability p', 'p'), ans: p, tol: .0006, fa: f3(p),
      h: 'The inverse logit undoes log(p / (1 − p)).', s: ['<code>p &lt;- 1 / (1 + exp(____))</code>', SOL(`eta <- ${x}`, 'p <- 1 / (1 + exp(-eta))', 'p')], e: `<b>${f3(p)}</b>. <code>plogis(eta)</code> does the same.` }); } },
  { d: 1, f: () => { const p = pick([.1, .2, .25, .4, .6, .75, .8, .9]), x = lg11(p);
    return NUM({ q: 'Complete the TODO line using only <code>log()</code>. What does the last line print? Round to 3 decimals.', v: code(`p <- ${p}            # purchase probability`, '# TODO: log-odds of p', 'lo'), ans: x, tol: .0006, fa: f3(x),
      h: 'Log-odds = log of p over its complement.', s: ['<code>lo &lt;- log(p / ____)</code>', SOL(`p <- ${p}`, 'lo <- log(p / (1 - p))', 'lo')], e: `<b>${f3(x)}</b>. <code>qlogis(p)</code> gives the same.` }); } },
  { d: 2, f: () => { const a = pick([-2.5, -2, -1.5]), b = pick([.08, .1, .12]), p = pick([.3, .4]), x = (lg11(p) - a) / b;
    return NUM({ q: 'logit(conversion) = a + b × discount (%). Complete the TODO line. What does the last line print? Round to 1 decimal.', v: code(`a <- ${a}; b <- ${b}`, `target <- ${p}             # conversion you want`, '# TODO: discount that reaches the target', 'disc'), ans: x, tol: .06, fa: f1d(x),
      h: 'Put the target on the log-odds scale, then solve a + b × disc = logit(target).', s: ['<code>disc &lt;- (qlogis(target) - ____) / ____</code>', SOL(`a <- ${a}; b <- ${b}`, `target <- ${p}`, 'disc <- (qlogis(target) - a) / b', 'disc')], e: `<b>${f1d(x)}</b>% discount.` }); } },
  { d: 2, f: () => { const a = pick([-1, -.5, .5]), b = pick([.4, .6, .8]), x = [0, 1, 2, 3, 4], y = x.map(() => pick([0, 1])), ll = sum(x.map((v, i) => Math.log(y[i] ? il11(a + b * v) : 1 - il11(a + b * v))));
    return NUM({ q: 'Complete the two TODO lines. What does the last line print? Round to 2 decimals.', v: code(`a <- ${a}; b <- ${b}`, `x <- c(${x.join(', ')}); y <- c(${y.join(', ')})     # visits: discount level, bought (1) or not (0)`, '# TODO: purchase probability p for each visit', '# TODO: log-likelihood ll of the five visits', 'll'), ans: ll, tol: .006, fa: f2(ll),
      h: 'Each visit is a Bernoulli trial with its own p.', s: ['<code>p &lt;- plogis(a + b * x)</code>; then sum the log-probabilities of what happened.', SOL(`a <- ${a}; b <- ${b}`, `x <- c(${x.join(', ')}); y <- c(${y.join(', ')})`, 'p <- plogis(a + b * x)', 'll <- sum(dbinom(y, 1, p, log = TRUE))', 'll')], e: `<b>${f2(ll)}</b>. glm maximizes this sum over a and b.` }); } },
  { d: 2, f: () => { const a = pick([-2.4, -2.1, -1.8]), b = pick([.06, .09, .11]), x = pick([10, 15, 20]), p = il11(a + b * x);
    return NUM({ q: `Output of <code>glm(buy ~ disc, family = binomial)</code> fit to data you don't have. What is the predicted purchase probability at a ${x}% discount? Round to 3 decimals.`, v: code('#> Coefficients:', '#>             Estimate Std. Error', `#> (Intercept)   ${fx(a, 3)}      0.210`, `#> disc           ${fx(b, 3)}      0.012`), ans: p, tol: .0006, fa: f3(p),
      h: 'Estimates are on the log-odds scale.', s: [`Linear predictor: ${a} + ${b} × ${x} = ${fr(a + b * x, 3)}.`, SOL(`plogis(${a} + ${b} * ${x})`)], e: `<b>${f3(p)}</b>.` }); } },
  { d: 3, f: () => { const sd = pick([1.5, 2, 3]), v = 2 * (1 - pnorm5(lg11(.99) / sd)), w = 2 * pnorm5(-Math.log(.99) / sd);
    return NUM({ q: 'The code should give the prior share of intercepts (logit scale) that imply a purchase probability below 0.01 or above 0.99. It printed the value shown. Fix the bug: what should it print? Round to 3 decimals.', v: code(`sd <- ${sd}                   # intercept ~ Normal(0, sd)`, 'cut <- log(0.99)', '2 * pnorm(-cut / sd)', `#> [1] ${fx(w, 4)}`), ans: v, tol: .0006, fa: f3(v),
      h: 'On which scale must the threshold be?', s: ['p > 0.99 means the intercept exceeds the log-odds of 0.99, not log(0.99).', SOL(`sd <- ${sd}`, 'cut <- qlogis(0.99)', '2 * pnorm(-cut / sd)')], e: `<b>${f3(v)}</b>. qlogis(0.99) ≈ 4.6.` }); } },
  { d: 3, f: () => { const a = pick([2, 2.5, 3]), b = -pick([.04, .05, .06]), P = pick([30, 40, 50]), p = il11(a + b * P), e = b * P * (1 - p);
    return NUM({ q: `logit(conversion) = ${a} ${s11(b)} × price. Write code for the price elasticity of conversion at price ${P}: ε = b × price × (1 − p), where p is the conversion at that price. Round to 3 decimals.`, ans: e, tol: .0006, fa: f3(e),
      h: 'First compute p at that price, then the formula.', s: ['<code>p &lt;- plogis(a + b * price)</code>', SOL(`a <- ${a}; b <- ${b}; price <- ${P}`, 'p <- plogis(a + b * price)', 'b * price * (1 - p)')], e: `<b>${f3(e)}</b>. In a logit the elasticity changes with price, unlike a log-log model.` }); } },
];

// ---------- Yellow · 11.1 Relative and absolute effects ----------
const m11Yellow = [
  cq(1, 'In a logistic regression, exp(β) is…', 'The factor that multiplies the odds per unit of x', ['The amount added to the probability per unit of x', 'The factor that multiplies the probability per unit of x', 'The amount added to the log-odds per unit of x'],
    'β adds to the log-odds; exponentiate to get a multiplier.', 'odds(x + 1) / odds(x) = e<sup>β</sup>. It is a relative effect: it says nothing about how many extra purchases you get.'),
  { d: 1, f: () => { const b = pick([.2, .4, .7, -.3, 1.1, -.6]), k = b > 0 ? 0 : 1, R = ['The promo multiplies the odds by more than 1', 'The promo multiplies the odds by less than 1', `The promo adds ${b} to the purchase probability`, `The promo multiplies the probability by ${b}`];
    return MC({ q: `The coefficient on a promo dummy is β = ${b} on the log-odds scale. What does it say about purchase?`, a: R[k], x: R.filter((_, i) => i !== k),
      h: 'β adds to the log-odds; exponentiate it to get the odds ratio.', s: [`e<sup>β</sup> is ${b > 0 ? 'above' : 'below'} 1 when β is ${b > 0 ? 'positive' : 'negative'}.`], e: `<b>${R[k]}</b>: the odds ratio is e<sup>${b}</sup> = ${f2(Math.exp(b))}. The change in probability depends on the baseline.` }); } },
  { d: 2, f: () => { const [p0, OR] = pick([[.1, 3], [.2, 2], [.2, 4], [.25, 3], [.25, 2], [.5, 2], [.5, 3]]), o0 = p0 / (1 - p0), o1 = OR * o0, p1 = o1 / (1 + o1);
    return NUM({ q: `Baseline purchase probability ${p0}. The promo has odds ratio ${OR}. What is the purchase probability with the promo? Round to 3 decimals.`, ans: p1, tol: .0006, fa: f3(p1),
      h: 'Convert to odds, multiply, convert back.', s: [`odds = ${p0} / ${fr(1 - p0, 2)} = ${c11_q(o0)}.`, `× ${OR} = ${c11_q(o1)}.`, `p = ${c11_q(o1)} / (1 + ${c11_q(o1)}).`], e: `<b>${f3(p1)}</b>, not ${fr(OR * p0, 2)}: an odds ratio multiplies the odds, not the probability.` }); } },
  { d: 2, f: () => { const p0 = pick([.1, .25, .5, .75]), OR = 3, o1 = OR * p0 / (1 - p0), d = o1 / (1 + o1) - p0;
    return NUM({ q: `Odds ratio ${OR}, baseline ${p0}. By how much does the promo raise the purchase <b>probability</b> (absolute effect)? Round to 3 decimals.`, ans: d, tol: .0006, fa: f3(d),
      h: 'New probability minus baseline.', s: [`New odds: ${OR} × ${c11_q(p0 / (1 - p0))} = ${c11_q(o1)}; p = ${c11_q(o1)} / (1 + ${c11_q(o1)}) = ${fr(o1 / (1 + o1), 3)}.`], e: `<b>${f3(d)}</b>. The same odds ratio gives a smaller absolute lift when the baseline is near 0 or 1.` }); } },
  tq(2, 'A promo with the same odds ratio in two segments produces the same increase in purchase probability in both.', false,
    'Try odds ratio 2 at baselines 0.01 and 0.5.', 'False. At 0.01 the lift is ≈ 0.01; at 0.5 it is ≈ 0.17. Relative effects are constant; absolute effects depend on the baseline.'),
  { d: 2, f: () => { const [p0, p1] = pick([[.2, .5], [.4, .6], [.2, .6], [.1, .5], [.25, .5], [.5, .75], [.1, .25]]), OR =(p1 / (1 - p1)) / (p0 / (1 - p0));
    return NUM({ q: `Purchase probability is ${p0} without the promo and ${p1} with it. What is the odds ratio? Round to 2 decimals.`, ans: OR, tol: .006, fa: f2(OR),
      h: 'Ratio of the two odds.', s: [`(${p1} / ${fr(1 - p1, 2)}) / (${p0} / ${fr(1 - p0, 2)}).`], e: `<b>${f2(OR)}</b>, while the probability ratio is only ${f2(p1 / p0)}.` }); } },
  cq(3, 'To decide whether a discount pays off, which effect should you report?', 'The average change in purchase probability', ['The odds ratio of the discount alone', 'The logit coefficient β of the discount', 'Whether β is significantly different from 0'],
    'Revenue depends on how many extra purchases happen.', 'Relative effects are useful for causal comparison, but decisions need absolute changes on the outcome scale, computed for the actual mix of customers.'),
  { d: 3, f: () => { const a1 = pick([-3, -2.5]), a2 = pick([0, .5]), b = pick([.5, .8]), w = pick([.7, .8]), l1 = il11(a1 + b) - il11(a1), l2 = il11(a2 + b) - il11(a2), ame = w * l1 + (1 - w) * l2, am = w * a1 + (1 - w) * a2;
    const R = ['A share-weighted mean of a small lift in segment 1 and a big one in segment 2', 'A share-weighted mean of a large lift in segment 1 and a small one in segment 2', 'An equal lift in both segments, whatever their baseline log-odds', 'The lift computed once at the share-weighted mean of the two log-odds'];
    return MC({ q: `Two segments with baseline log-odds ${a1} (share ${w}) and ${a2} (share ${fr(1 - w, 2)}). The promo adds β = ${b} to the log-odds in both. What is the average absolute lift in purchase probability?`, a: R[0], x: R.slice(1),
      h: 'The same shift in log-odds moves p most where the S-curve is steepest, at log-odds 0.', s: [`Segment 1 sits at p ≈ ${f2(il11(a1))}, segment 2 at p ≈ ${f2(il11(a2))}. Average the segment lifts, weighting by the shares.`],
      e: `<b>${R[0]}</b>: the lifts are ${f3(l1)} and ${f3(l2)}, so the average marginal effect is ${f3(ame)}. Plugging in the mean log-odds (${fr(am, 2)}) gives ${f3(il11(am + b) - il11(am))}, a different number.` }); } },
  tq(3, 'When the baseline probability is very small, the odds ratio is close to the relative risk (p₁ / p₀).', true,
    'When p is tiny, 1 − p ≈ 1.', 'True. Odds ≈ p for rare events, so the two ratios agree. For common events the odds ratio exaggerates the relative risk.'),
];
const m11rYellow = [
  { d: 1, f: () => RMC({ q: 'Which line gives the odds ratio for <code>promo</code> from a fitted logistic glm <code>m</code>?', a: 'exp(coef(m)["promo"])', x: ['plogis(coef(m)["promo"])', 'exp(confint(m)["promo", 1])', 'exp(coef(m)["(Intercept)"])'],
      h: 'Exponentiate the slope, not the intercept.', e: '<code>plogis</code> of a slope has no useful meaning; exp of the intercept is the baseline odds.' }) },
  { d: 1, f: () => { const b = pick([.2, .4, .7, -.3, 1.1]);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`b_promo <- ${b}             # logistic coefficient of the promo`, '# TODO: odds ratio of the promo', 'or'), ans: Math.exp(b), tol: .006, fa: f2(Math.exp(b)),
      h: 'The coefficient adds to the log-odds.', s: ['Undo the log.', SOL(`b_promo <- ${b}`, 'or <- exp(b_promo)', 'or')], e: `<b>${f2(Math.exp(b))}</b>.` }); } },
  { d: 2, f: () => { const p0 = pick([.05, .1, .3]), OR = pick([1.5, 2, 3]), o1 = OR * p0 / (1 - p0), p1 = o1 / (1 + o1);
    return NUM({ q: 'Complete the two TODO lines. What does the last line print? Round to 3 decimals.', v: code(`p0 <- ${p0}; or <- ${OR}       # baseline purchase probability, promo odds ratio`, '# TODO: odds with the promo', '# TODO: probability with the promo', 'p1'), ans: p1, tol: .0006, fa: f3(p1),
      h: 'Probability → odds → multiply → back to probability.', s: ['<code>o1 &lt;- or * p0 / (1 - p0)</code>', SOL(`p0 <- ${p0}; or <- ${OR}`, 'o1 <- or * p0 / (1 - p0)', 'p1 <- o1 / (1 + o1)', 'p1')], e: `<b>${f3(p1)}</b>.` }); } },
  { d: 2, f: () => { const a = pick([-3, -2, -1, 0]), b = pick([.5, .7, 1]), d = il11(a + b) - il11(a);
    return NUM({ q: `Baseline log-odds a = ${a}; the promo adds b = ${b}. Write code for the <b>absolute</b> lift in purchase probability. Round to 3 decimals.`, ans: d, tol: .0006, fa: f3(d),
      h: 'Probability with the promo minus probability without.', s: ['Two calls to plogis.', SOL(`a <- ${a}; b <- ${b}`, 'plogis(a + b) - plogis(a)')], e: `<b>${f3(d)}</b>, while the odds ratio is ${f2(Math.exp(b))} at any baseline.` }); } },
  { d: 2, f: () => { const a = pick([-2.6, -2.2, -1.8]), b = pick([.42, .55, .68]), r = il11(a + b) / il11(a);
    return NUM({ q: 'Posterior means from a logistic model of purchase on a promo dummy (data not available). What relative risk p(promo) / p(no promo) do they imply? Round to 2 decimals.', v: code('#>        mean    sd', `#> a     ${fx(a, 2)}  0.08     # intercept`, `#> b      ${fx(b, 2)}  0.05     # promo`), ans: r, tol: .006, fa: f2(r),
      h: 'Turn each linear predictor into a probability, then divide.', s: [`p(no promo) = plogis(${a}), p(promo) = plogis(${a} + ${b}).`, SOL(`plogis(${a} + ${b}) / plogis(${a})`)], e: `<b>${f2(r)}</b>, a bit below the odds ratio ${f2(Math.exp(b))}.` }); } },
  { d: 3, f: () => { const a1 = pick([-3, -2.5]), a2 = pick([0, .5]), b = pick([.5, .8]), w = pick([.7, .8]), l = [il11(a1 + b) - il11(a1), il11(a2 + b) - il11(a2)], ame = w * l[0] + (1 - w) * l[1], bad = (l[0] + l[1]) / 2;
    return NUM({ q: 'The code should give the average lift over all customers, who are split into two segments with the given shares. It printed the value shown. Fix it: what should it print? Round to 3 decimals.', v: code(`a <- c(${a1}, ${a2})          # baseline log-odds of the two segments`, `w <- c(${w}, ${fr(1 - w, 2)})          # segment shares`, `lift <- plogis(a + ${b}) - plogis(a)`, 'mean(lift)', `#> [1] ${fx(bad, 4)}`), ans: ame, tol: .0006, fa: f3(ame),
      h: 'Are the two segments equally large?', s: ['Weight each lift by its segment share.', SOL(`a <- c(${a1}, ${a2})`, `w <- c(${w}, ${fr(1 - w, 2)})`, `lift <- plogis(a + ${b}) - plogis(a)`, 'sum(w * lift)')], e: `<b>${f3(ame)}</b>: the average marginal effect for this customer mix.` }); } },
  { d: 3, f: () => { const OR = pick([2, 3, 4]), g = Array.from({ length: 99 }, (_, i) => +((i + 1) / 100).toFixed(2)), l = g.map(p => OR * p / (1 - p + OR * p) - p), best = g[l.indexOf(Math.max(...l))];
    return NUM({ q: `A promo has odds ratio ${OR}. On a grid of baseline probabilities from 0.01 to 0.99 (step 0.01), at which baseline is the absolute lift largest? Write the code.`, ans: best, tol: .001, fa: fr(best, 2),
      h: 'Compute p1 for every baseline, subtract the baseline, find the maximum.', s: [`p1 = ${OR} × p0 / (1 − p0 + ${OR} × p0).`, SOL('p0 <- seq(0.01, 0.99, by = 0.01)', `lift <- ${OR} * p0 / (1 - p0 + ${OR} * p0) - p0`, 'p0[which.max(lift)]')], e: `<b>${fr(best, 2)}</b>, near 1 / (1 + √${OR}). Promos with a fixed odds ratio move the most purchases in mid-probability segments.` }); } },
];

// ---------- Orange · 11.1 Aggregated binomial and Simpson's paradox ----------
const m11Orange = [
  cq(1, 'You collapse 2,000 visitor rows (0/1) into one row per store: purchases k out of visitors n. What happens to the posterior of the parameters?', 'It stays exactly the same', ['It becomes somewhat wider', 'It shifts toward p = 0.5', 'It becomes somewhat narrower'],
    'The binomial likelihood is the product of the Bernoulli likelihoods times a constant.', 'C(n, k) p<sup>k</sup>(1 − p)<sup>n − k</sup> differs from the product of n Bernoulli terms only by C(n, k), which does not depend on p.'),
  { d: 1, f: () => { const n = pick([40, 60, 80, 100]), k = Math.round(n * pick([.1, .15, .2, .4, .45, .6])), x = lg11(k / n);
    return c11_lbMC({ q: `A store had ${k} purchases out of ${n} visitors. In which range are the empirical log-odds of purchase?`, x0: x,
      h: 'Log-odds = log(k / (n − k)): find the odds first and compare them with 1.', s: [`Odds = ${k} / ${n - k}. Log-odds −1 and 1 are odds of about 0.37 and 2.7.`], e: `<b>${c11_lb(x)}</b>: log(${k} / ${n - k}) = ${f2(x)}.` }); } },
  tq(1, 'Rows can be collapsed into binomial counts only if they share the same predictor values.', true,
    'Each aggregated row has one p.', 'True. If visitors in a store had different discounts, you need one row per (store, discount) combination.'),
  { d: 2, f: () => { const [n, k0] = pick([[5, 1], [5, 2], [6, 1], [8, 1], [8, 2], [8, 3]]), k = Math.random() < .5 ? n - k0 : k0;
    const R = [`p = ${k}/${n}`, `p = ${n - k}/${n}`, `p = ${Math.min(k, n - k)}/${Math.max(k, n - k)}`, 'p = 1/2'];
    return MC({ q: `A store had ${k} purchases out of ${n} visitors. For which value of p is the binomial probability of that count highest?`, a: R[0], x: R.slice(1),
      h: 'Read the binomial probability of the observed count as a function of p: it is the likelihood.', s: ['p<sup>k</sup>(1 − p)<sup>n − k</sup> peaks at the observed proportion.'], e: `<b>${R[0]}</b>, the observed proportion (the maximum-likelihood estimate). C(${n}, ${k}) = ${choose(n, k)} multiplies every p by the same constant, so it does not move the peak.` }); } },
  { d: 2, f: () => { const S = simp11();
    return NUM({ q: `Purchases by promo and channel:${S.html}What is the <b>overall</b> conversion of promo A (all channels pooled)? Round to 3 decimals.`, ans: S.aA, tol: .0006, fa: f3(S.aA),
      h: 'Total buys over total visitors for A.', s: [`(${S.t.map(r => r[2]).join(' + ')}) / (${S.t.map(r => r[1]).join(' + ')}).`], e: `<b>${f3(S.aA)}</b> vs ${f3(S.aB)} for B, although A converts better in every channel.` }); } },
  { d: 2, f: () => { const S = simp11();
    return MC({ q: `Purchases by promo and channel:${S.html}Pooled, A converts worse than B; within each channel, A converts better. Most plausible explanation?`, a: `A ran mostly in the low-converting channel`, x: ['B is the better promo; the channel split is noise', 'The binomial likelihood is wrong for these data', 'A and B have the same effect in each channel'],
      h: 'Compare how A and B visitors are spread across channels.', e: 'This is Simpson’s paradox. Which comparison is right depends on the causal role of channel: as a confounder, stratify by it.' }); } },
  cq(3, 'Group → channel → purchase, and group → purchase. A model of purchase on group alone estimates…', 'The total effect of group', ['The direct effect of group', 'A biased total effect of group', 'The effect of channel on purchase'],
    'Channel is a mediator here.', 'Adding channel estimates the direct effect instead. That is only unbiased if nothing unobserved affects both channel and purchase.'),
  { d: 3, f: () => { const S = simp11(), v = sum(S.d.map((d, i) => d * S.w[i])) / sum(S.w);
    const R = ['Positive, the opposite sign of the pooled difference', 'Negative, the same sign as the pooled difference', 'Positive, the same size as the pooled difference', 'Zero, once the channels are weighted by visitors'];
    return MC({ q: `Purchases by promo and channel:${S.html}You average the within-channel differences (A − B), weighting each channel by its total visitors. The result is…`, a: R[0], x: R.slice(1),
      h: 'Look at the sign of A − B inside each channel.', s: ['A weighted mean of numbers with the same sign keeps that sign.'], e: `<b>${R[0]}</b>: ${f3(v)} vs a pooled ${f3(S.aA - S.aB)}. The within-channel differences are ${S.d.map(f3).join(' and ')}.` }); } },
  cq(3, 'Why can’t you compare information criteria (WAIC, PSIS-LOO) between the 0/1 model and the aggregated model of the same data?', 'The likelihoods are on different scales', ['The aggregated model has more parameters', 'Information criteria only work for Normal models', 'The two posteriors for β are different'],
    'Think about what one “observation” is in each data set.', 'Same posterior, but the aggregated likelihood carries C(n, k) and leaves out whole stores instead of single visitors. Compare models only within the same data format.'),
];
const m11rOrange = [
  { d: 1, f: () => RMC({ q: 'Columns <code>k</code> (purchases) and <code>n</code> (visitors), one row per store. Which glm call is correct?', a: 'glm(cbind(k, n - k) ~ promo, family = binomial, data = d)', x: ['glm(k / n ~ promo, family = binomial, data = d)', 'glm(cbind(k, n) ~ promo, family = binomial, data = d)', 'glm(cbind(n - k, k) ~ promo, family = binomial, data = d)'],
      h: 'glm wants successes and failures.', e: 'The second column is failures, n − k. <code>cbind(k, n)</code> would count every visitor as a failure.' }) },
  { d: 1, f: () => { const n = pick([6, 8, 10]), k = rint(2, n - 2);
    return NUM({ q: 'Complete the TODO line. What does the last line print?', v: code(`n <- ${n}; k <- ${k}           # visitors and purchases in one store`, '# TODO: number of orders in which k purchases can occur among n visitors', 'ways'), ans: choose(n, k),
      h: 'This is the multiplicity term of the binomial.', s: ['<code>ways &lt;- choose(____, ____)</code>', SOL(`n <- ${n}; k <- ${k}`, 'ways <- choose(n, k)', 'ways')], e: `<b>${choose(n, k)}</b>.` }); } },
  { d: 2, f: () => { const n = pick([6, 8, 10]), k = rint(2, n - 2), p = pick([.3, .4, .5]), v = Math.log(choose(n, k));
    return NUM({ q: 'Same data in two formats. Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`n <- ${n}; k <- ${k}; p <- ${p}`, 'y <- c(rep(1, k), rep(0, n - k))          # the same data as 0/1 rows', 'll_agg <- dbinom(k, n, p, log = TRUE)', '# TODO: log-likelihood of the 0/1 rows', 'll_agg - ll_01'), ans: v, tol: .006, fa: f2(v),
      h: 'Each 0/1 row is a Bernoulli trial: dbinom with size 1.', s: ['<code>ll_01 &lt;- sum(dbinom(y, 1, p, log = TRUE))</code>', SOL(`n <- ${n}; k <- ${k}; p <- ${p}`, 'y <- c(rep(1, k), rep(0, n - k))', 'll_agg <- dbinom(k, n, p, log = TRUE)', 'll_01 <- sum(dbinom(y, 1, p, log = TRUE))', 'll_agg - ll_01')], e: `<b>${f2(v)}</b> = log C(${n}, ${k}), whatever p is: why deviances of the two formats can't be compared.` }); } },
  { d: 2, f: () => { const S = simp11();
    return NUM({ q: `Purchases by promo and channel:${S.html}Write code with vectors for buys and visitors and compute the <b>pooled</b> conversion of A minus that of B. Round to 3 decimals.`, ans: S.aA - S.aB, tol: .0006, fa: f3(S.aA - S.aB),
      h: 'Pool within each promo first: total buys over total visitors.', s: ['<code>sum(buy_a) / sum(n_a) - sum(buy_b) / sum(n_b)</code>', SOL(`buy_a <- c(${S.t.map(r => r[2]).join(', ')}); n_a <- c(${S.t.map(r => r[1]).join(', ')})`, `buy_b <- c(${S.t.map(r => r[4]).join(', ')}); n_b <- c(${S.t.map(r => r[3]).join(', ')})`, 'sum(buy_a) / sum(n_a) - sum(buy_b) / sum(n_b)')], e: `<b>${f3(S.aA - S.aB)}</b>: negative pooled, although A wins in every channel.` }); } },
  { d: 2, f: () => { const a = pick([-2.2, -1.9, -1.6]), b = pick([.35, .48, .6]), p = il11(a + b);
    return NUM({ q: 'Output of <code>glm(cbind(k, n - k) ~ promo, family = binomial)</code> fit to store data you don\'t have. What conversion does it imply for promo B? Round to 3 decimals.', v: code('#> Coefficients:', `#> (Intercept)    ${fx(a, 3)}      # promo A is the baseline`, `#> promoB          ${fx(b, 3)}`), ans: p, tol: .0006, fa: f3(p),
      h: 'Add the coefficients, then inverse logit.', s: [`${a} + ${b} = ${fr(a + b, 3)}.`, SOL(`plogis(${a} + ${b})`)], e: `<b>${f3(p)}</b> vs ${f3(il11(a))} for A.` }); } },
  { d: 3, f: () => { const S = simp11(), W = S.t.map(r => r[1]), v = sum(S.d.map((d, i) => d * W[i])) / sum(W), bad = (S.d[0] + S.d[1]) / 2;
    return NUM({ q: 'The code should average the within-channel differences (A − B), weighting each channel by promo A\'s visitors (A\'s channel mix). It printed the value shown. Fix it: what should it print? Round to 3 decimals.', v: code(`d <- c(${S.d.map(f4).join(', ')})     # A - B within each channel`, `w <- c(${W.join(', ')})               # promo A visitors per channel`, 'mean(d)', `#> [1] ${fx(bad, 4)}`), ans: v, tol: .0006, fa: f3(v),
      h: 'Where are the weights used?', s: ['A weighted mean is sum(w × d) / sum(w).', SOL(`d <- c(${S.d.map(f4).join(', ')})`, `w <- c(${W.join(', ')})`, 'sum(w * d) / sum(w)')], e: `<b>${f3(v)}</b>: positive, the opposite sign of the pooled difference.` }); } },
  { d: 3, f: () => { const nA = pick([200, 250]), nB = pick([200, 300]), kA = rint(20, 40), kB = rint(35, 60), b = lg11(kB / nB) - lg11(kA / nA);
    return NUM({ q: 'Complete the TODO line: fit the aggregated binomial model and print the coefficient of <code>promoB</code>. Round to 3 decimals.', v: code(`d <- data.frame(promo = c("A", "B"), k = c(${kA}, ${kB}), n = c(${nA}, ${nB}))`, '# TODO: fit the model and print the promoB coefficient'), ans: b, tol: .0006, fa: f3(b),
      h: 'Response: successes and failures.', s: ['<code>m &lt;- glm(cbind(k, n - k) ~ promo, family = binomial, data = d)</code>', SOL(`d <- data.frame(promo = c("A", "B"), k = c(${kA}, ${kB}), n = c(${nA}, ${nB}))`, 'm <- glm(cbind(k, n - k) ~ promo, family = binomial, data = d)', 'coef(m)["promoB"]')], e: `<b>${f3(b)}</b> = logit(${kB}/${nB}) − logit(${kA}/${nA}): a log odds ratio.` }); } },
];

// ---------- Green · 11.2 Poisson regression ----------
const m11Green = [
  cq(1, 'The outcome is the number of orders a store gets per day (0, 1, 2, … with no known maximum). Which likelihood and link fit it?', 'Poisson likelihood with a log link', ['Binomial likelihood with a logit link', 'Normal likelihood with an identity link', 'Bernoulli likelihood'],
    'Counts without an upper bound.', 'The Poisson is the binomial limit with many trials and a tiny chance each. The log link keeps the expected count λ positive.'),
  tq(1, 'In a Poisson distribution, the variance equals the mean.', true,
    'One parameter controls both.', 'True. When the data vary much more than their mean, the Poisson is overdispersed and a gamma-Poisson (negative binomial) model fits better.'),
  { d: 1, f: () => { let l, k; do { l = pick([1.5, 2, 3, 4]); k = rint(0, 3); } while (l === k + 1);
    const R = [`Exactly ${c11_n(k + 1, 'order')}`, `Exactly ${c11_n(k, 'order')}`, 'Both are equally likely'], j = l > k + 1 ? 0 : 1;
    return MC({ q: `Orders per day follow Poisson(λ = ${l}). Which is more likely: exactly ${k} or exactly ${k + 1} orders?`, a: R[j], x: R.filter((_, i) => i !== j),
      h: 'Divide one Poisson probability by the next: e<sup>−λ</sup> cancels.', s: [`P(${k + 1}) / P(${k}) = λ / ${k + 1} = ${l} / ${k + 1}.`], e: `<b>${R[j]}</b>: P(${k}) = ${f3(dpois11(k, l))} and P(${k + 1}) = ${f3(dpois11(k + 1, l))}. The ratio λ / (k + 1) is ${j ? 'below' : 'above'} 1.` }); } },
  { d: 1, f: () => { const a = pick([1, 1.5, 2, 2.5]), b = pick([.1, .2, -.3]), x = pick([1, 2, 3]), eta = +(a + b * x).toFixed(2), R = [`λ = e<sup>${eta}</sup>`, `λ = ${eta}`, `λ = log(${eta})`, `λ = e<sup>${a}</sup> ${s11(b * x)}`];
    return MC({ q: `log λ = ${a} ${s11(b)} x. Which expression gives the expected count λ at x = ${x}?`, a: R[0], x: R.slice(1),
      h: 'The log link puts the linear predictor on the log scale: undo the log.', s: [`Linear predictor: ${a} ${s11(b * x)} = ${eta}.`], e: `<b>${R[0]}</b> ≈ ${f2(Math.exp(eta))}. ${eta} is log λ, not λ.` }); } },
  { d: 2, f: () => { const b = pick([.1, .2, -.15, -.3]), dx = pick([1, 2, 5]), c = +(b * dx).toFixed(2), m = Math.abs(c), up = b > 0 ? 'rises' : 'falls', dn = b > 0 ? 'falls' : 'rises';
    const R = [`It ${up} by a factor of e<sup>${m}</sup>`, `It ${dn} by a factor of e<sup>${m}</sup>`, `It ${up} by ${m} orders, whatever the level`, `It ${up} by e<sup>${m}</sup> orders`];
    return MC({ q: `log λ = α ${s11(b)} x. How does the expected count change when x rises by ${dx}?`, a: R[0], x: R.slice(1),
      h: 'Each unit of x adds β to log λ, so it multiplies λ by e<sup>β</sup>.', s: [`Over ${c11_n(dx, 'unit')}: β × ${dx} = ${c}.`], e: `<b>${R[0]}</b>: the rate ratio is e<sup>${c}</sup> = ${f3(Math.exp(c))}, whatever the baseline λ.` }); } },
  cq(2, 'Prior α ~ Normal(0, 10) for the intercept of a Poisson model. What does it imply for the expected count?', 'A prior mean of about e<sup>50</sup> orders', ['A flat prior on counts from 0 to 10', 'A prior mean of about 10 orders', 'A prior mean of about 1 order'],
    'If α ~ Normal(μ, σ), e<sup>α</sup> is log-normal with mean e<sup>μ + σ²/2</sup>.', 'σ²/2 = 50. On the log scale, a few units is already a huge range. Something like Normal(3, 0.5) gives counts mostly between about 7 and 55.'),
  { d: 2, f: () => { const mu = pick([2, 3, 3.5]), sd = pick([.5, .8]), m = Math.exp(mu + sd * sd / 2), R = [`Above e<sup>${mu}</sup>`, `Exactly e<sup>${mu}</sup>`, `Below e<sup>${mu}</sup>`, `Exactly e<sup>${fr(mu + sd, 1)}</sup>`];
    return MC({ q: `Prior α ~ Normal(${mu}, ${sd}) for the log of the expected count, λ = e<sup>α</sup>. How does the prior mean of λ compare with e<sup>${mu}</sup>?`, a: R[0], x: R.slice(1),
      h: 'e<sup>α</sup> with a Normal α is log-normal, with a long right tail.', s: [`e<sup>${mu}</sup> is the prior median of λ; the tail pulls the mean away from the median.`], e: `<b>${R[0]}</b>: the log-normal mean is e<sup>μ + σ²/2</sup> = e<sup>${fr(mu + sd * sd / 2, 3)}</sup> = ${f1d(m)}, vs e<sup>${mu}</sup> = ${f1d(Math.exp(mu))}.` }); } },
  { d: 3, f: () => { const [x, b] = pick([[.1, -1.5], [.1, -2], [.1, -2.5], [.05, -2], [.05, -3]]), r = (1 + x) ** b - 1, a = fr(Math.abs(b) * x * 100, 1);
    const R = [`Fall by roughly ${a}%`, `Rise by roughly ${a}%`, `Fall by roughly ${fr(x * 100, 0)}%`, `Fall by roughly ${Math.abs(b)}%`];
    return MC({ q: `log λ = α + β log(price) with β = ${b}. Price rises ${pc(x)}. What happens to expected orders?`, a: R[0], x: R.slice(1),
      h: 'With log(price) as the predictor, β is a constant elasticity.', s: [`For a small price change, % change in orders ≈ β × % change in price = ${b} × ${fr(x * 100, 0)}%.`], e: `<b>${R[0]}</b>. The exact change is (1 + ${x})<sup>${b}</sup> − 1 = ${pc(+r.toFixed(3))}; the linear rule slightly overstates larger moves.` }); } },
  cq(3, 'In a Poisson model with a log link, the absolute effect of x on expected orders…', 'Is larger where the baseline is higher', ['Equals β orders for every store', 'Is larger where the baseline is lower', 'Is always smaller than one order'],
    'Effects multiply on the count scale.', 'Δλ = λ(e<sup>β</sup> − 1): the same β adds more orders where the baseline λ is higher. A log link builds in an interaction with every other predictor; report absolute changes for the stores you care about.'),
];
const m11rGreen = [
  { d: 1, f: () => RMC({ q: 'Column <code>orders</code> counts daily orders. Which call fits a Poisson regression on <code>price</code>?', a: 'glm(orders ~ price, family = poisson, data = d)', x: ['glm(orders ~ price, family = binomial, data = d)', 'lm(log(orders) ~ price, data = d)', 'glm(orders ~ price, family = poisson(link = "identity"), data = d)'],
      h: 'Poisson family, default log link.', e: '<code>log(orders)</code> fails on days with 0 orders, and the identity link can predict negative counts.' }) },
  { d: 1, f: () => { const l = pick([1.5, 2, 3, 4]), k = rint(0, 4), v = dpois11(k, l);
    return NUM({ q: 'Complete the TODO line <b>without</b> <code>dpois()</code>. What does the last line print? Round to 3 decimals.', v: code(`lambda <- ${l}; k <- ${k}`, '# TODO: probability of exactly k orders', 'pk'), ans: v, tol: .0006, fa: f3(v),
      h: 'Poisson: λ<sup>k</sup> e<sup>−λ</sup> / k!.', s: ['<code>pk &lt;- lambda^k * exp(____) / factorial(____)</code>', SOL(`lambda <- ${l}; k <- ${k}`, 'pk <- lambda^k * exp(-lambda) / factorial(k)', 'pk')], e: `<b>${f3(v)}</b>.` }); } },
  { d: 1, f: () => { const a = pick([1, 1.5, 2]), b = pick([.1, .2, -.3]), x = pick([1, 2, 3]), l = Math.exp(a + b * x);
    return NUM({ q: 'log(λ) = a + b × x. Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`a <- ${a}; b <- ${b}; x <- ${x}`, '# TODO: expected count at x', 'lambda'), ans: l, tol: .006, fa: f2(l),
      h: 'Undo the log link.', s: ['<code>lambda &lt;- exp(____)</code>', SOL(`a <- ${a}; b <- ${b}; x <- ${x}`, 'lambda <- exp(a + b * x)', 'lambda')], e: `<b>${f2(l)}</b>.` }); } },
  { d: 2, f: () => { const l = pick([1.5, 2, 3]), v = 1 - Math.exp(-l) * (1 + l);
    return NUM({ q: `Daily orders ~ Poisson(λ = ${l}). Write code for the probability of <b>at least 2</b> orders in a day. Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'Use the complement: 1 − P(Y ≤ 1).', s: ['<code>ppois(1, lambda)</code> is P(Y ≤ 1).', SOL(`lambda <- ${l}`, '1 - ppois(1, lambda)')], e: `<b>${f3(v)}</b>.` }); } },
  { d: 2, f: () => { const a = pick([4.1, 4.6, 5.2]), b = -pick([1.25, 1.6, 2.1]), x = pick([.05, .1, .2]), r = (1 + x) ** b - 1;
    return NUM({ q: `Output of <code>glm(orders ~ log(price), family = poisson)</code> on data you don't have. If price rises ${pc(x)}, what is the proportional change in expected orders? Answer as a decimal (−0.10 = −10%), 3 decimals.`, v: code('#> Coefficients:', `#> (Intercept)    ${fx(a, 3)}`, `#> log(price)    ${fx(b, 3)}`), ans: r, tol: .0006, fa: f3(r),
      h: 'With log(price) as predictor, λ ∝ price<sup>β</sup>. The intercept cancels.', s: [`(1 + ${x})<sup>${b}</sup> − 1.`, SOL(`b <- ${b}`, `(1 + ${x})^b - 1`)], e: `<b>${f3(r)}</b>: β is a constant price elasticity.` }); } },
  { d: 3, f: () => { const mu = pick([2, 3, 3.5]), sd = pick([.5, .8, 1]), m = Math.exp(mu + sd * sd / 2);
    return NUM({ q: 'The code should give the prior mean of the expected count λ = exp(α). It printed the value shown. Fix it: what is the prior mean? Round to 1 decimal.', v: code(`mu <- ${mu}; sd <- ${sd}          # alpha ~ Normal(mu, sd)`, 'exp(mu)                          # prior mean of lambda?', `#> [1] ${fx(Math.exp(mu), 3)}`), ans: m, tol: .06, fa: f1d(m),
      h: 'exp(mean of α) is the median of λ, not its mean.', s: ['Log-normal mean: exp(μ + σ²/2).', SOL(`mu <- ${mu}; sd <- ${sd}`, 'exp(mu + sd^2 / 2)')], e: `<b>${f1d(m)}</b>: the right tail pulls the mean above exp(μ) = ${f1d(Math.exp(mu))}.` }); } },
  { d: 3, f: () => { const l = [pick([2, 4]), pick([20, 30])], b = pick([.2, .3]), d = (l[1] - l[0]) * (Math.exp(b) - 1);
    return NUM({ q: `A promo has coefficient β = ${b} in a Poisson model with log link. Store 1 expects ${l[0]} orders a day, store 2 expects ${l[1]}. Write code for how many <b>more</b> extra orders per day the promo brings to store 2 than to store 1. Round to 2 decimals.`, ans: d, tol: .006, fa: f2(d),
      h: 'Extra orders = λ × (e<sup>β</sup> − 1) for each store.', s: ['<code>lift &lt;- lambda * (exp(b) - 1)</code>', SOL(`lambda <- c(${l.join(', ')}); b <- ${b}`, 'lift <- lambda * (exp(b) - 1)', 'lift[2] - lift[1]')], e: `<b>${f2(d)}</b>. The same β adds more orders where the baseline is higher.` }); } },
];

// ---------- Blue · 11.2 Exposure and offsets ----------
const m11Blue = [
  cq(1, 'Store A logs orders per day; store B logs orders per week. How do you put both in one Poisson model?', 'Add log(exposure) as an offset', ['Divide B’s counts by 7 and round', 'Add exposure as an offset', 'Add a dummy for the logging window'],
    'The expected count is a rate times the length of the window.', 'μ = τ λ. Taking logs turns the exposure τ into an additive term with coefficient fixed at 1, and counts stay integers.'),
  { d: 1, f: () => { const t = pick([7, 14, 30]), r = pick([2, 3, 5, 8]), k = r * t + rint(-3, 3);
    return NUM({ q: `A store logged ${k} orders over ${t} days. What is its rate in orders per day? Round to 2 decimals.`, ans: k / t, tol: .006, fa: f2(k / t),
      h: 'Count divided by exposure.', s: [`${k} / ${t}.`], e: `<b>${f2(k / t)}</b>.` }); } },
  tq(1, 'The offset is a parameter estimated from the data.', false,
    'What coefficient multiplies log τ?', 'False. The offset is known data with its coefficient fixed at 1. Nothing about it is estimated.'),
  { d: 1, f: () => { const a = pick([.5, 1, 1.5]), t = pick([7, 30]), m = t * Math.exp(a), R = [`${t} × e<sup>${a}</sup>`, `e<sup>${a} × ${t}</sup>`, `${t} + e<sup>${a}</sup>`, `e<sup>${a}</sup> / ${t}`];
    return MC({ q: `The daily rate is e<sup>α</sup> with α = ${a}. Which expression gives the expected number of orders in ${t} days?`, a: R[0], x: R.slice(1),
      h: 'Expected count = rate × exposure.', s: [`The rate per day is e<sup>${a}</sup>; the exposure is ${t} days.`], e: `<b>${R[0]}</b> ≈ ${f1d(m)} orders.` }); } },
  { d: 2, f: () => { const a = pick([.5, 1]), b = pick([.2, .3, -.2]), x = pick([0, 1]), t = pick([7, 14]), m = t * Math.exp(a + b * x), R = [`${t} times as large`, `e<sup>${t}</sup> times as large`, `log ${t} times as large`, 'Just as large'];
    return MC({ q: `log μ = log τ + ${a} ${s11(b)} × promo, with τ in days. Compare a row covering τ = ${t} days with a one-day row, both with promo = ${x}. The ${t}-day row’s expected orders are…`, a: R[0], x: R.slice(1),
      h: 'Exponentiate both sides: μ = τ × e<sup>α + β·promo</sup>.', s: [`The rate e<sup>${a} ${s11(b * x)}</sup> is the same in both rows; only τ differs.`], e: `<b>${R[0]}</b>: ${f1d(m)} vs ${f2(m / t)} orders. log τ enters with coefficient 1, so the expected count is proportional to exposure.` }); } },
  { d: 2, f: () => { const t1 = 7, t2 = pick([1, 2]), k1 = 7 * rint(3, 6), k2 = t2 * rint(2, 5), r = (k1 / t1) / (k2 / t2);
    return NUM({ q: `Store A: ${k1} orders in ${t1} days. Store B: ${k2} orders in ${t2} day${t2 > 1 ? 's' : ''}. What is the ratio of A’s daily rate to B’s? Round to 2 decimals.`, ans: r, tol: .006, fa: f2(r),
      h: 'Convert each to a rate first.', s: [`${f3(k1 / t1)} / ${f3(k2 / t2)}.`], e: `<b>${f2(r)}</b>. The raw count ratio ${f2(k1 / k2)} would mislead.` }); } },
  cq(2, 'Weekly-logging stores are also the ones that run promos. You ignore exposure. What happens to the promo estimate?', 'It is biased upward', ['It is unaffected', 'It is biased toward 0', 'Only its uncertainty grows'],
    'A predictor correlated with the logging window picks up the window’s effect.', 'Without the offset, “promo” partly means “counted over a week”. The offset puts every row on the same rate scale.'),
  cq(3, 'Why is an offset the same as modeling the rate μ / τ?', 'log(μ / τ) equals log μ − log τ exactly', ['The offset gets an estimated coefficient of 1', 'τ cancels out of the Poisson likelihood', 'The two agree only when τ is large'],
    'Move log τ across the equals sign.', 'The outcome stays a count, with the right Poisson variance, while the parameters describe the rate.'),
  { d: 3, f: () => { const k = [rint(10, 30), rint(40, 80)], t = [pick([3, 5]), pick([10, 14])], r = sum(k) / sum(t);
    const R = [`(${k[0]} + ${k[1]}) / (${t[0]} + ${t[1]})`, `(${k[0]}/${t[0]} + ${k[1]}/${t[1]}) / 2`, `(${k[0]} + ${k[1]}) / 2`, `log((${k[0]} + ${k[1]}) / (${t[0]} + ${t[1]}))`];
    return MC({ q: `Intercept-only Poisson model with an offset. Store A: ${k[0]} orders in ${t[0]} days. Store B: ${k[1]} orders in ${t[1]} days. Which expression gives the maximum-likelihood daily rate e<sup>α̂</sup>?`, a: R[0], x: R.slice(1),
      h: 'With one common rate, the likelihood depends on the data only through total orders and total days.', s: ['Total count over total exposure.'], e: `<b>${R[0]}</b> = ${f3(r)}. It weights each store by its days, unlike the simple average of the store rates (${f3((k[0] / t[0] + k[1] / t[1]) / 2)}). The log version is α̂ itself, not e<sup>α̂</sup>.` }); } },
];
const m11rBlue = [
  { d: 1, f: () => RMC({ q: 'Column <code>days</code> holds each row’s logging window. Which glm call uses it as exposure?', a: 'glm(orders ~ promo + offset(log(days)), family = poisson, data = d)', x: ['glm(orders ~ promo + log(days), family = poisson, data = d)', 'glm(orders ~ promo + offset(days), family = poisson, data = d)', 'glm(orders ~ promo, offset = log(days), family = gaussian, data = d)'],
      h: 'The offset must be on the log scale with coefficient 1.', e: 'The second option estimates a coefficient for log(days); the third uses a non-integer outcome.' }) },
  { d: 1, f: () => { const t = pick([7, 14, 30]), r = pick([2, 3, 5]), k = r * t + rint(-3, 3);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`orders <- ${k}; days <- ${t}`, '# TODO: orders per day', 'rate'), ans: k / t, tol: .006, fa: f2(k / t),
      h: 'Count over exposure.', s: ['<code>rate &lt;- ____ / ____</code>', SOL(`orders <- ${k}; days <- ${t}`, 'rate <- orders / days', 'rate')], e: `<b>${f2(k / t)}</b>.` }); } },
  { d: 2, f: () => { const a = pick([.5, 1]), b = pick([.2, .3, -.2]), m = 7 * Math.exp(a + b);
    return NUM({ q: 'log(daily rate) = a + b × promo. Complete the TODO line. What does the last line print? Round to 1 decimal.', v: code(`a <- ${a}; b <- ${b}`, 'days <- 7; promo <- 1', '# TODO: expected orders in this 7-day row', 'mu'), ans: m, tol: .06, fa: f1d(m),
      h: 'The exposure enters as log(days) added to the linear predictor.', s: ['<code>mu &lt;- exp(log(days) + ____)</code>', SOL(`a <- ${a}; b <- ${b}`, 'days <- 7; promo <- 1', 'mu <- exp(log(days) + a + b * promo)', 'mu')], e: `<b>${f1d(m)}</b>.` }); } },
  { d: 2, f: () => { const k = [rint(10, 30), rint(40, 80)], t = [pick([3, 5]), pick([10, 14])], r = sum(k) / sum(t);
    return NUM({ q: `Intercept-only Poisson model with an offset. Store A: ${k[0]} orders in ${t[0]} days; store B: ${k[1]} orders in ${t[1]} days. Write code for the maximum-likelihood daily rate. Round to 3 decimals.`, ans: r, tol: .0006, fa: f3(r),
      h: 'The MLE pools counts and exposures.', s: ['Total count over total exposure.', SOL(`k <- c(${k.join(', ')}); tau <- c(${t.join(', ')})`, 'sum(k) / sum(tau)')], e: `<b>${f3(r)}</b>, not the average of the two store rates.` }); } },
  { d: 2, f: () => { const a = pick([.52, .8, 1.15]), b = pick([.18, .25, .33]), v = 7 * (Math.exp(a + b) - Math.exp(a));
    return NUM({ q: 'Output of <code>glm(orders ~ promo + offset(log(days)), family = poisson)</code> on data you don\'t have. How many extra orders per <b>week</b> does the promo bring? Round to 1 decimal.', v: code('#> Coefficients:', `#> (Intercept)    ${fx(a, 3)}      # log orders per day, no promo`, `#> promo          ${fx(b, 3)}`), ans: v, tol: .06, fa: f1d(v),
      h: 'Daily rate with and without the promo, times 7 days.', s: [`7 × (e<sup>${a} + ${b}</sup> − e<sup>${a}</sup>).`, SOL(`a <- ${a}; b <- ${b}`, '7 * (exp(a + b) - exp(a))')], e: `<b>${f1d(v)}</b> extra orders per week: an absolute effect.` }); } },
  { d: 3, f: () => { const k = [rint(10, 30), rint(40, 80)], t = [pick([3, 5]), pick([10, 14])], r = sum(k) / sum(t), bad = Math.exp((Math.log(k[0] / t[0]) + Math.log(k[1] / t[1])) / 2);
    return NUM({ q: 'The code should give the maximum-likelihood daily rate of an intercept-only Poisson model with offset log(tau). It printed the value shown. Fix it: what should it print? Round to 3 decimals.', v: code(`k <- c(${k.join(', ')}); tau <- c(${t.join(', ')})`, 'rate <- exp(mean(log(k / tau)))', 'rate', `#> [1] ${fx(bad, 4)}`), ans: r, tol: .0006, fa: f3(r),
      h: 'Averaging log rates treats a 3-day store like a 14-day store.', s: ['The Poisson MLE is total events over total exposure.', SOL(`k <- c(${k.join(', ')}); tau <- c(${t.join(', ')})`, 'sum(k) / sum(tau)')], e: `<b>${f3(r)}</b>.` }); } },
  { d: 3, f: () => { const k1 = rint(20, 40), k2 = rint(3, 9), t2 = pick([1, 2]), b = Math.log((k2 / t2) / (k1 / 7));
    return NUM({ q: 'Complete the TODO line: fit a Poisson model with an offset and print the coefficient of <code>storeB</code>. Round to 3 decimals.', v: code(`d <- data.frame(store = c("A", "B"), k = c(${k1}, ${k2}), days = c(7, ${t2}))`, '# TODO: fit the model and print the storeB coefficient'), ans: b, tol: .0006, fa: f3(b),
      h: 'Exposure goes in as offset(log(days)).', s: ['<code>m &lt;- glm(k ~ store + offset(log(days)), family = poisson, data = d)</code>', SOL(`d <- data.frame(store = c("A", "B"), k = c(${k1}, ${k2}), days = c(7, ${t2}))`, 'm <- glm(k ~ store + offset(log(days)), family = poisson, data = d)', 'coef(m)["storeB"]')], e: `<b>${f3(b)}</b> = log of B's daily rate over A's: a log rate ratio.` }); } },
];

// ---------- Purple · 11.3 Multinomial and categorical models ----------
const m11Purple = [
  cq(1, 'Each customer buys one of three brands. Which likelihood and link fit the choice?', 'Categorical with a softmax link', ['Poisson with a log link per brand', 'Binomial with a logit link', 'Ordered logit on the brand number'],
    'More than two unordered outcomes.', 'Softmax turns K scores into K probabilities that sum to 1: p<sub>k</sub> = e<sup>s<sub>k</sub></sup> / Σ e<sup>s<sub>j</sub></sup>.'),
  { d: 1, f: () => { const s = [0, pick([.5, 1, -.5]), pick([1.5, -1, .2])], p = sm11(s), hi = Math.random() < .5, j = s.indexOf(hi ? Math.max(...s) : Math.min(...s)), A = `Brand ${'ABC'[j]}`;
    return MC({ q: `Scores for brands A, B, C are ${s.join(', ')} (A is the reference). Which brand has the ${hi ? 'highest' : 'lowest'} choice probability?`, a: A, x: [...'ABC'].filter((_, i) => i !== j).map(c => `Brand ${c}`).concat('All three are equally likely'),
      h: 'Softmax: p<sub>k</sub> = e<sup>s<sub>k</sub></sup> / Σ e<sup>s<sub>j</sub></sup>, with s<sub>k</sub> the score of brand k.', s: ['All brands share the denominator, and e<sup>s</sup> grows with s, so the order of the scores is the order of the probabilities.'], e: `<b>${A}</b>. Probabilities: A ${f3(p[0])}, B ${f3(p[1])}, C ${f3(p[2])}.` }); } },
  tq(1, 'With K categories, a multinomial logistic regression needs only K − 1 linear models, because one category is the reference.', true,
    'Adding the same constant to every score changes nothing.', 'True. Only differences in scores are identified, so one score is fixed at 0 (the reference or pivot).'),
  { d: 2, f: () => { let a, b, pr, s; do { a = [0, pick([.3, .5]), pick([-.2, .2])]; b = pick([-.5, -1, -1.5]); pr = [pick([2, 3]), 3, pick([2, 3])]; s = a.map((v, i) => +(v + b * pr[i]).toFixed(2)); } while (new Set(s).size < 3);
    const p = sm11(s), j = s.indexOf(Math.max(...s)), A = `Brand ${'ABC'[j]}`;
    return MC({ q: `Utility s<sub>k</sub> = α<sub>k</sub> + β × price<sub>k</sub>, with α = (${a.join(', ')}), β = ${b} and prices (${pr.join(', ')}) for brands A, B, C. Which brand has the highest choice probability?`, a: A, x: [...'ABC'].filter((_, i) => i !== j).map(c => `Brand ${c}`).concat('All three are equally likely'),
      h: 'Compute the three utilities; softmax keeps their order.', s: [`s = (${s.join(', ')}).`], e: `<b>${A}</b>: utilities (${s.join(', ')}), choice probabilities (${p.map(f3).join(', ')}).` }); } },
  cq(2, 'Each brand has its own price on the shelf. In a choice model, price is a predictor…', 'Matched to outcomes: one shared β for each brand’s own price', ['Matched to observations: one β per brand on the average price', 'Matched to observations: it cannot enter a multinomial model', 'Matched to outcomes: one β per brand on the cheapest price'],
    'Contrast with customer income, which is the same for every brand a customer faces.', 'Alternative-specific predictors give conditional logit (discrete choice) models. Individual-specific predictors such as income need one coefficient per non-reference category.'),
  { d: 2, f: () => { const s = [0, pick([.5, 1, -.5]), pick([1.5, -1, .2])], r = Math.exp(s[1] - s[2]), R = ['It stays the same', 'It rises by a factor of e', 'It falls by a factor of e', 'It moves closer to 1'];
    return MC({ q: `Scores ${s.join(', ')} for brands A, B, C. A promotion raises brand A’s score by 1 and leaves the others alone. What happens to p<sub>B</sub> / p<sub>C</sub>?`, a: R[0], x: R.slice(1),
      h: 'Write p<sub>B</sub> / p<sub>C</sub> as a ratio of two softmax terms: the denominators cancel.', s: ['p<sub>B</sub> / p<sub>C</sub> = e<sup>s<sub>B</sub> − s<sub>C</sub></sup>, which does not involve s<sub>A</sub>.'], e: `<b>${R[0]}</b> at e<sup>${fr(s[1] - s[2], 2)}</sup> = ${f2(r)}. p<sub>B</sub> and p<sub>C</sub> both fall by the same proportion (independence of irrelevant alternatives).` }); } },
  cq(3, 'Brand C leaves the shelf. In a multinomial logit, its customers…', 'Split between A and B in proportion to their shares', ['Move mostly to whichever brand is most similar to C', 'Split 50/50 between A and B, whatever their shares', 'Leave the category, since their brand is gone'],
    'p<sub>A</sub> / p<sub>B</sub> does not involve C.', 'IIA is a strong assumption. If C is a close substitute for B, nested or mixed logit models relax it.'),
  { d: 3, f: () => { const p = pick([[.5, .3, .2], [.4, .4, .2], [.2, .5, .3], [.6, .1, .3]]), v = p[0] / (p[0] + p[1]);
    return NUM({ q: `Shares are A ${p[0]}, B ${p[1]}, C ${p[2]}. Brand C is removed. Under the multinomial logit, what is A’s new share? Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'Renormalize the remaining shares.', s: [`${p[0]} / (${p[0]} + ${p[1]}).`], e: `<b>${f3(v)}</b>.` }); } },
  { d: 3, f: () => { const l = [pick([20, 30]), pick([10, 15]), pick([5, 10])], v = l[2] / sum(l);
    return NUM({ q: `Three separate Poisson regressions give expected purchases λ = (${l.join(', ')}) for brands A, B, C. What multinomial probability does that imply for C? Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'Independent Poisson counts, given their total, are multinomial with p<sub>k</sub> = λ<sub>k</sub> / Σλ.', s: [`${l[2]} / ${sum(l)}.`], e: `<b>${f3(v)}</b>. A multinomial model can be fit as Poisson regressions.` }); } },
];
const m11rPurple = [
  { d: 1, f: () => RMC({ q: '<code>brand</code> is a factor with 3 levels. Which brms call fits a multinomial logistic regression on <code>income</code>?', a: 'brm(brand ~ income, family = categorical, data = d)', x: ['brm(brand ~ income, family = cumulative, data = d)', 'brm(brand ~ income, family = bernoulli, data = d)', 'brm(as.numeric(brand) ~ income, family = gaussian, data = d)'],
      h: 'Unordered categories.', e: '<code>cumulative</code> is for ordered outcomes (ordinal regression).' }) },
  { d: 1, f: () => { const s = [0, pick([.5, 1, -.5]), pick([1.5, -1, .2])], p = sm11(s);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`s <- c(A = 0, B = ${s[1]}, C = ${s[2]})     # brand scores`, '# TODO: choice probabilities p (softmax)', 'p["A"]'), ans: p[0], tol: .0006, fa: f3(p[0]),
      h: 'Exponentiate the scores, then normalize.', s: ['<code>p &lt;- exp(s) / ____</code>', SOL(`s <- c(A = 0, B = ${s[1]}, C = ${s[2]})`, 'p <- exp(s) / sum(exp(s))', 'p["A"]')], e: `<b>${f3(p[0])}</b>.` }); } },
  { d: 2, f: () => { const a = [0, pick([.3, .5]), pick([-.2, .2])], b = pick([-.8, -1, -1.5]), pr = [pick([2, 2.5]), pick([3, 3.5]), pick([2.5, 3])], s = a.map((v, i) => v + b * pr[i]), p = sm11(s);
    return NUM({ q: 'Utility = brand constant + β × own price. Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`a <- c(0, ${a[1]}, ${a[2]}); b <- ${b}`, `price <- c(${pr.join(', ')})`, '# TODO: utilities s of the three brands', 'p <- exp(s) / sum(exp(s))', 'p[2]'), ans: p[1], tol: .0006, fa: f3(p[1]),
      h: 'One shared price coefficient, each brand with its own price.', s: ['<code>s &lt;- a + ____ * ____</code>', SOL(`a <- c(0, ${a[1]}, ${a[2]}); b <- ${b}`, `price <- c(${pr.join(', ')})`, 's <- a + b * price', 'p <- exp(s) / sum(exp(s))', 'p[2]')], e: `<b>${f3(p[1])}</b>.` }); } },
  { d: 2, f: () => { const p = pick([[.5, .3, .2], [.4, .4, .2], [.2, .5, .3], [.6, .1, .3]]), v = p[1] / (p[0] + p[1]);
    return NUM({ q: `Shares are A ${p[0]}, B ${p[1]}, C ${p[2]}. Brand C leaves the shelf. Under a multinomial logit (IIA), write code for B's new share. Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'C’s customers split in proportion to the remaining shares.', s: ['Renormalize A and B.', SOL(`p <- c(A = ${p[0]}, B = ${p[1]}, C = ${p[2]})`, 'p["B"] / sum(p[c("A", "B")])')], e: `<b>${f3(v)}</b>.` }); } },
  { d: 2, f: () => { const b0 = pick([-.5, .2, .4]), b1 = pick([.03, .05]), c0 = pick([-1, -.6]), c1 = pick([.06, .08]), x = pick([10, 20]), p = sm11([0, b0 + b1 * x, c0 + c1 * x]);
    return NUM({ q: `Output of <code>nnet::multinom(brand ~ income)</code> on data you don't have (brand A is the reference). What is the probability of choosing A at income = ${x}? Round to 3 decimals.`, v: code('#> Coefficients:', '#>   (Intercept) income', `#> B       ${fx(b0, 2)}   ${fx(b1, 2)}`, `#> C       ${fx(c0, 2)}   ${fx(c1, 2)}`), ans: p[0], tol: .0006, fa: f3(p[0]),
      h: 'The reference brand has score 0; the others get intercept + slope × income.', s: [`Scores: 0, ${fr(b0 + b1 * x, 3)}, ${fr(c0 + c1 * x, 3)}.`, SOL(`s <- c(0, ${b0} + ${b1} * ${x}, ${c0} + ${c1} * ${x})`, 'exp(s[1]) / sum(exp(s))')], e: `<b>${f3(p[0])}</b>.` }); } },
  { d: 3, f: () => { const s = [0, pick([.5, 1, 1.4]), pick([.3, .8, 1.2])], p = sm11(s), bad = Math.exp(s[2]) / sum(s);
    return NUM({ q: 'The code should give the probability of brand C. It printed the value shown. Fix it: what should it print? Round to 3 decimals.', v: code(`s <- c(0, ${s[1]}, ${s[2]})          # scores of brands A, B, C`, 'p <- exp(s) / sum(s)', 'p[3]', `#> [1] ${fx(bad, 4)}`), ans: p[2], tol: .0006, fa: f3(p[2]),
      h: 'Do the probabilities add up to 1?', s: ['The denominator must use the same transformation as the numerator.', SOL(`s <- c(0, ${s[1]}, ${s[2]})`, 'p <- exp(s) / sum(exp(s))', 'p[3]')], e: `<b>${f3(p[2])}</b>.` }); } },
  { d: 3, f: () => { const a = [0, pick([.3, .5]), pick([-.2, .2])], b = -pick([.6, .8, 1]), pr = [pick([2, 2.5]), pick([3, 3.5]), pick([2.5, 3])], s = sm11(a.map((v, i) => v + b * pr[i])), e = b * pr[1] * (1 - s[1]);
    return NUM({ q: `Multinomial logit with brand constants (0, ${a[1]}, ${a[2]}), price coefficient ${b} and prices (${pr.join(', ')}) for A, B, C. Write code for brand B's own-price elasticity of share: ε = β × P<sub>B</sub> × (1 − s<sub>B</sub>). Round to 3 decimals.`, ans: e, tol: .0006, fa: f3(e),
      h: 'First the shares from the utilities, then the formula.', s: ['<code>s &lt;- exp(u) / sum(exp(u))</code> with <code>u &lt;- a + b * price</code>.', SOL(`a <- c(0, ${a[1]}, ${a[2]}); b <- ${b}`, `price <- c(${pr.join(', ')})`, 'u <- a + b * price', 's <- exp(u) / sum(exp(u))', 'b * price[2] * (1 - s[2])')], e: `<b>${f3(e)}</b>.` }); } },
];

// ---------- Brown · 11.4 Censoring and survival ----------
const m11Brown = [
  cq(1, 'A customer is still subscribed when the study ends after 12 months. Their time to churn is…', 'Right-censored at 12 months', ['Missing, so it should be dropped', 'Observed as exactly 12 months', 'Left-censored at 12 months'],
    'The event has not happened yet.', 'Censored rows carry information: this customer survived at least 12 months.'),
  { d: 1, f: () => { const l = pick([.04, .05, .1, .125, .2, .25]);
    return NUM({ q: `Months until churn follow an exponential distribution with rate λ = ${l} per month. What is the mean time to churn in months? Round to 1 decimal.`, ans: 1 / l, tol: .06, fa: f1d(1 / l),
      h: 'Mean of an exponential = 1 / λ.', s: [`1 / ${l}.`], e: `<b>${f1d(1 / l)}</b> months.` }); } },
  { d: 1, f: () => { const l = pick([.05, .1, .2]), t = pick([3, 6, 12]), s = Math.exp(-l * t), R = [`e<sup>−${l} × ${t}</sup>`, `1 − e<sup>−${l} × ${t}</sup>`, `${l} × e<sup>−${l} × ${t}</sup>`, `e<sup>−${t} / ${l}</sup>`];
    return MC({ q: `Months until churn are exponential with rate λ = ${l} per month. Which expression gives the probability a customer is still active after ${t} months?`, a: R[0], x: R.slice(1),
      h: 'Still active after t months means surviving past t: you need the survival function.', s: ['S(t) = e<sup>−λt</sup>. 1 − S(t) is the share already churned, and λe<sup>−λt</sup> is the density.'], e: `<b>${R[0]}</b> = ${f3(s)}.` }); } },
  tq(1, 'Dropping customers who have not churned yet makes the estimated time to churn too short.', true,
    'Who gets dropped: short or long survivors?', 'True. Censored customers are, by construction, the ones with the longest times. Dropping them keeps only quick churners.'),
  { d: 2, f: () => { const a = pick([-2.5, -2]), b = pick([-.7, -1]), l0 = Math.exp(a), l1 = Math.exp(a + b), m = Math.abs(b);
    const R = [`Longer, by a factor of e<sup>${m}</sup>`, `Shorter, by a factor of e<sup>${m}</sup>`, `Longer, by ${c11_n(m, 'month')}`, `Longer, by a factor of ${fr(1 + m, 1)}`];
    return MC({ q: `log λ = ${a} ${s11(b)} × annual_plan, with λ the monthly churn rate. How does the mean time to churn of annual-plan customers compare with that of the others?`, a: R[0], x: R.slice(1),
      h: 'The mean time to churn of an exponential model is 1 / λ.', s: [`The annual plan multiplies λ by e<sup>${b}</sup>, so it multiplies 1 / λ by e<sup>${m}</sup>.`], e: `<b>${R[0]}</b>: ${f1d(1 / l1)} vs ${f1d(1 / l0)} months. A negative β lowers the churn rate and lengthens the expected lifetime.` }); } },
  cq(2, 'What does a censored observation contribute to the likelihood?', 'The survival probability S(t) at that time', ['The density f(t) at the censoring time', 'Nothing, since the event is not seen', 'The probability F(t) of churning before t'],
    'You know the event happened after t, not at t.', 'Observed events contribute the density f(t) = λe<sup>−λt</sup>; censored rows contribute S(t) = 1 − F(t) = e<sup>−λt</sup>, the probability of surviving past t.'),
  { d: 2, f: () => { const D = churn11(), r = sum(D.c) / sum(D.m);
    return NUM({ q: `Six customers: months observed ${vec7(D.m)}; churned (1) or still active (0): ${vec7(D.c)}. Exponential model. What is the maximum-likelihood churn rate per month? Round to 3 decimals.`, ans: r, tol: .0006, fa: f3(r),
      h: 'λ̂ = number of churn events / total months observed.', s: [`${sum(D.c)} / ${sum(D.m)}.`], e: `<b>${f3(r)}</b>. Censored months count in the denominator.` }); } },
  { d: 3, f: () => { const D = churn11(), v = sum(D.m) / sum(D.c), nv = sum(D.m.filter((_, i) => D.c[i])) / sum(D.c);
    return NUM({ q: `Same kind of data: months ${vec7(D.m)}; churned ${vec7(D.c)}. What is the maximum-likelihood <b>mean</b> time to churn (1 / λ̂)? Round to 1 decimal.`, ans: v, tol: .06, fa: f1d(v),
      h: 'Total months over number of events.', s: [`${sum(D.m)} / ${sum(D.c)}.`], e: `<b>${f1d(v)}</b> months. Averaging only the churners would give ${f1d(nv)}.` }); } },
  cq(3, 'In an exponential survival model, the hazard (instant churn rate among those still active)…', 'Is constant over tenure', ['Rises steadily with tenure', 'Falls steadily with tenure', 'Equals the survival probability'],
    'P(T > s + t | T > s) = P(T > t).', 'If churn risk falls after the first months, a Weibull or a piecewise-constant hazard fits better.'),
];
const m11rBrown = [
  { d: 1, f: () => RMC({ q: '<code>months</code> is time observed and <code>churned</code> is 1 if the customer left. Which brms call handles censoring?', a: 'brm(months | cens(1 - churned) ~ plan, family = exponential, data = d)', x: ['brm(months | trunc(ub = 12) ~ plan, family = exponential, data = d)', 'brm(months | cens(churned) ~ plan, family = exponential, data = d)', 'brm(churned | trials(months) ~ plan, family = binomial, data = d)'],
      h: 'In brms, cens = 1 marks a right-censored row.', e: 'Active customers (churned = 0) are the censored ones, so the indicator is 1 − churned.' }) },
  { d: 1, f: () => { const l = pick([.05, .1, .2]), t = pick([3, 6, 12]), s = Math.exp(-l * t);
    return NUM({ q: 'Exponential churn model. Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`rate <- ${l}; t <- ${t}          # churn rate per month, months`, '# TODO: probability a customer is still active at t', 'S'), ans: s, tol: .0006, fa: f3(s),
      h: 'Survival function of the exponential.', s: ['<code>S &lt;- exp(____)</code>', SOL(`rate <- ${l}; t <- ${t}`, 'S <- exp(-rate * t)', 'S')], e: `<b>${f3(s)}</b>. <code>pexp(t, rate, lower.tail = FALSE)</code> gives the same.` }); } },
  { d: 2, f: () => { const D = churn11(), r = sum(D.c) / sum(D.m);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`months  <- c(${D.m.join(', ')})`, `churned <- c(${D.c.join(', ')})       # 1 = left, 0 = still active (censored)`, '# TODO: maximum-likelihood monthly churn rate', 'rate'), ans: r, tol: .0006, fa: f3(r),
      h: 'Censored customers add exposure but no event.', s: ['Events over total time observed.', SOL(`months  <- c(${D.m.join(', ')})`, `churned <- c(${D.c.join(', ')})`, 'rate <- sum(churned) / sum(months)', 'rate')], e: `<b>${f3(r)}</b> per month.` }); } },
  { d: 2, f: () => { const D = churn11(), ob = D.m.filter((_, i) => D.c[i]), naive = sum(ob) / ob.length, ok = sum(D.m) / sum(D.c);
    return NUM({ q: `Months observed: ${D.m.join(', ')}; churned (1) or still active (0): ${D.c.join(', ')}. Write code for the exponential-model mean time to churn minus the naive mean over churners only. Round to 1 decimal.`, ans: ok - naive, tol: .06, fa: f1d(ok - naive),
      h: 'Mean time = 1 / rate = total months / events.', s: ['Naive: <code>mean(months[churned == 1])</code>.', SOL(`months  <- c(${D.m.join(', ')})`, `churned <- c(${D.c.join(', ')})`, 'sum(months) / sum(churned) - mean(months[churned == 1])')], e: `<b>${f1d(ok - naive)}</b> months: ignoring active customers makes churn look faster.` }); } },
  { d: 2, f: () => { const a = pick([2.3, 2.8, 3.2]), r = Math.exp(-a);
    return NUM({ q: 'Output of <code>survreg(Surv(months, churned) ~ 1, dist = "exponential")</code> on data you don\'t have. What monthly churn rate does it imply? Round to 3 decimals.', v: code('#> Coefficients:', '#> (Intercept)', `#>    ${fx(a, 3)}`), ans: r, tol: .0006, fa: f3(r),
      h: 'survreg models log(time), not log(rate).', s: [`Mean time = e<sup>${a}</sup>; the rate is its inverse.`, SOL(`exp(-${a})`)], e: `<b>${f3(r)}</b> per month (mean time ${f1d(Math.exp(a))} months).` }); } },
  { d: 3, f: () => { const m = [rint(2, 10), rint(2, 10), rint(5, 15)], l = pick([.1, .2]), ok = Math.log(l) * 2 - l * sum(m), bad = 3 * Math.log(l) - l * sum(m);
    return NUM({ q: 'The code should give the log-likelihood of an exponential churn model where the third customer is still active (censored). It printed the value shown. Fix it: what should it print? Round to 2 decimals.', v: code(`months <- c(${m.join(', ')}); churned <- c(1, 1, 0); l <- ${l}`, 'll <- dexp(months, l, log = TRUE)', 'sum(ll)', `#> [1] ${fx(bad, 4)}`), ans: ok, tol: .006, fa: f2(ok),
      h: 'What does a censored row contribute?', s: ['Censored rows contribute log S(t) = −λt, not the density.', SOL(`months <- c(${m.join(', ')}); churned <- c(1, 1, 0); l <- ${l}`, 'll <- ifelse(churned == 1, dexp(months, l, log = TRUE),', '             pexp(months, l, lower.tail = FALSE, log.p = TRUE))', 'sum(ll)')], e: `<b>${f2(ok)}</b>.` }); } },
  { d: 3, f: () => { const D = churn11(), t = pick([12, 24]), v = Math.exp(-t * sum(D.c) / sum(D.m));
    return NUM({ q: `Write the code: estimate the churn rate from the data below, then the probability that a new subscriber is still active after ${t} months. Round to 3 decimals.`, v: code(`months  <- c(${D.m.join(', ')})`, `churned <- c(${D.c.join(', ')})`), ans: v, tol: .0006, fa: f3(v),
      h: 'Rate first (with censoring), then S(t).', s: ['<code>rate &lt;- sum(churned) / sum(months)</code>', SOL(`months  <- c(${D.m.join(', ')})`, `churned <- c(${D.c.join(', ')})`, 'rate <- sum(churned) / sum(months)', `exp(-rate * ${t})`)], e: `<b>${f3(v)}</b>.` }); } },
];

// ---------- stripe challenges ----------
const BOSS11 = {
  white: () => { const p = pick([.35, .15, .65]), x = pick([3.2, -1.7, 2.4]);
    return { ref: 'Inspired by practice problems 11E1, 11E2 and 11M3 (log-odds and the logit link)', parts: [
      c11_lbMC({ q: `(a) An event has probability ${p}. In which range are its log-odds?`, x0: lg11(p), h: '', e: `<b>${c11_lb(lg11(p))}</b>: the odds are ${p} / ${fr(1 - p, 2)} ≈ ${f2(p / (1 - p))}, and log-odds −1 and 1 are odds of about 0.37 and 2.7. Exactly: ${f3(lg11(p))}.` }),
      c11_pbMC(`(b) An event has log-odds ${x}. In which range is its probability?`, il11(x), '', [], `<b>${c11_pb(il11(x))}</b>: p = ${f3(il11(x))}. Log-odds beyond ±1.4 put p outside 0.2–0.8.`),
      MC({ q: '(c) Why is the logit link a natural choice for a binomial model?', a: 'It maps (0, 1) onto the whole real line', x: ['It makes the posterior exactly Normal', 'It makes the effect of x on p constant', 'It maps the real line onto (0, ∞)'], h: '', e: 'Any linear predictor becomes a valid probability.' })] }; },
  yellow: () => { const b = pick([1.7, .9, .5]), [p0, OR] = pick([[.1, 3], [.2, 4], [.25, 3], [.2, 2]]), o1 = OR * p0 / (1 - p0), p1 = o1 / (1 + o1), A = `It multiplies the odds by e<sup>${b}</sup>`;
    return { ref: 'Inspired by practice problem 11E3 (relative and absolute effects of a coefficient)', parts: [
      MC({ q: `(a) A logistic coefficient is ${b}. What does a one-unit increase in x do?`, a: A, x: [`It multiplies the probability by e<sup>${b}</sup>`, `It adds ${b} to the probability`, `It multiplies the odds by ${b}`], h: '', e: `<b>${A}</b> = ${f2(Math.exp(b))}. β adds to the log-odds, so e<sup>β</sup> multiplies the odds.` }),
      NUM({ q: `(b) Another coefficient has odds ratio ${OR}. Baseline probability ${p0}. Probability after a one-unit increase? Round to 3 decimals.`, ans: p1, tol: .0006, fa: f3(p1), h: '', s: [], e: `<b>${f3(p1)}</b>: odds ${c11_q(p0 / (1 - p0))} × ${OR} = ${c11_q(o1)}, and ${c11_q(o1)} / (1 + ${c11_q(o1)}).` }),
      MC({ q: '(c) Same odds ratio, baseline 0.99. The absolute change in probability is…', a: 'Much smaller than in (b)', x: ['About the same as in (b)', `About ${OR} times as large as in (b)`, 'Much larger than in (b)'], h: '', e: 'Relative effects can be large while absolute effects are negligible.' })] }; },
  orange: () => { const n = pick([8, 10]), k = rint(2, n - 2), S = simp11();
    return { ref: 'Inspired by practice problem 11M1 and the admissions example (aggregation and Simpson’s paradox)', parts: [
      MC({ q: '(a) Why does the likelihood change when 0/1 rows are aggregated into binomial counts, while the posterior does not?', a: 'It adds a constant C(n, k) that cancels', x: ['Aggregation loses information about p', 'The prior changes with aggregation', 'It adds a factor C(n, k) that depends on p'], h: '', e: 'A constant multiplies the likelihood and cancels in the posterior.' }),
      MC({ q: `(b) ${k} purchases in ${n} visits. At the same p, which is larger: the binomial or the 0/1 log-likelihood?`, a: 'The binomial one, by the same amount at every p', x: ['The 0/1 one, by the same amount at every p', 'The binomial one, by the most where p is near k/n', 'Neither, the two are equal at every value of p'], h: '', e: `<b>The binomial one, by the same amount at every p</b>: log C(${n}, ${k}) = ${f2(Math.log(choose(n, k)))}, a constant that does not depend on p.` }),
      NUM({ q: `(c) Purchases by promo and channel:${S.html}Pooled conversion of promo B? Round to 3 decimals.`, ans: S.aB, tol: .0006, fa: f3(S.aB), h: '', s: [], e: `<b>${f3(S.aB)}</b>, above A’s ${f3(S.aA)}.` })] }; },
  green: () => { const b = pick([1.7, .3, -.4]), a = pick([1, 2]), x = pick([1, 2]), eta = +(a + b * x).toFixed(2), bx = +(b * x).toFixed(2), A = `It is multiplied by e<sup>${b}</sup>`, C = `e<sup>${eta}</sup>`;
    return { ref: 'Inspired by practice problems 11M2 and 11M4 (Poisson coefficients and the log link)', parts: [
      MC({ q: `(a) A Poisson coefficient is ${b}. What does a one-unit increase in x do to the expected count?`, a: A, x: [`It goes up by e<sup>${b}</sup> units`, `It is multiplied by ${b}`, `It is multiplied by e<sup>${-b}</sup>`], h: '', e: `<b>${A}</b> = ${f3(Math.exp(b))}: a rate ratio.` }),
      MC({ q: '(b) Why a log link for a Poisson model?', a: 'It keeps the expected count positive', x: ['Counts are always Normal on the log scale', 'It makes the variance constant', 'It turns counts into probabilities'], h: '', e: 'It also makes effects multiplicative.' }),
      MC({ q: `(c) log λ = ${a} ${s11(b)} x. Which expression gives the expected count at x = ${x}?`, a: C, x: [`${eta}`, `e<sup>${a}</sup> ${s11(bx)}`, `${a} + e<sup>${bx}</sup>`], h: '', e: `<b>${C}</b> = ${f2(Math.exp(eta))}.` })] }; },
  blue: () => { const a = pick([.5, 1]), k1 = 7 * rint(3, 6), k2 = rint(3, 9), B = `30 × e<sup>${a}</sup>`;
    return { ref: 'Inspired by practice problem 11E4 (why Poisson models need offsets)', parts: [
      MC({ q: '(a) When does a Poisson regression need an offset?', a: 'When rows have different exposures', x: ['Whenever the counts include zeros', 'When the variance exceeds the mean', 'When predictors are measured in logs'], h: '', e: 'The offset log τ puts every row on the same rate scale.' }),
      MC({ q: `(b) Daily log rate α = ${a}. Which expression gives the expected orders in a 30-day row?`, a: B, x: [`e<sup>30 × ${a}</sup>`, `30 + e<sup>${a}</sup>`, `e<sup>${a}</sup> / 30`], h: '', e: `<b>${B}</b> ≈ ${f1d(30 * Math.exp(a))}: rate × exposure.` }),
      NUM({ q: `(c) Store A: ${k1} orders in 7 days. Store B: ${k2} orders in 1 day. Ratio of A’s daily rate to B’s? Round to 2 decimals.`, ans: (k1 / 7) / k2, tol: .006, fa: f2((k1 / 7) / k2), h: '', s: [], e: `<b>${f2((k1 / 7) / k2)}</b>.` })] }; },
  purple: () => { const s = [0, pick([.5, 1]), pick([-1, .2])], p = sm11(s), sh = pick([[.5, .3, .2], [.2, .5, .3]]);
    return { ref: 'Inspired by section 11.3 (categorical outcomes, predictors matched to outcomes or to observations)', parts: [
      MC({ q: `(a) Scores (${s.join(', ')}) for brands A, B, C. Brand B’s score rises. What happens to the shares of A and C?`, a: 'A and C both fall by the same proportion', x: ['A and C both rise by the same proportion', 'Only A falls, while C stays the same', 'Only C falls, while A stays the same'], h: '', e: `<b>A and C both fall by the same proportion</b>: p<sub>A</sub> / p<sub>C</sub> = e<sup>s<sub>A</sub> − s<sub>C</sub></sup> does not involve s<sub>B</sub>. Now A ${f3(p[0])}, B ${f3(p[1])}, C ${f3(p[2])}.` }),
      MC({ q: '(b) Customer income predicts brand choice. How many income coefficients does a 3-brand multinomial logit need?', a: 'Two, one per non-reference brand', x: ['One, shared by all three brands', 'Three, one for each of the brands', 'None, since income is constant'], h: '', e: 'Income is the same for every option a customer faces, so its effect must differ by brand.' }),
      NUM({ q: `(c) Shares A ${sh[0]}, B ${sh[1]}, C ${sh[2]}. Brand A is removed. B’s new share under IIA? Round to 3 decimals.`, ans: sh[1] / (sh[1] + sh[2]), tol: .0006, fa: f3(sh[1] / (sh[1] + sh[2])), h: '', s: [], e: `<b>${f3(sh[1] / (sh[1] + sh[2]))}</b>.` })] }; },
  brown: () => { const D = churn11(), l = pick([.05, .1]), t = pick([6, 12]);
    return { ref: 'Inspired by section 11.4 (censoring and survival)', parts: [
      NUM({ q: `(a) Months ${vec7(D.m)}; churned ${vec7(D.c)}. Maximum-likelihood churn rate? Round to 3 decimals.`, ans: sum(D.c) / sum(D.m), tol: .0006, fa: f3(sum(D.c) / sum(D.m)), h: '', s: [], e: `<b>${f3(sum(D.c) / sum(D.m))}</b>.` }),
      MC({ q: `(b) λ = ${l} per month, and S(${t}) is the probability of still being active after ${t} months. Which equals S(${2 * t})?`, a: `S(${t}) × S(${t})`, x: [`S(${t}) / 2`, `2 × S(${t})`, `S(${t}) − ${l} × ${t}`], h: '', e: `<b>S(${t}) × S(${t})</b>: e<sup>−${l} × ${2 * t}</sup> = (e<sup>−${l} × ${t}</sup>)² = ${f3(Math.exp(-2 * l * t))}. A constant hazard has no memory.` }),
      MC({ q: '(c) You fit the model treating every active customer as if they churned today. The estimated mean lifetime is…', a: 'Too short', x: ['Too long', 'Unbiased', 'Undefined'], h: '', e: 'Treating censored times as events adds churns that did not happen.' })] }; },
};

// ---------- lessons ----------
const CH11_LESSONS = {
white: `
${kt([['GLM', 'Generalized linear model: likelihood + link + linear predictor', 'y ~ Dist(θ), f(θ) = α + βx'], ['Logistic regression', 'Binomial (or Bernoulli) GLM with a logit link', 'for 0/1 or k-of-n outcomes'], ['Odds', 'p / (1 − p)', '0.2 → 0.25'], ['Log-odds (logit)', 'log(p / (1 − p))', 'any real number'], ['Inverse logit', 'p = 1 / (1 + e<sup>−x</sup>)', 'R: plogis(x)'], ['Prior check on the outcome scale', 'Simulate p from the priors', 'Normal(0, 1.5) on α ≈ flat on p']])}
<div class="eq">y<sub>i</sub> ~ Binomial(n<sub>i</sub>, p<sub>i</sub>),&nbsp;&nbsp; logit(p<sub>i</sub>) = α + β x<sub>i</sub></div>
<p class="terms">y = purchases · n = trials (1 for a 0/1 row) · p = purchase probability · α = log-odds at x = 0 · β = change in log-odds per unit of x · x = discount</p>
${xyPlot({ xr: [0, 40], yr: [0, 1], xt: [0, 10, 20, 30, 40], yt: [0, .5, 1], fns: [{ f: x => il11(-2 + .1 * x) }, { f: x => .5, color: '#C9CDCB', wd: 1 }], xl: 'discount (points)', yl: 'p', w: 280, h: 160, label: 'logistic curve of purchase probability against discount' })}
<p class="terms">Curve: logit(p) = −2 + 0.1 × discount</p>
<p>Each 10 points of discount adds 1 to the log-odds, but the probability gain depends on where you are: +0.23 from 10 to 20 points, +0.15 from 30 to 40. The slope is β p (1 − p), largest at p = 0.5.</p>`,
yellow: `
${kt([['Relative effect', 'A ratio: how much the odds (or the risk) are multiplied', 'odds ratio = e<sup>β</sup>'], ['Absolute effect', 'A difference on the outcome scale', 'p₁ − p₀ (risk difference)'], ['Relative risk', 'p₁ / p₀', '≈ odds ratio when p is small'], ['Average marginal effect', 'Mean absolute effect over the people you target', 'average of p₁ − p₀ by row']])}
<div class="eq">odds₁ = e<sup>β</sup> × odds₀,&nbsp;&nbsp; p₁ = odds₁ / (1 + odds₁)</div>
<p class="terms">odds₀ = p₀ / (1 − p₀), the baseline odds · e<sup>β</sup> = odds ratio · p₁ = probability with the treatment</p>
${tbl(['Baseline p₀', 'p₁ with odds ratio 2', 'Absolute lift'], [0.01, 0.1, 0.3, 0.5, 0.9].map(p => { const o = 2 * p / (1 - p), q = o / (1 + o); return [String(p), f3(q), f3(q - p)]; }), 3)}
<p>The same odds ratio gives a lift of 0.010 or 0.167 depending on the baseline. Report relative effects to compare causes; report absolute effects, computed for the actual customer mix, to make decisions.</p>`,
orange: `
${kt([['Bernoulli rows', 'One row per trial, y ∈ {0, 1}', 'glm(y ~ x, binomial)'], ['Aggregated binomial', 'One row per group: k successes of n', 'glm(cbind(k, n − k) ~ x, binomial)'], ['Multiplicity', 'C(n, k): orderings of k successes', 'constant in the parameters'], ['Simpson’s paradox', 'A trend reverses when groups are combined', 'a third variable drives both'], ['Total vs direct effect', 'With or without conditioning on a mediator', 'decide from the causal graph']])}
<div class="eq">P(k | n, p) = C(n, k) p<sup>k</sup> (1 − p)<sup>n − k</sup></div>
<p class="terms">k = successes · n = trials · p = success probability · C(n, k) = n! / (k! (n − k)!)</p>
${tbl(['Channel', 'A: buys / visitors', 'B: buys / visitors'], [['Email', '16 / 20 = 0.80', '60 / 80 = 0.75'], ['Social', '16 / 80 = 0.20', '3 / 20 = 0.15'], ['Pooled', '32 / 100 = 0.32', '63 / 100 = 0.63']], 2)}
<p>A wins in both channels and loses pooled, because A was mostly shown in Social, where everyone converts less. Same posterior for both data formats, but different likelihood constants: never compare WAIC or PSIS-LOO across them.</p>`,
green: `
${kt([['Poisson regression', 'Poisson GLM with a log link', 'counts with no fixed maximum'], ['Expected count', 'λ = e<sup>α + βx</sup>', 'mean = variance = λ'], ['Rate ratio', 'Multiplier per unit of x', 'e<sup>β</sup>'], ['Log-normal prior mean', 'If α ~ Normal(μ, σ), mean of e<sup>α</sup>', 'e<sup>μ + σ²/2</sup>'], ['Elasticity', 'Slope on log(x) with a log link', '% change in λ per % change in x']])}
<div class="eq">y<sub>i</sub> ~ Poisson(λ<sub>i</sub>),&nbsp;&nbsp; log λ<sub>i</sub> = α + β log(price<sub>i</sub>)</div>
<p class="terms">y = orders in a day · λ = expected orders · α = log expected orders at price 1 · β = price elasticity · price = unit price</p>
${bars(['0', '1', '2', '3', '4', '5', '6', '7', '8'], [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => dpois11(k, 3)), 3)}
<p class="terms">Bars: Poisson(λ = 3), the probability of each daily order count</p>
<p>Priors live on the log scale: Normal(0, 10) on α implies a mean count near e<sup>50</sup>. Normal(3, 0.5) keeps expected counts mostly between about 7 and 55. Effects multiply, so the same β adds more orders to busy stores.</p>`,
blue: `
${kt([['Exposure', 'Size of the window a count was observed over', 'days, visitors, area'], ['Rate', 'Expected count per unit of exposure', 'λ = μ / τ'], ['Offset', 'log τ added to the linear predictor, coefficient fixed at 1', 'offset(log(days))'], ['Pooled rate (no predictors)', 'Maximum-likelihood rate', 'Σk / Στ']])}
<div class="eq">y<sub>i</sub> ~ Poisson(μ<sub>i</sub>),&nbsp;&nbsp; log μ<sub>i</sub> = log τ<sub>i</sub> + α + β x<sub>i</sub></div>
<p class="terms">μ = expected count in the row · τ = exposure of the row · α = log rate per unit of exposure at x = 0 · β = change in log rate per unit of x</p>
${tbl(['Store', 'Orders', 'Days', 'Rate per day'], [['A', '35', '7', '5.0'], ['B', '6', '1', '6.0']])}
<p>Raw counts say A is almost six times busier; rates say B is busier. The offset keeps the outcome as a count (with the right Poisson variance) while the parameters describe rates.</p>`,
purple: `
${kt([['Multinomial (categorical) logistic regression', 'Choice among K unordered options', 'K − 1 linear models + a reference'], ['Softmax', 'Turns scores into probabilities', 'p<sub>k</sub> = e<sup>s<sub>k</sub></sup> / Σ e<sup>s<sub>j</sub></sup>'], ['Alternative-specific predictor', 'Varies by option (its price)', 'one shared β: conditional logit'], ['Individual-specific predictor', 'Varies by person (income)', 'one β per non-reference option'], ['IIA', 'Independence of irrelevant alternatives', 'p<sub>A</sub> / p<sub>B</sub> ignores other options'], ['Poisson trick', 'Multinomial fit as one Poisson model per option', 'p<sub>k</sub> = λ<sub>k</sub> / Σλ']])}
<div class="eq">s<sub>k</sub> = α<sub>k</sub> + β × price<sub>k</sub>,&nbsp;&nbsp; p<sub>k</sub> = e<sup>s<sub>k</sub></sup> / Σ<sub>j</sub> e<sup>s<sub>j</sub></sup></div>
<p class="terms">s<sub>k</sub> = score (utility) of brand k · α<sub>k</sub> = brand constant (0 for the reference) · β = price sensitivity shared across brands · p<sub>k</sub> = choice probability</p>
${tbl(['Brand', 'α', 'Price', 'Score', 'Share'], (() => { const a = [0, .5, -.2], pr = [2, 3, 2.5], s = a.map((v, i) => v - 1 * pr[i]), p = sm11(s); return ['A', 'B', 'C'].map((n, i) => [n, String(a[i]), String(pr[i]), fr(s[i], 2), f3(p[i])]); })())}
<p>With β = −1, B’s brand premium does not make up for its higher price. Removing C splits C’s share between A and B in proportion to their current shares, which is the IIA assumption.</p>`,
brown: `
${kt([['Survival (time-to-event) analysis', 'Models the time until an event', 'churn, failure, adoption'], ['Right censoring', 'Event not yet observed when the study ends', 'T > t'], ['Exponential model', 'Constant hazard λ', 'mean time 1 / λ'], ['Survival function', 'P(T > t)', 'S(t) = e<sup>−λt</sup>'], ['Hazard', 'Instant event rate among those at risk', 'λ (constant here)']])}
<div class="eq">L = Π<sub>events</sub> λe<sup>−λt<sub>i</sub></sup> × Π<sub>censored</sub> e<sup>−λt<sub>i</sub></sup>,&nbsp;&nbsp; λ̂ = (number of events) / Σ t<sub>i</sub></div>
<p class="terms">L = likelihood · λ = churn rate per month · t<sub>i</sub> = months observed for customer i · events = customers who churned · censored = customers still active</p>
${xyPlot({ xr: [0, 36], yr: [0, 1], xt: [0, 12, 24, 36], yt: [0, .5, 1], fns: [{ f: t => Math.exp(-.05 * t) }, { f: t => Math.exp(-.1 * t), color: 'var(--green)' }], xl: 'months', yl: 'S(t)', w: 280, h: 160, label: 'survival curves for two churn rates' })}
<p class="terms">Black: λ = 0.05 (mean 20 months) · green: λ = 0.10 (mean 10 months)</p>
<p>Censored customers are the long survivors. Dropping them, or treating them as churned, biases the lifetime down. With a log link, log λ = α + βx gives each segment its own churn rate.</p>`,
black: `<p>The grading mixes every belt of this module, with and without R.</p><ul><li>10 questions at Level 2 and 3.</li><li>No hints.</li><li>8 correct earns the black belt, and every belt you have not earned yet.</li></ul>
<p><b>Same idea, other names.</b> A binomial GLM with a logit link is logistic regression; with a log link on counts it is Poisson (log-linear) regression. Relative vs absolute effects are also called odds ratio (or rate ratio) vs risk difference; the average absolute effect over a sample is the average marginal effect. Some texts call the odds ratio “proportional odds”, but in most software that name means an ordinal model (MASS::polr, brms cumulative). Exposure enters as an offset. A multinomial fit as separate Poisson models is the Poisson trick (or Poisson–multinomial equivalence). Predictors “matched to outcomes” are alternative-specific (conditional logit, discrete choice); “matched to observations” are individual-specific. The exponential survival model is the simplest parametric survival model; Weibull and Cox models relax the constant hazard.</p>`
};

const CH11_BELTS = [
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#C9CDCB', section: '11.1 Binomial regression', skill: 'Logistic regression', blurb: 'Odds, log-odds and the logit link.', gens: m11White, rgens: m11rWhite, boss: BOSS11.white, rnote: ['m <- glm(buy ~ disc, family = binomial, data = d)', 'coef(m)                                    # log-odds scale', 'predict(m, newdata = nd, type = "response")  # probabilities', 'qlogis(0.2); plogis(-1.39)                   # logit and inverse logit', 'mean(plogis(rnorm(1e4, 0, 1.5)) > 0.99)      # prior check'] },
  { id: 'yellow', name: 'Yellow', color: '#F5C842', edge: '#C99A12', section: '11.1 Binomial regression', skill: 'Relative and absolute effects', blurb: 'Odds ratios versus changes in probability.', gens: m11Yellow, rgens: m11rYellow, boss: BOSS11.yellow, rnote: ['exp(coef(m)["promo"])                        # odds ratio', 'p0 <- plogis(a); p1 <- plogis(a + b)', 'p1 - p0                                      # absolute effect', 'p1 / p0                                      # relative risk', 'mean(plogis(eta + b) - plogis(eta))          # average marginal effect'] },
  { id: 'orange', name: 'Orange', color: '#F28C38', edge: '#C2620F', section: '11.1 Binomial regression', skill: 'Aggregated binomial and Simpson’s paradox', blurb: 'k of n, and trends that flip.', gens: m11Orange, rgens: m11rOrange, boss: BOSS11.orange, rnote: ['glm(cbind(k, n - k) ~ promo, family = binomial, data = d)', 'brm(k | trials(n) ~ promo, family = binomial, data = d)', 'dbinom(k, n, p)', 'aggregate(cbind(k, n) ~ promo, data = d, FUN = sum)     # pooled'] },
  { id: 'green', name: 'Green', color: '#2E9E61', edge: '#1F7A4D', section: '11.2 Poisson regression', skill: 'Poisson regression', blurb: 'Counts, the log link and rate ratios.', gens: m11Green, rgens: m11rGreen, boss: BOSS11.green, rnote: ['m <- glm(orders ~ log(price), family = poisson, data = d)', 'exp(coef(m))                                 # rate ratios', 'dpois(0:5, lambda = 3)', 'mean(exp(rnorm(1e4, 3, 0.5)))                # prior mean count'] },
  { id: 'blue', name: 'Blue', color: '#3B82F6', edge: '#2563C9', section: '11.2 Poisson regression', skill: 'Exposure and offsets', blurb: 'Rates from counts over different windows.', gens: m11Blue, rgens: m11rBlue, boss: BOSS11.blue, rnote: ['glm(orders ~ promo + offset(log(days)), family = poisson, data = d)', 'brm(orders ~ promo + offset(log(days)), family = poisson, data = d)', 'sum(k) / sum(tau)                             # pooled rate'] },
  { id: 'purple', name: 'Purple', color: '#8B5CF6', edge: '#6B3FD6', section: '11.3 Multinomial and categorical models', skill: 'Multinomial logistic regression', blurb: 'Softmax, choice and IIA.', gens: m11Purple, rgens: m11rPurple, boss: BOSS11.purple, rnote: ['brm(brand ~ income, family = categorical, data = d)', 'nnet::multinom(brand ~ income, data = d)', 's <- a + b * price; exp(s) / sum(exp(s))     # softmax', 'lambda / sum(lambda)                          # Poisson trick'] },
  { id: 'brown', name: 'Brown', color: '#8A5A34', edge: '#64401F', section: '11.4 Censoring and survival', skill: 'Censoring and survival', blurb: 'Time to churn with active customers.', gens: m11Brown, rgens: m11rBrown, boss: BOSS11.brown, rnote: ['brm(months | cens(1 - churned) ~ plan, family = exponential, data = d)', 'survival::survreg(Surv(months, churned) ~ plan, dist = "exponential", data = d)', 'sum(churned) / sum(months)                    # rate MLE', 'pexp(t, rate, lower.tail = FALSE)             # S(t)'] },
  { id: 'black', name: 'Black', color: '#1C1F24', edge: '#000000', section: 'Module exam', skill: 'Grading', blurb: '10 mixed questions. Pass with 8.', gens: [], rgens: [], exam: true },
];


// ---------- Module 11 · context exercises (Elo, logit ratings, Poisson goal models, 1X2 odds; pricing) ----------
const x11elo = d => 1 / (1 + Math.pow(10, -d / 400));
const x11odds = [[2.10, 3.40, 3.80], [1.80, 3.60, 4.75], [2.50, 3.20, 2.90], [1.55, 4.20, 6.00], [3.10, 3.30, 2.30]];
// two players across two seasons: the first one wins each season and loses overall (Simpson)
const x11simp = [{ a: [[12, 48], [183, 582]], b: [[104, 411], [45, 140]] }, { a: [[9, 40], [150, 500]], b: [[90, 350], [30, 96]] }];
const x11cens = () => { const t = Array.from({ length: 6 }, () => rint(4, 30)), e = t.map(() => Math.random() < .65 ? 1 : 0); e[0] = 1; e[5] = 0; t[5] = 60; return { t, e, k: sum(e), T: sum(t) }; };

// ---------- White · logistic regression (Elo and logit ratings) ----------
addCtx(CH11_BELTS, 'white', [
  { d: 1, f: () => { const ra = pick([1550, 1600, 1650]), rb = pick([1450, 1500, 1550, 1600]), h = pick([0, 50, 65]), d = ra + h - rb, p = x11elo(d);
    const R = ['Between 0 and 0.5', 'Exactly equal to 0.5', 'Between 0.5 and 0.9', 'Between 0.9 and 1'], k = d < 0 ? 0 : d === 0 ? 1 : p < .9 ? 2 : 3;
    return MC({ q: `Elo ratings: home team ${ra}, away team ${rb}, home advantage ${h} points. P(home win) = 1 / (1 + 10<sup>−d/400</sup>), with d = home rating + advantage − away rating. Where is P(home win)?`, a: R[k], x: R.filter((_, i) => i !== k),
      h: 'Compute d first.', s: [`d = ${ra} + ${h} − ${rb} = ${d}. d = 0 gives exactly 0.5; reaching 0.9 needs 10<sup>−d/400</sup> = 1/9, which takes d ≈ 380.`], e: `<b>${R[k]}</b>: P(home win) = ${f3(p)}.` }); } },
  { d: 2, f: () => { const K = pick([20, 30]), E = pick([.64, .36, .5, .76]), r = pick([0, 1]), ch = K * (r - E);
    return NUM({ q: `After a game, Elo updates: new = old + K × (result − expected), with K = ${K}. The team was expected to win with probability ${E} and ${r ? 'won' : 'lost'}. By how many points does its rating change? (Negative for a drop.)`, ans: ch, tol: .06, fa: fr(ch, 1),
      h: 'result = 1 for a win, 0 for a loss; expected = pre-game win probability.', s: [`${K} × (${r} − ${E}).`], e: `<b>${fr(ch, 1)}</b>. Surprises move ratings more than expected results.` }); } },
  cq(3, 'In logistic-regression terms, an Elo difference d enters the model as…', 'A log-odds equal to 0.0058 × d',
    ['A probability equal to d / 400', 'A log-odds equal to d / 400', 'An odds ratio equal to 400 / d'],
    '1 / (1 + 10<sup>−d/400</sup>) = 1 / (1 + e<sup>−d ln 10 / 400</sup>).', 'Elo is a logistic model with slope ln(10)/400 ≈ 0.0058 per rating point. A Bayesian logit rating model estimates that slope and the ratings from data.'),
], [
  { d: 1, f: () => { const d = pick([100, 200, -100, 150]), p = x11elo(d);
    return NUM({ q: 'Elo ratings. Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`diff <- ${d}        # home Elo + home advantage - away Elo`, '# TODO: home win probability (Elo formula)', 'p'), ans: p, tol: .0006, fa: f3(p),
      h: 'Elo uses base 10 and a scale of 400.', s: ['<code>p &lt;- 1 / (1 + 10^(____))</code>', SOL(`diff <- ${d}`, 'p <- 1 / (1 + 10^(-diff / 400))', 'p')], e: `<b>${f3(p)}</b>.` }); } },
  { d: 2, f: () => { const a = pick([.22, .3]), b = pick([.004, .005, .006]), d = pick([50, 100, 150]), p = il11(a + b * d);
    return NUM({ q: `Output of <code>glm(home_win ~ elo_diff, family = binomial)</code> fit to games you don't have. Probability that the home team wins when the Elo difference is ${d}? Round to 3 decimals.`, v: code('#> Coefficients:', `#> (Intercept)    ${fx(a, 3)}`, `#> elo_diff       ${fx(b, 4)}`), ans: p, tol: .0006, fa: f3(p),
      h: 'Linear predictor, then inverse logit.', s: [`${a} + ${b} × ${d} = ${fr(a + b * d, 3)}.`, SOL(`plogis(${a} + ${b} * ${d})`)], e: `<b>${f3(p)}</b>. The intercept is the home advantage at equal ratings.` }); } },
]);

// ---------- Yellow · relative and absolute effects ----------
addCtx(CH11_BELTS, 'yellow', [
  { d: 1, f: () => { const b = pick([.2, .3, .4]), or = Math.exp(b), R = [`About ${fr(1 + b, 2)}`, `About ${fr(1 - b, 2)}`, `About ${b}`, `About ${fr(1 + b / 4, 3)}`];
    return MC({ q: `In a logit model of NFL home wins, the home coefficient is ${b}. Roughly what is the odds ratio for playing at home?`, a: R[0], x: R.slice(1),
      h: 'Odds ratio = e<sup>β</sup>, with β the log-odds coefficient.', s: ['For a small β, e<sup>β</sup> ≈ 1 + β.'], e: `<b>${R[0]}</b>: e<sup>${b}</sup> = ${f2(or)}, so home multiplies the odds of winning by about ${f2(or)}. β itself is on the log-odds scale, and the divide-by-4 rule is for probabilities, not odds.` }); } },
  { d: 2, f: () => { const p0 = pick([.5, .8, .9]), b = pick([.3, .4]), d = il11(lg11(p0) + b) - p0, R = [...new Set([b * p0 * (1 - p0), b, b * p0, b / 4, b * (1 - p0) / 4].map(v => `About ${f3(v)}`))].slice(0, 4);
    return MC({ q: `A team wins ${pc(p0)} of neutral-site games. Home advantage adds ${b} on the log-odds scale. Roughly how much does its win probability rise at home?`, a: R[0], x: R.slice(1),
      h: 'Near a probability p, a small change Δ in the log-odds moves p by about Δ × p (1 − p).', s: [`${b} × ${p0} × ${fr(1 - p0, 2)}.`], e: `<b>${R[0]}</b>; the exact rise is ${f3(d)}. The same log-odds shift moves p less as the baseline nears 0 or 1.` }); } },
  { d: 3, f: () => { const x = pick([.2, .4, .6]), o = pick([1.8, 2.0, 2.2]), p = il11(x), e = p * o - 1, ap = .5 + x / 4;
    const R = [ap * o - 1, x * o - 1, .5 * o - 1, (.5 + x / 2) * o - 1].map(v => `About ${v < -1e-9 ? '−' : v > 1e-9 ? '+' : ''}${f2(Math.abs(v))} per 1 staked`);
    return MC({ q: `Your logit model gives the home team log-odds ${x}. The bookmaker offers decimal odds ${o}. Expected profit per 1 staked = p × odds − 1. Which is closest?`, a: R[0], x: R.slice(1),
      h: 'Turn the log-odds into p first. Near p = 0.5, p ≈ 0.5 + log-odds / 4 (the divide-by-4 rule).', s: [`p ≈ 0.5 + ${x} / 4 = ${fr(ap, 3)}.`, `${fr(ap, 3)} × ${o} − 1.`], e: `<b>${R[0]}</b>. The exact p is ${f3(p)}, so the expected profit is ${f3(e)}. ${e > 0 ? 'Positive: a value bet if you trust the model.' : 'Negative: the price is too short.'} Implied probability = 1/${o} = ${f3(1 / o)}.` }); } },
], [
  { d: 1, f: () => { const x = pick([.3, .4, .5]), o = pick([2.0, 2.1, 2.3]), p = il11(x), e = p * o - 1;
    return NUM({ q: 'Value bet check. Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`p <- plogis(${x})       # model win probability`, `odds <- ${o}             # decimal odds offered`, '# TODO: expected profit per 1 staked', 'ev'), ans: e, tol: .0006, fa: f3(e),
      h: 'You win odds − 1 with probability p and lose 1 otherwise.', s: ['<code>ev &lt;- p * odds - ____</code>', SOL(`p <- plogis(${x})`, `odds <- ${o}`, 'ev <- p * odds - 1', 'ev')], e: `<b>${f3(e)}</b>.` }); } },
  { d: 2, f: () => { const x = pick([.3, .4, .5]), o = pick([2.0, 2.1, 2.3]), p = il11(x), k = (p * o - 1) / (o - 1);
    return NUM({ q: `A logit model gives log-odds ${x} for a home win; the bookmaker pays decimal odds ${o}. Write code for the Kelly fraction of the bankroll: (p × odds − 1) / (odds − 1). Round to 3 decimals.`, ans: k, tol: .0006, fa: f3(k),
      h: 'Convert log-odds to p first.', s: ['<code>p &lt;- plogis(____)</code>', SOL(`p <- plogis(${x}); odds <- ${o}`, '(p * odds - 1) / (odds - 1)')], e: `<b>${f3(k)}</b> of the bankroll.` }); } },
]);

// ---------- Orange · aggregated binomial and Simpson ----------
addCtx(CH11_BELTS, 'orange', [
  { d: 1, f: () => { const g = pick([82, 162]), w = rint(Math.round(g * .35), Math.round(g * .65)), p = w / g;
    return NUM({ q: `Instead of ${g} rows of 0/1 results, a season is one aggregated binomial row: ${w} wins in ${g} games. With an intercept-only logistic model and flat priors, what is the estimated win probability? Round to 3 decimals.`, ans: p, tol: .0006, fa: f3(p),
      h: 'An intercept-only binomial model recovers the observed proportion.', s: [`${w} / ${g}.`], e: `<b>${f3(p)}</b>. Aggregating gives the same likelihood for p as the 0/1 rows.` }); } },
  { d: 2, f: () => { const T = pick(x11simp), A = sum(T.a.map(r => r[0])) / sum(T.a.map(r => r[1])), B = sum(T.b.map(r => r[0])) / sum(T.b.map(r => r[1]));
    const R = ['Player A has the higher combined average', 'Player B has the higher combined average', 'Both have the same combined average', 'The combined averages cannot be compared'], big = r => r[0][1] > r[1][1] ? 1 : 2;
    return MC({ q: `Batting averages (hits / at-bats) over two seasons:<br>Player A: ${T.a.map(r => r.join('/')).join(' and ')}<br>Player B: ${T.b.map(r => r.join('/')).join(' and ')}<br>B has the higher average in each season. Combined over both seasons, whose average is higher?`, a: R[0], x: R.slice(1),
      h: 'A combined average is a weighted mean of the season averages, weighted by at-bats.', s: [`Season 1 averages are about ${f2(T.a[0][0] / T.a[0][1])} and ${f2(T.b[0][0] / T.b[0][1])}; season 2, about ${f2(T.a[1][0] / T.a[1][1])} and ${f2(T.b[1][0] / T.b[1][1])}. A bats mostly in season ${big(T.a)}, B mostly in season ${big(T.b)}.`], e: `<b>${R[0]}</b>: ${f3(A)} vs ${f3(B)}. Simpson’s paradox: B’s at-bats are concentrated in the weaker season.` }); } },
  cq(3, 'Why can a player lead in each season but trail when the seasons are combined?', 'Their at-bats are spread differently across seasons',
    ['Combined averages are computed with the wrong formula', 'Batting averages cannot be combined across seasons', 'The player who leads each season must have fewer hits'],
    'Weights matter when you pool rates.', 'The combined average is a weighted mean of season averages. If one player bats mostly in a high-average season, pooling favors him.'),
], [
  { d: 1, f: () => { const g = pick([82, 162]), w = rint(Math.round(g * .4), Math.round(g * .6)), x = lg11(w / g);
    return NUM({ q: 'Aggregated binomial: one row per season. Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`wins <- ${w}; games <- ${g}`, '# TODO: log-odds of winning implied by the record', 'lo'), ans: x, tol: .0006, fa: f3(x),
      h: 'An intercept-only binomial glm estimates exactly this.', s: ['<code>lo &lt;- qlogis(____ / ____)</code>', SOL(`wins <- ${w}; games <- ${g}`, 'lo <- qlogis(wins / games)', 'lo')], e: `<b>${f3(x)}</b>.` }); } },
  { d: 2, f: () => { const T = pick(x11simp), A = sum(T.a.map(r => r[0])) / sum(T.a.map(r => r[1])), bad = T.a.reduce((s, r) => s + r[0] / r[1], 0) / 2;
    return NUM({ q: 'The code should give the player\'s batting average over both seasons combined. It printed the value shown. Fix it: what should it print? Round to 3 decimals.', v: code(`hits <- c(${T.a.map(r => r[0]).join(', ')}); ab <- c(${T.a.map(r => r[1]).join(', ')})     # two seasons`, 'mean(hits / ab)', `#> [1] ${fx(bad, 4)}`), ans: A, tol: .0006, fa: f3(A),
      h: 'Is a short season as informative as a full one?', s: ['Pool the counts, then divide.', SOL(`hits <- c(${T.a.map(r => r[0]).join(', ')}); ab <- c(${T.a.map(r => r[1]).join(', ')})`, 'sum(hits) / sum(ab)')], e: `<b>${f3(A)}</b>.` }); } },
]);

// ---------- Green · Poisson regression (log-linear goal models) ----------
addCtx(CH11_BELTS, 'green', [
  { d: 1, f: () => { const mu = pick([1, 1.05]), h = pick([.1, .15]), at = pick([.1, .2, -.1]), df = pick([0, .1, -.1]), x = +(mu + h + at - df).toFixed(2), l = Math.exp(x);
    const R = [`About ${f1d(l)} goals`, `About ${f1d(x)} goals`, `About ${f1d(10 ** x)} goals`, `About ${f1d(Math.exp(-x))} goals`];
    return MC({ q: `NHL log-linear Poisson: log λ<sub>home</sub> = μ + home + attack<sub>home</sub> − defense<sub>away</sub> = ${mu} + ${h} + ${at} − (${df}). Roughly how many goals is the expected home score λ?`, a: R[0], x: R.slice(1),
      h: 'μ = league log rate, home = home advantage, attack/defense = team ratings. Add them up, then undo the log.', s: [`log λ = ${x}. With e ≈ 2.7, e<sup>${x}</sup> is ${x > 1 ? 'a bit above' : x < 1 ? 'a bit below' : 'about'} 2.7.`], e: `<b>${R[0]}</b>: e<sup>${x}</sup> = ${f2(l)}.` }); } },
  { d: 2, f: () => { const l = pick([2.5, 3, 3.5]), m = Math.ceil(l) - 1, tie = l === Math.floor(l), R = [`${m} and ${m + 1}, tied`, `Exactly ${c11_n(m, 'goal')}`, `Exactly ${c11_n(m + 1, 'goal')}`, `Exactly ${c11_n(m - 1, 'goal')}`], k = tie ? 0 : 1;
    return MC({ q: `A team’s goals follow Poisson(λ = ${l}). Which number of goals is most likely?`, a: R[k], x: R.filter((_, i) => i !== k),
      h: 'Compare neighbors: P(k + 1) / P(k) = λ / (k + 1).', s: ['Probabilities rise while k + 1 < λ and fall once k + 1 > λ.'], e: `<b>${R[k]}</b>. ${tie ? `With λ = ${l}, P(${m + 1}) / P(${m}) = 1, so both are modes.` : `The mode of a Poisson(${l}) is ${m}, the integer part of λ.`} ${[m - 1, m, m + 1].map(j => `P(${j}) = ${f3(dpois(j, l))}`).join(', ')}.` }); } },
  { d: 3, f: () => { const lh = pick([2.6, 3, 3.2]), la = pick([2.2, 2.5, 2.8]), L = fr(lh + la, 1), p = 1 - Math.exp(-L) * (1 + +L);
    const R = [`1 − e<sup>−${L}</sup> × (1 + ${L})`, `e<sup>−${L}</sup> × (1 + ${L})`, `1 − e<sup>−${L}</sup> × ${L}`, `1 − e<sup>−${L}</sup> × (1 + ${L} + ${L}²/2)`];
    return MC({ q: `Home goals ~ Poisson(${lh}), away goals ~ Poisson(${la}), independent. The total is Poisson(${L}). Which expression gives P(over 1.5 total goals)?`, a: R[0], x: R.slice(1),
      h: 'Over 1.5 means at least 2 goals: 1 − P(0) − P(1).', s: [`For a Poisson(L), P(0) = e<sup>−L</sup> and P(1) = L e<sup>−L</sup>, with L = λ<sub>home</sub> + λ<sub>away</sub>.`], e: `<b>${R[0]}</b> = ${f3(p)}. Fair decimal odds for the over: ${f2(1 / p)}. The last option is P(over 2.5).` }); } },
], [
  { d: 1, f: () => { const a = pick([.95, 1]), h = pick([.15, .2]), at = pick([.1, .15]), df = pick([.05, .1]), l = Math.exp(a + h + at - df);
    return NUM({ q: 'Log-linear goals model. Complete the TODO line. What does the last line print? Round to 2 decimals.', v: code(`int <- ${a}; home <- ${h}`, `att <- ${at}; def <- ${df}       # home attack, away defense`, '# TODO: expected home goals', 'lam'), ans: l, tol: .006, fa: f2(l),
      h: 'log λ = intercept + home + attack − defense.', s: ['<code>lam &lt;- exp(____)</code>', SOL(`int <- ${a}; home <- ${h}`, `att <- ${at}; def <- ${df}`, 'lam <- exp(int + home + att - def)', 'lam')], e: `<b>${f2(l)}</b> goals.` }); } },
  { d: 2, f: () => { const lh = pick([1.4, 1.6, 1.8]), la = pick([1.0, 1.2]); let p = 0; for (let i = 0; i <= 10; i++) for (let j = 0; j < i; j++) p += dpois11(i, lh) * dpois11(j, la);
    return NUM({ q: `Home goals ~ Poisson(${lh}), away goals ~ Poisson(${la}), independent. Write code for P(home win), counting scores from 0 to 10 goals per side. Round to 3 decimals.`, ans: p, tol: .0006, fa: f3(p),
      h: 'Build the score matrix, then add the cells where home goals exceed away goals.', s: ['<code>outer(dpois(0:10, lh), dpois(0:10, la))</code> gives every score.', SOL(`lh <- ${lh}; la <- ${la}`, 'm <- outer(dpois(0:10, lh), dpois(0:10, la))   # rows = home, cols = away', 'sum(m[lower.tri(m)])')], e: `<b>${f3(p)}</b>.` }); } },
]);

// ---------- Blue · exposure and offsets ----------
addCtx(CH11_BELTS, 'blue', [
  { d: 1, f: () => { const m = pick([60, 80, 90, 120]), g = pick([6, 9, 12, 15]), r = g / m * 60;
    return NUM({ q: `A team scored ${g} power-play goals in ${m} minutes of power-play time. What is its rate per 60 power-play minutes? Round to 1 decimal.`, ans: r, tol: .06, fa: fr(r, 1),
      h: 'Goals per minute × 60.', s: [`${g} / ${m} × 60.`], e: `<b>${fr(r, 1)}</b>. Rates, not raw counts, are comparable when exposure differs.` }); } },
  { d: 2, f: () => { const b = pick([1.8, 1.9, 2]), t = pick([4, 6, 8]), v = t / 60 * Math.exp(b), R = ['They rise by a factor of 2', `They rise by a factor of e<sup>${b}</sup>`, 'They rise by log 2 goals', 'They do not change'];
    return MC({ q: `Poisson model with offset: log E[goals] = log(pp_minutes / 60) + ${b}. A team’s power-play time doubles from ${t} to ${2 * t} minutes. What happens to its expected power-play goals?`, a: R[0], x: R.slice(1),
      h: 'Exponentiate: E = (minutes / 60) × e<sup>β</sup>.', s: ['e<sup>β</sup> is the rate per 60 minutes and stays fixed; only the exposure changes.'], e: `<b>${R[0]}</b>: from ${f2(v)} to ${f2(2 * v)}. The offset has coefficient 1, so expected goals are proportional to exposure.` }); } },
  cq(3, 'Store A logged orders for 30 days, store B for 7. Why add log(days) as an offset in a Poisson model of orders vs price?', 'So the model compares daily rates, not raw totals',
    ['So store B is dropped for having too little data to model', 'So days becomes a predictor with its own estimated slope', 'So prices are converted into prices per day before fitting'],
    'An offset is a predictor with coefficient fixed at 1.', 'log E[orders] = log(days) + β₀ + β·price, so exp(β₀ + β·price) is orders per day. Without it, store A looks four times busier just from exposure.'),
], [
  { d: 1, f: () => RMC({ q: 'Which call models power-play goals as a rate per minute of exposure?', a: 'glm(goals ~ team + offset(log(minutes)), family = poisson)',
      x: ['glm(goals ~ team + log(minutes), family = poisson)', 'glm(goals ~ team, weights = minutes / 60, family = poisson)', 'glm(goals / minutes ~ team, family = gaussian)'],
      h: 'The exposure term must have its coefficient fixed at 1.', e: '<code>offset()</code> fixes the coefficient at 1. Putting <code>log(minutes)</code> in as a predictor estimates its slope instead.' }) },
  { d: 2, f: () => { const k = rint(40, 70), m = pick([300, 360, 420]), v = k / m * 4;
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`goals <- ${k}; minutes <- ${m}      # season power-play totals`, '# TODO: power-play goals per minute', 'rate * 4                            # expected goals in a 4-minute power play'), ans: v, tol: .0006, fa: f3(v),
      h: 'Rate = events over exposure.', s: ['<code>rate &lt;- ____ / ____</code>', SOL(`goals <- ${k}; minutes <- ${m}`, 'rate <- goals / minutes', 'rate * 4')], e: `<b>${f3(v)}</b> goals.` }); } },
]);

// ---------- Purple · multinomial (home / draw / away) ----------
addCtx(CH11_BELTS, 'purple', [
  { d: 1, f: () => { const sh = pick([.4, .6, .8]), sa = pick([-.2, 0, .2]), s = [sh, 0, sa], p = sm11(s), home = sa < 0 || Math.random() < .5, R = ['Above 1/3', 'Exactly 1/3', 'Below 1/3', 'Exactly 1/2'], k = home ? 0 : 2;
    return MC({ q: `Multinomial (softmax) model of a soccer result with scores home = ${sh}, draw = 0, away = ${sa}. How does P(${home ? 'home win' : 'draw'}) compare with 1/3?`, a: R[k], x: R.filter((_, i) => i !== k),
      h: 'P(k) = e<sup>s<sub>k</sub></sup> / Σ e<sup>s<sub>j</sub></sup>; s = linear score of each outcome. Softmax keeps the order of the scores.', s: ['The three probabilities average 1/3, so the outcome with the highest score is above 1/3 and the one with the lowest is below it.'], e: `<b>${R[k]}</b>: P(home) = ${f3(p[0])}, P(draw) = ${f3(p[1])}, P(away) = ${f3(p[2])}.` }); } },
  { d: 2, f: () => { const o = pick(x11odds), imp = o.map(v => 1 / v), S = sum(imp), p = imp[0] / S, R = [`A bit below 1 / ${o[0]}`, `A bit above 1 / ${o[0]}`, `Exactly equal to 1 / ${o[0]}`, 'Exactly 1 / 3'];
    return MC({ q: `1X2 decimal odds: home ${o[0]}, draw ${o[1]}, away ${o[2]}. You remove the bookmaker’s margin by normalizing the implied probabilities. The fair P(home) is…`, a: R[0], x: R.slice(1),
      h: 'Implied probability = 1 / odds; the fair ones divide each by their sum.', s: ['The implied probabilities add up to more than 1: the excess is the bookmaker’s margin.'], e: `<b>${R[0]}</b>: implied ${f3(imp[0])}, fair ${f3(p)}. The sum of the implied probabilities (${f3(S)}) is the overround.` }); } },
  cq(3, 'Why model home / draw / away with one multinomial instead of three separate logistic regressions?', 'The three probabilities must add up to exactly one',
    ['Logistic regression cannot use team ratings as predictors', 'Draws are too rare to estimate with any binomial model', 'A multinomial needs no reference category or prior'],
    'Separate models know nothing about each other.', 'Three separate fits can give probabilities that sum to 0.9 or 1.2. Softmax ties them together, which matters when pricing all three outcomes.'),
], [
  { d: 1, f: () => { const o = pick(x11odds), S = sum(o.map(v => 1 / v)), f = (1 / o[1]) / S;
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`odds <- c(H = ${o[0]}, D = ${o[1]}, A = ${o[2]})`, '# TODO: fair probabilities with the margin removed', 'fair["D"]'), ans: f, tol: .0006, fa: f3(f),
      h: 'Implied probabilities sum to more than 1: rescale them.', s: ['<code>fair &lt;- (1 / odds) / sum(____)</code>', SOL(`odds <- c(H = ${o[0]}, D = ${o[1]}, A = ${o[2]})`, 'fair <- (1 / odds) / sum(1 / odds)', 'fair["D"]')], e: `<b>${f3(f)}</b>.` }); } },
  { d: 2, f: () => { const o = pick(x11odds), S = sum(o.map(v => 1 / v)), f = (1 / o[0]) / S, bad = o[0] / sum(o);
    return NUM({ q: 'The code should give the fair (margin-free) probability of a home win. It printed the value shown. Fix it: what should it print? Round to 3 decimals.', v: code(`odds <- c(H = ${o[0]}, D = ${o[1]}, A = ${o[2]})`, 'fair <- odds / sum(odds)', 'fair["H"]', `#> [1] ${fx(bad, 4)}`), ans: f, tol: .0006, fa: f3(f),
      h: 'Higher odds mean a less likely outcome.', s: ['Normalize the implied probabilities 1 / odds.', SOL(`odds <- c(H = ${o[0]}, D = ${o[1]}, A = ${o[2]})`, 'fair <- (1 / odds) / sum(1 / odds)', 'fair["H"]')], e: `<b>${f3(f)}</b>.` }); } },
]);

// ---------- Brown · censoring and survival ----------
addCtx(CH11_BELTS, 'brown', [
  cq(1, 'In a model of time to the first goal, a 0-0 hockey game ending in regulation is…', 'Right-censored at 60 minutes',
    ['Dropped as missing data', 'Recorded as a first goal at minute 60', 'Recorded as a first goal at minute 0'],
    'You know the wait was longer than 60 minutes.', 'Censored observations carry information: the first goal came after minute 60. Dropping them or treating 60 as an event biases the wait downward.'),
  { d: 2, f: () => { const o = x11cens(), m = o.T / o.k;
    return NUM({ q: `Minutes to the first goal in six games: ${o.t.join(', ')}; goal observed (1) or censored (0): ${o.e.join(', ')}. Under an exponential model, the estimated mean wait is total time / number of goals. Round to 1 decimal.`, ans: m, tol: .06, fa: fr(m, 1),
      h: 'Censored games add time but no events.', s: [`Total time = ${o.T}; goals = ${o.k}.`], e: `<b>${fr(m, 1)}</b> minutes. Averaging only the observed times would understate it.` }); } },
  { d: 3, f: () => { const s = pick([.9, .8, .7, .6, .5]), t = pick([6, 12]), v = s * s;
    return NUM({ q: `After a price increase, subscribers churn with a constant monthly hazard. After ${t} months, ${pc(s)} are still active. What share is still active after ${2 * t} months? Round to 2 decimals.`, ans: v, tol: .006, fa: f2(v),
      h: `A constant hazard has no memory: the next ${t} months look just like the first ${t}.`, s: [`Surviving ${2 * t} months = surviving ${t} months, then ${t} more: ${s} × ${s}.`], e: `<b>${f2(v)}</b>, not ${fr(2 * s - 1, 2)}: under a constant hazard, survival falls by the same proportion, not the same amount, in each period.` }); } },
], [
  { d: 1, f: () => { const o = x11cens(), r = o.k / o.T;
    return NUM({ q: 'Minutes to the first goal; games without a goal are censored. Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`time  <- c(${o.t.join(', ')})`, `event <- c(${o.e.join(', ')})       # 1 = goal, 0 = censored`, '# TODO: exponential rate of goals per minute', 'rate'), ans: r, tol: .0006, fa: f3(r),
      h: 'Censored games still count their minutes.', s: ['Events over total exposure.', SOL(`time  <- c(${o.t.join(', ')})`, `event <- c(${o.e.join(', ')})`, 'rate <- sum(event) / sum(time)', 'rate')], e: `<b>${f3(r)}</b> goals per minute.` }); } },
  { d: 2, f: () => { const o = x11cens(), v = Math.exp(-10 * o.k / o.T);
    return NUM({ q: 'Write the code: estimate the goal rate from the data below (exponential model with censoring), then the probability of no goal in the first 10 minutes. Round to 3 decimals.', v: code(`time  <- c(${o.t.join(', ')})       # minutes to first goal`, `event <- c(${o.e.join(', ')})       # 1 = goal, 0 = censored`), ans: v, tol: .0006, fa: f3(v),
      h: 'Rate first, then the survival function.', s: ['<code>exp(-rate * 10)</code>', SOL(`time  <- c(${o.t.join(', ')})`, `event <- c(${o.e.join(', ')})`, 'rate <- sum(event) / sum(time)', 'exp(-rate * 10)')], e: `<b>${f3(v)}</b>.` }); } },
]);


// ---------- Module 11 · business exercises (logit conversion, Poisson demand, offsets, choice, churn) ----------
const y11il = x => 1 / (1 + Math.exp(-x));
const y11eta = [[-1.1, .25], [0, .5], [1.1, .75], [-2.2, .1], [2.2, .9], [-.4, .4], [.4, .6]];   // log-odds → probability (rounded)
// Simpson’s paradox in a price test: [visits, buys] for [desktop, mobile] at low and high price
const Y11SIMP = [{ lo: [[200, 30], [800, 40]], hi: [[800, 104], [200, 8]] }, { lo: [[300, 45], [700, 28]], hi: [[700, 91], [300, 9]] }];

addCtx(CH11_BELTS, 'white', [
  { d: 1, f: () => { const [eta, p] = pick(y11eta.filter(r => r[0] !== 0)), b = -pick([.1, .2, .25]), P = pick([10, 20, 30]), a = +(eta - b * P).toFixed(2);
    return c11_pbMC(`Logistic regression of purchase on price: logit(p) = ${a} ${b < 0 ? '−' : '+'} ${Math.abs(b)} × price. In which range is the purchase probability at price ${P}?`, p,
      'Compute the log-odds at that price first.', [`${a} − ${Math.abs(b)} × ${P} = ${eta}.`, C11_PBH], `<b>${c11_pb(p)}</b>: log-odds ${eta} give p ≈ ${p}.`); } },
  { d: 3, f: () => { const b = -pick([.04, .05, .08, .1]), P = pick([20, 25, 30]), p = pick([.2, .3, .6]), e = b * P * (1 - p);
    return NUM({ q: `Logistic conversion model with price coefficient β = ${b}. At the current price P = ${P}, conversion is ${p}. The price elasticity of conversion is ε = β × P × (1 − p). What is it? Round to 2 decimals.`, ans: e, tol: .006, fa: f2(e),
      h: 'β = coefficient on price, P = price, p = current conversion.', s: [`${b} × ${P} × ${fr(1 - p, 2)}.`], e: `<b>${f2(e)}</b>. ${Math.abs(e) < 1 ? 'Inelastic here: conversion falls less than proportionally.' : 'Elastic here.'}` }); } },
], [
  { d: 2, f: () => { const b = -pick([.1, .2, .25]), a = pick([3, 4, 5]), P = -a / b;
    return NUM({ q: 'logit(buy) = a + b × price. Complete the TODO line. What does the last line print?', v: code(`a <- ${a}; b <- ${b}`, '# TODO: price at which half of the visitors buy', 'p50'), ans: P, tol: .01, fa: fr(P, 2),
      h: 'At 50% conversion the log-odds are 0.', s: ['Solve a + b × price = 0.', SOL(`a <- ${a}; b <- ${b}`, 'p50 <- -a / b', 'p50')], e: `<b>${fr(P, 2)}</b>: the median willingness to pay.` }); } },
  { d: 3, f: () => { const a = pick([2.6, 3.1]), b = -pick([.05, .07]), P = pick([30, 40]), p = il11(a + b * P), e = b * P * (1 - p);
    return NUM({ q: `Output of <code>glm(buy ~ price, family = binomial)</code> on visits you don't have. What is the price elasticity of conversion at price ${P}, ε = b × P × (1 − p)? Round to 3 decimals.`, v: code('#> Coefficients:', `#> (Intercept)    ${fx(a, 3)}`, `#> price         ${fx(b, 3)}`), ans: e, tol: .0006, fa: f3(e),
      h: 'You need p at that price first.', s: [`p = plogis(${a} ${s11(b)} × ${P}) = ${f3(p)}.`, SOL(`a <- ${a}; b <- ${b}; P <- ${P}`, 'p <- plogis(a + b * P)', 'b * P * (1 - p)')], e: `<b>${f3(e)}</b>.` }); } },
]);

addCtx(CH11_BELTS, 'yellow', [
  { d: 1, f: () => { const p0 = pick([.05, .1, .2, .3]), OR = pick([1.3, 1.5, 2]), o = p0 / (1 - p0) * OR, p1 = o / (1 + o), m = +(p0 * OR).toFixed(3);
    const R = [`Higher, but under ${OR} times the baseline`, `Exactly ${OR} times the baseline conversion`, `More than ${OR} times the baseline conversion`, 'Lower than the baseline conversion'];
    return MC({ q: `A 10% discount has odds ratio ${OR} on conversion. Baseline conversion is ${pc(p0)}. How does conversion with the discount compare with the baseline?`, a: R[0], x: R.slice(1),
      h: 'An odds ratio multiplies the odds p / (1 − p), not p itself.', s: [`An odds ratio above 1 raises p, but p / (1 − p) grows faster than p, so p rises by a smaller factor than ${OR}.`], e: `<b>${R[0]}</b>: ${pc(+p1.toFixed(3))} vs ${pc(m)}. For rare events the two are close; the gap widens as the baseline grows.` }); } },
  cq(2, 'The same discount has odds ratio 1.8 in two segments, with baseline conversion 2% and 45%. Where is the absolute gain in conversion larger?', 'In the 45% segment, near the steep middle of the curve',
    ['In the 2% segment, since its odds grow proportionally faster', 'Equal in both, since the odds ratio is equal', 'In neither: odds ratios carry no absolute meaning'],
    'The logit curve is steepest at 50%.', 'Equal relative effects (odds ratios) give the largest absolute change near p = 0.5: about +14 points at 45% vs about +1.5 at 2%.'),
], [
  { d: 2, f: () => { const a = pick([2.5, 3]), b = -pick([.04, .05]), P = [pick([49, 59]), pick([69, 79])], p = P.map(x => il11(a + b * x)), d = P[1] * p[1] - P[0] * p[0];
    return NUM({ q: `logit(buy) = ${a} ${s11(b)} × price. Write code for the revenue per visitor at R$ ${P[1]} minus that at R$ ${P[0]}. Round to 2 decimals.`, ans: d, tol: .006, fa: f2(d),
      h: 'Revenue per visitor = price × conversion at that price.', s: ['<code>price * plogis(a + b * price)</code> for both prices.', SOL(`a <- ${a}; b <- ${b}; price <- c(${P.join(', ')})`, 'rev <- price * plogis(a + b * price)', 'rev[2] - rev[1]')], e: `<b>${f2(d)}</b>: ${d > 0 ? 'the higher price earns more per visitor' : 'the lower price earns more per visitor'}.` }); } },
  { d: 3, f: () => { const p0 = pick([.08, .15, .25]), OR = pick([1.5, 2]), o = p0 / (1 - p0) * OR, p1 = o / (1 + o);
    return NUM({ q: 'The code should give the conversion with a discount whose odds ratio is <code>OR</code>. It printed the value shown. Fix it: what should it print? Round to 3 decimals.', v: code(`p0 <- ${p0}; OR <- ${OR}        # baseline conversion, discount odds ratio`, 'p1 <- p0 * OR', 'p1', `#> [1] ${fx(p0 * OR, 4)}`), ans: p1, tol: .0006, fa: f3(p1),
      h: 'An odds ratio multiplies odds, not probabilities.', s: ['Go through the odds: p0 / (1 − p0).', SOL(`p0 <- ${p0}; OR <- ${OR}`, 'o1 <- p0 / (1 - p0) * OR', 'o1 / (1 + o1)')], e: `<b>${f3(p1)}</b>, below ${f3(p0 * OR)}.` }); } },
]);

addCtx(CH11_BELTS, 'orange', [
  { d: 1, f: () => { const v = [pick([200, 300]), pick([400, 500])], b = [rint(10, 30), rint(20, 50)], a = sum(b) / sum(v);
    return NUM({ q: `A price test in two cities: ${b[0]} of ${v[0]} visitors bought in city A and ${b[1]} of ${v[1]} in city B. What is the pooled conversion rate? Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'Total buyers / total visitors.', s: [`${sum(b)} / ${sum(v)}.`], e: `<b>${f3(a)}</b>. An aggregated binomial uses these counts directly, cell by cell.` }); } },
  { d: 3, f: () => { const s = pick(Y11SIMP), cr = ([v, b]) => b / v, loAll = (s.lo[0][1] + s.lo[1][1]) / (s.lo[0][0] + s.lo[1][0]), hiAll = (s.hi[0][1] + s.hi[1][1]) / (s.hi[0][0] + s.hi[1][0]);
    return MC({ q: `Price test, conversion by device. Low price: desktop ${s.lo[0][1]}/${s.lo[0][0]}, mobile ${s.lo[1][1]}/${s.lo[1][0]}. High price: desktop ${s.hi[0][1]}/${s.hi[0][0]}, mobile ${s.hi[1][1]}/${s.hi[1][0]}. Overall the high price converts ${pc(+hiAll.toFixed(3))} vs ${pc(+loAll.toFixed(3))}. What explains it?`,
      a: 'The high price was shown mostly to desktop visitors', x: ['The high price truly converts better on every device', 'Mobile visitors prefer higher prices to lower ones', 'The test has too few visitors to compare the two prices fairly'],
      h: 'Compare within each device, then look at who saw which price.', e: `Within each device the high price converts worse (desktop ${pc(+cr(s.hi[0]).toFixed(3))} vs ${pc(+cr(s.lo[0]).toFixed(3))}). Desktop converts better and saw the high price more: Simpson’s paradox. Model device as a predictor.` }); } },
], [
  { d: 1, f: () => RMC({ q: 'Conversions by price cell: <code>buy</code> buyers out of <code>visits</code>. Which call fits an aggregated binomial model?', a: 'glm(cbind(buy, visits - buy) ~ price, family = binomial, data = cells)',
      x: ['glm(buy ~ price + visits, family = binomial, data = cells)', 'glm(buy / visits ~ price, family = binomial, weights = buy, data = cells)', 'glm(cbind(buy, visits) ~ price, family = binomial, data = cells)'],
      h: 'Successes and failures as a two-column response.', e: '<code>cbind(successes, failures)</code> tells glm how many trials each row represents.' }) },
  { d: 2, f: () => { const v = [100, pick([400, 900])], b = [pick([20, 30]), pick([40, 45, 90])], pooled = sum(b) / sum(v);
    return NUM({ q: 'Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`buy <- c(${b.join(', ')}); visits <- c(${v.join(', ')})     # two price cells`, '# TODO: conversion pooled over both cells (weights cells by visits)', 'pooled'), ans: pooled, tol: .0006, fa: f3(pooled),
      h: 'Not the mean of the two cell rates.', s: ['Total buyers over total visits.', SOL(`buy <- c(${b.join(', ')}); visits <- c(${v.join(', ')})`, 'pooled <- sum(buy) / sum(visits)', 'pooled')], e: `<b>${f3(pooled)}</b>, while the simple mean of the cell rates is ${f3((b[0] / v[0] + b[1] / v[1]) / 2)}.` }); } },
]);

addCtx(CH11_BELTS, 'green', [
  { d: 1, f: () => { const l0 = pick([120, 200, 80]), e = -pick([1.5, 2]), r = pick([1.1, .9]), l = l0 * Math.pow(r, e), dp = r > 1 ? .1 : -.1;
    const R = [l0 * (1 + e * dp), l0 * (1 - e * dp), l0 * (1 - dp), l0 + e * Math.sign(dp)].map(v => `About ${Math.round(v)} units`);
    return MC({ q: `Poisson regression of weekly units on log(price) gives elasticity ε = ${e}. At the current price the model predicts ${l0} units per week. Roughly what does it predict after a ${r > 1 ? '10% increase' : '10% cut'}?`, a: R[0], x: R.slice(1),
      h: 'In a log-log model, ε is the % change in units per 1% change in price.', s: [`${e} × ${r > 1 ? '+10' : '−10'}% = ${r > 1 ? '−' : '+'}${Math.abs(e * 10)}% in units.`], e: `<b>${R[0]}</b> per week. The exact forecast is ${l0} × ${r}<sup>${e}</sup> = ${f1e(l)}.` }); } },
  { d: 2, f: () => { const l = pick([.5, 1, 2]), p1 = 1 - Math.exp(-l), p2 = 1 - Math.exp(-2 * l), R = ['It rises by less than a factor of 2', 'It rises by exactly a factor of 2', 'It rises by more than a factor of 2', 'It falls by less than a factor of 2'];
    return MC({ q: `A store’s orders of a niche product follow a Poisson with λ = ${l} per day. A better listing doubles λ to ${2 * l}. What happens to the forecast probability of <b>at least one</b> order tomorrow?`, a: R[0], x: R.slice(1),
      h: 'P(Y ≥ 1) = 1 − P(Y = 0) = 1 − e<sup>−λ</sup>, and it can never exceed 1.', s: ['Doubling λ squares P(Y = 0): e<sup>−2λ</sup> = (e<sup>−λ</sup>)².'], e: `<b>${R[0]}</b>: from ${f3(p1)} to ${f3(p2)}. The expected count doubles, but days with several orders still count once.` }); } },
], [
  { d: 2, f: () => { const l0 = pick([50, 100]), e = -pick([1.2, 1.8]), r = pick([1.05, .95]), l = l0 * Math.pow(r, e);
    return NUM({ q: 'Poisson log-log demand model. Complete the TODO line. What does the last line print? Round to 1 decimal.', v: code(`lambda0 <- ${l0}         # predicted weekly units at the current price`, `eps <- ${e}            # coefficient on log(price)`, `ratio <- ${r}           # new price / current price`, '# TODO: forecast of weekly units at the new price', 'lambda1'), ans: l, tol: .06, fa: f1e(l),
      h: 'λ is proportional to price<sup>ε</sup>.', s: ['<code>lambda1 &lt;- lambda0 * ratio^____</code>', SOL(`lambda0 <- ${l0}; eps <- ${e}; ratio <- ${r}`, 'lambda1 <- lambda0 * ratio^eps', 'lambda1')], e: `<b>${f1e(l)}</b> units.` }); } },
  { d: 3, f: () => { const l = pick([18, 24, 30]), S = l + pick([3, 5, 8]); let c = 0; for (let k = 0; k <= S; k++) c += dpois11(k, l);
    return NUM({ q: `Next week's units ~ Poisson(${l}). You stock ${S} units. Write code for the probability of a stockout (demand above stock). Round to 3 decimals.`, ans: 1 - c, tol: .0006, fa: f3(1 - c),
      h: 'Stockout means demand > stock: the upper tail.', s: ['<code>1 - ppois(stock, lambda)</code>', SOL(`lambda <- ${l}; stock <- ${S}`, '1 - ppois(stock, lambda)')], e: `<b>${f3(1 - c)}</b>.` }); } },
]);

addCtx(CH11_BELTS, 'blue', [
  { d: 1, f: () => { const o = rint(300, 600), sd = pick([100, 120, 150]), f = pick([20, 30]), r = o / sd, a = r * f;
    return NUM({ q: `A chain sold ${o} units of a new SKU over ${sd} store-days. Forecast the units for ${f} store-days next week. Round to 1 decimal.`, ans: a, tol: .06, fa: f1e(a),
      h: 'Rate per store-day × exposure.', s: [`${o} / ${sd} = ${fr(r, 3)} per store-day.`], e: `<b>${f1e(a)}</b> units.` }); } },
  { d: 2, f: () => { const e = -pick([1.6, 2, 2.4]), r = pick([1.1, 1.05]), ch = (Math.pow(r, e) - 1) * 100, a = fr(Math.abs(e) * (r - 1) * 100, 1), dp = fr((r - 1) * 100, 0);
    const R = [`Fall by roughly ${a}%`, `Rise by roughly ${a}%`, `Fall by roughly ${dp}%`, `Fall by roughly ${Math.abs(e)}%`];
    return MC({ q: `Model: log(orders) = log(store_days) + α + ε log(price), with ε = ${e}. Stores differ in days open, which the offset handles. After a ${dp}% price increase, what happens to orders per store-day?`, a: R[0], x: R.slice(1),
      h: 'The offset fixes exposure; ε is the elasticity of the rate.', s: [`% change ≈ ε × % change in price = ${e} × ${dp}%.`], e: `<b>${R[0]}</b>. The exact change is ${r}<sup>${e}</sup> − 1 = ${f1e(ch)}%.` }); } },
], [
  { d: 2, f: () => { const r = pick([2, 2.4, 3]), e = -pick([1.5, 2]), days = pick([30, 60]), f = r * Math.pow(1.1, e) * days;
    return NUM({ q: 'Forecast of next month\'s orders after a 10% price increase. Complete the TODO line. What does the last line print? Round to 1 decimal.', v: code(`rate <- ${r}            # orders per store-day at the current price`, `eps  <- ${e}           # elasticity (coefficient on log price)`, `days <- ${days}           # store-days next month`, '# TODO: expected orders next month', 'orders'), ans: f, tol: .06, fa: f1e(f),
      h: 'New rate × exposure.', s: ['<code>orders &lt;- rate * 1.1^____ * ____</code>', SOL(`rate <- ${r}; eps <- ${e}; days <- ${days}`, 'orders <- rate * 1.1^eps * days', 'orders')], e: `<b>${f1e(f)}</b> orders.` }); } },
  { d: 3, f: () => { const a = pick([2.4, 2.9]), b = -pick([.8, 1.1]), P = pick([10, 12]), days = pick([20, 25]), v = Math.exp(a + b * Math.log(P)) * days;
    return NUM({ q: `Output of <code>glm(orders ~ log(price) + offset(log(store_days)), family = poisson)</code> on data you don't have. Expected orders for a store open ${days} days at price ${P}? Round to 1 decimal.`, v: code('#> Coefficients:', `#> (Intercept)    ${fx(a, 3)}`, `#> log(price)    ${fx(b, 3)}`), ans: v, tol: .06, fa: f1e(v),
      h: 'The linear predictor gives the rate per store-day; multiply by the exposure.', s: [`Rate = e<sup>${a} ${s11(b)} × log(${P})</sup>.`, SOL(`a <- ${a}; b <- ${b}`, `exp(a + b * log(${P})) * ${days}`)], e: `<b>${f1e(v)}</b> orders.` }); } },
]);

addCtx(CH11_BELTS, 'purple', [
  { d: 1, f: () => { const w = pick([[1, 2, 5], [2, 3, 5], [1, 1, 2], [3, 4, 5]]), j = rint(0, 2), s = w[j] / sum(w);
    return NUM({ q: `Multinomial logit of brand choice. For brands A, B and C, exp(utility) = ${w.join(', ')}. What is brand ${'ABC'[j]}’s predicted share? Round to 3 decimals.`, ans: s, tol: .0006, fa: f3(s),
      h: 'Softmax: share = exp(uᵢ) / Σ exp(uⱼ), with uᵢ = utility of brand i.', s: [`${w[j]} / ${sum(w)}.`], e: `<b>${f3(s)}</b>.` }); } },
  cq(3, 'In a multinomial logit, brand A raises its price and loses share. How is A’s lost share split between B and C?', 'In proportion to B’s and C’s current shares',
    ['Equally between B and C, whatever their shares', 'All of it goes to the cheaper of B and C', 'In proportion to how similar each brand is to A'],
    'Independence of irrelevant alternatives (IIA).', 'The logit forces cross-elasticities to depend only on shares. If B is a close substitute for A, that is unrealistic; nested logit or random-coefficient models relax it.'),
], [
  { d: 2, f: () => { const w = pick([[2, 3, 5], [1, 3, 4], [2, 2, 6]]), j = rint(1, 3), s = w[j - 1] / sum(w);
    return NUM({ q: 'Multinomial logit. Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`u <- log(c(${w.join(', ')}))     # utilities of brands A, B, C`, '# TODO: market shares', `share[${j}]`), ans: s, tol: .0006, fa: f3(s),
      h: 'Softmax of the utilities.', s: ['<code>share &lt;- exp(u) / ____</code>', SOL(`u <- log(c(${w.join(', ')}))`, 'share <- exp(u) / sum(exp(u))', `share[${j}]`)], e: `<b>${f3(s)}</b>.` }); } },
  { d: 3, f: () => { const u = [0, pick([.4, .7]), pick([-.3, .2])], b = -pick([.05, .1]), P = pick([10, 20]), s = sm11(u), e = b * P * (1 - s[0]);
    return NUM({ q: `Utilities of brands A, B, C are (${u.join(', ')}) at current prices; the price coefficient is ${b} and A costs ${P}. Write code for A's own-price elasticity of share, β × P × (1 − s<sub>A</sub>). Round to 3 decimals.`, ans: e, tol: .0006, fa: f3(e),
      h: 'Shares from the utilities first.', s: ['<code>s &lt;- exp(u) / sum(exp(u))</code>', SOL(`u <- c(${u.join(', ')}); b <- ${b}; P <- ${P}`, 's <- exp(u) / sum(exp(u))', 'b * P * (1 - s[1])')], e: `<b>${f3(e)}</b>.` }); } },
]);

addCtx(CH11_BELTS, 'brown', [
  { d: 1, f: () => { const k = rint(8, 20), T = rint(150, 300), r = k / T, m = 1 / r;
    return NUM({ q: `After a price increase, ${k} of the tracked subscribers cancelled. All subscribers together were observed for ${T} subscriber-months (still-active ones are censored). With an exponential model, what is the expected lifetime in months? Round to 1 decimal.`, ans: m, tol: .06, fa: f1e(m),
      h: 'Rate = cancellations / total exposure time; mean lifetime = 1 / rate.', s: [`Rate = ${k} / ${T} = ${fr(r, 4)}.`], e: `<b>${f1e(m)}</b> months. Ignoring the censored subscribers would make lifetimes look shorter.` }); } },
  cq(2, 'On days when an SKU stocked out, recorded sales equal the stock on hand. If you fit the demand forecast treating those sales as demand, the forecast is…', 'Biased downward, since those days are censored',
    ['Unbiased, since recorded sales are measured without any error', 'Biased upward because stockouts inflate the mean', 'Unaffected as long as stockouts are under 50%'],
    'On a stockout day, demand ≥ sales.', 'Stockout days are right-censored observations of demand. Treat them as censored in the likelihood (or impute) to avoid under-forecasting.'),
], [
  { d: 2, f: () => { const ch = Array.from({ length: 6 }, () => pick([0, 1, 1])), m = Array.from({ length: 6 }, () => rint(2, 12)); ch[0] = 1; const r = sum(ch) / sum(m);
    return NUM({ q: 'Churn after a price change, exponential model with censoring. Complete the TODO line. What does the last line print? Round to 3 decimals.', v: code(`churn  <- c(${ch.join(', ')})     # 1 = cancelled, 0 = still active`, `months <- c(${m.join(', ')})     # months observed`, '# TODO: churn rate per subscriber-month', 'rate'), ans: r, tol: .0006, fa: f3(r),
      h: 'Active subscribers add months but no event.', s: ['Events over exposure.', SOL(`churn  <- c(${ch.join(', ')})`, `months <- c(${m.join(', ')})`, 'rate <- sum(churn) / sum(months)', 'rate')], e: `<b>${f3(r)}</b> per subscriber-month.` }); } },
  { d: 3, f: () => { const ch = Array.from({ length: 6 }, () => pick([0, 1, 1])), m = Array.from({ length: 6 }, () => rint(2, 12)); ch[0] = 1; const t = pick([12, 24]), v = Math.exp(-t * sum(ch) / sum(m));
    return NUM({ q: `Write the code: from the churn data below, forecast the share of subscribers still active after ${t} months (exponential model). Round to 3 decimals.`, v: code(`churn  <- c(${ch.join(', ')})     # 1 = cancelled, 0 = still active`, `months <- c(${m.join(', ')})     # months observed`), ans: v, tol: .0006, fa: f3(v),
      h: 'Estimate the rate with censoring, then S(t) = e<sup>−rt</sup>.', s: ['<code>rate &lt;- sum(churn) / sum(months)</code>', SOL(`churn  <- c(${ch.join(', ')})`, `months <- c(${m.join(', ')})`, 'rate <- sum(churn) / sum(months)', `exp(-rate * ${t})`)], e: `<b>${f3(v)}</b>.` }); } },
]);


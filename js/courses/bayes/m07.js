// ================= Module 7 · Overfitting, Regularization and Model Comparison =================
// running examples: weekly sales vs price (pricing) and a rain forecaster (scoring rules)
const ln = Math.log;
const ent = p => -sum(p.map(x => x > 0 ? x * ln(x) : 0));
const kl = (p, q) => sum(p.map((x, i) => x > 0 ? x * ln(x / q[i]) : 0));
const f1d = x => fx(x, 1);
const vec7 = v => v.join(', ');
// rain forecaster: n days, r rainy days forecast at 1, dry days forecast at p
const WX = [[3, .6], [2, .4], [2, .5], [3, .7], [4, .7], [1, .3]];
const wx = () => { const [r, p] = pick(WX), n = 10; return { n, r, p, q: +(1 - p).toFixed(2), hits: r + (n - r) * (1 - p), ls: (n - r) * ln(1 - p) }; };
const wxTxt = w => `Over ${w.n} days a forecaster gave rain probability 1 on the ${w.r} day${w.r === 1 ? '' : 's'} it rained and ${w.p} on the ${w.n - w.r} dry days.`;
// U-shaped test deviance with a unique minimum at index m (0-based)
const uDev = (m, base = 480, c = 6) => [0, 1, 2, 3, 4].map(k => base + c * (k - m) ** 2 + rint(0, 2));
const KLP = [[.3, .25], [.3, .5], [.7, .6], [.5, .4], [.2, .3], [.9, .8]];
const P3 = [[.7, .15, .15], [.5, .25, .25], [.6, .3, .1], [.2, .3, .5]];

// ---------- White · 7.1 Overfitting and underfitting ----------
const m7White = [
  cq(1, 'Overfitting means the model…', 'Learns sample noise and predicts new data poorly', ['Has too few parameters to capture the pattern', 'Fits the training data poorly but new data well', 'Uses a prior too wide to learn from the data'],
    'Think about what happens when the model meets new data.', 'An overfit model memorizes the sample, noise included. Its in-sample fit is excellent and its out-of-sample fit is poor.'),
  cq(1, 'You add a quadratic term to a linear regression of sales on price and refit on the same data. In-sample R²…', 'Never goes down', ['Always goes up', 'Can go either way', 'Goes down if overfit'],
    'Least squares can always set the new coefficient to 0 and recover the old fit.', 'The bigger model nests the smaller one, so its best in-sample fit is at least as good. In-sample fit cannot tell you when to stop adding parameters.'),
  { d: 1, f: () => { const V = pick([80, 120, 200, 250]), fr0 = pick([.1, .25, .4, .5]), r = V * fr0;
    return NUM({ q: `var(sales) = ${V} and var(residuals) = ${r}. What is R²? Round to 2 decimals.`, ans: 1 - fr0, tol: .006, fa: f2(1 - fr0),
      h: 'R² = 1 − var(residuals) / var(outcome).', s: [`${r} / ${V} = ${fr0}.`], e: `1 − ${fr0} = <b>${f2(1 - fr0)}</b>.` }); } },
  { d: 1, f: () => { const k = rint(2, 6);
    return NUM({ q: `Sales are modeled with a polynomial of degree ${k} in price, plus an intercept and a residual sd σ. How many parameters does the model have?`, ans: k + 2,
      h: 'Intercept + one coefficient per power + σ.', s: [`1 + ${k} + 1.`], e: `<b>${k + 2}</b>.` }); } },
  { d: 2, f: () => { const n = rint(5, 9);
    return NUM({ q: `You have ${n} observations with distinct prices. What is the lowest polynomial degree that passes exactly through every point?`, ans: n - 1,
      h: 'A polynomial of degree d has d + 1 coefficients. You need one per point.', s: [`${n} points → ${n} coefficients → degree ${n - 1}.`], e: `<b>${n - 1}</b>. R² = 1, and the curve swings wildly between and beyond the points.` }); } },
  tq(2, 'The model with the highest in-sample R² is the best choice for predicting new data.', false,
    'Which model has the highest R² of all?', 'False. The model with the most parameters always wins in-sample. What matters is fit to new data, which needs regularization or an estimate of out-of-sample accuracy.'),
  cq(2, 'You drop one observation at a time and refit each model. Which one changes the most?', 'A high-degree polynomial', ['The intercept-only model', 'The linear model', 'All of them change the same amount'],
    'Which model bends to follow each individual point?', 'Overfit models have high variance: small changes in the sample move them a lot. The intercept-only model barely moves, but it misses the pattern.'),
  cq(3, 'Underfitting and overfitting correspond to which pair of errors?', 'Underfitting: high bias. Overfitting: high variance.', ['Underfitting: high variance. Overfitting: high bias.', 'Underfitting: high noise. Overfitting: high bias.', 'Both: high variance that shrinks with more data.'],
    'Bias is systematic error; variance is sensitivity to the particular sample.', 'Too simple: stable but systematically wrong (bias). Too complex: follows the noise and changes with each sample (variance). This is the bias-variance trade-off.'),
];
// ---------- Module 7 · R track: complete the code, write it yourself, find the bug, read the output ----------
const r7v = v => v.join(', ');
const r7rmse = e => Math.sqrt(sum(e.map(x => x * x)) / e.length);
const r7dn = (y, m, s) => -0.5 * Math.log(2 * Math.PI * s * s) - (y - m) ** 2 / (2 * s * s);
const r7dp = (k, l) => Math.exp(-l) * Math.pow(l, k) / fact(k);
const r7lse = v => Math.log(sum(v.map(Math.exp)) / v.length);   // log of the mean of exp(v)
const r7tab = (cols, rows) => [`#>   ${cols.join('  ')}`, ...rows.map((r, i) => `#> ${i + 1}  ${r.join('  ')}`)];
const r7f = (x, d = 2) => (+x).toFixed(d);
const m7rWhite = [
  { d: 1, f: () => { const y = Array.from({ length: 6 }, () => rint(80, 140)), yh = y.map(v => v + rint(-12, 12)), r = y.map((v, i) => v - yh[i]), R2 = 1 - sdv(r) / sdv(y);
    return NUM({ q: 'Weekly sales and the fitted values of a demand model. Complete the TODO: what is the in-sample R²? Round to 2 decimals.', v: code(`y    <- c(${r7v(y)})   # weekly sales`, `yhat <- c(${r7v(yh)})   # fitted values`, 'r <- y - yhat', '# TODO: R² from the variance of the residuals and of the outcome'), ans: R2, tol: .006, fa: f2(R2),
      h: 'R² is the share of the outcome’s variance that is not left in the residuals.', s: ['1 - var(____) / var(____)', SOL(`y <- c(${r7v(y)})`, `yhat <- c(${r7v(yh)})`, 'r <- y - yhat', '1 - var(r) / var(y)')], e: `<b>${f2(R2)}</b>. In-sample R² never falls when you add terms, so it cannot pick the model size.` }); } },
  { d: 1, f: () => { const k = rint(2, 6);
    return NUM({ q: `Fill the blank so that <code>m</code> is a degree-${k} polynomial in price. How many numbers will <code>coef(m)</code> contain?`, v: code('m <- lm(sales ~ poly(price, ____), data = d)', 'length(coef(m))'), ans: k + 1,
      h: 'Count the intercept too.', s: [`poly(price, ${k}) creates ${k} columns.`, SOL('d <- data.frame(price = 1:20)', 'd$sales <- 100 - 2 * d$price + rnorm(20)', `m <- lm(sales ~ poly(price, ${k}), data = d)`, 'length(coef(m))')], e: `<b>${k + 1}</b>: the intercept plus ${k} slopes. σ is estimated too but is not in <code>coef()</code>.` }); } },
  { d: 2, f: () => { const n = rint(5, 8), x = shuffle(Array.from({ length: 12 }, (_, i) => i + 5)).slice(0, n).sort((a, b) => a - b), y = x.map(() => rint(100, 300));
    return NUM({ q: 'Complete the TODO with the lowest-degree polynomial that passes exactly through every point (R² = 1). Which degree did you need?', v: code(`price <- c(${r7v(x)})`, `sales <- c(${r7v(y)})`, '# TODO: fit m, the lowest-degree polynomial with a perfect in-sample fit', 'summary(m)$r.squared'), ans: n - 1,
      h: 'A degree-d polynomial has d + 1 coefficients; you need one coefficient per point.', s: [`m <- lm(sales ~ poly(price, ____))`, SOL(`price <- c(${r7v(x)})`, `sales <- c(${r7v(y)})`, `m <- lm(sales ~ poly(price, ${n - 1}))`, 'length(coef(m)) - 1   # the degree')], e: `<b>${n - 1}</b>. Perfect fit, wild curve between and beyond the points: the textbook overfit.` }); } },
  { d: 2, f: () => { const e = Array.from({ length: 4 }, () => pick([-1, 1]) * rint(3, 12)), a = r7rmse(e);
    return NUM({ q: 'Write a function <code>rmse()</code> and apply it to these test-week forecast errors. What is the RMSE? Round to 2 decimals.', v: code(`e <- c(${r7v(e)})   # forecast errors, units`), ans: a, tol: .006, fa: f2(a),
      h: 'Square, average, square root.', s: ['rmse <- function(e) sqrt(____)', SOL('rmse <- function(e) sqrt(mean(e^2))', `rmse(c(${r7v(e)}))`)], e: `<b>${f2(a)}</b> units.` }); } },
  { d: 2, f: () => { const ac = Array.from({ length: 3 }, () => rint(80, 200)), fc = ac.map(v => v + pick([-1, 1]) * rint(5, 30)), a = 100 * sum(ac.map((v, i) => Math.abs(v - fc[i]) / v)) / 3;
    return NUM({ q: 'Complete the TODO: mean absolute percentage error of the forecast, in %. Round to 1 decimal.', v: code(`actual   <- c(${r7v(ac)})`, `forecast <- c(${r7v(fc)})`, '# TODO: MAPE in percent'), ans: a, tol: .06, fa: fx(a, 1),
      h: 'Absolute error divided by the actual value, averaged, times 100.', s: ['100 * mean(abs(____) / ____)', SOL(`actual <- c(${r7v(ac)})`, `forecast <- c(${r7v(fc)})`, '100 * mean(abs(actual - forecast) / actual)')], e: `<b>${fx(a, 1)}%</b>.` }); } },
  { d: 3, f: () => MC({ q: 'This leave-one-out loop should estimate out-of-sample error, but it prints 0. Which line is wrong?', v: code('pred <- numeric(nrow(d))', 'for (i in 1:nrow(d)) {', '  m <- lm(sales ~ price, data = d[i, ])           # line 3', '  pred[i] <- predict(m, newdata = d[i, ])        # line 4', '}', 'sqrt(mean((d$sales - pred)^2))', '#> [1] 0'),
      a: 'Line 3: fit on d[-i, ] instead of d[i, ]', x: ['Line 4: predict on d[-i, ] instead of d[i, ]', 'Line 2: loop over 2:nrow(d) instead of 1:nrow(d)', 'Line 6: use abs() instead of the squared error'],
      h: 'Each fit must exclude the point it then predicts.', e: `Fitting on the single row i and predicting that same row reproduces it exactly. Fit on <code>d[-i, ]</code>, predict <code>d[i, ]</code>.` }) },
  { d: 3, f: () => { const m = rint(2, 3), tr = [0, 1, 2, 3, 4].map(k => 16 - 1.6 * k - rint(0, 3) / 10), te = [0, 1, 2, 3, 4].map(k => 14 + .8 * (k + 1 - m) ** 2 + rint(0, 3) / 10);
    return NUM({ q: 'Output of a validation run on a demand model (you do not have the data). Which polynomial degree would you deploy for next season?', v: code('results', ...r7tab(['degree', 'train_rmse', 'test_rmse'], tr.map((v, i) => [i + 1, r7f(v, 1), r7f(te[i], 1)]))), ans: m,
      h: 'Training error always falls with degree; which column measures what you care about?', s: ['Look for the minimum of test_rmse.'], e: `<b>Degree ${m}</b>: lowest test RMSE. Beyond it, training error keeps falling while test error rises.` }); } },
  { d: 1, f: () => { const n = pick([82, 162, 380, 272]);
    return NUM({ q: 'Complete the TODO to train on every season before 2023 and test on 2023. What does the last line print?', v: code(`season <- rep(2019:2023, each = ${n})   # ${n} games per season`, '# TODO: logical vector train, TRUE for seasons before 2023', 'sum(!train)'), ans: n,
      h: 'Compare season with 2023.', s: ['train <- season ____ 2023', SOL(`season <- rep(2019:2023, each = ${n})`, 'train <- season < 2023', 'sum(!train)')], e: `<b>${n}</b> test games: one full future season, the way the model will be used.` }); } },
  { d: 2, f: () => { const ea = Array.from({ length: 4 }, () => pick([-1, 1]) * rint(4, 10)), eb = Array.from({ length: 4 }, () => pick([-1, 1]) * rint(2, 14)), a = r7rmse(eb) / r7rmse(ea);
    return NUM({ q: 'Two demand forecasts on the same four test weeks. Write the code: what is RMSE(B) / RMSE(A)? Round to 2 decimals.', v: code(`e_a <- c(${r7v(ea)})`, `e_b <- c(${r7v(eb)})`), ans: a, tol: .006, fa: f2(a),
      h: 'Compute each RMSE, then divide.', s: ['rmse <- function(e) ____', SOL('rmse <- function(e) sqrt(mean(e^2))', `rmse(c(${r7v(eb)})) / rmse(c(${r7v(ea)}))`)], e: `<b>${f2(a)}</b>. ${a < 1 ? 'B forecasts better.' : 'A forecasts better.'}` }); } },
  { d: 2, f: () => { const y = Array.from({ length: 5 }, () => rint(10, 40)), S = sum(y), n = 5, err = y.map(v => (n * v - S) / (n - 1)), a = r7rmse(err);
    return NUM({ q: 'Complete the loop: leave-one-out RMSE of the intercept-only model (predict each week with the mean of the other weeks). Round to 2 decimals.', v: code(`y <- c(${r7v(y)})`, 'pred <- numeric(length(y))', 'for (i in seq_along(y)) {', '  # TODO: pred[i] from all observations except i', '}', 'sqrt(mean((y - pred)^2))'), ans: a, tol: .006, fa: f2(a),
      h: 'A negative index drops an element: y[-i].', s: ['pred[i] <- mean(____)', SOL(`y <- c(${r7v(y)})`, 'pred <- numeric(length(y))', 'for (i in seq_along(y)) pred[i] <- mean(y[-i])', 'sqrt(mean((y - pred)^2))')], e: `<b>${f2(a)}</b>. Leaving the point out makes the error honest; with the point in, the mean would partly predict itself.` }); } },
];

// ---------- Yellow · 7.2 Scoring rules and information entropy ----------
const m7Yellow = [
  { d: 1, f: () => { const w = wx();
    return NUM({ q: `${wxTxt(w)} What is the expected number of correct calls (hit rate × days)? Round to 1 decimal.`, ans: w.hits, tol: .06, fa: f1d(w.hits),
      h: 'Rainy days count their rain probability; dry days count 1 − p.', s: [`Rainy: ${w.r} × 1 = ${w.r}.`, `Dry: ${w.n - w.r} × ${w.q} = ${fr((w.n - w.r) * w.q, 2)}.`], e: `<b>${f1d(w.hits)}</b>.` }); } },
  { d: 2, f: () => { const w = wx();
    return NUM({ q: `${wxTxt(w)} A rival says 0% rain every day. What is the rival’s expected number of correct calls?`, ans: w.n - w.r,
      h: 'The rival is right on every dry day and wrong on every rainy day.', s: [`${w.n} − ${w.r}.`], e: `<b>${w.n - w.r}</b>, beating the forecaster’s ${f1d(w.hits)}. A useless forecast wins on hit rate, so hit rate is not a proper scoring rule.` }); } },
  { d: 2, f: () => { const w = wx(), p2 = pick([.2, .3, .4, .5, .6, .7, .8].filter(v => v !== w.p)), bBetter = p2 < w.p;
    return MC({ q: `${wxTxt(w)} Forecaster B also gave probability 1 on the rainy days, but ${p2} on the dry days. Which forecaster has the better (closer to 0) log score?`, a: bBetter ? 'Forecaster B' : 'The first forecaster', x: [bBetter ? 'The first forecaster' : 'Forecaster B', 'They tie, since both are right on rainy days', 'Cannot tell without computing the logs'],
      h: 'The log score adds log Pr(what happened) day by day. Rainy days add log(1) = 0 for both.', s: [`On a dry day, what happened was “no rain”. Who gave “no rain” more probability: ${fr(1 - w.p, 2)} or ${fr(1 - p2, 2)}?`],
      e: `<b>${bBetter ? 'Forecaster B' : 'The first forecaster'}</b>. Both score 0 on rainy days. On each dry day the score adds log Pr(no rain), and log is increasing, so the forecaster who gave “no rain” ${fr(Math.max(1 - w.p, 1 - p2), 2)} instead of ${fr(Math.min(1 - w.p, 1 - p2), 2)} loses less every dry day.` }); } },
  cq(1, 'A rival forecaster says 0% rain every day, and it rains on one day. What is the rival’s log score?', '−∞', ['0', 'log(0.9)', '−1'],
    'log(0) = ?', 'One impossible event that happens makes the joint probability 0 and the log score −∞. The log score punishes overconfidence without limit.'),
  cq(1, 'A scoring rule is <b>proper</b> when…', 'Honest probabilities maximize your expected score', ['Confident forecasts always earn a better score', 'It counts the share of days called correctly', 'Its value is bounded between 0 and 1 for any data'],
    'Could a forecaster gain by reporting something other than what they believe?', 'Under a proper rule, shading your forecast never helps on average. The log score and the Brier score are proper; hit rate is not.'),
  { d: 1, f: () => { const p = pick([.1, .2, .3, .4, .5, .5, .7, .8, .9]), half = p === .5, a = half ? 'Exactly 0.69' : 'Between 0 and 0.69';
    return MC({ q: `Tomorrow it rains with probability ${p}. Where does the information entropy of this forecast (natural log) fall?`, a, x: [half ? 'Between 0 and 0.69' : 'Exactly 0.69', 'Between 0.69 and 1', 'Between −0.69 and 0'],
      h: 'With two outcomes, entropy is largest when both are equally likely. What is that maximum in natural log?', s: ['The maximum is log 2 ≈ 0.69, reached only at 50/50. The minimum is 0, reached only when one outcome is certain.'],
      e: `<b>${a}</b>. Two-outcome entropy runs from 0 (certainty) to log 2 ≈ 0.69 (a 50/50 forecast). ${half ? 'This forecast is 50/50, so it sits at the maximum.' : `A ${p} forecast is neither certain nor 50/50, so it sits strictly in between.`} Entropy is never negative: the minus sign in −Σ p log p cancels the negative logs. The value 1 is the maximum in bits (log base 2), not in natural log.` }); } },
  cq(2, 'Which forecast has the highest entropy?', '50% rain, 50% sun', ['90% rain, 10% sun', '60% rain, 40% sun', '70% rain, 30% sun'],
    'Entropy measures uncertainty. When are you most uncertain?', 'Entropy is largest when outcomes are equally likely: log 2 ≈ 0.69 for two outcomes, log k for k outcomes.'),
  tq(2, 'If one outcome is certain (probability 1), the entropy of the distribution is 0.', true,
    'Use 0 × log 0 = 0 and 1 × log 1 = 0.', 'True. No uncertainty, no entropy.'),
  { d: 3, f: () => { const p = pick(P3), s = p.slice().sort((u, v) => u - v), [lo, mid, hi] = s, t = lo === mid ? 'a' : 'the', a = `Move 0.1 from the ${hi} outcome to ${t} ${lo} outcome`;
    return MC({ q: `Three outcomes have probabilities ${vec7(p)}. Which change <b>raises</b> the entropy of this distribution?`, a, x: [`Move 0.1 from ${t} ${lo} outcome to the ${hi} outcome`, lo === mid ? `Move 0.05 from ${t} ${lo} outcome to the ${hi} outcome` : `Move 0.1 from the ${mid} outcome to the ${hi} outcome`, `Swap the labels of the ${hi} and ${t} ${lo} outcome`],
      h: 'Entropy measures how spread out the probabilities are. Which change makes the shares more even?', s: ['Relabeling outcomes does not change any p log p term, so it cannot change the sum.'],
      e: `<b>${a}</b>. Taking probability from the most likely outcome and giving it to the least likely one (without reversing their order) makes the distribution more even, so entropy rises toward its maximum log 3 ≈ 1.10. Moving probability toward the largest outcome concentrates it and lowers entropy; swapping labels leaves it unchanged.` }); } },
];
const m7rYellow = [
  { d: 1, f: () => { const p = pick([.1, .2, .3, .4, .6, .8]), H = ent([p, 1 - p]);
    return NUM({ q: 'Complete the TODO: entropy of this forecast, in nats. Round to 2 decimals.', v: code(`p <- c(${p}, ${fr(1 - p, 2)})   # rain, no rain`, '# TODO: information entropy of p'), ans: H, tol: .006, fa: f2(H),
      h: 'H = −Σ p log p, natural log.', s: ['-sum(____)', SOL(`p <- c(${p}, ${fr(1 - p, 2)})`, '-sum(p * log(p))')], e: `<b>${f2(H)}</b>.` }); } },
  { d: 1, f: () => { const k = pick([3, 4, 6, 8]);
    return NUM({ q: `Complete the TODO: entropy of a uniform distribution over ${k} outcomes. Round to 2 decimals.`, v: code(`k <- ${k}`, '# TODO: p, the uniform probabilities', '# TODO: entropy of p'), ans: ln(k), tol: .006, fa: f2(ln(k)),
      h: 'Each outcome has probability 1/k.', s: ['p <- rep(____, k)', SOL(`k <- ${k}`, 'p <- rep(1 / k, k)', '-sum(p * log(p))')], e: `<b>${f2(ln(k))}</b> = log(${k}), the maximum for ${k} outcomes.` }); } },
  { d: 2, f: () => { const a = pick([.3, .4, .5, .6]), H = ent([a, 1 - a]);
    return NUM({ q: 'This code should return the entropy with the convention 0 × log 0 = 0, but prints NaN. Fix it: what is the correct entropy? Round to 2 decimals.', v: code(`p <- c(${a}, 0, ${fr(1 - a, 2)})`, 'H <- -sum(p * log(p))', 'H', '#> [1] NaN'), ans: H, tol: .006, fa: f2(H),
      h: 'In R, 0 * log(0) is 0 * -Inf. Drop or zero those terms.', s: ['-sum(ifelse(p == 0, 0, ____))', SOL(`p <- c(${a}, 0, ${fr(1 - a, 2)})`, '-sum(ifelse(p == 0, 0, p * log(p)))')], e: `<b>${f2(H)}</b>: an impossible outcome adds nothing to the uncertainty.` }); } },
  { d: 2, f: () => RMC({ q: '<code>y</code> is 1 on rainy days and 0 otherwise; <code>pr</code> is the forecast probability of rain. Which line is the log score?', a: 'sum(dbinom(y, 1, pr, log = TRUE))', x: ['sum(dbinom(pr, 1, y, log = TRUE))', 'mean(ifelse(y == 1, pr, 1 - pr))', 'prod(dbinom(y, 1, pr, log = TRUE))'],
      h: 'Each day contributes log Pr(what happened).', e: '<code>dbinom(y, 1, pr)</code> is pr when y = 1 and 1 − pr when y = 0. Sum the logs.' }) },
  { d: 2, f: () => { const w = wx();
    return NUM({ q: `${wxTxt(w)} Build the vectors of forecasts and outcomes in R and compute the expected number of correct calls (a rainy day counts its forecast, a dry day counts 1 − forecast). Round to 1 decimal.`, ans: w.hits, tol: .06, fa: f1d(w.hits),
      h: 'Make pr and y with rep(), then sum ifelse(y == 1, pr, 1 − pr).', s: ['pr <- c(rep(1, ____), rep(____, ____))', SOL(`pr <- c(rep(1, ${w.r}), rep(${w.p}, ${w.n - w.r}))`, `y <- c(rep(1, ${w.r}), rep(0, ${w.n - w.r}))`, 'sum(ifelse(y == 1, pr, 1 - pr))')], e: `<b>${f1d(w.hits)}</b>. Hit rate rewards this hedged forecast less than an "always dry" forecast: it is not a proper score.` }); } },
  { d: 3, f: () => { const w = wx();
    return NUM({ q: `${wxTxt(w)} Write the R code for the log score of these forecasts (natural log). Round to 2 decimals.`, ans: w.ls, tol: .006, fa: f2(w.ls),
      h: 'Each day adds log Pr(what happened); dbinom(y, 1, pr, log = TRUE) does it.', s: ['sum(dbinom(y, 1, pr, log = ____))', SOL(`pr <- c(rep(1, ${w.r}), rep(${w.p}, ${w.n - w.r}))`, `y <- c(rep(1, ${w.r}), rep(0, ${w.n - w.r}))`, 'sum(dbinom(y, 1, pr, log = TRUE))')], e: `<b>${f2(w.ls)}</b>. Rainy days add log(1) = 0.` }); } },
  { d: 1, f: () => { const pr = Array.from({ length: 4 }, () => rint(2, 8) / 10), y = Array.from({ length: 4 }, () => rint(0, 1)), a = sum(pr.map((p, i) => (p - y[i]) ** 2)) / 4;
    return NUM({ q: 'Complete the TODO: Brier score of these home-win forecasts. Round to 3 decimals.', v: code(`pr <- c(${r7v(pr)})   # forecast P(home win)`, `y  <- c(${r7v(y)})   # 1 = home won`, '# TODO: Brier score'), ans: a, tol: .0006, fa: f3(a),
      h: 'Mean squared gap between forecast and outcome.', s: ['mean((____)^2)', SOL(`pr <- c(${r7v(pr)})`, `y <- c(${r7v(y)})`, 'mean((pr - y)^2)')], e: `<b>${f3(a)}</b>. Lower is better; 0.25 is what a constant 0.5 forecast earns.` }); } },
  { d: 2, f: () => { const o = pick([[2.1, 3.4, 3.6], [1.8, 3.6, 4.5], [2.5, 3.2, 2.9], [1.6, 4.0, 5.5]]), q = o.map(v => 1 / v), s = sum(q), p = q.map(v => v / s), H = ent(p);
    return NUM({ q: 'Complete both TODOs: entropy of the fair (margin-free) probabilities of a football match. Round to 2 decimals.', v: code(`odds <- c(home = ${o[0]}, draw = ${o[1]}, away = ${o[2]})`, 'p <- 1 / odds', '# TODO: remove the margin so p sums to 1', '# TODO: entropy of p'), ans: H, tol: .006, fa: f2(H),
      h: 'Normalize first; entropy uses probabilities that sum to 1.', s: ['p <- p / ____', SOL(`odds <- c(${o.join(', ')})`, 'p <- 1 / odds', 'p <- p / sum(p)', '-sum(p * log(p))')], e: `<b>${f2(H)}</b>, out of a maximum log 3 = 1.10.` }); } },
  { d: 3, f: () => { const l = pick([1.5, 2, 2.5, 3]), y = Array.from({ length: 3 }, () => rint(0, 5)), a = sum(y.map(k => Math.log(r7dp(k, l))));
    return NUM({ q: `Your forecast says daily orders follow a Poisson(${l}). Write the code for the log score of the three observed days. Round to 2 decimals.`, v: code(`orders <- c(${r7v(y)})`), ans: a, tol: .006, fa: f2(a),
      h: 'dpois gives the probability of each count; take logs and add.', s: ['sum(dpois(orders, ____, log = TRUE))', SOL(`orders <- c(${r7v(y)})`, `sum(dpois(orders, ${l}, log = TRUE))`)], e: `<b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { let pr, y; do { pr = Array.from({ length: 4 }, () => rint(3, 8) / 10); y = Array.from({ length: 4 }, () => rint(0, 1)); } while (Math.abs(sum(pr.map(Math.log)) - sum(pr.map((p, i) => Math.log(y[i] ? p : 1 - p)))) < .05);
    const wrong = sum(pr.map(Math.log)), a = sum(pr.map((p, i) => Math.log(y[i] ? p : 1 - p)));
    return NUM({ q: 'This log score is wrong. What is the correct log score of the forecasts? Round to 2 decimals.', v: code(`pr <- c(${r7v(pr)})   # forecast P(home win)`, `y  <- c(${r7v(y)})   # 1 = home won`, 'log_score <- sum(log(pr))', 'log_score', `#> [1] ${r7f(wrong, 4)}`), ans: a, tol: .006, fa: f2(a),
      h: 'When the home team lost, the forecast gave that outcome 1 − pr.', s: ['sum(log(ifelse(y == 1, ____, ____)))', SOL(`pr <- c(${r7v(pr)})`, `y <- c(${r7v(y)})`, 'sum(log(ifelse(y == 1, pr, 1 - pr)))')], e: `<b>${f2(a)}</b>. The bug scored every game as a home win.` }); } },
];

// ---------- Orange · 7.2 KL divergence and deviance ----------
const m7Orange = [
  cq(1, 'The Kullback–Leibler (KL) divergence D(p, q) measures…', 'Extra uncertainty from using q in place of the true p', ['Uncertainty contained in the true distribution p', 'Total uncertainty of p when it is measured with model q', 'Variance of the posterior distribution of q'],
    'It compares two distributions: the truth and a model.', 'D(p, q) = Σ p<sub>i</sub> (log p<sub>i</sub> − log q<sub>i</sub>): the average extra surprise from predicting with q when outcomes come from p.'),
  { d: 2, f: () => { const [a, b] = pick(KLP), c = +(2 * b - a).toFixed(2), first = Math.random() < .5, q1 = first ? b : c, q2 = first ? c : b, ans = first ? 'Model 1' : 'Model 2';
    return MC({ q: `The truth is p = (${a}, ${fr(1 - a, 2)}). Model 1 says q = (${q1}, ${fr(1 - q1, 2)}); model 2 says q = (${q2}, ${fr(1 - q2, 2)}). Which model has the lower divergence D(p, q) from the truth?`, a: ans, x: [first ? 'Model 2' : 'Model 1', 'They tie', 'Cannot tell without the logs'],
      h: 'D(p, q) = Σ p<sub>i</sub> log(p<sub>i</sub> / q<sub>i</sub>) is 0 when q = p and grows as q moves away from p.', s: [`Both models miss the truth ${a} in the same direction. Which one misses by less?`],
      e: `<b>${ans}</b>. Its first probability ${b} sits between the truth ${a} and the other model’s ${c}. Along a straight path away from p, D(p, q) only grows (it is 0 at q = p and convex in q), so the model closer to the truth in the same direction has the lower divergence.` }); } },
  tq(1, 'D(p, q) is never negative, and it is 0 only when q = p.', true,
    'Can a model do better than the truth itself?', 'True. Any model other than the truth adds uncertainty.'),
  cq(2, 'Which direction gives the larger divergence?', 'Approximating a spread-out truth with a concentrated model', ['Approximating a concentrated truth with a spread-out model', 'Both directions give exactly the same divergence', 'Whichever direction has the larger sample size'],
    'A concentrated model thinks some outcomes are very rare. What happens when they occur?', 'KL is asymmetric. A concentrated (low-entropy) model is very surprised by outcomes it considers rare. A high-entropy model expects many outcomes, so it is a safer approximation.'),
  { d: 2, f: () => { const Hp = pick([.5, .61, .69]), ex = pick([.05, .12, .2, .31]), Hpq = Hp + ex;
    return NUM({ q: `The cross-entropy H(p, q) is ${fr(Hpq, 2)} and the entropy of the truth H(p) is ${Hp}. What is D(p, q)? Round to 2 decimals.`, ans: ex, tol: .006, fa: f2(ex),
      h: 'Divergence = cross-entropy − entropy.', s: [`${fr(Hpq, 2)} − ${Hp}.`], e: `<b>${f2(ex)}</b>.` }); } },
  { d: 1, f: () => { const L = pick([-120.5, -88.2, -205.7, -61.4]);
    return NUM({ q: `A model’s log score on the data is ${L}. What is its deviance?`, ans: -2 * L, tol: .05, fa: f1d(-2 * L),
      h: 'Deviance = −2 × log score.', s: [`−2 × (${L}).`], e: `<b>${f1d(-2 * L)}</b>. Lower deviance is better.` }); } },
  cq(2, 'You never know the true distribution p. How can you still tell which of two models has the smaller KL divergence?', 'Compare their log scores on the same data', ['Compute each model’s KL divergence exactly', 'Compare the entropies of their predictions', 'Compare their in-sample R² on the same data'],
    'Write D(p, q) − D(p, r) and see which terms survive.', 'D(p, q) − D(p, r) = E[log r] − E[log q]. Only the models’ log scores remain, estimated by summing log q(y<sub>i</sub>) over the data.'),
  { d: 3, f: () => { const a = -(rint(1800, 2200) / 10), b = a - rint(15, 90) / 10, dd = -2 * (b - a);
    return NUM({ q: `On the same data, model A has log score ${f1d(a)} and model B has ${f1d(b)}. By how much is A’s deviance lower than B’s?`, ans: dd, tol: .05, fa: f1d(dd),
      h: 'Convert each to deviance, then subtract.', s: [`A: −2 × ${f1d(a)} = ${f1d(-2 * a)}.`, `B: −2 × ${f1d(b)} = ${f1d(-2 * b)}.`], e: `<b>${f1d(dd)}</b>. A is estimated to be closer to the truth.` }); } },
  tq(2, 'A log score of −150 means the model is poor.', false,
    'Would the number change if you had twice as many observations?', 'False. The absolute value depends on the data size and scale. Only differences between models fit to the same observations carry information.'),
];
const m7rOrange = [
  { d: 1, f: () => { const [a, b] = pick(KLP), D = kl([a, 1 - a], [b, 1 - b]);
    return NUM({ q: 'Complete the TODO: KL divergence of the model q from the truth p. Round to 3 decimals.', v: code(`p <- c(${a}, ${fr(1 - a, 2)})   # truth`, `q <- c(${b}, ${fr(1 - b, 2)})   # model`, '# TODO: D(p, q)'), ans: D, tol: .0006, fa: f3(D),
      h: 'Weight log(p / q) by the truth p.', s: ['sum(____ * log(____))', SOL(`p <- c(${a}, ${fr(1 - a, 2)})`, `q <- c(${b}, ${fr(1 - b, 2)})`, 'sum(p * log(p / q))')], e: `<b>${f3(D)}</b>.` }); } },
  { d: 2, f: () => { const p = pick(P3), q = [1 / 3, 1 / 3, 1 / 3], a = kl(p, q) - kl(q, p);
    return NUM({ q: 'Complete the TODOs: how much larger is D(p, q) than D(q, p)? Round to 3 decimals (negative if smaller).', v: code(`p <- c(${r7v(p)})`, 'q <- rep(1/3, 3)', '# TODO: D_pq <- D(p, q)', '# TODO: D_qp <- D(q, p)', 'D_pq - D_qp'), ans: a, tol: .0006, fa: f3(a),
      h: 'Same formula, roles swapped: the first argument supplies the weights.', s: ['KL <- function(p, q) ____', SOL(`p <- c(${r7v(p)})`, 'q <- rep(1/3, 3)', 'KL <- function(p, q) sum(p * log(p / q))', 'KL(p, q) - KL(q, p)')], e: `<b>${f3(a)}</b>. KL is not symmetric.` }); } },
  { d: 1, f: () => { const v = Array.from({ length: 3 }, () => rint(4, 8) / 10), a = -2 * sum(v.map(Math.log));
    return NUM({ q: `Your model gave probabilities ${v.join(', ')} to what actually happened in three matches. Write the code for the deviance. Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Deviance = −2 × log score.', s: ['-2 * sum(log(____))', SOL(`p_obs <- c(${r7v(v)})`, '-2 * sum(log(p_obs))')], e: `<b>${f2(a)}</b>.` }); } },
  { d: 1, f: () => RMC({ q: 'Which line gives the deviance (−2 × log-likelihood) of a fitted linear model <code>m</code>?', a: '-2 * as.numeric(logLik(m))', x: ['as.numeric(deviance(m))', '-2 * as.numeric(AIC(m))', '-2 * sum(log(abs(resid(m))))'],
      h: 'Deviance is on the −2 scale of the log-likelihood.', e: 'Careful: for <code>lm</code>, <code>deviance(m)</code> returns the residual sum of squares, not −2 × log-likelihood.' }) },
  { d: 2, f: () => { const ll = -rint(1000, 3000) / 10, k = rint(2, 5);
    return NUM({ q: 'Printed output from a model fitted on data you do not have. What is its deviance? Round to 1 decimal.', v: code('logLik(m)', `#> 'log Lik.' ${r7f(ll, 1)} (df=${k})`), ans: -2 * ll, tol: .05, fa: f1d(-2 * ll),
      h: 'Deviance is on the −2 × log-likelihood scale.', s: [SOL(`-2 * (${r7f(ll, 1)})`)], e: `<b>${f1d(-2 * ll)}</b>.` }); } },
  { d: 2, f: () => { const ll = -rint(1200, 2000) / 10, rss = rint(4000, 9000) / 10;
    return NUM({ q: '<code>m</code> is a linear model fitted with <code>lm</code>. Which value is its deviance on the −2 × log-likelihood scale used to compare models? Round to 1 decimal.', v: code('deviance(m)', `#> [1] ${r7f(rss, 1)}`, 'logLik(m)', `#> 'log Lik.' ${r7f(ll, 1)} (df=3)`), ans: -2 * ll, tol: .05, fa: f1d(-2 * ll),
      h: 'For lm, deviance() returns the residual sum of squares, not −2 log L.', s: [SOL(`-2 * (${r7f(ll, 1)})`)], e: `<b>${f1d(-2 * ll)}</b>. ${r7f(rss, 1)} is the RSS.` }); } },
  { d: 3, f: () => { const p = pick(P3), q = pick([[.5, .3, .2], [.4, .4, .2], [.3, .3, .4], [.6, .2, .2]]), a = -sum(p.map((x, i) => x * Math.log(q[i])));
    return NUM({ q: 'Write the code: cross-entropy H(p, q) of the model q for the truth p. Round to 3 decimals.', v: code(`p <- c(${r7v(p)})   # truth`, `q <- c(${r7v(q)})   # model`), ans: a, tol: .0006, fa: f3(a),
      h: 'H(p, q) = −Σ p log q. It equals H(p) + D(p, q).', s: ['-sum(____ * log(____))', SOL(`p <- c(${r7v(p)})`, `q <- c(${r7v(q)})`, '-sum(p * log(q))')], e: `<b>${f3(a)}</b>, at least H(p) = ${f3(ent(p))}.` }); } },
  { d: 1, f: () => { const la = -rint(2000, 2200) / 10, lb = la + rint(5, 80) / 10, a = -2 * (la - lb);
    return NUM({ q: 'Complete the TODO: deviance of model A minus deviance of model B. Round to 1 decimal.', v: code(`ll_a <- ${r7f(la, 1)}   # log-likelihood of model A`, `ll_b <- ${r7f(lb, 1)}   # log-likelihood of model B`, '# TODO: deviance(A) - deviance(B)'), ans: a, tol: .05, fa: f1d(a),
      h: 'Each deviance is −2 × its log-likelihood.', s: ['-2 * ll_a - (____)', SOL(`ll_a <- ${r7f(la, 1)}`, `ll_b <- ${r7f(lb, 1)}`, '-2 * ll_a - (-2 * ll_b)')], e: `<b>${f1d(a)}</b>: B fits these data better.` }); } },
  { d: 2, f: () => { const p = pick([[.5, .3, .2], [.6, .25, .15], [.4, .4, .2]]), q = pick([[.4, .4, .2], [.5, .3, .2], [.45, .35, .2]]), D = kl(p, q);
    return NUM({ q: `Brand shares in a store: actual ${p.join(', ')}; your forecast ${q.join(', ')}. Write the code for D(actual, forecast). Round to 3 decimals.`, ans: D, tol: .0006, fa: f3(D),
      h: 'The actual shares are the truth p.', s: ['sum(p * log(____))', SOL(`p <- c(${r7v(p)})`, `q <- c(${r7v(q)})`, 'sum(p * log(p / q))')], e: `<b>${f3(D)}</b>${D === 0 ? ': a perfect forecast.' : '.'}` }); } },
  { d: 3, f: () => { const o = pick([[2.0, 3.5, 3.8], [1.7, 3.8, 5.0], [2.6, 3.1, 2.8]]), mq = pick([[.42, .3, .28], [.5, .25, .25], [.38, .32, .3]]), q = o.map(v => 1 / v), s = sum(q), p = q.map(v => v / s), D = kl(p, mq);
    return NUM({ q: 'Treat the margin-free market probabilities as the truth. Complete the TODOs: D(market, model). Round to 3 decimals.', v: code(`odds  <- c(home = ${o[0]}, draw = ${o[1]}, away = ${o[2]})`, `model <- c(${r7v(mq)})`, '# TODO: market <- fair probabilities from the odds', '# TODO: KL divergence of model from market'), ans: D, tol: .0006, fa: f3(D),
      h: 'Invert the odds, normalize, then weight log(market / model) by market.', s: ['market <- (1 / odds) / sum(____)', SOL(`odds <- c(${o.join(', ')})`, `model <- c(${r7v(mq)})`, 'market <- (1 / odds) / sum(1 / odds)', 'sum(market * log(market / model))')], e: `<b>${f3(D)}</b>.` }); } },
];

// ---------- Green · 7.2 Log pointwise predictive density, in and out of sample ----------
const DENS = [[.2, .3, .4], [.1, .2, .6], [.05, .15, .1], [.3, .3, .6], [.4, .5, .3]];
const m7Green = [
  cq(1, 'The log pointwise predictive density (lppd) is…', 'Sum over points of the log of the average likelihood', ['Sum over points of the average log-likelihood', 'Log-likelihood of all data at the posterior mean', 'Average, over posterior draws, of the total log-likelihood'],
    'It uses the whole posterior, not one point.', 'lppd = Σ<sub>i</sub> log( (1/S) Σ<sub>s</sub> p(y<sub>i</sub> | θ<sub>s</sub>) ). The inner average is the posterior predictive density of y<sub>i</sub>.'),
  { d: 2, f: () => { const v = pick(DENS), [x, y, z] = v, a = `log((${x} + ${y} + ${z}) / 3)`;
    return MC({ q: `Three posterior draws give observation y<sub>1</sub> the likelihoods ${vec7(v)}. Which expression is its contribution to the lppd (log pointwise predictive density)?`, a, x: [`(log ${x} + log ${y} + log ${z}) / 3`, `log(${x} × ${y} × ${z}) / 3`, `log(${Math.max(...v)})`],
      h: 'The lppd averages the likelihood over the posterior first. When does the log come in?', s: ['Average the likelihoods across draws, then take the log of that average.'],
      e: `<b>${a}</b>. lppd = Σ<sub>i</sub> log( average over draws of Pr(y<sub>i</sub> | θ<sub>s</sub>) ). Averaging the logs instead (the second and third options, which are equal) gives a smaller number, since the log of an average is at least the average of the logs. Taking the best draw ignores posterior uncertainty.` }); } },
  { d: 1, f: () => { const v = Array.from({ length: 4 }, () => -rint(30, 250) / 100), t = sum(v);
    return NUM({ q: `The per-observation lppd values are ${vec7(v)}. What is the total lppd? Round to 2 decimals.`, ans: t, tol: .006, fa: f2(t),
      h: 'Add them.', s: [], e: `<b>${f2(t)}</b>. Deviance on the same data would be −2 × that: ${f2(-2 * t)}.` }); } },
  cq(2, 'Why average the likelihoods across draws and then take the log, instead of averaging the log-likelihoods?', 'The average likelihood is the predictive density', ['Averaging the log-likelihoods is numerically unstable', 'Logs of likelihoods cannot be averaged in R', 'It removes the need for an overfitting penalty'],
    'What distribution does a new observation follow once you account for parameter uncertainty?', 'The posterior predictive density averages p(y | θ) over the posterior. The log score is the log of that density. (By Jensen’s inequality, it is also ≥ the average log.)'),
  cq(1, 'As you add parameters, deviance on the training sample…', 'Keeps falling', ['Falls, then rises', 'Rises steadily', 'Stays roughly flat'],
    'Recall what more parameters do to in-sample fit.', 'Training deviance always improves. Test deviance improves while real structure is being captured, then worsens as the model starts fitting noise.'),
  { d: 2, f: () => { const D = rint(380, 520), k = rint(2, 8);
    return NUM({ q: `A model with ${k} parameters and flat priors has training deviance ${D}. Approximately what deviance do you expect on new data of the same size?`, ans: D + 2 * k,
      h: 'With flat priors and a roughly Gaussian posterior, the gap is about 2 per parameter.', s: [`${D} + 2 × ${k}.`], e: `<b>${D + 2 * k}</b>. This rule of thumb is the penalty term in AIC.` }); } },
  tq(2, 'The gap between test deviance and training deviance grows with the number of parameters.', true,
    'Each extra parameter can absorb more sample noise.', 'True. With flat priors the gap is about 2k. Regularizing priors make it smaller.'),
];
const m7rGreen = [
  { d: 1, f: () => { const v = pick(DENS), a = ln(sum(v) / 3);
    return NUM({ q: 'Complete the TODO: contribution of this observation to the lppd. Round to 2 decimals.', v: code(`lik <- c(${r7v(v)})   # p(y_i | theta_s) for 3 posterior draws`, '# TODO: lppd contribution of y_i'), ans: a, tol: .006, fa: f2(a),
      h: 'Average the likelihoods over draws first, then take the log.', s: ['log(____(lik))', SOL(`lik <- c(${r7v(v)})`, 'log(mean(lik))')], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const c1 = pick(DENS), c2 = pick(DENS), a = ln(sum(c1) / 3) + ln(sum(c2) / 3);
    return NUM({ q: 'Complete the TODO: lppd of two observations. Round to 2 decimals.', v: code(`lik <- matrix(c(${r7v(c1)}, ${r7v(c2)}), nrow = 3)   # rows = draws, columns = observations`, '# TODO: lppd'), ans: a, tol: .006, fa: f2(a),
      h: 'Per column: log of the mean over draws; then add the columns.', s: ['sum(log(____(lik)))', SOL(`lik <- matrix(c(${r7v(c1)}, ${r7v(c2)}), nrow = 3)`, 'sum(log(colMeans(lik)))')], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { let c1, c2, w, a; do { c1 = pick(DENS); c2 = pick(DENS); w = sum(c1.map(ln)) / 3 + sum(c2.map(ln)) / 3; a = ln(sum(c1) / 3) + ln(sum(c2) / 3); } while (Math.abs(a - w) < .03);
    return NUM({ q: 'This lppd is computed in the wrong order. What is the correct lppd? Round to 2 decimals.', v: code(`ll <- log(matrix(c(${r7v(c1)}, ${r7v(c2)}), nrow = 3))   # log-likelihoods, rows = draws`, 'lppd <- sum(colMeans(ll))', 'lppd', `#> [1] ${r7f(w, 4)}`), ans: a, tol: .006, fa: f2(a),
      h: 'lppd averages the likelihoods, not the log-likelihoods.', s: ['sum(log(colMeans(exp(____))))', SOL(`ll <- log(matrix(c(${r7v(c1)}, ${r7v(c2)}), nrow = 3))`, 'sum(log(colMeans(exp(ll))))')], e: `<b>${f2(a)}</b>, higher than ${r7f(w, 2)}: the log of a mean is at least the mean of the logs.` }); } },
  { d: 1, f: () => { const m = rint(0, 4), v = uDev(m);
    return NUM({ q: 'Printed test deviances of five models with 1 to 5 parameters. How many parameters does the model with the best out-of-sample score have?', v: code('test_dev', `#> [1] ${v.join(' ')}`), ans: m + 1,
      h: 'Lower deviance means better prediction.', s: ['Find the position of the smallest value.'], e: `<b>${m + 1}</b>.` }); } },
  { d: 2, f: () => { const t = pick([32, 30, 20]), D = rint(4000, 6000), k = 2 * t + 1;
    return NUM({ q: `A goals model has an attack and a defense rating for each of ${t} teams plus one home-advantage parameter, flat priors. Training deviance is ${D}. Write the computation: expected deviance on a new season of the same size?`, ans: D + 2 * k,
      h: 'Expected test deviance ≈ training deviance + 2k, with k = number of parameters.', s: [`k <- 2 * ${t} + ____`, SOL(`k <- 2 * ${t} + 1`, `${D} + 2 * k`)], e: `<b>${D + 2 * k}</b> (k = ${k}).` }); } },
  { d: 2, f: () => RMC({ q: '<code>train</code> holds the row numbers used for fitting. Which code scores the model on the held-out rows?', a: 'm <- lm(y ~ x, data = d[train, ]); sum(dnorm(d$y[-train], predict(m, d[-train, ]), sigma(m), log = TRUE))',
      x: ['m <- lm(y ~ x, data = d); sum(dnorm(d$y[-train], predict(m, d[-train, ]), sigma(m), log = TRUE))', 'm <- lm(y ~ x, data = d[train, ]); sum(dnorm(d$y[train], predict(m, d[train, ]), sigma(m), log = TRUE))', 'm <- lm(y ~ x, data = d[-train, ]); sum(dnorm(d$y[-train], predict(m, d[-train, ]), sigma(m), log = TRUE))'],
      h: 'Fit on train only, then predict rows the model never saw.', e: 'Fitting on all rows leaks the test data; scoring the training rows is the in-sample score.' }) },
  { d: 2, f: () => { const n = pick([104, 156, 120]), w = pick([52, 78]), h = pick([1, 4]), a = n - w - h + 1;
    return NUM({ q: `${n} weeks of sales. Start with the first ${w} weeks, forecast week t + ${h}, add one week, refit, and repeat until the last week has been forecast. Write a loop that counts the forecasts. How many?`, ans: a,
      h: 'The last forecast origin must leave h weeks ahead inside the data.', s: [`origins <- ${w}:(${n} - ____)`, SOL(`n <- ${n}; w <- ${w}; h <- ${h}`, 'count <- 0', 'for (o in w:(n - h)) count <- count + 1', 'count')], e: `<b>${a}</b> rolling-origin forecasts.` }); } },
  { d: 3, f: () => { const yt = Array.from({ length: 3 }, () => rint(90, 130)), mu = yt.map(v => v + pick([-1, 1]) * rint(1, 12)), s = pick([8, 10, 12]), a = sum(yt.map((v, i) => r7dn(v, mu[i], s)));
    return NUM({ q: 'Complete the TODO: log score of the test weeks under the model’s Normal predictions. Round to 2 decimals.', v: code(`y_test  <- c(${r7v(yt)})`, `mu_test <- c(${r7v(mu)})   # predicted means`, `sigma   <- ${s}`, '# TODO: test log score'), ans: a, tol: .006, fa: f2(a),
      h: 'dnorm(..., log = TRUE) for each week, then add.', s: ['sum(dnorm(y_test, ____, ____, log = TRUE))', SOL(`y_test <- c(${r7v(yt)})`, `mu_test <- c(${r7v(mu)})`, `sum(dnorm(y_test, mu_test, ${s}, log = TRUE))`)], e: `<b>${f2(a)}</b>.` }); } },
  { d: 1, f: () => { const l = [rint(15, 35) / 10, rint(15, 35) / 10, rint(15, 35) / 10], y = rint(0, 5), a = Math.log(sum(l.map(x => r7dp(y, x))) / 3);
    return NUM({ q: 'Complete the TODO: lppd contribution of today’s order count. Round to 2 decimals.', v: code(`lambda <- c(${r7v(l)})   # posterior draws of the daily order rate`, `y <- ${y}                    # orders today`, '# TODO: log of the average Poisson likelihood of y across draws'), ans: a, tol: .006, fa: f2(a),
      h: 'dpois(y, lambda) gives one likelihood per draw.', s: ['log(mean(dpois(____, ____)))', SOL(`lambda <- c(${r7v(l)})`, `log(mean(dpois(${y}, lambda)))`)], e: `<b>${f2(a)}</b>.` }); } },
];

// ---------- Blue · 7.3 Regularization ----------
const SHR = () => { const n = pick([4, 10, 25]), s = pick([1, 2]), t = pick([.5, 1]), yb = pick([1.5, 2, 3]), a = n / s ** 2, w = a / (a + 1 / t ** 2); return { n, s, t, yb, w, m: w * yb }; };
const m7Blue = [
  cq(1, 'A regularizing prior on a slope is…', 'A prior concentrated near zero', ['A flat prior that lets the data speak', 'A prior centered on the OLS estimate', 'A wide prior on the residual sd'],
    'Regularize = hold the model back from chasing the sample.', 'It pulls estimates toward 0 (shrinkage). The model learns less from each sample, which reduces overfitting.'),
  cq(1, 'Ridge regression gives the same estimates as the posterior mode (MAP) with which prior on the coefficients?', 'Normal(0, τ)', ['Laplace(0, b)', 'Uniform over the real line', 'Log-Normal(0, 1)'],
    'Ridge penalizes β². What is −log of a Normal density centered at 0?', '−log Normal(β | 0, τ) = β² / (2τ²) + constant: a squared (L2) penalty.'),
  cq(2, 'The lasso (L1 penalty, λ Σ |β|) matches the MAP with which prior?', 'Laplace(0, b)', ['Normal(0, τ)', 'Cauchy(0, b)', 'Uniform(−b, b)'],
    '−log of which density is proportional to |β|?', '−log Laplace(β | 0, b) = |β| / b + constant. Its sharp peak at 0 can set coefficients exactly to 0.'),
  { d: 2, f: () => { const s = pick([1, 2, 3]), t = pick([.25, .5, 1]), L = s ** 2 / t ** 2;
    return NUM({ q: `Residual sd σ = ${s}. Ridge minimizes RSS + λ Σ β². Which λ matches the prior β ~ Normal(0, ${t})?`, ans: L,
      h: '−log posterior = RSS / (2σ²) + Σ β² / (2τ²). Multiply by 2σ².', s: [`λ = σ² / τ² = ${s ** 2} / ${fr(t * t, 4)}.`], e: `<b>${fr(L)}</b>. A narrower prior means a bigger penalty.` }); } },
  { d: 3, f: () => { const o = SHR(), dp = o.n / o.s ** 2, pp = 1 / o.t ** 2, A = [`Between 0 and ${o.yb}, closer to 0`, `Between 0 and ${o.yb}, closer to ${o.yb}`, `Exactly halfway between 0 and ${o.yb}`], a = A[dp < pp ? 0 : dp > pp ? 1 : 2];
    return MC({ q: `n = ${o.n} observations with sd σ = ${o.s} and sample mean ${o.yb}. Prior: μ ~ Normal(0, ${o.t}). Where does the posterior mean of μ land?`, a, x: [...A.filter(t => t !== a), `Exactly at the sample mean ${o.yb}`],
      h: 'The posterior mean is a precision-weighted average of the prior mean (0) and the sample mean.', s: [`Data precision = n / σ², prior precision = 1 / τ², where τ = prior sd. Compare ${o.n} / ${o.s ** 2} with 1 / ${fr(o.t ** 2, 2)}.`],
      e: `<b>${a}</b>. Data precision n/σ² = ${fr(dp)}, prior precision 1/τ² = ${fr(pp)}. ${dp === pp ? 'They are equal, so each gets weight 0.5.' : `The ${dp > pp ? 'data are' : 'prior is'} more precise, so the posterior mean sits closer to ${dp > pp ? 'the sample mean' : '0'}.`} Any finite prior keeps it short of the sample mean: shrinkage toward 0.` }); } },
  cq(2, 'Making the prior on the slopes narrower usually…', 'Worse in-sample fit, better out-of-sample fit', ['Better in-sample fit, better out-of-sample fit', 'Better in-sample fit, worse out-of-sample fit', 'Worse in-sample fit, worse out-of-sample fit'],
    'The prior stops the model from matching the sample exactly.', 'Less flexibility costs in-sample fit and prevents learning noise. Too narrow, and the model underfits.'),
  tq(2, 'The benefit of a regularizing prior shrinks as the sample size grows.', true,
    'Compare data precision n/σ² with prior precision 1/τ² as n grows.', 'True. With lots of data the likelihood dominates and the prior barely matters.'),
  tq(1, 'A prior that is too narrow can cause underfitting.', true,
    'What if the prior forbids the real effect?', 'True. An overly skeptical prior ignores signal that is really in the data.'),
  cq(3, 'Why standardize predictors before giving every slope the same Normal(0, 0.5) prior?', 'So one prior scale fits every slope', ['So the likelihood becomes Normal', 'So outliers lose their influence', 'So the slopes become uncorrelated'],
    'A slope of 0.5 per R$ and 0.5 per cm are very different effects.', 'On standardized predictors, β is the change in the outcome per sd of x, so one prior expresses the same skepticism for every predictor.'),
];
const m7rBlue = [
  { d: 1, f: () => { const x = Array.from({ length: 5 }, () => rint(30, 60)), m = sum(x) / 5, s = Math.sqrt(sdv(x)), a = (x[2] - m) / s;
    return NUM({ q: 'Complete the TODO and report the standardized price of the third week. Round to 2 decimals.', v: code(`price <- c(${r7v(x)})`, '# TODO: z, price standardized to mean 0 and sd 1', 'z[3]'), ans: a, tol: .006, fa: f2(a),
      h: 'Subtract the mean, divide by the standard deviation.', s: ['z <- (price - ____) / ____', SOL(`price <- c(${r7v(x)})`, 'z <- (price - mean(price)) / sd(price)', 'z[3]')], e: `<b>${f2(a)}</b>. A Normal(0, 0.5) prior only means something on a standardized scale.` }); } },
  { d: 2, f: () => { const o = SHR();
    return NUM({ q: 'Complete the TODO: posterior mean of μ (Normal likelihood with known σ, prior μ ~ Normal(0, τ)). Round to 2 decimals.', v: code(`n <- ${o.n}; sigma <- ${o.s}; ybar <- ${o.yb}`, `tau <- ${o.t}               # prior sd, prior mean 0`, '# TODO: posterior mean of mu, a precision-weighted average of ybar and 0'), ans: o.m, tol: .006, fa: f2(o.m),
      h: 'Precision of the data: n / σ². Precision of the prior: 1 / τ².', s: ['w <- (n / sigma^2) / (n / sigma^2 + ____)', SOL(`n <- ${o.n}; sigma <- ${o.s}; ybar <- ${o.yb}; tau <- ${o.t}`, 'w <- (n / sigma^2) / (n / sigma^2 + 1 / tau^2)', 'w * ybar')], e: `<b>${f2(o.m)}</b>, shrunk from ${o.yb} toward 0.` }); } },
  { d: 2, f: () => { const sxy = rint(60, 180), sxx = rint(80, 160), l = pick([10, 20, 40]), a = sxy / (sxx + l);
    return NUM({ q: 'Complete the TODO: ridge estimate of one standardized slope with penalty λ b². Round to 2 decimals.', v: code(`sxy <- ${sxy}     # sum(x * y), x and y centered`, `sxx <- ${sxx}     # sum(x^2)`, `lambda <- ${l}`, '# TODO: ridge estimate of b'), ans: a, tol: .006, fa: f2(a),
      h: 'Least squares is sxy / sxx; the penalty enters where the curvature is.', s: ['sxy / (sxx + ____)', SOL(`sxy <- ${sxy}; sxx <- ${sxx}; lambda <- ${l}`, 'sxy / (sxx + lambda)')], e: `<b>${f2(a)}</b>, vs ${f2(sxy / sxx)} without the penalty.` }); } },
  { d: 3, f: () => { const sxy = rint(60, 180), sxx = rint(80, 160), l = pick([10, 20, 40]), wrong = (sxy + l) / sxx, a = sxy / (sxx + l);
    return NUM({ q: 'A colleague’s ridge estimate is larger than the least-squares one, which cannot happen. What is the correct ridge estimate? Round to 2 decimals.', v: code(`sxy <- ${sxy}; sxx <- ${sxx}; lambda <- ${l}`, 'b_ridge <- (sxy + lambda) / sxx', 'b_ridge', `#> [1] ${r7f(wrong, 4)}`), ans: a, tol: .006, fa: f2(a),
      h: 'Minimize Σ(y − bx)² + λb²: set the derivative to 0.', s: ['−2 sxy + 2b sxx + 2λb = 0.', SOL(`sxy <- ${sxy}; sxx <- ${sxx}; lambda <- ${l}`, 'sxy / (sxx + lambda)')], e: `<b>${f2(a)}</b>. The penalty shrinks toward 0, so it belongs in the denominator.` }); } },
  { d: 2, f: () => { const ts = [.1, .2, .5, 1, 2], m = rint(1, 3), v = ts.map((t, i) => 500 + 7 * (i - m) ** 2 + rint(0, 2));
    return NUM({ q: 'Printed cross-validated deviance for five prior widths τ on the slopes (data not available). Which τ would you use?', v: code('cv', ...r7tab(['tau', 'cv_deviance'], ts.map((t, i) => [t, v[i]]))), ans: ts[m], tol: .001, fa: String(ts[m]),
      h: 'Pick the prior that predicts held-out data best.', s: ['Find the smallest cv_deviance.'], e: `<b>τ = ${ts[m]}</b>. Narrower underfits, wider overfits.` }); } },
  { d: 2, f: () => RMC({ q: 'Which negative log-posterior gives the MAP slope with a Normal(0, 0.5) prior on b?', a: 'nlp <- function(b) -(sum(dnorm(y, a + b * x, s, log = TRUE)) + dnorm(b, 0, 0.5, log = TRUE))',
      x: ['nlp <- function(b) -sum(dnorm(y, a + b * x, s, log = TRUE)) + dnorm(b, 0, 0.5, log = TRUE)', 'nlp <- function(b) -(sum(dnorm(y, a + b * x, s, log = TRUE)) + dnorm(b, 0, 0.5, log = FALSE))', 'nlp <- function(b) -(sum(dnorm(y, a + b * x, s, log = TRUE)) + dnorm(b, 0, 50, log = TRUE))'],
      h: 'Log-likelihood plus log-prior, all with a minus sign in front.', e: 'Watch the parentheses: the minus must apply to both terms. A prior sd of 50 is not regularizing.' }) },
  { d: 3, f: () => { const e = -rint(3, 12) / 10, mu = -rint(14, 22) / 10, n = pick([6, 10, 12]), k = pick([8, 10, 16]), w = n / (n + k), a = w * e + (1 - w) * mu;
    return NUM({ q: `A SKU’s raw elasticity is ${e} from ${n} weeks of data. The category mean is ${mu}, and you give the category a weight worth ${k} weeks. Write the code for the shrunk elasticity. Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Weight on the SKU’s own estimate: n / (n + k).', s: ['w <- ____ / (____ + ____)', SOL(`e_sku <- ${e}; mu <- ${mu}; n <- ${n}; k <- ${k}`, 'w <- n / (n + k)', 'w * e_sku + (1 - w) * mu')], e: `<b>${f2(a)}</b>.` }); } },
  { d: 1, f: () => RMC({ q: 'Which line standardizes price?', a: 'd$price_z <- (d$price - mean(d$price)) / sd(d$price)', x: ['d$price_z <- (d$price - mean(d$price)) / var(d$price)', 'd$price_z <- (d$price - min(d$price)) / sd(d$price)', 'd$price_z <- d$price / sd(d$price) - mean(d$price)'],
      h: 'Mean 0, sd 1.', e: 'Subtract the mean, divide by the sd. <code>scale(d$price)[, 1]</code> does the same.' }) },
  { d: 3, f: () => { const e = Array.from({ length: 4 }, () => -rint(2, 30) / 10), n = Array.from({ length: 4 }, () => pick([4, 8, 12, 26])), mu = sum(e) / 4, k = 8, s = e.map((x, i) => (n[i] / (n[i] + k)) * x + (k / (n[i] + k)) * mu), a = Math.min(...s);
    return NUM({ q: 'Complete the TODOs: shrink each SKU toward the average elasticity. What is the most negative shrunk elasticity? Round to 2 decimals.', v: code(`e <- c(${r7v(e)})   # raw elasticities`, `n <- c(${r7v(n)})   # weeks of data`, 'mu <- mean(e)', 'k <- 8                     # prior worth 8 weeks', '# TODO: shrunk elasticities', '# TODO: the most negative one'), ans: a, tol: .006, fa: f2(a),
      h: 'Each SKU gets its own weight n / (n + k).', s: ['shrunk <- n / (n + k) * e + ____ * mu', SOL(`e <- c(${r7v(e)}); n <- c(${r7v(n)})`, 'mu <- mean(e); k <- 8', 'shrunk <- n / (n + k) * e + k / (n + k) * mu', 'min(shrunk)')], e: `<b>${f2(a)}</b>. SKUs with little data move most.` }); } },
];

// ---------- Purple · 7.4 Cross-validation and information criteria ----------
const m7Purple = [
  { d: 1, f: () => { const L = pick([-150.2, -210.5, -98.4, -305.1]), k = rint(3, 6), A = -2 * L + 2 * k;
    return NUM({ q: `A model with ${k} parameters has log-likelihood ${L}. What is its AIC?`, ans: A, tol: .05, fa: f1d(A),
      h: 'AIC = −2 × log-likelihood + 2k.', s: [`−2 × (${L}) = ${f1d(-2 * L)}.`, `+ 2 × ${k}.`], e: `<b>${f1d(A)}</b>.` }); } },
  { d: 2, f: () => { const l = -rint(1500, 2500) / 10, p = rint(25, 90) / 10, W = -2 * (l - p);
    return NUM({ q: `lppd = ${l} and p<sub>WAIC</sub> = ${p}. What is WAIC?`, ans: W, tol: .05, fa: f1d(W),
      h: 'WAIC = −2 (lppd − p<sub>WAIC</sub>).', s: [`lppd − p<sub>WAIC</sub> = ${f1d(l - p)}.`], e: `<b>${f1d(W)}</b>, on the deviance scale.` }); } },
  { d: 2, f: () => { const v = Array.from({ length: 5 }, () => rint(5, 90) / 100), p = sum(v);
    return NUM({ q: `For each of 5 observations, the variance of its log-likelihood across posterior draws is ${vec7(v)}. What is p<sub>WAIC</sub>? Round to 2 decimals.`, ans: p, tol: .006, fa: f2(p),
      h: 'p<sub>WAIC</sub> is the sum of these variances.', s: [], e: `<b>${f2(p)}</b>, the effective number of parameters.` }); } },
  cq(1, 'Leave-one-out cross-validation (LOO-CV)…', 'Refits n times, scoring each left-out point', ['Fits once and scores every training point', 'Refits n times, scoring the remaining points', 'Drops the point with the largest residual'],
    'The name says what is left out.', 'Each observation is predicted by a model that never saw it. Exact, but it needs n fits.'),
  cq(2, 'PSIS-LOO approximates LOO-CV from a single fit by…', 'Importance-weighting the posterior draws', ['Refitting the model once per observation', 'Bootstrapping the observations many times', 'Using the posterior mode and its Hessian'],
    'Leaving y<sub>i</sub> out changes the posterior. Can you reweight draws instead of refitting?', 'Draws are weighted by 1 / p(y<sub>i</sub> | θ<sub>s</sub>). Pareto smoothing stabilizes the largest weights.'),
  cq(2, 'One observation has Pareto k = 0.9. What does that mean?', 'Its PSIS estimate is unreliable', ['The chains have not yet converged', 'It is fit almost perfectly', 'The prior on it is too wide'],
    'k describes how heavy the tail of the importance weights is.', 'k > 0.7 flags a point whose removal would change the posterior a lot. Check it, refit without it exactly, or use a robust likelihood.'),
  cq(3, 'AIC is a reliable estimate of out-of-sample deviance only when…', 'Flat priors, Gaussian posterior, n ≫ k', ['Informative priors, any posterior, n ≫ k', 'Flat priors, skewed posterior, n ≈ k', 'Flat priors, Gaussian posterior, k ≫ n'],
    'AIC charges exactly 2 per parameter. When is that fair?', 'With informative priors the effective number of parameters is below k. WAIC and PSIS-LOO drop these assumptions.'),
  { d: 1, f: () => { const n = pick([60, 100, 200]), K = pick([5, 10]);
    return NUM({ q: `${K}-fold cross-validation on ${n} observations. How many observations does each training set have?`, ans: n * (K - 1) / K,
      h: 'Each fold leaves out 1/K of the data.', s: [`${n} × ${K - 1}/${K}.`], e: `<b>${n * (K - 1) / K}</b>, and the model is fit ${K} times.` }); } },
  tq(3, 'WAIC values computed on different numbers of observations can be compared directly.', false,
    'WAIC is a sum over observations.', 'False. Fewer observations give a smaller deviance by construction. Compare models only on the same rows (watch out for missing values dropped by default).'),
];
const m7rPurple = [
  { d: 2, f: () => { const ll = -rint(1500, 2500) / 10, k = rint(3, 6), a = -2 * ll + 2 * k;
    return NUM({ q: 'Printed output of a model fitted on data you do not have. What is its AIC? Round to 1 decimal.', v: code('logLik(m)', `#> 'log Lik.' ${r7f(ll, 1)} (df=${k})`), ans: a, tol: .05, fa: f1d(a),
      h: 'AIC = −2 log L + 2k, with k = df.', s: [SOL(`-2 * (${r7f(ll, 1)}) + 2 * ${k}`)], e: `<b>${f1d(a)}</b>.` }); } },
  { d: 3, f: () => { const L = Array.from({ length: 9 }, () => -rint(5, 30) / 10), col = j => [L[3 * j], L[3 * j + 1], L[3 * j + 2]], lppd = sum([0, 1, 2].map(j => r7lse(col(j)))), pw = sum([0, 1, 2].map(j => sdv(col(j)))), a = -2 * (lppd - pw);
    return NUM({ q: 'Complete the TODOs: WAIC from a matrix of pointwise log-likelihoods. Round to 2 decimals.', v: code(`ll <- matrix(c(${r7v(L)}), nrow = 3)   # rows = draws, columns = observations`, '# TODO: lppd', '# TODO: p_waic', '# TODO: WAIC'), ans: a, tol: .006, fa: f2(a),
      h: 'lppd: log of the mean likelihood per column. p_waic: variance of the log-likelihood per column.', s: ['waic <- -2 * (lppd - ____)', SOL(`ll <- matrix(c(${r7v(L)}), nrow = 3)`, 'lppd <- sum(log(colMeans(exp(ll))))', 'p_waic <- sum(apply(ll, 2, var))', '-2 * (lppd - p_waic)')], e: `<b>${f2(a)}</b> (lppd ${f2(lppd)}, p<sub>WAIC</sub> ${f2(pw)}).` }); } },
  { d: 2, f: () => { const L = Array.from({ length: 9 }, () => -rint(5, 30) / 10), pw = sum([0, 1, 2].map(j => sdv([L[3 * j], L[3 * j + 1], L[3 * j + 2]])));
    return NUM({ q: 'Complete the TODO: effective number of parameters p<sub>WAIC</sub>. Round to 2 decimals.', v: code(`ll <- matrix(c(${r7v(L)}), nrow = 3)   # rows = draws, columns = observations`, '# TODO: p_waic'), ans: pw, tol: .006, fa: f2(pw),
      h: 'For each observation (column), the variance of its log-likelihood across draws; then add.', s: ['sum(apply(ll, ____, var))', SOL(`ll <- matrix(c(${r7v(L)}), nrow = 3)`, 'sum(apply(ll, 2, var))')], e: `<b>${f2(pw)}</b>.` }); } },
  { d: 3, f: () => RMC({ q: 'Which loop computes the exact LOO log score of each observation for a linear model?', a: 'for (i in 1:n) { m <- lm(y ~ x, data = d[-i, ]); ll[i] <- dnorm(d$y[i], predict(m, d[i, ]), sigma(m), log = TRUE) }',
      x: ['for (i in 1:n) { m <- lm(y ~ x, data = d); ll[i] <- dnorm(d$y[i], predict(m, d[i, ]), sigma(m), log = TRUE) }', 'for (i in 1:n) { m <- lm(y ~ x, data = d[-i, ]); ll[i] <- dnorm(d$y[-i], predict(m, d[-i, ]), sigma(m), log = TRUE) }', 'for (i in 1:n) { m <- lm(y ~ x, data = d[i, ]); ll[i] <- dnorm(d$y[i], predict(m, d[i, ]), sigma(m), log = TRUE) }'],
      h: 'Fit without row i, score row i.', e: 'Only the first fits without row i and then scores the same row i.' }) },
  { d: 2, f: () => { const k = Array.from({ length: 8 }, () => pick([rint(5, 60), rint(72, 130)]) / 100), a = k.filter(x => x > .7).length;
    return NUM({ q: 'Printed Pareto k values from PSIS-LOO for eight observations. For how many is the importance-sampling estimate unreliable?', v: code('pareto_k', `#> [1] ${k.map(x => r7f(x, 2)).join(' ')}`), ans: a,
      h: 'The usual threshold is k > 0.7.', s: ['Count the values above 0.7.'], e: `<b>${a}</b>. For those, refit without them (exact LOO) or use a thicker-tailed likelihood.` }); } },
  { d: 1, f: () => { const la = -rint(2000, 2400) / 10, ka = rint(3, 5), lb = la + rint(5, 40) / 10, kb = ka + 1, a = (-2 * lb + 2 * kb) - (-2 * la + 2 * ka);
    return NUM({ q: `Model A: log-likelihood ${r7f(la, 1)} with ${ka} parameters. Model B adds one parameter and reaches ${r7f(lb, 1)}. Write the code: AIC(B) − AIC(A)? Round to 1 decimal.`, ans: a, tol: .05, fa: f1d(a),
      h: 'AIC = −2 log L + 2k for each model.', s: ['aic <- function(ll, k) ____', SOL('aic <- function(ll, k) -2 * ll + 2 * k', `aic(${r7f(lb, 1)}, ${kb}) - aic(${r7f(la, 1)}, ${ka})`)], e: `<b>${f1d(a)}</b>. ${a < 0 ? 'B is expected to predict better.' : 'The extra parameter does not pay for itself.'}` }); } },
  { d: 2, f: () => { const lp = -rint(5000, 5400), kp = rint(25, 35), ln_ = lp + rint(20, 60), kn = kp + 1, a = (-2 * ln_ + 2 * kn) - (-2 * lp + 2 * kp);
    return NUM({ q: 'Daily orders of an intermittent-demand SKU. Complete the TODO: AIC(NegBin) − AIC(Poisson).', v: code(`ll_pois <- ${lp}; k_pois <- ${kp}`, `ll_nb   <- ${ln_}; k_nb   <- ${kn}   # one extra dispersion parameter`, '# TODO: AIC difference, NegBin minus Poisson'), ans: a,
      h: 'AIC = −2 log L + 2k.', s: ['(-2 * ll_nb + 2 * k_nb) - (____)', SOL(`ll_pois <- ${lp}; k_pois <- ${kp}; ll_nb <- ${ln_}; k_nb <- ${kn}`, '(-2 * ll_nb + 2 * k_nb) - (-2 * ll_pois + 2 * k_pois)')], e: `<b>${a}</b>: the negative binomial wins by far; demand is overdispersed.` }); } },
  { d: 3, f: () => { const d = Array.from({ length: 6 }, () => rint(-2, 8) / 10), s = sum(d), se = Math.sqrt(6 * sdv(d)), a = s / se;
    return NUM({ q: 'Pointwise elpd differences between two demand curves (log-log minus linear). Write the code: how many standard errors is the total difference? Round to 2 decimals.', v: code(`d <- c(${r7v(d)})`), ans: a, tol: .006, fa: f2(a),
      h: 'Total = sum(d). SE = √(n × var(d)).', s: ['sum(d) / sqrt(____)', SOL(`d <- c(${r7v(d)})`, 'sum(d) / sqrt(length(d) * var(d))')], e: `<b>${f2(a)}</b> standard errors.` }); } },
  { d: 2, f: () => RMC({ q: '<code>ll</code> is an S × n matrix of log-likelihoods (rows = draws, columns = observations). Which line is p<sub>WAIC</sub>?', a: 'sum(apply(ll, 2, var))', x: ['sum(apply(ll, 1, var))', 'var(colSums(ll))', 'mean(apply(ll, 2, var))'],
      h: 'Variance across draws for each observation, then sum over observations.', e: '<code>apply(ll, 2, var)</code> works down each column (one observation, all draws).' }) },
];

// ---------- Brown · 7.5 Model comparison and robust regression ----------
const WT = () => { const d2 = pick([1, 2, 4]), d3 = pick([5, 6, 8]), w = [0, d2, d3].map(x => Math.exp(-x / 2)); return { d2, d3, w1: w[0] / sum(w) }; };
const DIFFS = [[2, -1, 0, 3, 1], [4, 0, 2, -2, 6], [1, 1, 3, -1, 1], [3, 1, -1, 5, 2]];
const sdv = v => { const m = sum(v) / v.length; return sum(v.map(x => (x - m) ** 2)) / (v.length - 1); };
const m7Brown = [
  { d: 1, f: () => { const A = rint(3500, 3700) / 10, B = A + rint(10, 60) / 10, Cc = B + rint(10, 80) / 10;
    return NUM({ q: `WAIC: model A = ${f1d(A)}, B = ${f1d(B)}, C = ${f1d(Cc)}. What is ΔWAIC for model C?`, ans: Cc - A, tol: .05, fa: f1d(Cc - A),
      h: 'Δ is the difference to the best (lowest) WAIC.', s: [`${f1d(Cc)} − ${f1d(A)}.`], e: `<b>${f1d(Cc - A)}</b>.` }); } },
  { d: 2, f: () => { const n = pick([25, 49, 100, 144]), s = pick([.8, 1.2, 1.5, 2]), se = Math.sqrt(n) * s;
    return NUM({ q: `${n} observations. The pointwise WAIC differences between two models have sd ${s}. What is the standard error of the WAIC difference?`, ans: se, tol: .05, fa: f1d(se),
      h: 'SE = √(n × var(differences)) = √n × sd.', s: [`√${n} × ${s}.`], e: `<b>${f1d(se)}</b>.` }); } },
  cq(2, 'Model A’s WAIC is 4 lower than B’s, and the standard error of the difference is 6. What do you conclude?', 'They predict about equally well', ['A is clearly the better model', 'B is clearly the better model', 'A is better, with 95% confidence'],
    'Is 4 large compared with its uncertainty?', 'The difference is smaller than its standard error. Keep both in view; do not crown a winner.'),
  { d: 3, f: () => { const o = WT(), a = 'It stays the same';
    return MC({ q: `ΔWAIC for three models: 0, ${o.d2}, ${o.d3}. You add a fourth model with ΔWAIC = 12 and recompute the Akaike weights. What happens to the ratio of the best model’s weight to the second model’s weight?`, a, x: ['It goes up', 'It goes down', 'It becomes exactly 1'],
      h: 'w<sub>i</sub> = exp(−Δ<sub>i</sub>/2) / Σ<sub>j</sub> exp(−Δ<sub>j</sub>/2), where Δ<sub>i</sub> = WAIC gap to the best model.', s: ['In the ratio w<sub>1</sub> / w<sub>2</sub>, what happens to the shared denominator?'],
      e: `<b>${a}</b>. w<sub>1</sub> / w<sub>2</sub> = exp(−0/2) / exp(−${o.d2}/2): the sum in the denominator cancels. A new model takes a little weight from every model in the same proportion, so each individual weight falls but their ratios do not change.` }); } },
  cq(2, 'Model B adds a variable that is itself caused by the treatment, and it has the lowest WAIC. What does that say about the treatment’s causal effect?', 'Nothing, by itself, about causation', ['B’s coefficient is the causal effect', 'The treatment has no causal effect', 'The other models are confounded'],
    'A post-treatment variable can carry the treatment’s information and still predict well.', 'Information criteria answer a prediction question. A causal question needs a causal model, which may predict worse.'),
  cq(1, 'What is the recommended use of WAIC or PSIS-LOO across several models?', 'Report differences and their SEs', ['Keep only the lowest score', 'Pick the model with most parameters', 'Test whether a coefficient is zero'],
    'Model selection throws away information about how close the alternatives are.', 'Model comparison shows how much better a model is expected to predict, and how uncertain that is.'),
  cq(2, 'A few observations have high Pareto k and large pointwise p<sub>WAIC</sub>. A good first response:', 'Use a Student-t likelihood', ['Delete those observations', 'Add more predictors to the model', 'Tighten the prior on σ'],
    'Outliers surprise a Normal likelihood a lot.', 'A Student-t likelihood expects occasional extreme values, so they move the regression less (robust regression). Deleting points hides information.'),
  tq(1, 'A Student-t likelihood with few degrees of freedom expects extreme values more often than a Normal.', true,
    'Compare the tails of the two densities.', 'True. Thick tails make the model less surprised by outliers. As ν → ∞ the Student-t becomes Normal.'),
];
const m7rBrown = [
  { d: 1, f: () => { const A = rint(3500, 3700) / 10, B = A + rint(10, 60) / 10, Cc = B + rint(10, 80) / 10;
    return NUM({ q: 'Complete the TODO: ΔWAIC of model C relative to the best model. Round to 1 decimal.', v: code(`waic <- c(A = ${f1d(A)}, B = ${f1d(B)}, C = ${f1d(Cc)})`, '# TODO: dWAIC, each model minus the best', 'dWAIC["C"]'), ans: Cc - A, tol: .05, fa: f1d(Cc - A),
      h: 'The best model has the lowest WAIC.', s: ['dWAIC <- waic - ____(waic)', SOL(`waic <- c(A = ${f1d(A)}, B = ${f1d(B)}, C = ${f1d(Cc)})`, 'dWAIC <- waic - min(waic)', 'dWAIC["C"]')], e: `<b>${f1d(Cc - A)}</b>.` }); } },
  { d: 2, f: () => { const o = WT();
    return NUM({ q: 'Complete the TODO: Akaike weight of the best model. Round to 2 decimals.', v: code(`dw <- c(0, ${o.d2}, ${o.d3})   # dWAIC of three models`, '# TODO: Akaike weights', 'w[1]'), ans: o.w1, tol: .006, fa: f2(o.w1),
      h: 'w_i ∝ exp(−Δ_i / 2), normalized to sum to 1.', s: ['w <- exp(____); w <- w / sum(w)', SOL(`dw <- c(0, ${o.d2}, ${o.d3})`, 'w <- exp(-0.5 * dw); w <- w / sum(w)', 'w[1]')], e: `<b>${f2(o.w1)}</b>.` }); } },
  { d: 3, f: () => { const v = pick(DIFFS), se = Math.sqrt(v.length * sdv(v));
    return NUM({ q: 'Complete the TODO: standard error of the WAIC difference. Round to 2 decimals.', v: code(`diff <- c(${r7v(v)})   # pointwise WAIC, model A − model B`, '# TODO: SE of sum(diff)'), ans: se, tol: .006, fa: f2(se),
      h: 'SE = √(n × variance of the pointwise differences).', s: ['sqrt(length(diff) * ____)', SOL(`diff <- c(${r7v(v)})`, 'sqrt(length(diff) * var(diff))')], e: `<b>${f2(se)}</b>.` }); } },
  { d: 2, f: () => RMC({ q: 'Which negative log-likelihood makes a linear regression robust to outliers?', a: 'nll <- function(a, b, s) -sum(dt((y - (a + b * x)) / s, df = 2, log = TRUE) - log(s))',
      x: ['nll <- function(a, b, s) -sum(dnorm(y, a + b * x, s, log = TRUE)) - log(s)', 'nll <- function(a, b, s) -sum(dt(y - (a + b * x), df = 2, log = TRUE))', 'nll <- function(a, b, s) -sum(dt((y - (a + b * x)) / s, df = 100, log = TRUE) - log(s))'],
      h: 'Thick tails need few degrees of freedom; the residual must be scaled by s.', e: 'A location-scale Student-t with ν = 2. With ν = 100 it is almost Normal again.' }) },
  { d: 1, f: () => { const v = Array.from({ length: 6 }, () => rint(5, 40) / 100), j = rint(0, 5); v[j] = rint(150, 400) / 100;
    return NUM({ q: 'Printed pointwise p<sub>WAIC</sub> for six observations. Which observation is the model least able to absorb (a likely outlier)?', v: code('p_waic_i', `#> [1] ${v.map(x => r7f(x, 2)).join(' ')}`), ans: j + 1,
      h: 'Large pointwise p<sub>WAIC</sub> = the fit changes a lot when that point moves.', s: ['Find the position of the largest value.'], e: `<b>${j + 1}</b>.` }); } },
  { d: 2, f: () => { const A = rint(1200, 1300), o = WT();
    return NUM({ q: `Three price-response curves for one SKU have WAIC ${A}, ${A + o.d2} and ${A + o.d3}. Write the code: Akaike weight of the best curve? Round to 2 decimals.`, ans: o.w1, tol: .006, fa: f2(o.w1),
      h: 'Turn WAIC into ΔWAIC first.', s: ['dw <- waic - min(waic)', SOL(`waic <- c(${A}, ${A + o.d2}, ${A + o.d3})`, 'dw <- waic - min(waic)', 'w <- exp(-0.5 * dw)', '(w / sum(w))[1]')], e: `<b>${f2(o.w1)}</b>.` }); } },
  { d: 3, f: () => { const r = Array.from({ length: 6 }, () => rint(0, 12)), m = sum(r) / 6, a = sdv(r) / m;
    return NUM({ q: 'Runs scored by one MLB team in six games. Write the code: variance-to-mean ratio. Round to 2 decimals.', v: code(`runs <- c(${r7v(r)})`), ans: a, tol: .006, fa: f2(a),
      h: 'A Poisson has variance = mean, so the ratio is 1.', s: ['var(runs) / ____', SOL(`runs <- c(${r7v(r)})`, 'var(runs) / mean(runs)')], e: `<b>${f2(a)}</b>. ${a > 1.5 ? 'Well above 1: overdispersed, try a negative binomial.' : 'Close to Poisson.'}` }); } },
  { d: 2, f: () => { const mu = pick([2, 3, 4, 6]), phi = pick([1, 2, 4]), a = Math.sqrt(mu + mu * mu / phi);
    return NUM({ q: 'Complete the TODO: standard deviation of daily orders under the negative binomial forecast. Round to 2 decimals.', v: code(`mu  <- ${mu}    # mean daily orders`, `phi <- ${phi}    # dispersion`, '# TODO: sd, using var = mu + mu^2 / phi'), ans: a, tol: .006, fa: f2(a),
      h: 'Variance first, then the square root.', s: ['sqrt(mu + ____)', SOL(`mu <- ${mu}; phi <- ${phi}`, 'sqrt(mu + mu^2 / phi)')], e: `<b>${f2(a)}</b>, vs √${mu} = ${f2(Math.sqrt(mu))} under a Poisson.` }); } },
  { d: 3, f: () => { const e1 = -rint(8, 14) / 10, e2 = -rint(16, 26) / 10, d = pick([1, 2, 3, 4]), w1 = 1 / (1 + Math.exp(-d / 2)), a = w1 * e1 + (1 - w1) * e2;
    return NUM({ q: `A log-log demand model gives elasticity ${e1}; a model with a competitor-price term gives ${e2} and has WAIC ${d} higher. Write the code: model-averaged elasticity with Akaike weights. Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Weights from ΔWAIC = (0, d); then a weighted average.', s: ['w <- exp(-0.5 * c(0, ____)); w <- w / sum(w)', SOL(`e <- c(${e1}, ${e2})`, `w <- exp(-0.5 * c(0, ${d})); w <- w / sum(w)`, 'sum(w * e)')], e: `<b>${f2(a)}</b>.` }); } },
];

// ---------- stripe challenges ----------
const BOSS7 = {
  white: () => { const n = rint(6, 8), V = pick([120, 200]), fr0 = pick([.15, .3]);
    return { ref: 'Inspired by the polynomial-overfitting example that opens the chapter', parts: [
      NUM({ q: `(a) ${n} observations, distinct prices. Lowest polynomial degree with R² = 1?`, ans: n - 1, h: '', s: [], e: `<b>${n - 1}</b>.` }),
      NUM({ q: `(b) var(sales) = ${V}, var(residuals) = ${V * fr0}. R²? Round to 2 decimals.`, ans: 1 - fr0, tol: .006, fa: f2(1 - fr0), h: '', s: [], e: `<b>${f2(1 - fr0)}</b>.` }),
      MC({ q: '(c) The degree-' + (n - 1) + ' fit has R² = 1, and dropping any one point changes it completely. This is…', a: 'Overfitting: high variance', x: ['Underfitting: high bias', 'A regularizing prior at work', 'A proper scoring rule'], h: '', e: 'A model that follows every point is extremely sensitive to the sample.' })] }; },
  yellow: () => { const p = pick([.6, .7, .8]), k = pick([4, 6]);
    return { ref: 'Inspired by practice problems 7E2–7E4', parts: [
      MC({ q: `(a) Coin 1 lands heads ${pc(p)} of the time; coin 2 lands heads ${pc(1 - p)} of the time. Which toss has the higher entropy?`, a: 'They are equal', x: ['Coin 1', 'Coin 2', 'The coin closer to tails'], h: '', e: '<b>They are equal</b>. Entropy depends only on the set of probabilities, not on which outcome gets which one.' }),
      MC({ q: '(b) A four-sided die has face probabilities 0.2, 0.25, 0.25, 0.3. A fair four-sided die has entropy log 4 ≈ 1.39. The entropy of this die is…', a: 'Slightly below 1.39', x: ['Slightly above 1.39', 'Exactly equal to 1.39', 'About half of 1.39'], h: '', e: '<b>Slightly below 1.39</b>. The faces are close to equally likely, so entropy is close to the maximum log 4, but any unevenness lowers it.' }),
      MC({ q: `(c) A ${k}-sided die never shows one face; the other faces are equally likely. Its entropy equals that of…`, a: `A fair ${k - 1}-sided die`, x: [`A fair ${k}-sided die`, `A fair ${k + 1}-sided die`, `A fair ${k + 2}-sided die`], h: '', e: `<b>A fair ${k - 1}-sided die</b>: log(${k - 1}). An impossible outcome adds 0 × log 0 = 0, so it contributes nothing.` })] }; },
  orange: () => { const B = pick([[.8, .1, .1], [.7, .2, .1], [.8, .15, .05]]), A = [1 / 3, 1 / 3, 1 / 3], dAB = kl(A, B), dBA = kl(B, A), big = dAB > dBA ? 'D(A, B)' : 'D(B, A)';
    return { ref: 'Inspired by practice problem 7H3 (comparing distributions across islands)', parts: [
      MC({ q: `Region A: three products sell in equal shares. Region B: shares ${vec7(B)}.<br><br>(a) Which region’s sales mix has the higher entropy?`, a: 'Region A', x: ['Region B', 'They tie', 'Depends on total sales'], h: '', e: '<b>Region A</b>: equal shares give the maximum entropy for three outcomes, log 3 ≈ 1.10. B is concentrated on one product.' }),
      MC({ q: 'Same regions.<br><br>(b) D(A, B) uses B’s shares to predict A; D(B, A) uses A’s shares to predict B. Which divergence is larger?', a: big, x: [big === 'D(A, B)' ? 'D(B, A)' : 'D(A, B)', 'They are equal', 'Cannot tell from shares alone'], h: '', e: `<b>${big}</b>. Predicting the even region A with the concentrated B is costly: B gives only ${Math.min(...B)} to products that sell a third of the time. Predicting B with A’s even shares never assigns tiny probability to anything, so it is surprised less. KL divergence is not symmetric.` }),
      MC({ q: 'Same regions.<br><br>(c) You must forecast the mix of a new, unknown region from one of these two. Which is the safer choice?', a: 'Region A’s equal shares', x: ['Region B’s concentrated shares', 'Either, KL is symmetric', 'Neither, KL cannot rank them'], h: '', e: '<b>Region A’s equal shares</b>. A high-entropy model is rarely shocked, so its expected divergence from an unknown truth is smaller.' })] }; },
  green: () => { const [u, w] = shuffle(pick([[[.2, .3, .4], [.1, .3, .6]], [[.3, .3, .3], [.05, .25, .7]], [[.4, .5, .6], [.2, .5, .9]]])), D = rint(380, 520), k = rint(3, 7), mean = z => sum(z) / 3, win = mean(u) > mean(w) ? 'Set 1' : 'Set 2';
    return { ref: 'Inspired by the training-vs-testing deviance simulation in the chapter', parts: [
      MC({ q: `(a) Two fits give observation y<sub>1</sub> these likelihoods across three posterior draws. Set 1: ${vec7(u)}. Set 2: ${vec7(w)}. Which gives y<sub>1</sub> the higher lppd contribution?`, a: win, x: [win === 'Set 1' ? 'Set 2' : 'Set 1', 'They tie', 'The set with the higher lowest draw'], h: '', e: `<b>${win}</b>. The lppd takes the log of the <i>average</i> likelihood, and ${win === 'Set 1' ? vec7(u) : vec7(w)} has the higher average (${fr(Math.max(mean(u), mean(w)), 3)} vs ${fr(Math.min(mean(u), mean(w)), 3)}). Averaging the logs would rank them the other way, which is why the order of “average” and “log” matters.` }),
      NUM({ q: `(b) ${k} parameters, flat priors, training deviance ${D}. Expected test deviance?`, ans: D + 2 * k, h: '', s: [], e: `<b>${D + 2 * k}</b>.` }),
      MC({ q: '(c) You add parameters one at a time. Which pattern do you expect?', a: 'Training deviance keeps falling; test deviance falls, then rises', x: ['Training deviance keeps falling; test deviance keeps falling', 'Training deviance falls, then rises; test deviance does too', 'Training deviance stays flat; test deviance falls, then rises'], h: '', e: 'The gap between them grows with every parameter.' })] }; },
  blue: () => { const o = SHR();
    return { ref: 'Inspired by practice problems 7M4–7M6', parts: [
      MC({ q: '(a) As the prior on the slopes becomes more concentrated, the effective number of parameters (p<sub>WAIC</sub>)…', a: 'Decreases', x: ['Increases', 'Stays equal to the number of coefficients', 'Becomes negative'], h: '', e: 'The model is less free to fit the sample.' }),
      MC({ q: `(b) n = ${o.n}, σ = ${o.s}, sample mean ${o.yb}, prior μ ~ Normal(0, ${o.t}). The posterior mean is a weighted average of 0 and ${o.yb}. With ${4 * o.n} observations instead (same σ, same sample mean), the posterior mean would…`, a: 'Move closer to the sample mean', x: ['Move closer to the prior mean 0', 'Stay exactly where it is', 'Equal the sample mean exactly'], h: '', e: `<b>Move closer to the sample mean</b>. The weight on the data is (n/σ²) / (n/σ² + 1/τ²): with 4n observations the data precision rises from ${fr(o.n / o.s ** 2)} to ${fr(4 * o.n / o.s ** 2)} while the prior precision stays ${fr(1 / o.t ** 2)}. It never reaches ${o.yb} exactly while the prior has finite precision.` }),
      MC({ q: '(c) An overly informative prior on the slopes produces…', a: 'Underfitting', x: ['Overfitting', 'Lower in-sample deviance', 'More influential points'], h: '', e: 'Skepticism is useful only up to a point.' })] }; },
  purple: () => { const l = -rint(1500, 2500) / 10, p = rint(25, 90) / 10, L = pick([-150.2, -210.5]), k = rint(3, 5);
    return { ref: 'Inspired by practice problems 7M1 and 7M3', parts: [
      NUM({ q: `(a) lppd = ${l}, p<sub>WAIC</sub> = ${p}. WAIC?`, ans: -2 * (l - p), tol: .05, fa: f1d(-2 * (l - p)), h: '', s: [], e: `<b>${f1d(-2 * (l - p))}</b>.` }),
      NUM({ q: `(b) Log-likelihood ${L}, ${k} parameters. AIC?`, ans: -2 * L + 2 * k, tol: .05, fa: f1d(-2 * L + 2 * k), h: '', s: [], e: `<b>${f1d(-2 * L + 2 * k)}</b>.` }),
      MC({ q: '(c) Model 1 was fit on 100 rows; model 2 dropped 10 rows with missing values. Can you compare their WAIC?', a: 'No, they were fit to different rows', x: ['Yes, WAIC corrects for sample size', 'Yes, as long as both use flat priors', 'Only if their p<sub>WAIC</sub> values are similar'], h: '', e: 'Fit every model to the same rows before comparing.' })] }; },
  brown: () => { const o = WT(), n = pick([36, 49]), s = pick([1.2, 2]);
    return { ref: 'Inspired by practice problems 7H1–7H2 (tax rate vs tax revenue, a price-response curve)', parts: [
      MC({ q: `Three curves of revenue on rate: linear, quadratic, spline. ΔWAIC = 0, ${o.d2}, ${o.d3}.<br><br>(a) You drop the spline (ΔWAIC = ${o.d3}) and recompute Akaike weights for the other two. The best curve’s weight…`, a: 'Goes up', x: ['Goes down', 'Stays the same', 'Becomes exactly 1'], h: '', e: '<b>Goes up</b>. The weights must still sum to 1, and the spline’s share is redistributed in proportion to the remaining weights. The best curve does not reach 1, since the second curve keeps some weight.' }),
      NUM({ q: `(b) ${n} observations; pointwise WAIC differences between the top two curves have sd ${s}. SE of the difference? Round to 1 decimal.`, ans: Math.sqrt(n) * s, tol: .05, fa: f1d(Math.sqrt(n) * s), h: '', s: [], e: `<b>${f1d(Math.sqrt(n) * s)}</b>.` }),
      MC({ q: '(c) One observation has Pareto k = 1.1 and bends every curve. Best next step?', a: 'Refit with a Student-t likelihood', x: ['Delete it, refit and report the new winner', 'Add a higher-degree term to every curve', 'Keep WAIC as it is, since it is still exact'], h: '', e: 'Robust regression keeps the point but limits its pull.' })] }; },
};

// ---------- lessons ----------
const PS7 = [[8, 306], [9, 270], [10, 262], [11, 219], [12, 208], [13, 180], [14, 147]];
const lagr = P => x => sum(P.map(([xi, yi], i) => yi * P.reduce((m, [xj], j) => j === i ? m : m * (x - xj) / (xi - xj), 1)));
const ols = P => { const n = P.length, mx = sum(P.map(p => p[0])) / n, my = sum(P.map(p => p[1])) / n, b = sum(P.map(([x, y]) => (x - mx) * (y - my))) / sum(P.map(([x]) => (x - mx) ** 2)); return x => my + b * (x - mx); };
const trainD = k => 40 + 40 * Math.exp(-.8 * (k - 1)), testD = k => trainD(k) + 6 * k;
const dnormStd = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI), dt2 = x => Math.pow(1 + x * x / 2, -1.5) / (2 * Math.SQRT2);
const W7 = { n: 10, r: 3, p: .6 };
const CH7_LESSONS = {
white: `
${kt([['Overfitting', 'Learning sample noise; poor predictions for new data', 'many parameters, R² → 1'], ['Underfitting', 'Learning too little; missing real structure', 'e.g. an intercept-only model'], ['R²', 'Share of outcome variance explained, in-sample', '1 − var(residuals) / var(y)'], ['Bias-variance trade-off', 'Simple: stable but biased. Complex: flexible but unstable', 'refit leaving one point out']])}
${panels([['Linear: R² = 0.98', xyPlot({ xr: [7.5, 14.5], yr: [120, 340], xt: [8, 11, 14], yt: [150, 250, 330], pts: PS7, fns: [{ f: ols(PS7) }], w: 200, h: 140, label: 'linear fit of sales on price' })], ['Degree 6: R² = 1', xyPlot({ xr: [7.5, 14.5], yr: [120, 340], xt: [8, 11, 14], yt: [150, 250, 330], pts: PS7, fns: [{ f: lagr(PS7) }], w: 200, h: 140, label: 'sixth-degree polynomial through every point' })]])}
<div class="eq">R² = 1 − var(r) / var(y)</div>
<p class="terms">r = residuals · y = outcome (weekly sales) · var = variance</p>
<p>Seven weeks of sales and price. The degree-6 polynomial passes through every point and would forecast nonsense at R$ 14.5. In-sample fit always improves with parameters, so it cannot tell you when to stop. The rest of the module gives two tools: <b>regularization</b> and <b>estimates of out-of-sample accuracy</b>.</p>`,
yellow: `
${kt([['Scoring rule', 'How a probabilistic forecast is graded', 'hit rate, Brier score, log score'], ['Proper scoring rule', 'Best expected score only when you report your true probabilities', 'log score, Brier score'], ['Log score', 'Sum of log probabilities of what happened', 'Σ log q(y<sub>i</sub>)'], ['Information entropy', 'Uncertainty in a probability distribution', 'H(p) = −Σ p<sub>i</sub> log p<sub>i</sub>']])}
${tbl(['10 days, rain on 3', 'Forecast', 'Expected hits', 'Log score'], [['Forecaster', '1 on rain days, 0.6 otherwise', fx(W7.r + (W7.n - W7.r) * (1 - W7.p), 1), f2((W7.n - W7.r) * ln(1 - W7.p))], ['Rival', '0 every day', String(W7.n - W7.r), '−∞']])}
<div class="eq">H(p) = −Σ<sub>i</sub> p<sub>i</sub> log p<sub>i</sub></div>
<p class="terms">p<sub>i</sub> = probability of outcome i · log = natural log · convention 0 × log 0 = 0</p>
<p>The useless rival wins on hit rate. The log score cannot be gamed: probability 0 on something that happens costs −∞. Entropy is log k when k outcomes are equally likely and 0 when one is certain.</p>`,
orange: `
${kt([['KL divergence', 'Extra uncertainty from using model q for the truth p', 'D(p, q) = Σ p<sub>i</sub> (log p<sub>i</sub> − log q<sub>i</sub>)'], ['Cross-entropy', 'Uncertainty of p measured with q', 'H(p, q) = −Σ p<sub>i</sub> log q<sub>i</sub>'], ['Deviance', 'Log score on the −2 scale; lower is better', 'D = −2 Σ log q(y<sub>i</sub>)'], ['Asymmetry', 'D(p, q) ≠ D(q, p)', 'high-entropy models are safer approximations']])}
<div class="eq">D(p, q) = H(p, q) − H(p)</div>
<p class="terms">p = true distribution · q = model · H(p) = entropy of the truth · H(p, q) = cross-entropy</p>
${tbl(['Truth', 'Model', 'D'], [['(0.3, 0.7)', '(0.01, 0.99)', f2(kl([.3, .7], [.01, .99]))], ['(0.01, 0.99)', '(0.3, 0.7)', f2(kl([.01, .99], [.3, .7]))]])}
<p style="margin-top:10px">You never know p. But comparing models q and r, the term with p cancels: D(p, q) − D(p, r) depends only on their log scores. So absolute deviance means nothing; differences between models on the same data do.</p>`,
green: `
${kt([['lppd', 'Log pointwise predictive density: the Bayesian log score', 'average likelihood over draws, log, sum'], ['In-sample (training) score', 'Scored on the data used to fit', 'always improves with parameters'], ['Out-of-sample (test) score', 'Scored on new data', 'what you actually care about'], ['Generalization gap', 'Test deviance − training deviance', '≈ 2k with flat priors']])}
<div class="eq">lppd = Σ<sub>i</sub> log [ (1/S) Σ<sub>s</sub> p(y<sub>i</sub> | θ<sub>s</sub>) ]</div>
<p class="terms">y<sub>i</sub> = observation i · θ<sub>s</sub> = posterior draw s · S = number of draws · p(y<sub>i</sub> | θ<sub>s</sub>) = likelihood of y<sub>i</sub> under draw s</p>
${xyPlot({ xr: [1, 5], yr: [35, 95], xt: [1, 2, 3, 4, 5], yt: [40, 60, 80], fns: [{ f: trainD, color: 'var(--green)' }, { f: testD }], xl: 'parameters', yl: 'deviance', w: 280, h: 160, label: 'training deviance falls steadily, test deviance is U-shaped' })}
<p>Green: training deviance. Dark: test deviance, lowest at 3 parameters. The vertical gap grows by about 2 per parameter.</p>`,
blue: `
${kt([['Regularizing prior', 'Concentrated near 0; skeptical of large effects', 'β ~ Normal(0, 0.5) on standardized x'], ['Shrinkage', 'Estimates pulled toward 0', 'posterior mean between 0 and ȳ'], ['Ridge (L2)', 'Penalty λ Σ β²', 'MAP with Normal(0, τ) prior, λ = σ²/τ²'], ['Lasso (L1)', 'Penalty λ Σ |β|', 'MAP with a Laplace prior'], ['Effective number of parameters', 'How flexible the fit really is', 'falls as priors tighten']])}
${xyPlot({ xr: [-3, 3], yr: [0, 2], xt: [-2, 0, 2], yt: [1, 2], fns: [{ f: x => dnormStd(x), wd: 1.5 }, { f: x => dnormStd(x / .5) / .5, color: 'var(--green)', wd: 1.5 }, { f: x => dnormStd(x / .2) / .2, color: 'var(--marble)', wd: 1.5 }], xl: 'β', w: 260, h: 150, label: 'Normal priors with sd 1, 0.5 and 0.2' })}
<p class="terms">Dark: τ = 1 · green: τ = 0.5 · blue: τ = 0.2</p>
<div class="eq">posterior mean = w × ȳ,&nbsp;&nbsp; w = (n/σ²) / (n/σ² + 1/τ²)</div>
<p class="terms">ȳ = sample mean · n = observations · σ = data sd · τ = prior sd (prior centered at 0) · w = weight on the data</p>
<p>A narrower prior worsens in-sample fit and improves out-of-sample fit, until it is so narrow that the model underfits. The more data, the less the prior matters.</p>`,
purple: `
${kt([['LOO-CV', 'Leave one out, refit, score it', 'n fits, exact'], ['K-fold CV', 'Train on K − 1 folds, score the last', 'K fits'], ['PSIS-LOO', 'LOO from one fit, with Pareto-smoothed importance weights', 'Pareto k > 0.7: unreliable'], ['AIC', '−2 × log-likelihood + 2k', 'flat priors, Gaussian posterior, n ≫ k'], ['WAIC', '−2 (lppd − p<sub>WAIC</sub>)', 'no assumption on the posterior shape'], ['p<sub>WAIC</sub>', 'Effective number of parameters', 'Σ<sub>i</sub> var<sub>s</sub> log p(y<sub>i</sub> | θ<sub>s</sub>)']])}
<div class="eq">AIC = −2 log L + 2k&nbsp;&nbsp;·&nbsp;&nbsp;WAIC = −2 (lppd − p<sub>WAIC</sub>)</div>
<p class="terms">log L = log-likelihood at the best fit · k = number of parameters · lppd = Bayesian log score · p<sub>WAIC</sub> = sum over observations of the variance of the log-likelihood across draws</p>
<p>All of these estimate the same thing: deviance on new data. They usually agree, and PSIS also flags influential points. Compare models only on the same observations.</p>`,
brown: `
${kt([['ΔWAIC', 'Difference to the best model', '0 for the best'], ['SE of the difference', 'Uncertainty in ΔWAIC', '√(n × var(pointwise differences))'], ['Akaike weights', 'Relative support within the set compared', 'w<sub>i</sub> = e<sup>−Δ<sub>i</sub>/2</sup> / Σ e<sup>−Δ<sub>j</sub>/2</sup>'], ['Prediction ≠ causation', 'The best predictor can give a biased causal effect', 'e.g. a post-treatment variable'], ['Robust regression', 'Thick-tailed (Student-t) likelihood', 'outliers pull the fit less']])}
${xyPlot({ xr: [-5, 5], yr: [0, .42], xt: [-4, 0, 4], yt: [.2, .4], fns: [{ f: dnormStd }, { f: dt2, color: 'var(--green)' }], w: 260, h: 150, label: 'Normal density and Student-t density with 2 degrees of freedom' })}
<p class="terms">Dark: Normal(0, 1) · green: Student-t, ν = 2 · ν = degrees of freedom</p>
<p>Report the comparison table, not only the winner. A difference smaller than its SE says the models predict about equally well. Information criteria answer a prediction question; a causal question needs a causal model.</p>`,
black: `<p>The grading mixes every belt of this module, with and without R.</p><ul><li>10 questions at Level 2 and 3.</li><li>No hints.</li><li>8 correct earns the black belt, and every belt you have not earned yet.</li></ul>
<p><b>Same idea, other names.</b> Deviance = −2 × log score. lppd is the in-sample log score; elpd is its expected out-of-sample value, which LOO-CV and WAIC estimate. Regularizing prior = shrinkage prior = skeptical prior (ridge, lasso). p<sub>WAIC</sub> = effective number of parameters = penalty term. PSIS-LOO is in the R package <code>loo</code>.</p>`,
};

const CH7_BELTS = [
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#C9CDCB', section: '7.1 The problem with parameters', skill: 'Overfitting and underfitting', blurb: 'More parameters, better fit, worse predictions.', gens: m7White, rgens: m7rWhite, boss: BOSS7.white, rnote: ['m1 <- lm(sales ~ price, data = d)', 'm6 <- lm(sales ~ poly(price, 6), data = d)', 'summary(m6)$r.squared          # 1 with 7 rows', 'm6b <- lm(sales ~ poly(price, 5), data = d[-1, ])   # refit without row 1'] },
  { id: 'yellow', name: 'Yellow', color: '#F5C842', edge: '#C99A12', section: '7.2 Entropy and accuracy', skill: 'Scoring rules and information entropy', blurb: 'Grading forecasts; measuring uncertainty.', gens: m7Yellow, rgens: m7rYellow, boss: BOSS7.yellow, rnote: ['H <- function(p) -sum(ifelse(p == 0, 0, p * log(p)))', 'H(c(0.3, 0.7))                 # 0.61', 'log_score <- sum(dbinom(y, 1, pr, log = TRUE))'] },
  { id: 'orange', name: 'Orange', color: '#F28C38', edge: '#C2620F', section: '7.2 Entropy and accuracy', skill: 'KL divergence and deviance', blurb: 'Distance to the truth without knowing it.', gens: m7Orange, rgens: m7rOrange, boss: BOSS7.orange, rnote: ['KL <- function(p, q) sum(p * log(p / q))', 'KL(c(0.3, 0.7), c(0.25, 0.75))', 'dev <- -2 * as.numeric(logLik(m))   # deviance(m) is the RSS for lm'] },
  { id: 'green', name: 'Green', color: '#2E9E61', edge: '#1F7A4D', section: '7.2 Entropy and accuracy', skill: 'lppd, training and test deviance', blurb: 'In-sample vs out-of-sample.', gens: m7Green, rgens: m7rGreen, boss: BOSS7.green, rnote: ['# ll: S x n matrix, ll[s, i] = log p(y_i | theta_s)', 'lppd <- sum(log(colMeans(exp(ll))))', 'm <- lm(y ~ x, data = d[train, ])', 'test_ll <- sum(dnorm(d$y[-train], predict(m, d[-train, ]), sigma(m), log = TRUE))'] },
  { id: 'blue', name: 'Blue', color: '#3B82F6', edge: '#2563C9', section: '7.3 Regularization', skill: 'Regularizing priors and shrinkage', blurb: 'Skeptical priors, ridge and lasso.', gens: m7Blue, rgens: m7rBlue, boss: BOSS7.blue, rnote: ['d$x_z <- (d$x - mean(d$x)) / sd(d$x)', 'nlp <- function(p) -(sum(dnorm(d$y, p[1] + p[2] * d$x_z, exp(p[3]), log = TRUE)) +', '                    dnorm(p[2], 0, 0.5, log = TRUE))   # regularizing prior on the slope', 'fit <- optim(c(0, 0, 0), nlp)'] },
  { id: 'purple', name: 'Purple', color: '#8B5CF6', edge: '#6B3FD6', section: '7.4 Predicting predictive accuracy', skill: 'Cross-validation and information criteria', blurb: 'LOO, PSIS, AIC and WAIC.', gens: m7Purple, rgens: m7rPurple, boss: BOSS7.purple, rnote: ['p_waic <- sum(apply(ll, 2, var))', 'waic <- -2 * (lppd - p_waic)', 'AIC(m)                         # -2 logLik + 2 df (df counts sigma)', 'loo::loo(ll)                   # PSIS-LOO and Pareto k'] },
  { id: 'brown', name: 'Brown', color: '#8A5A34', edge: '#64401F', section: '7.5 Model comparison', skill: 'Comparing models and robust regression', blurb: 'Δ, SE, weights, outliers.', gens: m7Brown, rgens: m7rBrown, boss: BOSS7.brown, rnote: ['dw <- waic - min(waic)', 'w <- exp(-0.5 * dw); w / sum(w)   # Akaike weights', 'se_diff <- sqrt(n * var(waic_i_A - waic_i_B))', 'nll_t <- function(p) -sum(dt((y - p[1] - p[2] * x) / exp(p[3]), df = 2, log = TRUE) - p[3])'] },
  { id: 'black', name: 'Black', color: '#1C1F24', edge: '#000000', section: 'Module exam', skill: 'Grading', blurb: '10 mixed questions. Pass with 8.', gens: [], rgens: [], exam: true },
];

// ---------- Module 7 · context exercises (sports betting, business, pricing) ----------
const x7f1 = x => fx(x, 1);
const x7ln = Math.log;
// out-of-sample RMSE table for match-margin models of growing size
const x7Tab = () => { const ks = [1, 3, 8, 20], best = rint(1, 2), tr = [13.4, 12.1, 11.2, 9.6].map(v => +(v + rint(-2, 2) / 10).toFixed(1));
  const te = ks.map((_, i) => +(11.6 + .5 * Math.abs(i - best) ** 1.6 + rint(0, 3) / 10).toFixed(1)); te[best] = +(Math.min(...te.filter((_, i) => i !== best)) - .4).toFixed(1); return { ks, tr, te, best }; };
// two-way moneyline odds (decimal) with a bookmaker margin
const X7ODDS2 = [[1.8, 2.1], [1.5, 2.7], [2.3, 1.67], [1.4, 3.1], [1.95, 1.95], [2.6, 1.55]];
// three-way football odds (home, draw, away)
const X7ODDS3 = [[2.0, 3.4, 3.8], [1.6, 4.0, 5.5], [2.5, 3.2, 2.9], [3.1, 3.3, 2.3], [1.8, 3.6, 4.5]];
const x7fair = o => { const q = o.map(v => 1 / v), s = sum(q); return q.map(v => v / s); };
const X7RUNS = [[3, 7, 2, 9, 4, 5], [1, 6, 4, 10, 2, 7], [5, 2, 8, 3, 11, 1], [4, 4, 9, 2, 6, 11]];
const x7var = v => { const m = sum(v) / v.length; return sum(v.map(x => (x - m) ** 2)) / (v.length - 1); };

addCtx(CH7_BELTS, 'white', [
  cq(1, 'An NBA rating model uses 45 player-level predictors per game. It explains 97% of the 2023 margins but predicts 2024 margins worse than a model with team ratings only. What happened?', 'It learned 2023’s noise along with the signal',
    ['It has too few predictors for the NBA', 'The 2024 season used a different scoring system', 'Team ratings always beat player-level data'],
    'High in-sample fit, worse new-season predictions.', 'The large model memorized game-to-game noise from 2023. A small model is biased but stable, so it transfers better to a new season.'),
  { d: 2, f: () => { const o = x7Tab();
    return NUM({ q: `Four models of NFL point margin, trained on 2019–2022 and tested on 2023:<br>${tbl(['Predictors', 'Training RMSE', 'Test RMSE'], o.ks.map((k, i) => [k, o.tr[i], o.te[i]]))}How many predictors does the model you would use for betting 2024 have?`, ans: o.ks[o.best],
      h: 'Training RMSE always falls with more predictors. Look at the test column.', s: [`Lowest test RMSE: ${o.te[o.best]}.`], e: `<b>${o.ks[o.best]}</b>. The ${o.ks[3]}-predictor model has the best training fit and a worse test fit: overfitting.` }); } },
], []);

addCtx(CH7_BELTS, 'yellow', [
  { d: 1, f: () => { const p = pick([.55, .6, .65, .7, .45, .4]), y = pick([0, 1]), b = (p - y) ** 2;
    return NUM({ q: `A model gave the home team a ${pc(p)} chance to win. The home team ${y ? 'won' : 'lost'}. What is the Brier score of this forecast? Round to 4 decimals.`, ans: b, tol: .00006, fa: fx(b, 4),
      h: 'Brier = (p − y)², with y = 1 if the event happened and 0 otherwise.', s: [`(${p} − ${y})².`], e: `<b>${fx(b, 4)}</b>. Lower is better; 0 is a perfect forecast.` }); } },
  { d: 2, f: () => { let p1, p2; do { p1 = pick([.6, .7, .8, .55]); p2 = pick([.3, .4, .6, .65]); } while (Math.abs(p1 - (1 - p2)) < .05);
    const m1 = p1 < 1 - p2, a = m1 ? 'Match 1' : 'Match 2';
    return MC({ q: `Two matches. The model gave the home team ${p1} in match 1 (home won) and ${p2} in match 2 (home lost). Which match pulls the total log score further below 0?`, a, x: [m1 ? 'Match 2' : 'Match 1', 'Both pull it down equally', 'Neither, both forecasts were right'],
      h: 'Each match adds log Pr(what happened). The less probability the model gave to the actual result, the more negative that term.', s: [`Match 1: what happened got ${p1}. Match 2: the home team lost, so what happened got 1 − ${p2} = ${fr(1 - p2, 2)}.`],
      e: `<b>${a}</b>. The model gave the actual result ${fr(Math.min(p1, 1 - p2), 2)} there, versus ${fr(Math.max(p1, 1 - p2), 2)} in the other match, and log is increasing, so that match adds the more negative term. The log score has no “right or wrong” call: every match costs log Pr(result) &lt; 0 unless the model gave it probability 1.` }); } },
], []);

addCtx(CH7_BELTS, 'orange', [
  { d: 1, f: () => { const o = pick(X7ODDS2.filter(v => v[0] !== v[1])), a = `Slightly below 1/${o[0]}`;
    return MC({ q: `Moneyline decimal odds: home ${o[0]}, away ${o[1]}. You remove the bookmaker margin by normalizing the implied probabilities. How does the fair home-win probability compare with the raw implied probability 1/${o[0]}?`, a, x: [`Slightly above 1/${o[0]}`, `Exactly equal to 1/${o[0]}`, `Equal to 1 − 1/${o[1]}`],
      h: 'Implied probability = 1 / odds. Do the two implied probabilities add up to more or less than 1?', s: [`1/${o[0]} + 1/${o[1]} is above 1 (the overround). Normalizing divides each implied probability by that sum.`],
      e: `<b>${a}</b>. The implied probabilities 1/${o[0]} and 1/${o[1]} add up to more than 1; the excess is the bookmaker’s margin. Dividing by a sum above 1 shrinks each one a little, so the fair probability is a bit below 1/${o[0]}. Using 1 − 1/${o[1]} instead would put the whole margin on the home side.` }); } },
  { d: 2, f: () => { const o = pick(X7ODDS3), p = x7fair(o).map(v => +v.toFixed(3)), q = pick([[.5, .27, .23], [.42, .3, .28], [.55, .25, .2], [.38, .32, .3]]), r = q.map((v, i) => +((v + p[i]) / 2).toFixed(3)), mineCloser = Math.random() < .5, yours = mineCloser ? r : q, theirs = mineCloser ? q : r,
      a = kl(p, yours) < kl(p, theirs) ? 'Your model' : 'Your colleague’s model';
    return MC({ q: `Fair market probabilities (home, draw, away): ${p.join(', ')}. Your model says ${yours.join(', ')}; a colleague’s model says ${theirs.join(', ')}. Taking the market as the truth p, which model has the lower divergence D(p, q)?`, a, x: [a === 'Your model' ? 'Your colleague’s model' : 'Your model', 'The two models tie', 'Cannot tell without the logs'],
      h: 'D(p, q) is 0 only when q = p and grows as q moves away from p.', s: ['Compare each model with the market outcome by outcome. Do both miss in the same direction? Which one misses by less?'],
      e: `<b>${a}</b>. Both models err in the same direction on every outcome, but this one sits about halfway between the other model and the market. Moving q straight toward p always lowers D(p, q), since the divergence is 0 at q = p and convex in q.` }); } },
], []);

addCtx(CH7_BELTS, 'green', [
  cq(1, 'A match model is fit on 2021–2022 and scored on 2023. Its 2023 deviance is well above its training deviance. What is this gap?', 'The generalization gap from fitting noise',
    ['A sign that the 2023 data were entered wrong', 'Proof that the model has too few parameters', 'The bookmaker’s margin on the 2023 odds'],
    'Training score vs test score.', 'Training deviance is optimistic: the model has seen those games. The gap grows with the number of parameters, about 2 per parameter with flat priors.'),
  { d: 2, f: () => { const [lg, T] = pick([['NBA', 30], ['NHL', 32], ['MLB', 30]]), k = 2 * T + 1, D = rint(5200, 6800);
    return NUM({ q: `An ${lg} scoring model has an attack and a defense rating for each of the ${T} teams plus one home advantage, with flat priors. Training deviance is ${D}. What test deviance do you expect on a new season of the same size?`, ans: D + 2 * k,
      h: 'Expected test deviance ≈ training deviance + 2k, k = number of parameters.', s: [`k = 2 × ${T} + 1 = ${k}.`, `${D} + 2 × ${k}.`], e: `<b>${D + 2 * k}</b>. Shrinking the ratings with a prior would lower the penalty.` }); } },
], []);

addCtx(CH7_BELTS, 'blue', [
  { d: 1, f: () => { const [n, k] = pick([[5, 15], [10, 10], [10, 15], [5, 20], [12, 12], [8, 12]]), yb = pick([6, 8, 9, -7, -10, 12]), m = n / (n + k) * yb;
    return NUM({ q: `An NBA team is ${yb > 0 ? '+' + yb : yb} points per game after ${n} games. Its rating is shrunk toward the league average (0) with a prior worth ${k} games. What is the shrunk rating? Round to 2 decimals.`, ans: m, tol: .006, fa: f2(m),
      h: 'Shrunk rating = n / (n + k) × ȳ.', s: [`Weight on the data: ${n} / ${n + k} = ${fr(n / (n + k), 3)}.`, `× ${yb}.`], e: `<b>${f2(m)}</b>. ȳ = observed margin per game, n = games played, k = games the prior is worth.` }); } },
  { d: 2, f: () => { const tot = pick([42, 46, 50, 54]), mg = pick([20, 30]), n = pick([10, 15, 20, 30, 40]), p0 = tot / 82, w = pick(Array.from({ length: n + 1 }, (_, i) => i).filter(i => Math.abs(i / n - p0) > .12 && i / n > .25 && i / n < .85)),
      a = mg > n ? 'Between the two, closer to the market rate' : mg < n ? 'Between the two, closer to the team’s record' : 'Exactly halfway between the two rates';
    return MC({ q: `The win-totals market sets an NBA team at ${tot} wins of 82. You use this as a prior worth ${mg} games. The team starts ${w}–${n - w}. Where does your estimate of its win probability land, relative to the market rate ${tot}/82 and the record ${w}/${n}?`, a, x: ['Between the two, closer to the market rate', 'Between the two, closer to the team’s record', 'Exactly halfway between the two rates', 'Beyond the record, away from the market'].filter(t => t !== a).slice(0, 3),
      h: 'Estimate = (m × p<sub>0</sub> + W) / (m + n): a weighted average of the market rate p<sub>0</sub> (weight m) and the record W / n (weight n).', s: [`Compare the prior weight m = ${mg} games with the n = ${n} games played.`],
      e: `<b>${a}</b>. p<sub>0</sub> = market win rate, m = prior weight in games, W = wins, n = games played. The estimate weights the market by ${mg} and the record by ${n}, ${mg === n ? 'equally' : `so the ${mg > n ? 'market' : 'record'} pulls harder`}. A weighted average never leaves the interval between its inputs.` }); } },
], []);

addCtx(CH7_BELTS, 'purple', [
  { d: 1, f: () => { const Lp = -rint(5200, 5600), dL = rint(30, 90), k = 31, Ln = Lp + dL, d = (-2 * Ln + 2 * (k + 1)) - (-2 * Lp + 2 * k);
    return NUM({ q: `MLB runs per game. Poisson model: log-likelihood ${Lp}, ${k} parameters. Negative binomial: log-likelihood ${Ln}, ${k + 1} parameters (one extra for dispersion). What is AIC(NegBin) − AIC(Poisson)?`, ans: d,
      h: 'AIC = −2 log L + 2k.', s: [`Poisson: ${-2 * Lp + 2 * k}.`, `NegBin: ${-2 * Ln + 2 * (k + 1)}.`], e: `<b>${d}</b>. Negative: the extra dispersion parameter pays for itself.` }); } },
  cq(2, 'PSIS-LOO flags a 15–2 MLB blowout with Pareto k = 0.9 under the Poisson runs model. What does this suggest?', 'The Poisson tail is too thin for scores like this',
    ['The game was recorded with the wrong teams', 'The model has too many team-level attack parameters', 'PSIS-LOO cannot be used for count data'],
    'High Pareto k = an observation the model finds very surprising.', 'Runs are overdispersed. A negative binomial expects occasional blowouts, so the observation is less influential under it.'),
], []);

addCtx(CH7_BELTS, 'brown', [
  { d: 1, f: () => { const m = pick([4.4, 4.6, 4.8, 5.0]), k = pick([1, 2, 3]), v = +(m * k + pick([-.2, -.1, .1, .2])).toFixed(1), A = ['Close to 1 × the mean', 'Close to 2 × the mean', 'Close to 3 × the mean'], a = A[k - 1];
    return MC({ q: `MLB runs per team per game: mean ${m}, variance ${v}. A Poisson model assumes variance = mean. How large is the observed variance relative to the mean?`, a, x: [...A.filter(t => t !== a), 'Close to 0.5 × the mean'],
      h: 'The dispersion ratio is variance / mean. Is it near 1, 2 or 3?', s: [`${v} is roughly ${k} × ${m}.`],
      e: `<b>${a}</b>: the ratio ${v} / ${m} is close to ${k}. A Poisson implies 1; ${k === 1 ? 'here a Poisson is fine' : 'a ratio well above 1 (overdispersion) points to a negative binomial'}.` }); } },
  { d: 2, f: () => { const mu = pick([108, 112, 115]), [p1, p2] = shuffle(pick([[200, 800], [200, 400], [400, 800]])), a = `The φ = ${Math.min(p1, p2)} model`;
    return MC({ q: `NBA team points, two negative binomial models with the same mean μ = ${mu}: one with dispersion φ = ${p1}, the other with φ = ${p2}. Which model implies the larger standard deviation of points?`, a, x: [`The φ = ${Math.max(p1, p2)} model`, 'Both imply the same sd', `Neither, both equal √${mu}`],
      h: 'Negative binomial variance = μ + μ² / φ, where μ = mean and φ = dispersion.', s: ['With μ fixed, what happens to μ² / φ when φ gets smaller?'],
      e: `<b>${a}</b>. A smaller φ makes the extra term μ² / φ larger, so variance and sd grow. As φ grows, the negative binomial approaches a Poisson with sd √${mu}; both models here are wider than that.` }); } },
], []);

// ---------- Module 7 · business exercises (elasticity, forecasting, pricing) ----------
const y7lf = n => [0, 0, .693, 1.792, 3.178, 4.787][n];      // log(n!) for n = 0..5
const y7E = [[3, -4, 3, -4], [2, -2, 4, -4], [6, -8, 0, 0], [1, -1, 1, -1], [5, -5, 5, -5]];
const y7D = [[1, 3, 1, 3], [2, 4, 2, 4], [0, 2, 0, 2], [3, 5, 3, 5], [1, 5, 1, 5]];

addCtx(CH7_BELTS, 'white', [
  cq(1, 'A weekly demand forecast with 30 lags fits the last two years with R² = 0.99 but misses badly next month. Why?', 'It learned past noise rather than the pattern',
    ['It has too few lags to capture seasonality', 'An R² of 0.99 means the forecast must be right', 'Next month’s data were entered incorrectly'],
    'Many parameters, near-perfect in-sample fit.', 'With 30 lags the model memorizes week-to-week noise. In-sample fit cannot judge a forecast; out-of-sample error can.'),
  { d: 2, f: () => { const k = pick([4, 8, 12, 26]), n = 104, r = (n - k) / (k + 12);
    return NUM({ q: `You forecast weekly sales from ${n} weeks of history with ${k} lags plus an intercept and 11 monthly dummies. Lags drop the first ${k} weeks. How many usable observations per coefficient? Round to 1 decimal.`, ans: r, tol: .06, fa: f1e(r),
      h: 'Usable weeks = n − k; coefficients = k + 1 + 11, where n = weeks of history and k = lags.', s: [`${n - k} weeks / ${k + 12} coefficients.`], e: `<b>${f1e(r)}</b>. ${r < 5 ? 'Very few observations per parameter: overfitting is likely.' : 'A reasonable ratio, but check out-of-sample error anyway.'}` }); } },
], []);

addCtx(CH7_BELTS, 'yellow', [
  { d: 1, f: () => { const p = pick([.2, .3, .6, .7, .8]), hap = Math.random() < .5, got = hap ? p : 1 - p, a = got > .5 ? 'Better than the 0.5 forecast' : 'Worse than the 0.5 forecast';
    return MC({ q: `A forecast gave probability ${p} that a SKU stocks out this week. It ${hap ? 'did' : 'did not'} stock out. A lazy forecast would have said 0.5. How does this forecast’s log score compare?`, a, x: [got > .5 ? 'Worse than the 0.5 forecast' : 'Better than the 0.5 forecast', 'Equal to the 0.5 forecast', 'Not comparable on a single week'],
      h: 'Log score = log of the probability given to what happened. Closer to 0 is better.', s: [`What happened got probability ${hap ? p : `1 − ${p} = ${fr(1 - p, 2)}`}. Is that above or below 0.5?`],
      e: `<b>${a}</b>. The forecast gave ${fr(got, 2)} to what happened, versus 0.5, and log is increasing, so log(${fr(got, 2)}) is ${got > .5 ? 'closer to 0 than' : 'further below 0 than'} log(0.5). One week is enough to compare two forecasts on that week.` }); } },
  cq(2, 'Forecaster A gives a point forecast of 120 units; forecaster B gives a full predictive distribution for demand. Which score rewards B for well-calibrated uncertainty?', 'Log score of realized demand under the forecast',
    ['MAPE of the point forecast against actual demand', 'Hit rate: share of weeks within ±10% of actual', 'RMSE of the forecast mean across all weeks'],
    'Which score uses the whole distribution?', 'The log score is proper and evaluates the probability the forecast gave to what happened. MAPE, RMSE and hit rate only look at a point.'),
], []);

addCtx(CH7_BELTS, 'orange', [
  { d: 2, f: () => { const p = pick([[.5, .3, .2], [.4, .4, .2], [.6, .25, .15]]), q = pick([[.4, .4, .2], [.5, .25, .25], [.34, .33, .33]].filter(z => z.join() !== p.join())), T = ['Budget', 'Mid', 'Premium'],
      neg = T.filter((_, i) => p[i] < q[i]), pos = T.filter((_, i) => p[i] > q[i]), askNeg = neg.length === 1 && (pos.length !== 1 || Math.random() < .5), a = askNeg ? neg[0] : pos[0];
    return MC({ q: `Actual sales mix across price tiers (budget, mid, premium): ${p.join(', ')}. Your demand model predicts ${q.join(', ')}. In the sum D(actual, model) = Σ p<sub>i</sub> log(p<sub>i</sub> / q<sub>i</sub>), with p = actual shares and q = predicted shares, which tier contributes a <b>${askNeg ? 'negative' : 'positive'}</b> term?`, a, x: [...T.filter(t => t !== a), 'None of them'],
      h: 'The sign of log(p / q) depends only on whether p is above or below q.', s: ['log(p / q) &gt; 0 when the model under-predicts the tier (p &gt; q) and &lt; 0 when it over-predicts (p &lt; q).'],
      e: `<b>${a}</b>: the model ${askNeg ? 'over' : 'under'}-predicts that tier (${p[T.indexOf(a)]} actual vs ${q[T.indexOf(a)]} predicted), so its log ratio is ${askNeg ? 'negative' : 'positive'}. Single terms can be negative; only the total D is guaranteed to be ≥ 0, and it is 0 only if the model matches the mix exactly.` }); } },
  cq(1, 'On the same 52 weeks, demand model A has deviance 812 and model B 845. What can you say?', 'A’s forecasts score better on these weeks',
    ['B is better, since deviance works like R²', 'The two cannot be compared on the same weeks', 'A must have fewer parameters than B'],
    'Deviance = −2 × log score; lower is better.', 'A gives higher probability to the observed weeks. Whether it also predicts new weeks better needs a penalty or cross-validation.'),
], []);

addCtx(CH7_BELTS, 'green', [
  { d: 3, f: () => { const K = pick([20, 30, 40]), D1 = rint(900, 1000), D2 = D1 + rint(40, 120), k1 = 2 * K + 1, t = (D1 + 2 * k1) - (D2 + 6);
    return NUM({ q: `Elasticities for ${K} SKUs. No pooling: an intercept and an elasticity per SKU plus σ (${k1} parameters), training deviance ${D1}. Complete pooling: one intercept, one elasticity, σ (3 parameters), training deviance ${D2}. Flat priors. Expected test deviance of no pooling minus complete pooling?`, ans: t,
      h: 'Expected test deviance ≈ training deviance + 2k, with k = number of parameters.', s: [`No pooling: ${D1} + 2 × ${k1} = ${D1 + 2 * k1}.`, `Complete pooling: ${D2} + 6 = ${D2 + 6}.`], e: `<b>${t}</b>. ${t > 0 ? 'Complete pooling should predict better; partial pooling would usually beat both.' : 'No pooling should predict better despite its parameters.'}` }); } },
  cq(2, 'Which validation scheme is right for a weekly demand forecast?', 'Train on weeks 1–80, test on 81–92, then roll',
    ['Assign weeks to train and test sets at random', 'Train on all weeks and test on those same weeks', 'Train on recent weeks and test on older ones'],
    'The forecast will always predict the future from the past.', 'Rolling-origin (time-series) cross-validation keeps the order of information. A random split leaks future weeks into training.'),
], []);

addCtx(CH7_BELTS, 'blue', [
  { d: 2, f: () => { const e = -pick([.2, .4, .6]), se = pick([.3, .4, .5, .6]), mu = -pick([1.2, 1.5, 1.8]), tau = pick([.3, .4, .5]),
      a = se > tau ? 'Between the two, closer to the category mean' : se < tau ? 'Between the two, closer to the raw estimate' : 'Exactly halfway between the two';
    return MC({ q: `A new SKU’s raw elasticity is ${e} (standard error ${se}). Across its category, elasticities are spread with sd τ = ${tau} around μ = ${mu}. Where does the shrunk (posterior mean) elasticity land?`, a, x: ['Between the two, closer to the category mean', 'Between the two, closer to the raw estimate', 'Exactly halfway between the two', `Beyond the category mean ${mu}, away from the raw estimate`].filter(t => t !== a).slice(0, 3),
      h: 'The shrunk estimate is a precision-weighted average: weight 1/se² on the raw estimate and 1/τ² on the category mean.', s: [`Compare se = ${se} with τ = ${tau}. The smaller one has the larger precision.`],
      e: `<b>${a}</b>. ${se === tau ? 'With se = τ the two precisions are equal, so the weights are 0.5 each.' : se > tau ? `The SKU estimate is noisier (se ${se}) than the spread of the category (τ ${tau}), so the category mean gets more weight.` : `The SKU estimate is more precise (se ${se}) than the spread of the category (τ ${tau}), so it keeps more of its own value.`} A weighted average always lands between the two inputs.` }); } },
  cq(1, 'In a ridge regression of sales on 40 promotion variables, the penalty λ grows. The promo coefficients…', 'Shrink toward zero, trading bias for variance',
    ['Grow larger so they fit each promotion more closely', 'Stay the same; only the intercept changes', 'Become exactly zero for the weak promotions'],
    'Ridge adds λ Σ β² to the loss.', 'A larger penalty pulls all coefficients toward 0 (a tighter Normal prior). Exact zeros come from the lasso, not from ridge.'),
], []);

addCtx(CH7_BELTS, 'purple', [
  { d: 2, f: () => { const l1 = -rint(2400, 2600), l2 = l1 + rint(5, 40), k1 = 3, k2 = 3, d = (-2 * l2 + 2 * k2) - (-2 * l1 + 2 * k1);
    return NUM({ q: `Two demand curves fit to the same weekly data, each with 3 parameters: linear (log-likelihood ${l1}) and log-log constant elasticity (log-likelihood ${l2}). What is AIC(log-log) − AIC(linear)?`, ans: d,
      h: 'AIC = −2 log L + 2k, where log L = log-likelihood and k = number of parameters.', s: [`Linear: ${-2 * l1 + 6}.`, `Log-log: ${-2 * l2 + 6}.`], e: `<b>${d}</b>: the log-log curve is expected to predict better.` }); } },
  cq(1, 'In a demand model, the Black Friday week gets Pareto k = 0.9 in PSIS-LOO. This means the week is…', 'An influential week the model finds very surprising',
    ['A week that the model predicts almost perfectly well', 'A coding error in the date column of the data', 'A week with too few observations to be used'],
    'High Pareto k flags influential, poorly predicted points.', 'Leaving that week out changes the fit a lot. Consider a holiday indicator or a thick-tailed likelihood rather than deleting it.'),
], []);

addCtx(CH7_BELTS, 'brown', [
  { d: 1, f: () => { const m = pick([.8, 1.2, 1.5, 2.5]), v = +(m * pick([2, 3, 4.5])).toFixed(1), r = v / m;
    return NUM({ q: `Daily orders of a spare part: mean ${m}, variance ${v}. What is the dispersion ratio variance / mean? Round to 2 decimals.`, ans: r, tol: .006, fa: f2(r),
      h: 'A Poisson forecast assumes variance = mean.', s: [`${v} / ${m}.`], e: `<b>${f2(r)}</b>: overdispersed intermittent demand, so a negative binomial forecast is safer.` }); } },
  { d: 3, f: () => { const dw = pick([1, 2, 3, 4]), lo = rint(100, 140), hi = lo + 2 * rint(5, 15), mid = (lo + hi) / 2, aLow = Math.random() < .5, fA = aLow ? lo : hi, fB = aLow ? hi : lo,
      a = aLow ? `Between ${lo} and ${mid}` : `Between ${mid} and ${hi}`;
    return MC({ q: `Two demand forecasts for next week: model A predicts ${fA} units and has the lower WAIC; model B predicts ${fB} units and its WAIC is ${dw} higher. Where does the forecast averaged with Akaike weights land?`, a, x: [aLow ? `Between ${mid} and ${hi}` : `Between ${lo} and ${mid}`, `Between ${lo - 10} and ${lo}`, `Between ${hi} and ${hi + 10}`],
      h: 'Akaike weights are positive and sum to 1, so the average lies between the two forecasts. Which model gets more than half the weight?', s: ['Weight ∝ exp(−ΔWAIC / 2): the model with the lower WAIC (Δ = 0) gets the larger weight.'],
      e: `<b>${a}</b>. Model A has the lower WAIC, so its weight is above 0.5 and the average sits on A’s side of the midpoint ${mid}. It never jumps outside the two forecasts, and it does not equal A’s forecast either: B keeps some weight.` }); } },
], []);


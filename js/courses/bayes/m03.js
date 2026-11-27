// ================= Module 3 · Working with Posterior Samples =================
const G11 = Array.from({ length: 11 }, (_, i) => +(i / 10).toFixed(1));
// grid posterior (flat prior) rounded to 3 decimals; answers are computed from the shown numbers
function gridPost(W, N, grid = G11) { const k = grid.map(p => kern(W, N, p)), t = sum(k); return k.map(v => +(v / t).toFixed(3)); }
const postTbl = (grid, post, hl = []) => `<div class="tbl"><table><thead><tr><th>p</th>${grid.map(g => `<th>${g}</th>`).join('')}</tr></thead><tbody><tr><td><b>post</b></td>${post.map((v, i) => `<td${hl.includes(i) ? ' class="hlc"' : ''}>${fx(v, 3)}</td>`).join('')}</tr></tbody></table></div>`;
// draw n samples from a flat-prior binomial posterior, rounded to 2 decimals
function drawSamples(W, N, n) {
  const k = PGRID.map(p => kern(W, N, p)), t = sum(k), cdf = []; k.reduce((a, v, i) => (cdf[i] = a + v / t), 0);
  return Array.from({ length: n }, () => { const u = Math.random(); return PGRID[cdf.findIndex(c => c >= u)]; });
}
const sampVec = s => code(`samples <- c(${s.map(v => fx(v, 2)).join(', ')})`);
function shadePlot(y, lo, hi, o = {}) {
  const W = o.w || 220, H = o.h || 110, L = 10, R = W - 8, T = 10, B = H - 20, mx = Math.max(...y) || 1;
  const X = i => (L + (R - L) * i / 100).toFixed(1), Y = v => (B - (B - T) * v / mx).toFixed(1);
  const idx = PGRID.map((p, i) => i).filter(i => PGRID[i] >= lo - 1e-9 && PGRID[i] <= hi + 1e-9);
  const area = idx.length ? `M${X(idx[0])} ${B} ` + idx.map(i => `L${X(i)} ${Y(y[i])}`).join(' ') + ` L${X(idx[idx.length - 1])} ${B} Z` : '';
  return `<svg class="plot" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="posterior with shaded region">
    <path d="${area}" fill="var(--green)" fill-opacity=".45"/>
    <path d="${y.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="1.8"/>
    <line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="#C9CDCB"/>
    ${(o.lines || []).map(([p, lab], k) => `<line x1="${X(p * 100)}" y1="${T + 12 * k}" x2="${X(p * 100)}" y2="${B}" stroke="#E5A23A" stroke-width="1.6"/><text x="${X(p * 100) - 4}" y="${T + 12 * k + 8}" text-anchor="end" class="lab">${lab}</text>`).join('')}
    ${[0, .5, 1].map(v => `<text x="${L + (R - L) * v}" y="${H - 6}" text-anchor="middle" class="ax">${v}</text>`).join('')}
  </svg>`;
}
const cumIdx = (post, q) => { let a = 0; for (let i = 0; i < post.length; i++) { a += post[i]; if (a >= q - 1e-9) return i; } return post.length - 1; };
// narrowest index window on the fine grid holding at least mass m
function hpdi(y, m) { const t = sum(y); let best = [0, 100]; for (let i = 0; i <= 100; i++) { let a = 0; for (let j = i; j <= 100; j++) { a += y[j] / t; if (a >= m) { if (j - i < best[1] - best[0]) best = [i, j]; break; } } } return best.map(i => PGRID[i]); }
const runLen = s => { let best = 1, cur = 1; for (let i = 1; i < s.length; i++) { cur = s[i] === s[i - 1] ? cur + 1 : 1; best = Math.max(best, cur); } return best; };
const switches = s => s.slice(1).filter((c, i) => c !== s[i]).length;

// ---------- White · 3.0 Natural frequencies and base rates ----------
function screen() { const base = pick([.001, .002, .005, .01]), sens = pick([.9, .95, .99]), fpr = pick([.01, .02, .05]); return { base, sens, fpr, post: sens * base / (sens * base + fpr * (1 - base)) }; }
const m3White = [
  cq(1, 'In a screening test, the <b>base rate</b> is…', 'The share of people who have the condition', ['The share of positives who have the condition', 'The share of sick people who test positive', 'The share of people who test positive'],
    'It is the prior.', 'The base rate is Pr(condition). It is the prior in Bayes’ theorem, and it dominates when the condition is rare.'),
  cq(1, 'The <b>false positive rate</b> is…', 'Pr(positive | no condition)', ['Pr(no condition | positive)', 'Pr(positive | condition)', 'Pr(negative | no condition)'],
    'Condition on the people who do not have it.', 'It is a likelihood: the chance of a positive result among people without the condition.'),
  { d: 1, f: () => { const N = 100000, { base, sens } = screen(), sick = Math.round(N * base), tp = Math.round(sick * sens);
    return NUM({ q: `Out of ${N.toLocaleString('en-US')} people, ${pc(base)} have a rare condition and the test detects ${pc(sens)} of them. How many <b>true positives</b> are there?`, ans: tp,
      h: 'First count the people with the condition, then the share the test catches.', s: [`With the condition: ${N.toLocaleString('en-US')} × ${base} = ${sick}.`, `Detected: ${sick} × ${sens}.`], e: `<b>${tp}</b> true positives.` }); } },
  { d: 2, f: () => { let base, sens, fpr, a; do { ({ base, sens, fpr } = screen()); a = sens * base / (sens * base + fpr * (1 - base)); } while (Math.abs(a - .1) < .03 || Math.abs(a - .5) < .05);
    const N = 100000, sick = Math.round(N * base), tp = Math.round(sick * sens), fp = Math.round((N - sick) * fpr), B = ['Below 10%', '10% to 50%', '50% to 90%', 'Above 90%'], k = a < .1 ? 0 : 1;
    return MC({ q: `Natural frequencies. ${N.toLocaleString('en-US')} people; ${pc(base)} have the condition; the test catches ${pc(sens)} of them and flags ${pc(fpr)} of everyone else. Of all positives, roughly what share actually have the condition?`, a: B[k], x: B.filter((_, i) => i !== k),
      h: 'Count true positives and false positives, then compare the two counts.', s: [`True positives: ${sick} × ${sens} = ${tp}.`, `False positives: ${N - sick} × ${fpr} ≈ ${fp}. How many times larger than ${tp} is that?`], e: `<b>${B[k]}</b>: ${tp} true vs ${fp} false positives, a share of ${f3(a)}. Most positives are false when the condition is rare; “above 90%” confuses Pr(condition | +) with the sensitivity.` }); } },
  { d: 2, f: () => { const base = pick([.001, .002]), sens = pick([.9, .95]), fpr = pick([.02, .05]), k = rint(0, 2);
    const ch = [`the base rate doubles to ${2 * base}`, `the false positive rate halves to ${fpr / 2}`, 'the sensitivity rises to 0.99'][k], A = k < 2 ? 'It roughly doubles' : 'It barely changes';
    return MC({ q: `Pr(positive | condition) = ${sens}, Pr(positive | no condition) = ${fpr}, Pr(condition) = ${base}. Then ${ch}. What happens to Pr(condition | positive)?`, a: A, x: ['It roughly doubles', 'It barely changes', 'It roughly halves', 'It jumps above 0.9'].filter(z => z !== A),
      h: 'Pr(condition | +) = sens × base / Pr(+). When the condition is rare, Pr(+) is almost all false positives, so Pr(+) ≈ fpr.', s: ['So Pr(condition | +) ≈ sens × base / fpr. Which piece changed, and by how much?'], e: `<b>${A}.</b> Here Pr(condition | +) ≈ sens × base / fpr (sens = sensitivity, base = base rate, fpr = false positive rate), because false positives dominate Pr(+). ${k < 2 ? 'Doubling the base rate or halving the false positive rate doubles that ratio.' : `The sensitivity moves only from ${sens} to 0.99, so the ratio rises by about ${sens === .9 ? 10 : 4}%.`}` }); } },
  cq(2, 'A test is very accurate, yet most positives are false. Why?', 'The condition is rare in the tested population', ['The test misses many people who have the condition', 'The false positive rate exceeds the sensitivity', 'The test’s sensitivity is lower than reported'],
    'Compare the sizes of the two groups being tested.', 'A small error rate applied to a huge healthy group creates more positives than a high detection rate applied to a tiny sick group.'),
  { d: 3, f: () => { const pw = pick([.8, .9]), po = (a, br) => pw * br / (pw * br + a * (1 - br)), od = p => p / (1 - p); let A, B, pA, pB; do { A = [pick([.05, .01]), pick([.01, .05, .1, .2])]; B = [pick([.05, .01]), pick([.01, .05, .1, .2])]; pA = po(...A); pB = po(...B); } while (Math.max(od(pA), od(pB)) < 2 * Math.min(od(pA), od(pB)));
    const w = pA > pB ? 'A' : 'B';
    return MC({ q: `Research findings as a screening test. Two labs both run studies with power ${pw}. Lab A uses a false positive rate of ${A[0]}, and ${pc(A[1])} of its tested ideas are real. Lab B uses ${B[0]}, and ${pc(B[1])} of its ideas are real. A study comes out significant. In which lab is it more likely to be a real effect?`, a: `Lab ${w}`, x: [`Lab ${w === 'A' ? 'B' : 'A'}`, 'Both equally'],
      h: 'In each lab, compare true positives (power × share real) with false positives (false positive rate × share not real).', s: [`Lab A: ${pw} × ${A[1]} vs ${A[0]} × ${fr(1 - A[1], 2)}.`, `Lab B: ${pw} × ${B[1]} vs ${B[0]} × ${fr(1 - B[1], 2)}.`], e: `<b>Lab ${w}.</b> Pr(real | significant) is ${f2(pA)} in Lab A and ${f2(pB)} in Lab B. The share of real ideas (the base rate) matters as much as the false positive rate.` }); } },
  cq(3, 'Why do natural frequencies (“95 of 1,094 positives”) often feel easier than Bayes’ formula?', 'Counts make the base rate visible in the numbers', ['Counts remove the need for the base rate', 'Counts give a slightly different, more exact answer', 'Counts skip the likelihood of a positive result'],
    'Same answer, different representation.', 'Counting makes each group concrete. Working with posterior samples uses the same trick: count instead of integrate.'),
];
// R-track helpers for Module 3 (1000-point grid, flat prior)
const r3mass = (W, N, cond) => { const p = rGP1000(W, N); return sum(rG1000.map((g, i) => cond(g) ? p[i] : 0)); };
const r3q = (W, N, q) => { const p = rGP1000(W, N); let a = 0; for (let i = 0; i < 1000; i++) { a += p[i]; if (a >= q) return rG1000[i]; } return 1; };
const r3mean = (W, N) => { const p = rGP1000(W, N); return sum(rG1000.map((g, i) => g * p[i])); };
const r3WN = () => { const N = rint(6, 15); return { N, W: rint(2, N - 2) }; };
const r3ints = (n, lo, hi) => Array.from({ length: n }, () => rint(lo, hi));
const r3pbin = (k, n, p) => { let s = 0; for (let i = 0; i <= k; i++) s += dbin(i, n, p); return s; };
const r3ppois = (k, l) => { let s = 0; for (let i = 0; i <= k; i++) s += dpois(i, l); return s; };

const m3rWhite = [
  { d: 1, f: () => { const { base, sens, fpr, post } = screen(), L = [`pr_pos_cond   <- ${sens}    # Pr(positive | condition)`, `pr_pos_nocond <- ${fpr}    # Pr(positive | no condition)`, `pr_cond       <- ${base}   # base rate`];
    return NUM({ q: 'Complete the code. What is Pr(condition | positive)? Round to 3 decimals.', v: code(...L, rTD('pr_pos: average probability of a positive test'), 'pr_pos_cond * pr_cond / pr_pos'), ans: post, tol: .0006, fa: f3(post),
      h: 'A positive test can come from someone with the condition or from someone without it.', s: [`Fill the blank: ${ic('pr_pos <- pr_pos_cond * pr_cond + pr_pos_nocond * ____')}`, SOL(...L, 'pr_pos <- pr_pos_cond * pr_cond + pr_pos_nocond * (1 - pr_cond)', 'pr_pos_cond * pr_cond / pr_pos')], e: `<b>${f3(post)}</b>. The rare base rate keeps it low.` }); } },
  { d: 2, f: () => { const { base, sens, fpr } = screen(), a = (1 - base) * fpr / (base * sens), L = `N <- 1e5; base <- ${base}; sens <- ${sens}; fpr <- ${fpr}`;
    return NUM({ q: 'Natural frequencies for 100,000 tests. Complete the two TODO lines. How many false alarms are there per true detection? Round to 1 decimal.', v: code(L, rTD('tp: people with the condition who test positive'), rTD('fp: people without it who test positive'), 'fp / tp'), ans: a, tol: .06, fa: fx(a, 1),
      h: 'Split N by the base rate first; then apply the right test rate to each group.', s: [`${ic('tp <- N * base * sens')}; the false alarms come from the ${ic('N * (1 - base)')} people without the condition.`, SOL(L, 'tp <- N * base * sens', 'fp <- N * (1 - base) * fpr', 'fp / tp')], e: `<b>${fx(a, 1)}</b> false alarms for every true detection.` }); } },
  { d: 2, f: () => { const br = pick([.04, .05, .08]), se = pick([.7, .8, .9]), fp = pick([.1, .15, .2]), a = se * br / (se * br + fp * (1 - br));
    return NUM({ q: `${pc(br)} of subscribers churn next month. A churn alert fires for ${pc(se)} of churners and for ${pc(fp)} of loyal subscribers. Write the code yourself: Pr(churner | alert)? Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'Prior = base rate; likelihoods = the two alert rates.', s: [`Skeleton: ${ic('se * br / (se * br + ____)')}`, SOL(`br <- ${br}; se <- ${se}; fp <- ${fp}`, 'se * br / (se * br + fp * (1 - br))')], e: `<b>${f3(a)}</b>: most alerts are false alarms.` }); } },
  { d: 3, f: () => { const { base, sens, fpr, post } = screen(), wrong = sens / (sens + fpr);
    return NUM({ q: 'The goal is Pr(condition | positive). The code runs but is wrong. What is the correct value? Round to 3 decimals.', v: code(`sens <- ${sens}; fpr <- ${fpr}; base <- ${base}`, 'pr_pos <- sens * base + fpr * base', 'sens * base / pr_pos', `#> [1] ${fr(wrong, 7)}`), ans: post, tol: .0006, fa: f3(post),
      h: 'Which group produces the false positives, and how large is it?', s: [`False positives come from the ${ic('1 - base')} share without the condition.`, SOL(`sens <- ${sens}; fpr <- ${fpr}; base <- ${base}`, 'pr_pos <- sens * base + fpr * (1 - base)', 'sens * base / pr_pos')], e: `<b>${f3(post)}</b>. With the bug the base rate cancels out, so the answer ignores how rare the condition is.` }); } },
  { d: 3, f: () => { const { base, sens, fpr } = screen(), a = sens ** 2 * base / (sens ** 2 * base + fpr ** 2 * (1 - base));
    return NUM({ q: `Base rate ${base}, sensitivity ${sens}, false positive rate ${fpr}. A person tests positive on <b>two</b> independent tests. Write the code yourself: Pr(condition | both positive)? Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'Either update twice, or use the likelihood of two positives in one step.', s: [`Two positives: likelihood ${ic('sens^2')} with the condition, ${ic('fpr^2')} without it.`, SOL(`base <- ${base}; sens <- ${sens}; fpr <- ${fpr}`, 'post1 <- sens * base / (sens * base + fpr * (1 - base))', 'post2 <- sens * post1 / (sens * post1 + fpr * (1 - post1))', 'post2')], e: `<b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => { const up = rint(80, 160), fu = Math.round(up * pick([.6, .7, .8])), no = 1000 - up, fn = Math.round(no * pick([.1, .15, .2])), a = fn / no;
    return NUM({ q: 'A model flags likely upsets. A colleague ran this on last season’s matches (data you don’t have). What is the model’s <b>false positive rate</b>? Round to 3 decimals.', v: code('table(m$flag, m$upset)', '#>         upset', '#> flag    FALSE  TRUE', `#>   FALSE   ${no - fn}   ${up - fu}`, `#>   TRUE     ${fn}    ${fu}`), ans: a, tol: .0006, fa: f3(a),
      h: 'The false positive rate conditions on the true state, not on the flag.', s: ['Restrict to the matches that were <b>not</b> upsets (the FALSE column).', SOL(`no_upset <- c(not_flagged = ${no - fn}, flagged = ${fn})`, 'no_upset["flagged"] / sum(no_upset)')], e: `<b>${f3(a)}</b> = ${fn} / ${no}. Dividing by the TRUE row instead would give Pr(no upset | flag).` }); } },
  { d: 1, f: () => { const e = pick([.2, .3, .4]), h = pick([.7, .8, .9]), f = pick([.1, .15, .2]), a = h * e + f * (1 - e), L = [`elastic <- ${e}   # share of SKUs that are truly elastic`, `hit <- ${h}       # Pr(flag | elastic)`, `fpr <- ${f}      # Pr(flag | inelastic)`];
    return NUM({ q: 'A pricing model flags SKUs as price-elastic. Complete the code: what share of <b>all</b> SKUs gets flagged? Round to 3 decimals.', v: code(...L, 'p_flag <- hit * elastic + fpr * ____', 'p_flag'), ans: a, tol: .0006, fa: f3(a),
      h: 'The false flags come from the inelastic SKUs.', s: ['What share of SKUs is inelastic?', SOL(...L, 'p_flag <- hit * elastic + fpr * (1 - elastic)', 'p_flag')], e: `<b>${f3(a)}</b>, the denominator of Pr(elastic | flag).` }); } },
];

// ---------- Yellow · 3.1 Sampling from a grid posterior ----------
const m3Yellow = [
  cq(1, 'Sampling from the posterior means…', 'Drawing values of p weighted by the posterior', ['Drawing values of p weighted by the likelihood', 'Drawing values of p uniformly from the grid', 'Drawing new data sets from the fitted model'],
    'Values near the peak should come up more often.', 'Each draw is a value of p; plausible values appear more often, so the pile of samples has the shape of the posterior.'),
  cq(1, 'Why work with samples instead of the formula of the posterior?', 'Integrals become simple counts of draws', ['Samples remove the need for a prior', 'Samples give exact answers, not estimates', 'Samples make the posterior Normal'],
    'How do you get Pr(p < 0.5) from a pile of numbers?', 'Integrals over the posterior become proportions of samples, which anyone can count. And MCMC only gives you samples anyway.'),
  { d: 1, f: () => { const s = drawSamples(rint(4, 7), 9, 10), x = pick([.5, .6, .7]), c = s.filter(v => v < x).length;
    return NUM({ q: `Here are 10 posterior samples of p. How many are below ${x}?`, v: sampVec(s), ans: c, h: 'Just count.', s: [`Below ${x}: ${s.filter(v => v < x).map(v => fx(v, 2)).join(', ') || 'none'}.`], e: `<b>${c}</b>, so about ${c * 10}% of the posterior probability lies below ${x}.` }); } },
  { d: 2, f: () => { const s = drawSamples(rint(4, 7), 9, 20), x = pick([.5, .6, .7]), a = s.filter(v => v < x).length / 20;
    return NUM({ q: `From these 20 posterior samples, estimate Pr(p < ${x}). Round to 2 decimals.`, v: sampVec(s), ans: a, tol: .006, h: 'Share of samples below the boundary.', s: [`Count below ${x}: ${s.filter(v => v < x).length}.`, 'Divide by 20.'], e: `<b>${f2(a)}</b>.` }); } },
  cq(2, 'You draw 100 samples and then 100,000 samples from the same posterior. What changes?', 'The summaries get closer to the exact values', ['The posterior itself becomes narrower and taller', 'The small-sample summaries are biased upward', 'The sample mean moves toward the prior mean'],
    'Samples approximate a fixed posterior.', 'More samples reduce simulation error. The posterior is fixed by the data and the model; samples only describe it.'),
  tq(2, 'True or false: drawing more posterior samples makes the posterior more certain about p.', false, 'Where does the posterior’s uncertainty come from?', '<b>False.</b> Only more data changes the posterior. More samples just describe it more precisely.'),
  cq(3, 'A histogram of 10,000 samples looks bumpy, while the grid posterior is smooth. Why?', 'Finite samples only approximate the density', ['Samples come from the likelihood, not the posterior', 'The grid is too coarse for the posterior', 'The prior adds noise to each sample'],
    'Draw more and see what happens.', 'The bumps shrink as the number of samples grows.'),
];
const m3rYellow = [
  { d: 1, f: () => { const { W, N } = r3WN(), a = r3mean(W, N);
    return NUM({ q: `${W} successes in ${N} trials, flat prior. Complete the code. About what does <code>mean(samples)</code> print? Round to 2 decimals.`, v: code(...rGRID(W, N), rTD('samples: 10,000 values of p drawn from p_grid, weighted by the posterior'), 'mean(samples)'), ans: a, tol: .01, fa: f2(a),
      h: 'sample() draws from a vector; prob = gives each value its weight; you need replace = TRUE.', s: [`Fill the blanks: ${ic('samples <- sample(____, size = 1e4, replace = TRUE, prob = ____)')}`, SOL(...rGRID(W, N), 'samples <- sample(p_grid, size = 1e4, replace = TRUE, prob = posterior)', 'mean(samples)')], e: `About <b>${f2(a)}</b> = (W + 1) / (N + 2).` }); } },
  { d: 1, f: () => { const { W, N } = r3WN(), x = pick([.3, .4, .5, .6]), a = r3mass(W, N, g => g < x);
    return NUM({ q: `Complete the code: about what share of the posterior lies below p = ${x}? Round to 2 decimals.`, v: code(...rGRID(W, N), 'samples <- sample(p_grid, size = 1e4, replace = TRUE, prob = posterior)', `mean(samples ____ ${x})`), ans: a, tol: .015, fa: f2(a),
      h: 'The mean of a TRUE/FALSE vector is the share of TRUE.', s: ['Which comparison operator means “below”?', SOL(...rGRID(W, N), 'samples <- sample(p_grid, size = 1e4, replace = TRUE, prob = posterior)', `mean(samples < ${x})`)], e: `About <b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const { W, N } = r3WN(), x = pick([.4, .5, .6, .7]), a = r3mass(W, N, g => g > x);
    return NUM({ q: `${W} wins in ${N} games, flat prior. Write the code yourself: build a 1000-point grid posterior, draw 10,000 samples, and estimate Pr(p &gt; ${x}). Round to 2 decimals.`, ans: a, tol: .015, fa: f2(a),
      h: 'Three steps: grid posterior, sample(), then the share of samples above the cutoff.', s: [`Skeleton: ${ic('p_grid <- ...; posterior <- ...; samples <- sample(...); mean(____)')}`, SOL(...rGRID(W, N), 'samples <- sample(p_grid, size = 1e4, replace = TRUE, prob = posterior)', `mean(samples > ${x})`)], e: `About <b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const { W, N } = r3WN(), pp = rGP1000(W, N), wrong = sum(pp.map((v, i) => v * rG1000[i])) / sum(rG1000), a = r3mean(W, N);
    return NUM({ q: `The goal is the posterior mean of p (${W} of ${N}, flat prior). The code runs but prints a tiny number. What is the correct value, approximately? Round to 2 decimals.`, v: code(...rGRID(W, N), 'samples <- sample(posterior, size = 1e4, replace = TRUE, prob = p_grid)', 'mean(samples)', `#> [1] ${fx(wrong, 6)}   (approximately)`), ans: a, tol: .01, fa: f2(a),
      h: 'What should be drawn, and what should give the weights?', s: ['The draws must be values of p; the posterior gives the weights. The two arguments are swapped.', SOL(...rGRID(W, N), 'samples <- sample(p_grid, size = 1e4, replace = TRUE, prob = posterior)', 'mean(samples)')], e: `About <b>${f2(a)}</b>. The bug draws posterior heights, weighted by p.` }); } },
  { d: 2, f: () => { const { W, N } = r3WN(), lo = pick([.2, .3, .4]), hi = lo + pick([.2, .3]), m = r3mass(W, N, g => g > lo && g < hi), a = Math.round(1e4 * m);
    return NUM({ q: `Complete the code: about how many of the 10,000 samples lie strictly between ${lo} and ${fr(hi, 1)}? (Within ±150 counts as correct.)`, v: code(...rGRID(W, N), 'samples <- sample(p_grid, size = 1e4, replace = TRUE, prob = posterior)', rTD(`count samples with ${lo} < p < ${fr(hi, 1)}`)), ans: a, tol: 150, fa: String(a),
      h: 'Combine two comparisons with &, then count the TRUEs.', s: [`Fill the blank: ${ic(`sum(samples > ${lo} ____ samples < ${fr(hi, 1)})`)}`, SOL(...rGRID(W, N), 'samples <- sample(p_grid, size = 1e4, replace = TRUE, prob = posterior)', `sum(samples > ${lo} & samples < ${fr(hi, 1)})`)], e: `About <b>${a}</b> (${pc(m)} of the posterior).` }); } },
  { d: 2, f: () => { const { W, N } = r3WN(), q = [.0001, .25, .5, .75, .9999].map(v => +r3q(W, N, v).toFixed(4)), mn = +r3mean(W, N).toFixed(4), a = q[3] - q[1], v4 = v => fx(v, 4).padStart(7);
    return NUM({ q: 'A colleague summarized posterior samples from a model you don’t have. Using the printout, what is the width of the central 50% interval? Round to 3 decimals.', v: code('summary(samples)', '#>    Min. 1st Qu.  Median    Mean 3rd Qu.    Max.', `#> ${[q[0], q[1], q[2], mn, q[3], q[4]].map(v4).join(' ')}`), ans: a, tol: .0015, fa: f3(a),
      h: 'Which two printed values leave 25% of the samples on each side?', s: ['The central 50% runs from the 25th to the 75th percentile.', SOL(`q <- c(q1 = ${fx(q[1], 4)}, q3 = ${fx(q[3], 4)})`, 'q["q3"] - q["q1"]')], e: `<b>${f3(a)}</b> = ${fx(q[3], 4)} − ${fx(q[1], 4)}.` }); } },
  { d: 2, f: () => { const { W, N } = r3WN(), s = drawSamples(W, N, 10).map(v => +v.toFixed(2)), o = pick([1.8, 2.0, 2.2, 2.5]), a = sum(s) / 10 * o - 1;
    return NUM({ q: `10 posterior samples of a team’s win probability. A bet at decimal odds ${o} returns ${o} per unit staked if the team wins, 0 otherwise. Write the code yourself: what is the expected profit per unit staked, averaged over the samples? Round to 3 decimals.`, v: code(rSamp(s), `odds <- ${o}`), ans: a, tol: .0006, fa: f3(a),
      h: 'For one value of p, expected profit = p × odds − 1. Average that over the samples.', s: [`Skeleton: ${ic('mean(____ * odds - 1)')}`, SOL(rSamp(s), `odds <- ${o}`, 'mean(samples * odds - 1)')], e: `<b>${f3(a)}</b>. ${a > 0 ? 'Positive: the bet has value under this posterior.' : 'Negative: no value at these odds.'}` }); } },
  { d: 1, f: () => { const s = Array.from({ length: 10 }, () => rint(2, 9) / 100), pr = pick([19, 29, 49, 79]), a = pr * sum(s) / 10;
    return NUM({ q: `10 posterior samples of the conversion rate at price $${pr}. Complete the code: what is the expected revenue per visitor? Round to 2 decimals.`, v: code(rSamp(s), `price <- ${pr}`, rTD('rev: revenue per visitor implied by each sample'), 'mean(rev)'), ans: a, tol: .006, fa: f2(a),
      h: 'Each visitor buys with probability p and then pays the price.', s: [`Fill the blank: ${ic('rev <- price * ____')}`, SOL(rSamp(s), `price <- ${pr}`, 'rev <- price * samples', 'mean(rev)')], e: `<b>${f2(a)}</b>.` }); } },
];

// ---------- Orange · 3.2 Intervals of defined boundaries ----------
const m3Orange = [
  cq(1, 'An “interval of defined boundaries” question asks…', 'How much posterior mass lies in a range you pick', ['Which range holds a mass you pick, such as 80%', 'Which single value has the most posterior mass', 'How many samples you need for a stable answer'],
    'You fix the edges and measure the mass.', 'You choose the boundaries; the answer is a probability. The reverse (fix the mass, find the boundaries) comes next.'),
  { d: 1, f: () => { const W = rint(3, 7), N = 9, post = gridPost(W, N), a = sum(post.slice(0, 5));
    return NUM({ q: `Grid posterior after ${W} W in ${N} tosses (flat prior). What is Pr(p &lt; 0.5)? Round to 2 decimals.`, v: postTbl(G11, post, [0, 1, 2, 3, 4]), ans: a, tol: .006,
      h: 'Add the posterior of the grid points below 0.5.', s: [`${post.slice(0, 5).map(v => fx(v, 3)).join(' + ')}.`], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const W = rint(3, 7), N = 9, post = gridPost(W, N), lo = pick([.2, .3]), hi = pick([.7, .8]), idx = G11.map((g, i) => i).filter(i => G11[i] > lo && G11[i] < hi), a = sum(idx.map(i => post[i]));
    return NUM({ q: `Same kind of grid posterior (${W} W in ${N}). What is Pr(${lo} &lt; p &lt; ${hi})? Round to 2 decimals.`, v: postTbl(G11, post, idx), ans: a, tol: .006,
      h: 'Add the grid points strictly inside the boundaries.', s: [`Points: ${idx.map(i => G11[i]).join(', ')}.`], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const W = rint(3, 7), N = 9, post = gridPost(W, N), x = pick([.6, .7, .8]), idx = G11.map((g, i) => i).filter(i => G11[i] > x), a = sum(idx.map(i => post[i]));
    return NUM({ q: `Grid posterior (${W} W in ${N}). What is Pr(p &gt; ${x})? Round to 2 decimals.`, v: postTbl(G11, post, idx), ans: a, tol: .006, h: 'Add the grid points above the boundary.', s: [`Points: ${idx.map(i => G11[i]).join(', ')}.`], e: `<b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const W = rint(3, 7), N = 9, y = curveOf(W, N - W), lo = pick([0, .5]), hi = lo === 0 ? .5 : .75, t = sum(y), a = sum(y.filter((v, i) => PGRID[i] >= lo && PGRID[i] < hi)) / t, opts = [a, 1 - a, Math.min(1, a + .25), Math.max(0, a - .25)].map(v => f2(v));
    return MC({ q: `The shaded area is the posterior probability between ${lo} and ${hi} (${W} W in ${N}). Which value is closest to it?`, v: shadePlot(y, lo, hi, { w: 260, h: 130 }), a: opts[0], x: [...new Set(opts.slice(1))].filter(v => v !== opts[0]).slice(0, 3),
      h: 'Compare the shaded area with the whole area under the curve.', e: `About <b>${opts[0]}</b> of the area is shaded.` }); } },
  tq(3, 'True or false: with samples, Pr(p < 0.5) is estimated by the share of samples below 0.5.', true, 'Counting replaces integration.', '<b>True.</b> mean(samples < 0.5) estimates it, and gets closer as the number of samples grows.'),
];
const m3rOrange = [
  { d: 1, f: () => { const N = rint(5, 9), W = rint(2, N - 1), post = gridPost(W, N), a = sum(post.filter((v, i) => G11[i] < .5));
    return NUM({ q: 'An 11-point grid posterior (rounded). Complete the code: what is Pr(p &lt; 0.5)? Round to 3 decimals.', v: code('p_grid <- seq(0, 1, length.out = 11)', `posterior <- c(${post.map(v => fx(v, 3)).join(', ')})`, 'sum(posterior[____])'), ans: a, tol: .0015, fa: f3(a),
      h: 'Index the posterior with a TRUE/FALSE condition on p_grid.', s: [`Fill the blank with a condition on ${ic('p_grid')}.`, SOL('p_grid <- seq(0, 1, length.out = 11)', `posterior <- c(${post.map(v => fx(v, 3)).join(', ')})`, 'sum(posterior[p_grid < 0.5])')], e: `<b>${f3(a)}</b>: p = 0.5 itself is not included.` }); } },
  { d: 2, f: () => { const s = drawSamples(rint(5, 8), 10, 20).map(v => +v.toFixed(2)), lo = pick([.4, .45, .5]), hi = lo + pick([.2, .25]), c = s.filter(v => Math.round(v * 100) >= Math.round(lo * 100) && Math.round(v * 100) <= Math.round(hi * 100)).length, a = c / 20;
    return NUM({ q: `20 posterior samples. Complete the code: what share of them lies from ${lo} to ${fr(hi, 2)}, both ends included? Round to 2 decimals.`, v: code(rSamp(s), rTD(`share of samples with ${lo} <= p <= ${fr(hi, 2)}`)), ans: a, tol: .006, fa: f2(a),
      h: 'Two comparisons joined by &; then take the mean.', s: [`Fill the blanks: ${ic(`mean(samples ____ ${lo} & samples ____ ${fr(hi, 2)})`)}`, SOL(rSamp(s), `mean(samples >= ${lo} & samples <= ${fr(hi, 2)})`)], e: `<b>${f2(a)}</b> = ${c}/20.` }); } },
  { d: 2, f: () => { const { W, N } = r3WN(), x = pick([.3, .5, .7]), a = r3mass(W, N, g => g > x);
    return NUM({ q: `${W} of ${N}, flat prior. Write the code yourself, <b>without sampling</b>: on a 1000-point grid, what is the exact grid value of Pr(p &gt; ${x})? Round to 3 decimals.`, ans: a, tol: .0015, fa: f3(a),
      h: 'On a grid, a probability is a sum of posterior values.', s: [`After building the grid posterior: ${ic(`sum(posterior[____])`)}`, SOL(...rGRID(W, N), `sum(posterior[p_grid > ${x}])`)], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { const { W, N } = r3WN(), pp = rGP1000(W, N), sel = pp.filter((v, i) => rG1000[i] < .5), wrong = sum(sel) / sel.length, a = sum(sel);
    return NUM({ q: `The goal is Pr(p &lt; 0.5) for ${W} of ${N}, flat prior. The code runs but is wrong. What is the correct value? Round to 3 decimals.`, v: code(...rGRID(W, N), 'mean(posterior[p_grid < 0.5])', `#> [1] ${fr(wrong, 7)}`), ans: a, tol: .0015, fa: f3(a),
      h: 'The posterior values on a grid are probabilities. How do you combine the probabilities of disjoint values?', s: [`Use ${ic('sum')}: the mean divides by the number of grid points.`, SOL(...rGRID(W, N), 'sum(posterior[p_grid < 0.5])')], e: `<b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => { const { W, N } = r3WN(), b = [0, .25, .5, .75, 1], m = [0, 1, 2, 3].map(k => r3mass(W, N, g => g > b[k] && g <= b[k + 1])), c = m.map(v => Math.round(1e4 * v)); c[c.indexOf(Math.max(...c))] += 1e4 - sum(c); const mode = pick([0, 1]), a = mode ? (c[2] + c[3]) / 1e4 : (c[1] + c[2]) / 1e4, lab = ['(0,0.25]', '(0.25,0.5]', '(0.5,0.75]', '(0.75,1]'];
    return NUM({ q: `A colleague binned 10,000 posterior samples (data you don’t have). From the output, what is ${mode ? 'Pr(p &gt; 0.5)' : 'Pr(0.25 &lt; p ≤ 0.75)'}? Round to 3 decimals.`, v: code('table(cut(samples, breaks = c(0, 0.25, 0.5, 0.75, 1)))', '#> ' + lab.map(l => l.padStart(11)).join(''), '#> ' + c.map(v => String(v).padStart(11)).join('')), ans: a, tol: .0006, fa: f3(a),
      h: 'Add the counts of the bins inside the interval, then divide by the number of samples.', s: ['(a, b] means a is excluded and b included.', SOL(`counts <- c(${c.join(', ')})`, mode ? 'sum(counts[3:4]) / sum(counts)' : 'sum(counts[2:3]) / sum(counts)')], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { let A, B; do { A = Array.from({ length: 10 }, () => rint(3, 8)); B = Array.from({ length: 10 }, () => rint(4, 9)); } while (A.some((v, i) => v === B[i])); const a = B.filter((v, i) => v > A[i]).length / 10, f = v => fx(v / 100, 2);
    return NUM({ q: 'Ten paired posterior draws of the conversion rate under prices A and B (each pair comes from the same posterior draw). Write the code yourself: what is Pr(B converts better than A)? Round to 1 decimal.', v: code(`pA <- c(${A.map(f).join(', ')})`, `pB <- c(${B.map(f).join(', ')})`), ans: a, tol: .006, fa: fx(a, 1),
      h: 'Compare the draws pair by pair, not the two means.', s: [`Skeleton: ${ic('mean(____ > ____)')}`, SOL(`pA <- c(${A.map(f).join(', ')})`, `pB <- c(${B.map(f).join(', ')})`, 'mean(pB > pA)')], e: `<b>${fx(a, 1)}</b>: the share of draws in which B wins.` }); } },
  { d: 2, f: () => { const s = drawSamples(rint(4, 7), 10, 20).map(v => +v.toFixed(2)), o = pick([1.7, 1.8, 1.9, 2.1, 2.2, 2.3]), a = s.filter(v => v > 1 / o).length / 20;
    return NUM({ q: `20 posterior samples of a team’s win probability; the bookmaker offers decimal odds ${o}. A bet has positive expected value when p exceeds the implied probability. Complete the code: in what share of samples does the bet have value? Round to 2 decimals.`, v: code(rSamp(s), `odds <- ${o}`, rTD('share of samples where p beats the implied probability'), 'share'), ans: a, tol: .006, fa: f2(a),
      h: 'Implied probability = 1 / odds.', s: [`Fill the blank: ${ic('share <- mean(samples > ____)')}`, SOL(rSamp(s), `odds <- ${o}`, 'share <- mean(samples > 1 / odds)', 'share')], e: `<b>${f2(a)}</b>; the implied probability is ${f3(1 / o)}.` }); } },
];

// ---------- Green · 3.2 Intervals of defined mass ----------
const m3Green = [
  cq(1, 'An interval of defined mass (a compatibility or credible interval) answers…', 'Which range of p holds a chosen posterior share', ['How much posterior lies between two chosen values', 'Which value of p has the largest posterior share', 'How often the true p falls in a fixed range'],
    'You fix the mass, then find the boundaries.', 'For example, the lower 80% interval runs from 0 to the 80th percentile.'),
  cq(1, 'A percentile interval (PI) with 80% mass…', 'Leaves 10% of the posterior in each tail', ['Is the narrowest interval holding 80%', 'Always includes the posterior mode and median', 'Covers the true p with 80% frequency'],
    'Percentiles 10 and 90.', 'PI assigns equal mass to both tails. It is easy to compute, but can exclude the most probable values when the posterior is skewed.'),
  cq(2, 'The highest posterior density interval (HPDI) is…', 'The narrowest interval holding the chosen mass', ['The interval between the 10th and 90th percentiles', 'The interval around the posterior mean ± 2 sd', 'The interval with the most samples in each tail'],
    'Among all intervals with the same mass, pick the shortest.', 'The HPDI always contains the most probable values. For symmetric posteriors it is close to the PI.'),
  { d: 1, f: () => { const W = rint(4, 7), post = gridPost(W, 9), q = pick([.2, .5, .8]), i = cumIdx(post, q);
    let cum = 0; const cs = post.map(v => +(cum += v).toFixed(3));
    return NUM({ q: `Grid posterior (${W} W in 9). Find the smallest grid value of p with at least ${q * 100}% of the posterior at or below it.`, v: postTbl(G11, post) + `<p class="note">Cumulative: ${cs.map(v => fx(v, 3)).join(', ')}</p>`, ans: G11[i], tol: .001,
      h: 'Walk along the cumulative sum until it reaches the target.', s: [`The cumulative reaches ${q} at p = ${G11[i]}.`], e: `<b>${G11[i]}</b>, the ${q * 100}th percentile on this grid.` }); } },
  { d: 2, f: () => { const s = drawSamples(rint(4, 7), 9, 20).sort((a, b) => a - b), k = pick([2, 4]);
    return NUM({ q: `These 20 samples are sorted. Roughly, which value has ${k * 5}% of the samples below it? (Give the ${k + 1}th smallest.)`, v: sampVec(s), ans: s[k], tol: .001,
      h: `${k * 5}% of 20 is ${k} samples.`, s: [`${k} samples below means the next one, position ${k + 1}.`], e: `<b>${fx(s[k], 2)}</b>.` }); } },
  { d: 2, f: () => { const W = 3, N = 3, y = curveOf(W, N - W), t = sum(y); let a = 0, i10 = 0, i90 = 0; y.forEach((v, i) => { const prev = a; a += v / t; if (prev < .25 && a >= .25) i10 = i; if (prev < .75 && a >= .75) i90 = i; });
    const [h1, h2] = hpdi(y, .5), pi = shadePlot(y, PGRID[i10], PGRID[i90], { w: 180, h: 100 }), hp = shadePlot(y, h1, h2, { w: 180, h: 100 }), first = Math.random() < .5;
    return lettered(MC({ q: 'Posterior after 3 W in 3 tosses. One panel shades the 50% percentile interval, the other the 50% HPDI. Which panel is the <b>HPDI</b>?', v: panels(first ? [['A', hp], ['B', pi]] : [['A', pi], ['B', hp]]), a: first ? 'A' : 'B', x: [first ? 'B' : 'A'],
      h: 'The HPDI is the narrowest region with that mass, and it includes the most probable value.', e: `${first ? 'A' : 'B'}: it runs up to p = 1, where the density is highest. The percentile interval leaves 25% in each tail and excludes p = 1.` })); } },
  { d: 3, f: () => { const p = pick([.5, .6, .7]), w = pick([.1, .2]), N = Math.ceil(Math.pow(2 * 2.576, 2) * p * (1 - p) / (w * w)), k = pick([2, 3]), A = k * k, F = v => Math.round(v).toLocaleString('en-US');
    return MC({ q: `For large N the posterior is close to Normal, with an sd that shrinks like 1 / (square root of N); a 99% interval is about ±2.576 sd. With p ≈ ${p}, about ${F(N)} tosses make the 99% interval ${w} wide. About how many tosses would make it ${k === 2 ? 'half' : 'a third'} as wide?`, a: `About ${A} × ${F(N)}`, x: [k, k * k * k, fr(Math.sqrt(k), 1)].map(v => `About ${v} × ${F(N)}`),
      h: 'The width is proportional to 1 / (square root of N).', s: [`To divide the width by ${k}, the square root of N must grow ${k} times.`], e: `<b>About ${F(A * N)}</b>, ${A} × ${F(N)}. Dividing the width by ${k} needs ${A} times the data.` }); } },
  cq(3, 'When do the percentile interval and the HPDI differ most?', 'When the posterior is highly skewed', ['When the posterior is very concentrated', 'When there are very few samples', 'When the prior is flat and wide'], 'Picture a posterior piled against p = 1.', 'With skew, equal tails push the PI away from the peak; the HPDI stays on the dense side.'),
  tq(3, 'True or false: a 95% interval means there is a 95% chance the true value is inside, in the real world.', false, 'Inside which world is the 95% computed?', '<b>False.</b> It is a small-world number: 95% given the model and the data. If the model is wrong, so is the 95%.'),
];
const m3rGreen = [
  { d: 1, f: () => { const s = drawSamples(rint(4, 8), 10, 20).map(v => +v.toFixed(2)), a = rq7(s, .9);
    return NUM({ q: '20 posterior samples. Complete the code to get the central 80% interval. What is its upper bound? Round to 3 decimals.', v: code(rSamp(s), 'iv <- quantile(samples, c(0.1, ____))', 'iv[2]'), ans: a, tol: .0006, fa: f3(a),
      h: 'A central 80% interval leaves 10% in each tail.', s: ['Which probability leaves 10% above it?', SOL(rSamp(s), 'iv <- quantile(samples, c(0.1, 0.9))', 'iv[2]')], e: `<b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => { const { W, N } = r3WN(), q = pick([.1, .9]), a = r3q(W, N, q);
    return NUM({ q: `${W} of ${N}, flat prior, 1000-point grid. Write the code yourself, <b>without sampling</b>: what is the smallest grid value of p at which the cumulative posterior reaches ${q}? Round to 3 decimals.`, ans: a, tol: .0015, fa: f3(a),
      h: 'cumsum() turns the posterior into a cumulative distribution; which() finds the positions where a condition holds.', s: [`Skeleton: ${ic(`p_grid[which(cumsum(posterior) >= ${q})[____]]`)}`, SOL(...rGRID(W, N), `p_grid[which(cumsum(posterior) >= ${q})[1]]`)], e: `<b>${f3(a)}</b>: the ${q * 100}% quantile, one end of an 80% interval.` }); } },
  { d: 2, f: () => { let lo, w; do { lo = [0, 1, 2, 3, 4].map(k => 30 + 5 * k + rint(0, 3)); w = [0, 1, 2, 3, 4].map(() => rint(18, 30)); } while (new Set(w).size < 5); const hi = lo.map((v, i) => v + w[i]), j = w.indexOf(Math.min(...w)), f = v => fx(v / 100, 2), a = lo[j] / 100;
    return NUM({ q: 'Five candidate intervals, each holding 50% of the posterior. Complete the code: what is the lower bound of the <b>narrowest</b> one (the 50% HPDI)? Round to 2 decimals.', v: code(`lo <- c(${lo.map(f).join(', ')})`, `hi <- c(${hi.map(f).join(', ')})`, rTD('lower bound of the narrowest interval'), 'best_lo'), ans: a, tol: .006, fa: f2(a),
      h: 'Compute the widths, then find the position of the smallest.', s: [`Fill the blank: ${ic('best_lo <- lo[which.min(____)]')}`, SOL(`lo <- c(${lo.map(f).join(', ')})`, `hi <- c(${hi.map(f).join(', ')})`, 'best_lo <- lo[which.min(hi - lo)]', 'best_lo')], e: `<b>${f2(a)}</b>, width ${f2(w[j] / 100)}.` }); } },
  { d: 3, f: () => { let s; do { s = drawSamples(rint(4, 8), 10, 20).map(v => +v.toFixed(2)); } while (Math.abs(rq7(s, .1) - rq7(s, .2)) < .005); const w = [rq7(s, .2), rq7(s, .8)], a = rq7(s, .1);
    return NUM({ q: 'The goal is the central 80% interval. The code runs but is wrong. What is the correct <b>lower</b> bound? Round to 3 decimals.', v: code(rSamp(s), 'quantile(samples, c(0.2, 0.8))', '#>   20%   80%', `#> ${fr(w[0], 3)} ${fr(w[1], 3)}`), ans: a, tol: .0006, fa: f3(a),
      h: 'How much probability does c(0.2, 0.8) leave in the tails, and how much inside?', s: ['That interval holds only 60%. An 80% interval leaves 10% in each tail.', SOL(rSamp(s), 'quantile(samples, c(0.1, 0.9))')], e: `<b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => { const { W, N } = r3WN(), ps = [.05, .1, .25, .5, .75, .9, .95], q = ps.map(v => +r3q(W, N, v).toFixed(3)), a = q[5] - q[1], lab = ['5%', '10%', '25%', '50%', '75%', '90%', '95%'];
    return NUM({ q: 'A colleague printed posterior quantiles (model you don’t have). What is the width of the central <b>80%</b> interval? Round to 3 decimals.', v: code('quantile(samples, c(0.05, 0.1, 0.25, 0.5, 0.75, 0.9, 0.95))', '#> ' + lab.map(l => l.padStart(6)).join(''), '#> ' + q.map(v => fx(v, 3).padStart(6)).join('')), ans: a, tol: .0015, fa: f3(a),
      h: 'Which two quantiles leave 10% in each tail?', s: ['Use the 10% and 90% columns.', SOL(`q10 <- ${fx(q[1], 3)}; q90 <- ${fx(q[5], 3)}`, 'q90 - q10')], e: `<b>${f3(a)}</b> = ${fx(q[5], 3)} − ${fx(q[1], 3)}.` }); } },
  { d: 3, f: () => { const al = pick([2, 3, 4]), be = pick([1, 2]), y = r3ints(rint(5, 8), 0, 4), A = al + sum(y), B = be + y.length, a = Math.sqrt(A) / B;
    return NUM({ q: `Goals per game ~ Poisson(λ), prior λ ~ Gamma(shape = ${al}, rate = ${be}). With counts y, the posterior is Gamma(shape = ${al} + sum(y), rate = ${be} + length(y)). Write the code yourself (simulation is fine): what is the posterior sd of λ? Round to 2 decimals.`, v: code(`y <- c(${y.join(', ')})`), ans: a, tol: .01, fa: f2(a),
      h: 'Draw many values from the posterior Gamma with rgamma() and take their sd, or use sd = √shape / rate.', s: [`Skeleton: ${ic('sd(rgamma(1e5, shape = ____, rate = ____))')}`, SOL(`y <- c(${y.join(', ')})`, `shape <- ${al} + sum(y); rate <- ${be} + length(y)`, 'sd(rgamma(1e5, shape = shape, rate = rate))')], e: `<b>${f2(a)}</b> = √${A} / ${B}.` }); } },
  { d: 2, f: () => { const d = r3ints(20, 80, 140), a = rq7(d, .05);
    return NUM({ q: '20 posterior predictive draws of next week’s demand. Complete the code: what is the lower bound of the central 90% demand interval? Round to 2 decimals.', v: code(`demand <- c(${d.join(', ')})`, 'quantile(demand, ____)'), ans: a, tol: .006, fa: f2(a),
      h: 'A central 90% interval leaves 5% in each tail.', s: ['Which probability gives the lower end?', SOL(`demand <- c(${d.join(', ')})`, 'quantile(demand, 0.05)')], e: `<b>${f2(a)}</b> units.` }); } },
];

// ---------- Blue · 3.2 Point estimates and loss functions ----------
const G5 = [0, .25, .5, .75, 1];
function postG5() { let W, N, pp; do { N = rint(3, 6); W = rint(1, N); const k = G5.map(p => kern(W, N, p)); pp = k.map(v => +(v / sum(k)).toFixed(3)); } while (argmaxUnique(pp) < 0); return { W, N, pp }; }
const m3Blue = [
  cq(1, 'The MAP (maximum a posteriori) estimate is…', 'The value with the highest posterior density', ['The value with the highest likelihood', 'The value that splits the posterior in half', 'The posterior-weighted average value'],
    'The peak.', 'MAP = posterior mode. With a flat prior it equals the likelihood peak, W / N.'),
  classify(1, 'Which point estimate is this?', [['The value with the highest posterior probability', 'Mode'], ['The value with half of the posterior below it', 'Median'], ['The posterior-weighted average of p', 'Mean'], ['The value that minimizes expected absolute loss', 'Median'], ['The value that minimizes expected squared loss', 'Mean']],
    ['Mode', 'Median', 'Mean'], 'Peak, middle, or balance point?', 'Different summaries answer different questions; the loss function tells you which to report.'),
  { d: 2, f: () => { const { W, N, pp } = postG5(), m = G5[argmaxUnique(pp)];
    return NUM({ q: `Posterior on a 5-point grid (${W} W in ${N}). What is the MAP?`, v: postTbl(G5, pp), ans: m, tol: .001, h: 'Pick the grid value with the largest posterior.', s: [`Largest: ${fx(Math.max(...pp), 3)}.`], e: `<b>${m}</b>.` }); } },
  { d: 2, f: () => { const { W, N, pp } = postG5(), a = sum(pp.map((v, i) => v * G5[i]));
    return NUM({ q: `Same kind of grid posterior (${W} W in ${N}). What is the posterior mean? Round to 2 decimals.`, v: postTbl(G5, pp), ans: a, tol: .006, h: 'Mean = Σ p × posterior(p).', s: [`${G5.map((g, i) => `${g}×${fx(pp[i], 3)}`).join(' + ')}.`], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const { W, N, pp } = postG5(), d = pick([.25, .5, .75]), a = sum(pp.map((v, i) => v * Math.abs(d - G5[i])));
    return NUM({ q: `Grid posterior (${W} W in ${N}). You decide p = ${d}. Your loss is |decision − true p|. What is the <b>expected</b> loss? Round to 3 decimals.`, v: postTbl(G5, pp), ans: a, tol: .0015,
      h: 'Expected loss = Σ posterior(p) × |d − p|.', s: [`${G5.map((g, i) => `${fx(pp[i], 3)}×${fr(Math.abs(d - g), 2)}`).join(' + ')}.`], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { const N = rint(2, 3), W = N, y = curveOf(W, N - W), t = sum(y), mode = PGRID[y.indexOf(Math.max(...y))], mean = sum(y.map((v, i) => v * PGRID[i])) / t; let a = 0, med = 0; for (let i = 0; i <= 100; i++) { a += y[i] / t; if (a >= .5) { med = PGRID[i]; break; } }
    const which = pick(['mode', 'median', 'mean']), ord = [['A', mean], ['B', med], ['C', mode]], lab = { mean: 'A', median: 'B', mode: 'C' }[which];
    return lettered(MC({ q: `Posterior after ${W} W in ${N} tosses, piled up against p = 1. The lines mark the mean, median and mode, left to right as A, B, C. Which line is the <b>${which}</b>?`, v: shadePlot(y, 2, 2, { w: 380, h: 170, lines: ord.map(([l, p]) => [p, l]) }), a: lab, x: ['A', 'B', 'C'].filter(z => z !== lab),
      h: 'The long left tail pulls the mean furthest from the peak; the median sits between; the mode is the peak itself.', e: `Mean ${f3(mean)} < median ${f3(med)} < mode ${f3(mode)}. The ${which} is <b>${lab}</b>.` })); } },
  cq(3, 'Which loss leads to reporting the posterior <b>mean</b>?', 'Quadratic loss, (decision − p)²', ['Absolute loss, |decision − p|', 'Zero-one loss, 1(decision ≠ p)', 'Cubic loss, |decision − p|³'],
    'Big errors cost much more under squaring.', 'Quadratic loss → mean; absolute loss → median; all-or-nothing loss → mode.'),
];
const m3rBlue = [
  { d: 1, f: () => { const { W, N } = r3WN(), pp = rGP1000(W, N), a = rG1000[pp.indexOf(Math.max(...pp))];
    return NUM({ q: `${W} of ${N}, flat prior. Complete the code: what is the MAP estimate (the grid value with the highest posterior)? Round to 3 decimals.`, v: code(...rGRID(W, N), 'p_grid[____(posterior)]'), ans: a, tol: .0015, fa: f3(a),
      h: 'You need the position of the largest value, not the value itself.', s: ['Which base-R function returns the index of the maximum?', SOL(...rGRID(W, N), 'p_grid[which.max(posterior)]')], e: `<b>${f3(a)}</b> ≈ ${W}/${N}.` }); } },
  { d: 2, f: () => { const { W, N } = r3WN(), d = pick([.3, .5, .7]), pp = rGP1000(W, N), a = sum(pp.map((v, i) => v * Math.abs(d - rG1000[i])));
    return NUM({ q: `${W} of ${N}, flat prior. Complete the code: what is the expected absolute loss of the point estimate d = ${d}? Round to 3 decimals.`, v: code(...rGRID(W, N), `d <- ${d}`, rTD('expected absolute loss of guessing d'), 'loss'), ans: a, tol: .0006, fa: f3(a),
      h: 'Loss for each possible true p is |d − p|; weight each by its posterior probability.', s: [`Fill the blank: ${ic('loss <- sum(posterior * ____)')}`, SOL(...rGRID(W, N), `d <- ${d}`, 'loss <- sum(posterior * abs(d - p_grid))', 'loss')], e: `<b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => { const { W, N } = r3WN(), a = r3mean(W, N);
    return NUM({ q: `${W} of ${N}, flat prior. Write the code yourself, <b>without sampling</b>: what is the posterior mean of p on a 1000-point grid? Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'A mean is a probability-weighted sum.', s: [`After the grid posterior: ${ic('sum(____ * ____)')}`, SOL(...rGRID(W, N), 'sum(p_grid * posterior)')], e: `<b>${f3(a)}</b> ≈ (${W} + 1) / (${N} + 2).` }); } },
  { d: 3, f: () => { const { W, N } = r3WN(), m = r3mean(W, N), a = rG1000.reduce((b, g) => Math.abs(g - m) < Math.abs(b - m) ? g : b, 0);
    return NUM({ q: `${W} of ${N}, flat prior, 1000-point grid. Write the code yourself: compute the expected <b>quadratic</b> loss (d − p)² for every candidate d in p_grid. Which d minimizes it? Round to 3 decimals.`, ans: a, tol: .0015, fa: f3(a),
      h: 'Loop over the candidates with sapply(); for each one, a posterior-weighted sum.', s: [`Skeleton: ${ic('loss <- sapply(p_grid, function(d) sum(posterior * ____)); p_grid[which.min(loss)]')}`, SOL(...rGRID(W, N), 'loss <- sapply(p_grid, function(d) sum(posterior * (d - p_grid)^2))', 'p_grid[which.min(loss)]')], e: `<b>${f3(a)}</b>: quadratic loss is minimized by the posterior mean.` }); } },
  { d: 3, f: () => { let W, N; do { ({ W, N } = r3WN()); } while (2 * W === N); const pp = rGP1000(W, N), wrong = rG1000[pp.indexOf(Math.max(...pp))], a = r3q(W, N, .5);
    return NUM({ q: `The goal is the posterior <b>median</b> (${W} of ${N}, flat prior, 1000-point grid). The code runs but is wrong. What is the correct value? Round to 3 decimals.`, v: code(...rGRID(W, N), 'p_grid[which.max(posterior)]', `#> [1] ${fr(wrong, 7)}`), ans: a, tol: .0015, fa: f3(a),
      h: 'which.max finds the peak. The median splits the posterior mass in half.', s: [`Use the cumulative posterior: ${ic('which(cumsum(posterior) >= 0.5)[1]')}.`, SOL(...rGRID(W, N), 'p_grid[which(cumsum(posterior) >= 0.5)[1]]')], e: `<b>${f3(a)}</b>. The code returns the MAP; with a skewed posterior the two differ.` }); } },
  { d: 2, f: () => { const pr = pick([10, 12, 15]), cs = pick([4, 6, 7]), cu = pr - cs, co = cs, d = r3ints(20, 70, 130), a = rq7(d, cu / (cu + co));
    return NUM({ q: `20 posterior predictive draws of tomorrow’s demand for a perishable item. It sells for $${pr} and costs $${cs}; unsold units are thrown away. Complete the code: how many units should you stock? Round to 2 decimals.`, v: code(`demand <- c(${d.join(', ')})`, `cu <- ${cu}   # cost of one unit short (lost margin)`, `co <- ${co}   # cost of one unit left over`, rTD('stock: the critical-fractile quantile of demand'), 'stock'), ans: a, tol: .006, fa: f2(a),
      h: 'The newsvendor stock level is the demand quantile at cu / (cu + co).', s: [`Fill the blank: ${ic('stock <- quantile(demand, ____)')}`, SOL(`demand <- c(${d.join(', ')})`, `cu <- ${cu}; co <- ${co}`, 'stock <- quantile(demand, cu / (cu + co))', 'stock')], e: `<b>${f2(a)}</b>, the ${pc(cu / (cu + co))} quantile.` }); } },
  { d: 1, f: () => { const al = pick([1, 2, 3]), be = pick([1, 2, 3]), N = rint(10, 30), W = rint(2, N - 2), a = (al + W) / (al + be + N);
    return NUM({ q: `Prior Beta(${al}, ${be}); ${W} conversions in ${N} visitors. The posterior is Beta(a + W, b + N − W). Complete the code: what is the posterior mean? Round to 3 decimals.`, v: code(`a <- ${al}; b <- ${be}; W <- ${W}; N <- ${N}`, 'a_post <- a + W', rTD('b_post'), 'a_post / (a_post + b_post)'), ans: a, tol: .0006, fa: f3(a),
      h: 'The second parameter counts the failures.', s: [`Fill the blank: ${ic('b_post <- b + ____')}`, SOL(`a <- ${al}; b <- ${be}; W <- ${W}; N <- ${N}`, 'a_post <- a + W', 'b_post <- b + N - W', 'a_post / (a_post + b_post)')], e: `<b>${f3(a)}</b>.` }); } },
];

// ---------- Purple · 3.3 Simulating observations ----------
const m3Purple = [
  cq(1, '“Dummy data” are…', 'Observations simulated from the model', ['Observations with outliers removed', 'The observed data used to fit the model', 'Draws of the parameter from the posterior'],
    'The model can generate data, not just explain it.', 'Bayesian models are generative: given p, the likelihood defines a distribution of possible observations you can sample from.'),
  { d: 1, f: () => { const p = pick([.3, .5, .7]), w = rint(0, 2), a = dbin(w, 2, p);
    return NUM({ q: `Two tosses, p = ${p}. What is the probability of observing exactly ${w} W? Round to 2 decimals.`, ans: a, tol: .006, h: 'Binomial with N = 2.', s: binSteps(w, 2, p), e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const N = rint(3, 4), p = pick([.6, .7]), k = rint(2, N - 1), a = sum(Array.from({ length: N - k + 1 }, (_, i) => dbin(k + i, N, p))), S = (lo, hi, co = true) => Array.from({ length: hi - lo + 1 }, (_, i) => c3_term(p, lo + i, N, co)).join(' + '), C = S(k, N);
    const D = [`1 − (${C})`, ...shuffle([S(k, N, false), k < N ? S(k + 1, N) : null, S(0, k)].filter(z => z && z !== C)).slice(0, 2)];
    return MC({ q: `${N} tosses with p = ${p}. Which calculation gives the probability of observing <b>at least</b> ${k} W?`, a: C, x: D,
      h: '“At least k” means k, k + 1, … up to N; add the binomial probability of each count.', s: ['Pr(W = j) = (number of orderings) × p<sup>j</sup> × (1 − p)<sup>N − j</sup>.'], e: `<b>${C}</b> = ${f3(a)}. Each term is (number of orderings) × p<sup>W</sup> × (1 − p)<sup>N − W</sup>, with W = wins and N = tosses.` }); } },
  cq(2, 'With p = 0.7 and 9 tosses, the most common simulated count is 6, not 6.3. What does this show?', 'Counts are whole numbers, so they rarely equal n × p', ['The simulation is biased toward values below n × p', 'The true proportion must be close to 6/9 = 0.67', 'The binomial understates the expected count'],
    'Counts are whole numbers and vary from sample to sample.', 'There is a one-to-many relationship between a process and the data it produces.'),
  cq(3, 'Which is <b>not</b> a common reason to simulate observations from a model?', 'To make the posterior narrower', ['To check what the prior implies before seeing data', 'To check a fitted model against the data', 'To test whether fitting software recovers known parameters'],
    'Simulation describes a model; it does not add information.', 'Typical uses: model design, model checking, software validation, research design (power), forecasting.'),
];
const m3rPurple = [
  { d: 1, f: () => { const n = rint(5, 10), p = pick([.3, .4, .6, .7]), k = rint(1, n - 1), a = dbin(k, n, p), L = `probs <- dbinom(0:${n}, size = ${n}, prob = ${p})`;
    return NUM({ q: `Complete the code: what is Pr(exactly ${k} successes)? Round to 3 decimals.`, v: code(L, `probs[____]   # Pr(exactly ${k})`), ans: a, tol: .0006, fa: f3(a),
      h: 'probs starts at 0 successes, but R vectors start at index 1.', s: [`Which index holds the value for ${k} successes?`, SOL(L, `probs[${k + 1}]`)], e: `<b>${f3(a)}</b> = dbinom(${k}, ${n}, ${p}).` }); } },
  { d: 2, f: () => { const n = rint(8, 15), p = pick([.3, .35, .4, .45]), k = rint(3, Math.min(7, n - 2)), a = 1 - r3pbin(k - 1, n, p);
    return NUM({ q: `A striker takes ${n} shots this month; each scores with probability ${p}, independently. Write the code yourself: Pr(at least ${k} goals)? Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'At least k = 1 − Pr(at most k − 1).', s: [`Skeleton: ${ic(`1 - pbinom(____, size = ${n}, prob = ${p})`)}`, SOL(`1 - pbinom(${k - 1}, size = ${n}, prob = ${p})`)], e: `<b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => { const lh = pick([1.2, 1.4, 1.6, 1.8]), la = pick([0.8, 1.0, 1.2]), a = (1 - Math.exp(-lh)) * (1 - Math.exp(-la));
    return NUM({ q: `Home goals ~ Poisson(${lh}), away goals ~ Poisson(${la}), independent. Write the code yourself: Pr(both teams score)? Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'A team scores unless it gets 0 goals; then use the multiplication rule.', s: [`Skeleton: ${ic('(1 - dpois(0, ____)) * (1 - dpois(0, ____))')}`, SOL(`(1 - dpois(0, ${lh})) * (1 - dpois(0, ${la}))`)], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { const n = rint(8, 15), p = pick([.3, .4, .5]), k = rint(3, 6), wrong = 1 - r3pbin(k, n, p), a = 1 - r3pbin(k - 1, n, p);
    return NUM({ q: `The goal is Pr(at least ${k} successes) in ${n} trials with p = ${p}. The code runs but is wrong. What is the correct value? Round to 3 decimals.`, v: code(`1 - pbinom(${k}, size = ${n}, prob = ${p})`, `#> [1] ${fr(wrong, 7)}`), ans: a, tol: .0006, fa: f3(a),
      h: 'pbinom(k, …) = Pr(X ≤ k). What does 1 − Pr(X ≤ k) leave out?', s: [`The code gives Pr(X > ${k}); you need Pr(X ≥ ${k}) = 1 − Pr(X ≤ ${k - 1}).`, SOL(`1 - pbinom(${k - 1}, size = ${n}, prob = ${p})`)], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { const n = pick([5, 6, 8]), p = pick([.35, .45, .55, .65]), c = Array.from({ length: n + 1 }, (_, k) => Math.round(1e4 * dbin(k, n, p))); c[c.indexOf(Math.max(...c))] += 1e4 - sum(c); const ks = c.map((v, k) => k).filter(k => c[k] > 0), a = sum(c.map((v, k) => v * k)) / (1e4 * n);
    return NUM({ q: `A colleague simulated 10,000 matches of ${n} rounds each and tabulated the rounds won, w (data you don’t have). From the output, estimate the per-round win probability p. Round to 3 decimals.`, v: code(`table(w)   # w = rounds won out of ${n}`, '#> w', '#> ' + ks.map(k => String(k).padStart(6)).join(''), '#> ' + ks.map(k => String(c[k]).padStart(6)).join('')), ans: a, tol: .0006, fa: f3(a),
      h: 'The average of w estimates n × p.', s: [`Mean of w = sum(value × count) / 10,000; then divide by ${n}.`, SOL(`w_val <- c(${ks.join(', ')})`, `count <- c(${ks.map(k => c[k]).join(', ')})`, `sum(w_val * count) / sum(count) / ${n}`)], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { const lh = pick([1.3, 1.5, 1.7]), la = pick([0.9, 1.1, 1.3]), g = Array.from({ length: 11 }, (_, i) => i); let a = 0; g.forEach(i => g.forEach(j => { if (i > j) a += dpois(i, lh) * dpois(j, la); }));
    return NUM({ q: `Home goals ~ Poisson(${lh}), away goals ~ Poisson(${la}), independent. Write the code yourself with <code>outer()</code> over 0 to 10 goals: Pr(home win)? Round to 3 decimals.`, ans: a, tol: .0015, fa: f3(a),
      h: 'Build the score matrix, rows = home goals, columns = away goals. A home win is a cell below the diagonal.', s: [`Skeleton: ${ic('m <- outer(dpois(0:10, lh), dpois(0:10, la)); sum(m[____(m)])')}`, SOL(`m <- outer(dpois(0:10, ${lh}), dpois(0:10, ${la}))`, 'sum(m[lower.tri(m)])')], e: `<b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => { const l = pick([8, 10, 12, 15]), st = l + rint(1, 4), a = 1 - r3ppois(st, l);
    return NUM({ q: `Daily demand ~ Poisson(${l}). You stock ${st} units. Complete the code: what is the probability of a stockout (demand above stock)? Round to 3 decimals.`, v: code(`lambda <- ${l}; stock <- ${st}`, '1 - ppois(____, lambda)'), ans: a, tol: .0006, fa: f3(a),
      h: 'ppois(k, λ) = Pr(demand ≤ k). A stockout is demand strictly above stock.', s: ['Is selling exactly “stock” units a stockout?', SOL(`lambda <- ${l}; stock <- ${st}`, '1 - ppois(stock, lambda)')], e: `<b>${f3(a)}</b>.` }); } },
];

// ---------- Brown · 3.3 Posterior predictive checks ----------
// binomial term "c × p^w × (1 − p)^(n − w)" for no-R formula options (Module 3)
const c3_term = (p, w, n, co = true) => { const c = choose(n, w), q = fr(1 - p, 2), ex = (b, k) => k === 0 ? '' : k === 1 ? `${b}` : `${b}<sup>${k}</sup>`; return [co && c > 1 ? String(c) : '', ex(p, w), ex(q, n - w)].filter(Boolean).join(' × '); };
const c3_pp = (ws, w, n, co = true) => G3.map((p, i) => `${ws[i]} × ${c3_term(p, w, n, co)}`).join(' + ');
const m3Brown = [
  cq(1, 'The posterior predictive distribution combines…', 'Uncertainty in p and sampling noise in the data', ['The prior and the likelihood, before any data', 'Sampling noise in the data at the most likely p', 'Uncertainty in p, without sampling noise'],
    'Two sources of uncertainty.', 'For each plausible p, simulate data; weight by the posterior. Using only the MAP would make predictions overconfident.'),
  tq(1, 'True or false: simulating predictions with p fixed at its MAP gives predictions that are too narrow.', true, 'What uncertainty is ignored?', '<b>True.</b> It throws away the uncertainty about p.'),
  { d: 2, f: () => { const W = rint(2, 4), N = 5, k = G3.map(p => kern(W, N, p)), post = k.map(v => v / sum(k)), w2 = rint(0, 2), a = sum(post.map((v, i) => v * dbin(w2, 2, G3[i]))), ws = post.map(v => f3(v)), C = c3_pp(ws, w2, 2);
    return MC({ q: `Grid p ∈ {0.25, 0.5, 0.75}, posterior after ${W} W in ${N}: ${ws.join(', ')}. Which calculation gives the posterior predictive probability of exactly ${w2} W in the next 2 tosses?`, a: C, x: [c3_pp(['0.333', '0.333', '0.333'], w2, 2), w2 === 1 ? c3_pp(ws, 1, 2, false) : c3_pp(ws, 2 - w2, 2), `(${C}) / 3`],
      h: 'For each p, the probability of the outcome; then weight by how plausible that p is.', s: [`Σ post(p) × Pr(${w2} W in 2 tosses | p).`], e: `<b>${C}</b> = ${f3(a)}. The posterior weights already sum to 1, so no division is needed; equal weights would ignore the data.` }); } },
  { d: 2, f: () => { const s = randTosses(rint(8, 10));
    return NUM({ q: 'What is the <b>longest run</b> of identical results in these tosses?', v: vis([['Tosses', tosses(s)]]), ans: runLen(s), h: 'Look for the longest streak of W or of L.', s: ['Scan left to right and count streaks.'], e: `<b>${runLen(s)}</b>.` }); } },
  { d: 2, f: () => { const s = randTosses(rint(8, 10));
    return NUM({ q: 'How many times do these tosses <b>switch</b> from W to L or from L to W?', v: vis([['Tosses', tosses(s)]]), ans: switches(s), h: 'Count neighboring pairs that differ.', s: [`There are ${s.length - 1} neighboring pairs.`], e: `<b>${switches(s)}</b> switches.` }); } },
  cq(3, 'Simulated data from the fitted model have far fewer switches between W and L than the real data. What does that suggest?', 'Tosses are not independent of each other', ['The posterior mean of p is too high', 'More posterior samples are needed to see switches', 'The prior on p was too concentrated'],
    'What does the binomial assume about consecutive tosses?', 'Many switches mean each toss tends to differ from the last: dependence the model ignores.'),
  cq(3, 'A model fails a posterior predictive check on one feature of the data. What should you do?', 'Judge whether that feature matters for the goal', ['Discard the model and refit a new one at once', 'Ignore it, since all models are wrong anyway', 'Add parameters until the check is passed'],
    'All models are wrong in some way.', 'The goal is to find how the model fails, then decide if that matters for the question.'),
];
const m3rBrown = [
  { d: 1, f: () => { const W = rint(3, 7), a = 9 * r3mean(W, 9);
    return NUM({ q: `${W} of 9 tosses, flat prior. Complete the code so the simulated counts carry the uncertainty about p. About what does <code>mean(w)</code> print? Round to 1 decimal.`, v: code(...rGRID(W, 9), 'samples <- sample(p_grid, size = 1e4, replace = TRUE, prob = posterior)', 'w <- rbinom(1e4, size = 9, prob = ____)', 'mean(w)'), ans: a, tol: .1, fa: fx(a, 1),
      h: 'Each simulated count should use a different plausible p.', s: ['Pass the whole vector of posterior draws as prob.', SOL(...rGRID(W, 9), 'samples <- sample(p_grid, size = 1e4, replace = TRUE, prob = posterior)', 'w <- rbinom(1e4, size = 9, prob = samples)', 'mean(w)')], e: `About <b>${fx(a, 1)}</b> = 9 × posterior mean.` }); } },
  { d: 1, f: () => { const v = pick([0, 1]); let s; do { s = Array.from({ length: rint(10, 14) }, () => Math.random() < .55 ? 1 : 0); } while (!s.includes(v)); let best = 0, cur = 0; s.forEach(x => { cur = x === v ? cur + 1 : 0; best = Math.max(best, cur); });
    return NUM({ q: `A team’s results (1 = win, 0 = loss). Complete the code: what is the longest run of <b>${v ? 'wins' : 'losses'}</b>?`, v: code(`x <- c(${s.join(', ')})`, 'r <- rle(x)', 'max(r$lengths[r$values == ____])'), ans: best,
      h: 'rle() returns the lengths of the runs and the value each run repeats.', s: ['Keep only the runs whose value is the one you care about.', SOL(`x <- c(${s.join(', ')})`, 'r <- rle(x)', `max(r$lengths[r$values == ${v}])`)], e: `<b>${best}</b>.` }); } },
  { d: 2, f: () => { const s = Array.from({ length: rint(10, 14) }, () => Math.random() < .6 ? 1 : 0), a = switches(s);
    return NUM({ q: 'A sequence of tosses (1 = W, 0 = L). Write the code yourself: how many times does the sequence switch between W and L?', v: code(`x <- c(${s.join(', ')})`), ans: a,
      h: 'A switch is a pair of neighbors that differ. diff() compares each element with the previous one.', s: [`Skeleton: ${ic('sum(diff(x) ____ 0)')}`, SOL(`x <- c(${s.join(', ')})`, 'sum(diff(x) != 0)')], e: `<b>${a}</b>.` }); } },
  { d: 3, f: () => { const W = rint(4, 7);
    return MC({ q: 'The goal is a posterior predictive distribution for the next 9 tosses that includes the uncertainty about p. Which line breaks that goal?', v: code('p_grid <- seq(0, 1, length.out = 1000)                            # Line 1', `posterior <- dbinom(${W}, 9, p_grid); posterior <- posterior / sum(posterior)   # Line 2`, 'samples <- sample(p_grid, 1e4, replace = TRUE, prob = posterior)   # Line 3', 'w <- rbinom(1e4, size = 9, prob = mean(samples))                  # Line 4'), a: 'Line 4', x: ['Line 1', 'Line 2', 'Line 3'],
      h: 'Which line collapses the posterior to a single number?', s: ['Each simulated count should use its own sampled p.'], e: 'Line 4 passes <code>mean(samples)</code>, one value of p, so the simulated counts are too narrow. Use <code>prob = samples</code>.' }); } },
  { d: 3, f: () => { const n = 20, p = pick([.5, .55, .6]), c = Array(11).fill(0); for (let t = 0; t < 1e4; t++) { let b = 0, cur = 0; for (let i = 0; i < n; i++) { if (Math.random() < p) { cur++; if (cur > b) b = cur; } else cur = 0; } c[Math.min(b, 10)]++; } const ks = c.map((v, k) => k).filter(k => c[k] > 0), obs = rint(5, 8), a = sum(c.filter((v, k) => k >= obs)) / 1e4;
    return NUM({ q: `A colleague simulated 10,000 seasons of ${n} games from the posterior and recorded the longest winning streak in each (10 = 10 or more). The real team had a streak of ${obs}. From the output, what share of simulated seasons has a streak at least as long? Round to 3 decimals.`, v: code('table(pmin(sim_streak, 10))', '#> ' + ks.map(k => String(k).padStart(6)).join(''), '#> ' + ks.map(k => String(c[k]).padStart(6)).join('')), ans: a, tol: .0006, fa: f3(a),
      h: '“At least as long” includes the observed value itself.', s: [`Add the counts for ${obs} and above, then divide by 10,000.`, SOL(`streak <- c(${ks.join(', ')})`, `count <- c(${ks.map(k => c[k]).join(', ')})`, `sum(count[streak >= ${obs}]) / sum(count)`)], e: `<b>${f3(a)}</b>. ${a < .05 ? 'The observed streak is unusual under the model.' : 'The model reproduces streaks like this one.'}` }); } },
  { d: 3, f: () => { const al = pick([12, 15, 20]), be = pick([10, 12, 15]), n = 38, m = al / (al + be), a = Math.sqrt(n * al * be * (al + be + n) / ((al + be) ** 2 * (al + be + 1)));
    return NUM({ q: `A team’s win probability has posterior Beta(${al}, ${be}). Next season has ${n} games. Write the code yourself: simulate 100,000 seasons (draw p, then wins). What is the sd of the predicted wins? Round to 1 decimal.`, ans: a, tol: .1, fa: fx(a, 1),
      h: 'Two steps per season: draw p with rbeta(), then wins with rbinom() using that p.', s: [`Skeleton: ${ic('p <- rbeta(1e5, ____, ____); wins <- rbinom(1e5, size = 38, prob = p); sd(wins)')}`, SOL(`p <- rbeta(1e5, ${al}, ${be})`, `wins <- rbinom(1e5, size = ${n}, prob = p)`, 'sd(wins)')], e: `About <b>${fx(a, 1)}</b>, wider than the ${fx(Math.sqrt(n * m * (1 - m)), 1)} you would get with p fixed at its mean.` }); } },
  { d: 2, f: () => { const s = Array.from({ length: 10 }, () => rint(3, 7) / 100), n = 200, mean = sum(s) / 10, t = Math.round(n * mean) + rint(-1, 2), a = sum(s.map(p => 1 - r3pbin(t - 1, n, p))) / 10;
    return NUM({ q: `10 posterior samples of a landing page’s conversion rate; tomorrow brings ${n} visitors. Complete the code: what is the posterior predictive probability of <b>at least ${t}</b> purchases? Round to 3 decimals.`, v: code(rSamp(s), `pp <- 1 - pbinom(____, size = ${n}, prob = samples)`, 'mean(pp)'), ans: a, tol: .0006, fa: f3(a),
      h: 'pbinom(k, …) = Pr(X ≤ k). Averaging over the samples carries the uncertainty about p.', s: [`At least ${t} = 1 − Pr(at most ${t - 1}).`, SOL(rSamp(s), `pp <- 1 - pbinom(${t - 1}, size = ${n}, prob = samples)`, 'mean(pp)')], e: `<b>${f3(a)}</b>.` }); } },
];

// ---------- stripe challenges (rewritten from the end-of-chapter problems) ----------
const BOSS3 = {
  white: () => { const pw = pick([.8, .9]), base = pick([.02, .03]), p1 = pw * base / (pw * base + .05 * (1 - base)), p2 = pw * base / (pw * base + .01 * (1 - base));
    const st = `A team runs A/B tests. A real effect produces a significant result ${pc(pw)} of the time; no effect produces one 5% of the time. Only ${pc(base)} of tested ideas truly work.`;
    return { ref: 'Inspired by the signal-detection discussion at the start of the chapter', parts: [
      MC({ q: `${st}<br><br>(a) A test comes out significant. Roughly what is the probability that the idea truly works?`, a: 'Below 0.5', x: ['0.5 to 0.8', 'Above 0.8', `Close to ${pw}`], h: '', e: `<b>Below 0.5.</b> True positives ${pw} × ${base} = ${fr(pw * base, 4)} vs false positives 0.05 × ${fr(1 - base, 2)} = ${fr(.05 * (1 - base), 4)}: the probability is ${f2(p1)}.` }),
      MC({ q: `${st}<br><br>(b) The team tightens the false positive rate to 1%. What happens to that probability?`, a: 'It rises above 0.5', x: ['It stays below 0.5', 'It rises above 0.9', 'It is unchanged'], h: '', e: `<b>It rises above 0.5.</b> False positives fall to 0.01 × ${fr(1 - base, 2)} = ${fr(.01 * (1 - base), 4)}, below the ${fr(pw * base, 4)} true positives: ${f2(p2)}. Better, but the base rate still limits it.` })] }; },
  yellow: () => { const s = drawSamples(rint(5, 7), 10, 20), a = s.filter(v => v < .5).length / 20, b = s.filter(v => v > .4 && v < .7).length;
    return { ref: 'Inspired by practice problems 3E1–3E3', parts: [
      NUM({ q: `20 posterior samples:${sampVec(s)}(a) Estimate Pr(p &lt; 0.5). Round to 2 decimals.`, ans: a, tol: .006, h: '', s: [], e: `${s.filter(v => v < .5).length}/20 = <b>${f2(a)}</b>.` }),
      NUM({ q: `Same samples:${sampVec(s)}(b) How many samples lie strictly between 0.4 and 0.7?`, ans: b, h: '', s: [], e: `<b>${b}</b>.` })] }; },
  orange: () => { const W = rint(4, 7), post = gridPost(W, 10), a = sum(post.slice(0, 3)), b = sum(post.slice(9)), c = 1 - a - b;
    return { ref: 'Inspired by practice problems 3E1–3E3', parts: [
      NUM({ q: `Grid posterior after ${W} W in 10 tosses:${postTbl(G11, post)}(a) Pr(p &lt; 0.25)? Round to 2 decimals.`, ans: a, tol: .006, h: '', s: [], e: `Points 0, 0.1, 0.2: <b>${f2(a)}</b>.` }),
      NUM({ q: `Same posterior:${postTbl(G11, post)}(b) Pr(p &gt; 0.85)? Round to 2 decimals.`, ans: b, tol: .006, h: '', s: [], e: `Points 0.9, 1: <b>${f2(b)}</b>.` }),
      NUM({ q: `Same posterior:${postTbl(G11, post)}(c) Pr(0.25 &lt; p &lt; 0.85)? Round to 2 decimals.`, ans: c, tol: .01, h: '', s: [], e: `1 − ${f2(a)} − ${f2(b)} = <b>${f2(c)}</b>.` })] }; },
  green: () => { const W = rint(4, 7), post = gridPost(W, 10), lo = G11[cumIdx(post, .2)], hi = G11[cumIdx(post, .8)];
    return { ref: 'Inspired by practice problems 3E4–3E7', parts: [
      NUM({ q: `Grid posterior after ${W} W in 10:${postTbl(G11, post)}(a) Smallest grid p with at least 20% of the posterior at or below it?`, ans: lo, tol: .001, h: '', s: [], e: `<b>${lo}</b>.` }),
      NUM({ q: `Same posterior:${postTbl(G11, post)}(b) Smallest grid p with at least 80% at or below it (so about 20% lies above)?`, ans: hi, tol: .001, h: '', s: [], e: `<b>${hi}</b>.` }),
      MC({ q: '(c) You need the narrowest interval holding 66% of the posterior. Which do you compute?', a: 'The 66% HPDI', x: ['The 66% percentile interval', 'The interval mean ± 1 sd', 'The interval from the 17th to the 83rd sample'], h: '', e: 'Narrowest = HPDI. Equal tails = percentile interval.' })] }; },
  blue: () => { const { W, N, pp } = postG5(), m = G5[argmaxUnique(pp)], mean = sum(pp.map((v, i) => v * G5[i])); let c = 0, med = 0; for (let i = 0; i < 5; i++) { c += pp[i]; if (c >= .5) { med = G5[i]; break; } }
    return { ref: 'Inspired by the point-estimate and loss-function section', parts: [
      NUM({ q: `5-point grid posterior (${W} W in ${N}):${postTbl(G5, pp)}(a) MAP?`, ans: m, tol: .001, h: '', s: [], e: `<b>${m}</b>.` }),
      NUM({ q: `Same posterior:${postTbl(G5, pp)}(b) Posterior mean? Round to 2 decimals.`, ans: mean, tol: .006, h: '', s: [], e: `<b>${f2(mean)}</b>.` }),
      NUM({ q: `Same posterior:${postTbl(G5, pp)}(c) Which grid value minimizes expected absolute loss (the median)?`, ans: med, tol: .001, h: '', s: [], e: `Cumulative reaches 0.5 at <b>${med}</b>.` })] }; },
  purple: () => { const p = pick([.6, .7]), N = 3, ps = [0, 1, 2, 3].map(w => dbin(w, N, p));
    return { ref: 'Inspired by the dummy-data section', parts: [
      NUM({ q: `Three tosses, p = ${p}.<br><br>(a) Pr(W = 0)? Round to 3 decimals.`, ans: ps[0], tol: .0015, h: '', s: [], e: `${fr(1 - p, 2)}³ = <b>${f3(ps[0])}</b>.` }),
      NUM({ q: `Three tosses, p = ${p}.<br><br>(b) Pr(W = 2)? Round to 3 decimals.`, ans: ps[2], tol: .0015, h: '', s: [], e: `3 × ${p}² × ${fr(1 - p, 2)} = <b>${f3(ps[2])}</b>.` }),
      NUM({ q: `Three tosses, p = ${p}.<br><br>(c) If you simulate 10,000 sets of three tosses, about how many will have W = 3? (Round to the nearest whole number.)`, ans: Math.round(1e4 * ps[3]), rel: .01, h: '', s: [], e: `10,000 × ${f3(ps[3])} ≈ <b>${Math.round(1e4 * ps[3])}</b>.` })] }; },
  brown: () => { const W = rint(3, 5), N = 6, k = G3.map(p => kern(W, N, p)), post = k.map(v => v / sum(k)), pred = w => sum(post.map((v, i) => v * dbin(w, 3, G3[i]))), w2 = rint(1, 3), s = randTosses(10);
    return { ref: 'Inspired by practice problems 3M3–3M4 and 3H3–3H5', parts: [
      MC({ q: `Grid p ∈ {0.25, 0.5, 0.75}, flat prior, ${W} W in ${N} tosses. Posterior: ${post.map(f3).join(', ')}.<br><br>(a) Which calculation gives the posterior predictive probability of exactly ${w2} W in the next 3 tosses?`, a: c3_pp(post.map(f3), w2, 3), x: [c3_pp(['0.333', '0.333', '0.333'], w2, 3), c3_pp(post.map(f3), 3 - w2, 3), `(${c3_pp(post.map(f3), w2, 3)}) / 3`], h: '', e: `<b>${c3_pp(post.map(f3), w2, 3)}</b> = ${f3(pred(w2))}. Weight each p’s binomial probability by its posterior; the weights already sum to 1.` }),
      NUM({ q: `Observed tosses: ${s.join(' ')}.<br><br>(b) Longest run of identical results?`, ans: runLen(s), h: '', s: [], e: `<b>${runLen(s)}</b>.` }),
      NUM({ q: `Same tosses: ${s.join(' ')}.<br><br>(c) Number of switches between W and L?`, ans: switches(s), h: '', s: [], e: `<b>${switches(s)}</b>. Compare such statistics with simulated data to test independence.` })] }; },
};

// ---------- lessons ----------
const CH3_LESSONS = {
white: `
${kt([['Base rate', 'How common the condition is', 'Pr(condition)'], ['Sensitivity (power)', 'Positives among those with the condition', 'Pr(+ | condition)'], ['False positive rate', 'Positives among those without it', 'Pr(+ | no condition)'], ['Posterior', 'Chance of the condition after a positive', 'sens × base / Pr(+)']])}
<p style="margin-top:10px">Condition in 0.1% of people, test catches 95%, false positives 1%. Out of 100,000:</p>
<div class="eq">95 true positives vs 999 false positives → 95 / 1,094 = <b>0.087</b></div>
<p>Counting people instead of multiplying probabilities is the same idea as counting posterior samples.</p>`,
yellow: `
${kt([['Posterior sample', 'One value of p drawn with probability equal to its posterior', 'sample(p_grid, prob = posterior, …)'], ['Simulation variance', 'Noise from using a finite number of samples', 'shrinks as samples grow'], ['Estimate from samples', 'Share of samples meeting a condition', 'mean(samples < 0.5)']])}
<ul style="margin-top:10px"><li>Samples turn integrals into counting.</li><li>More samples → closer to the exact posterior. More <i>data</i> → a narrower posterior.</li><li>MCMC gives you samples, so this skill is needed later anyway.</li></ul>`,
orange: `
${kt([['Defined boundaries', 'You choose the edges, the answer is a probability', 'grid: sum(posterior[p_grid < 0.5]) · samples: mean(samples < 0.5)']])}
${shadePlot(curveOf(6, 3), 0, .5, { w: 240, h: 110 })}
<p>6 W in 9 tosses: about 17% of the posterior lies below 0.5. Between 0.5 and 0.75: about 60%.</p>`,
green: `
${kt([['Percentile interval (PI)', 'Equal mass in each tail', 'quantile(samples, c(0.1, 0.9)) for 80%'], ['HPDI', 'Narrowest interval with the chosen mass', 'HPDI(samples, prob = 0.8)'], ['Compatibility interval', 'Range of p compatible with model and data', 'a small-world statement']])}
${panels([['50% PI', shadePlot(curveOf(3, 0), .707, .93, { w: 140, h: 90 })], ['50% HPDI', shadePlot(curveOf(3, 0), .84, 1, { w: 140, h: 90 })]])}
<p>3 W in 3 tosses: the PI excludes p = 1, the most probable value. For symmetric posteriors the two are almost the same. There is nothing special about 95%.</p>`,
blue: `
${kt([['Mode (MAP)', 'Highest posterior', 'p_grid[which.max(posterior)]'], ['Median', 'Half the mass on each side', 'minimizes expected |d − p|'], ['Mean', 'Posterior-weighted average', 'minimizes expected (d − p)²'], ['Expected loss', 'Average loss of decision d over the posterior', 'Σ posterior(p) × loss(d, p)']])}
<p style="margin-top:10px">3 W in 3 tosses: mode 1.00, median 0.84, mean 0.80. Which to report depends on the loss. Often the whole posterior is the best summary.</p>`,
purple: `
${kt([['Dummy data', 'Observations simulated from the model', 'rbinom(n, size, prob)'], ['Sampling distribution', 'Distribution of possible observations for a fixed p', 'dbinom(0:N, N, p)']])}
<div class="eq" style="margin-top:10px">dbinom(0:2, size = 2, prob = 0.7) = 0.09, 0.42, 0.49</div>
<p>Uses: understand the prior, check the model, validate software, plan research (power), forecast.</p>`,
brown: `
${kt([['Posterior predictive', 'Predictions averaged over the posterior of p', 'rbinom(1e4, size = 9, prob = samples)'], ['Model check', 'Compare simulated and observed data', 'counts, longest run, switches'], ['Longest run', 'Longest streak of identical results', 'max(rle(x)$lengths)'], ['Switches', 'Changes between W and L', 'sum(diff(x) != 0)']])}
<p style="margin-top:10px">If the real data switch far more often than simulated data, tosses are probably not independent. Whether that matters depends on the purpose.</p>`,
black: `<p>The grading mixes every belt of this module, with and without R.</p><ul><li>10 questions at Level 2 and 3.</li><li>No hints.</li><li>8 correct earns the black belt, and every belt you have not earned yet.</li></ul>`,
};

const CH3_BELTS = [
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#C9CDCB', section: '3.0 Counts instead of probabilities', skill: 'Base rates and natural frequencies', blurb: 'Why a positive test is often wrong.', gens: m3White, rgens: m3rWhite, boss: BOSS3.white, rnote: ['pr_pos <- 0.95 * 0.001 + 0.01 * (1 - 0.001)', '0.95 * 0.001 / pr_pos   # 0.087'] },
  { id: 'yellow', name: 'Yellow', color: '#F5C842', edge: '#C99A12', section: '3.1 Sampling from a grid posterior', skill: 'Drawing posterior samples', blurb: 'Integrals become counting.', gens: m3Yellow, rgens: m3rYellow, boss: BOSS3.yellow, rnote: ['p_grid <- seq(0, 1, length.out = 1000)', 'posterior <- dbinom(6, 9, p_grid); posterior <- posterior / sum(posterior)', 'samples <- sample(p_grid, prob = posterior, size = 1e4, replace = TRUE)'] },
  { id: 'orange', name: 'Orange', color: '#F28C38', edge: '#C2620F', section: '3.2 Summarizing the posterior', skill: 'Intervals of defined boundaries', blurb: 'How much probability lies here?', gens: m3Orange, rgens: m3rOrange, boss: BOSS3.orange, rnote: ['sum(posterior[p_grid < 0.5])         # grid', 'mean(samples < 0.5)                  # samples', 'mean(samples > 0.5 & samples < 0.75)'] },
  { id: 'green', name: 'Green', color: '#2E9E61', edge: '#1F7A4D', section: '3.2 Summarizing the posterior', skill: 'Intervals of defined mass', blurb: 'Percentile intervals and HPDI.', gens: m3Green, rgens: m3rGreen, boss: BOSS3.green, rnote: ['quantile(samples, 0.8)', 'quantile(samples, c(0.1, 0.9))', 'PI(samples, prob = 0.5); HPDI(samples, prob = 0.5)'] },
  { id: 'blue', name: 'Blue', color: '#3B82F6', edge: '#2563C9', section: '3.2 Summarizing the posterior', skill: 'Point estimates and loss functions', blurb: 'Mode, median, mean, and why.', gens: m3Blue, rgens: m3rBlue, boss: BOSS3.blue, rnote: ['p_grid[which.max(posterior)]   # MAP', 'mean(samples); median(samples)', 'loss <- sapply(p_grid, function(d) sum(posterior * abs(d - p_grid)))', 'p_grid[which.min(loss)]'] },
  { id: 'purple', name: 'Purple', color: '#8B5CF6', edge: '#6B3FD6', section: '3.3 Simulating predictions', skill: 'Simulating observations', blurb: 'Dummy data from the model.', gens: m3Purple, rgens: m3rPurple, boss: BOSS3.purple, rnote: ['dbinom(0:2, size = 2, prob = 0.7)', 'dummy_w <- rbinom(1e5, size = 2, prob = 0.7)', 'table(dummy_w) / 1e5'] },
  { id: 'brown', name: 'Brown', color: '#8A5A34', edge: '#64401F', section: '3.3 Simulating predictions', skill: 'Posterior predictive checks', blurb: 'Can the model reproduce the data?', gens: m3Brown, rgens: m3rBrown, boss: BOSS3.brown, rnote: ['w <- rbinom(1e4, size = 9, prob = samples)', 'max(rle(x)$lengths)   # longest run', 'sum(diff(x) != 0)     # switches'] },
  { id: 'black', name: 'Black', color: '#1C1F24', edge: '#000000', section: 'Module exam', skill: 'Grading', blurb: '10 mixed questions. Pass with 8.', gens: [], rgens: [], exam: true },
];

// ---------- Module 3 · context exercises (sports betting, business, pricing) ----------
const x3Odds = [1.8, 2.2, 2.5, 2.8];
const x3Mean = s => sum(s) / s.length;

addCtx(CH3_BELTS, 'white', [
  { d: 1, f: () => { const N = 1000; let br, se, fp, tp, fpN; do { br = pick([.1, .15, .2]); se = pick([.7, .8, .9]); fp = pick([.1, .15, .2]); tp = Math.round(N * br * se); fpN = Math.round(N * (1 - br) * fp); } while (Math.abs(tp - fpN) < 20); const a = tp / (tp + fpN), A = a > .5 ? 'More than half' : 'Less than half';
    return MC({ q: `Out of ${N} matches, ${pc(br)} end in an upset. A model flags ${pc(se)} of the upsets and also flags ${pc(fp)} of the other matches. Among flagged matches, what share are real upsets?`, a: A, x: ['More than half', 'Less than half', `Close to ${pc(se)} of them`].filter(z => z !== A),
      h: 'Turn the rates into counts out of 1,000 matches.', s: [`Flagged upsets: ${Math.round(N * br)} × ${se} = ${tp}.`, `Flagged by mistake: ${Math.round(N * (1 - br))} × ${fp} = ${fpN}.`],
      e: `<b>${A}</b>: ${tp} real upsets vs ${fpN} false flags, a share of ${f2(a)}. The ${pc(se)} hit rate is Pr(flag | upset), not Pr(upset | flag).` }); } },
  { d: 2, f: () => { const N = 1000, br = pick([.04, .05, .08]), se = pick([.8, .9]), fp = pick([.1, .2]), fpN = Math.round(N * (1 - br) * fp);
    return NUM({ q: `${pc(br)} of ${N} subscribers will churn next month. A churn alert catches ${pc(se)} of churners and fires for ${pc(fp)} of loyal subscribers. How many alerts go to loyal subscribers?`, ans: fpN,
      h: 'Count the loyal subscribers first.', s: [`Loyal: ${N} × (1 − ${br}) = ${fr(N * (1 - br), 1)}.`, `× ${fp}.`], e: `<b>${fpN}</b> false alarms, against ${fr(N * br * se, 1)} true ones.` }); } },
], []);

addCtx(CH3_BELTS, 'yellow', [
  { d: 1, f: () => { const W = rint(9, 13), N = 20, o = pick(x3Odds), s = drawSamples(W, N, 20), t = implied(o), c = s.filter(v => v > t).length;
    return NUM({ q: `A team won ${W} of ${N} matches. Here are 20 posterior samples of its win probability. The bookmaker offers decimal odds of ${o} (implied probability 1 / ${o} = ${f3(t)}). How many samples lie above ${f3(t)}?`, v: sampVec(s), ans: c,
      h: 'Count the samples strictly above the implied probability.', s: [`Above ${f3(t)}: ${s.filter(v => v > t).map(v => fx(v, 2)).join(', ') || 'none'}.`], e: `<b>${c}</b> of 20: Pr(p > implied) ≈ ${f2(c / 20)}.` }); } },
  { d: 2, f: () => { const s = drawSamples(rint(3, 6), 10, 10), pr = pick([29, 49, 59]);
    return MC({ q: `Ten posterior samples of the share of trial users who upgrade to a R$ ${pr} plan. You multiply each sample by R$ ${pr} to get ten samples of revenue per trial user. How does the mean of these revenue samples compare with R$ ${pr} × (mean of the original samples)?`, v: sampVec(s), a: 'They are exactly equal', x: ['The revenue mean is larger', 'The revenue mean is smaller', 'It depends on the spread'],
      h: 'Multiplying every sample by the same price is a linear transformation.', s: ['The mean of c × x equals c × (mean of x) for any constant c.'], e: `<b>They are exactly equal</b>: both give R$ ${fx(pr * x3Mean(s), 1)} here. The revenue samples still matter, since their spread is the uncertainty about revenue. Only a nonlinear transformation would make the two differ.` }); } },
], []);

addCtx(CH3_BELTS, 'orange', [
  cq(1, 'The posterior for a striker’s penalty conversion gives Pr(p > 0.8 | data) = 0.30. What does this mean?', 'Given model and data, there is a 30% chance his rate exceeds 0.8',
    ['He will score 30% of his next penalties above the 0.8 level', 'In 30% of repeated samples his observed rate would exceed the 0.8 mark', 'His conversion rate is 0.8 with 30% margin of error'],
    'It is a statement about the unknown parameter.', 'An interval of defined boundaries: the posterior mass above 0.8. It is a probability about p itself, conditional on the model and the data.'),
  { d: 2, f: () => { const W = rint(4, 7), N = 10, post = gridPost(W, N), a = sum(post.filter((v, i) => G11[i] > .5));
    return NUM({ q: `A team won ${W} of ${N} matches; flat prior. The bookmaker prices it as a coin flip (50%). From the grid posterior below, what is Pr(p > 0.5)? Round to 2 decimals.`, v: postTbl(G11, post, G11.map((g, i) => g > .5 ? i : -1).filter(i => i >= 0)), ans: a, tol: .006,
      h: 'Add the posterior values for p = 0.6, 0.7, 0.8, 0.9 and 1.0.', s: [`${post.slice(6).map(v => fx(v, 3)).join(' + ')}.`], e: `<b>${f2(a)}</b>: the posterior probability that the team is better than the market thinks.` }); } },
], []);

addCtx(CH3_BELTS, 'green', [
  cq(1, 'An 89% credible interval for a striker’s conversion rate is [0.62, 0.81]. Which statement is correct?', 'Given the model and data, p lies in it with probability 0.89',
    ['89% of intervals built this way would contain the true p', 'He scores between 62% and 81% of penalties in 89% of seasons', 'The true p is 0.715, with an error of 0.095 either way'],
    'Credible (Bayesian) vs confidence (frequentist).', 'A credible interval is a probability statement about p given the data. The “89% of intervals” reading describes a confidence interval procedure.'),
  { d: 3, f: () => { const al = pick([2, 3]), be = 1, n = pick([10, 15, 20]), lam = pick([2.6, 3, 3.2]), Sy = Math.round(lam * n), a = al + Sy, b = be + n, k = pick([4, 9]), r = Math.sqrt(k), O = [r, k, k * r, k * k].map(v => `About 1/${v} of the current sd`), A = O[0];
    return MC({ q: `An NHL team scored ${Sy} goals in ${n} games. Prior: rate ~ Gamma(${al}, ${be}); the posterior is Gamma(${a}, ${b}), with mean = shape / rate and sd = (square root of shape) / rate. If the team keeps scoring at the same pace for ${k} times as many games, what happens to the posterior sd of its scoring rate?`, a: A, x: O.slice(1),
      h: `With ${k} times the games, the shape and the rate both grow about ${k} times.`, s: [`sd ≈ (square root of ${k} × shape) / (${k} × rate). The square root of ${k} is ${r}.`], e: `<b>${A}.</b> The numerator grows ${r} times and the denominator ${k} times, so the sd shrinks by a factor of ${r}: uncertainty falls with the square root of the amount of data, not in proportion to it.` }); } },
], []);

addCtx(CH3_BELTS, 'blue', [
  { d: 2, f: () => { const co = pick([4, 6, 10]), cu = pick([12, 15, 20, 30]), q = cu / (cu + co);
    return NUM({ q: `You choose how many units to stock from the posterior predictive of demand. Each unsold unit costs R$ ${co}; each missed sale costs R$ ${cu} in margin. Which quantile of the demand distribution minimizes expected loss? Round to 2 decimals.`, ans: q, tol: .006,
      h: 'Asymmetric linear loss: stock at the quantile c<sub>u</sub> / (c<sub>u</sub> + c<sub>o</sub>).', s: [`${cu} / (${cu} + ${co}).`], e: `<b>${f2(q)}</b>. c<sub>u</sub> = cost of a missed sale, c<sub>o</sub> = cost of an unsold unit. With equal costs it would be the median (0.5).` }); } },
  { d: 1, f: () => { const N = pick([10, 12, 16]), W = rint(3, N - 3), m = (W + 1) / (N + 2);
    return NUM({ q: `A team won ${W} of ${N} matches. With a flat Beta(1, 1) prior, the posterior is Beta(1 + ${W}, 1 + ${N - W}). What is the posterior mean of its win probability? Round to 3 decimals.`, ans: m, tol: .0006,
      h: 'Beta(a, b) has mean a / (a + b).', s: [`a = ${W + 1}, b = ${N - W + 1}.`, `${W + 1} / ${N + 2}.`], e: `<b>${f3(m)}</b>, slightly closer to 0.5 than ${W}/${N} = ${f3(W / N)}.` }); } },
], []);

addCtx(CH3_BELTS, 'purple', [
  { d: 1, f: () => { const l = pick([2.6, 2.8, 3.2, 3.4]), k = rint(1, 3), g = n => `Exactly ${n} goal${n === 1 ? '' : 's'}`, A = l > k + 1 ? g(k + 1) : g(k);
    return MC({ q: `An NHL team’s goals per game follow a Poisson with rate λ = ${l}. Which is more likely in its next game: exactly ${k} or exactly ${k + 1} goals?`, a: A, x: [g(k), g(k + 1), 'Both equally likely'].filter(z => z !== A),
      h: 'For a Poisson, Pr(k + 1) / Pr(k) = λ / (k + 1), with λ = expected goals per game.', s: [`${l} / ${k + 1}: above or below 1?`], e: `<b>${A}.</b> Pr(${k + 1}) / Pr(${k}) = ${l} / ${k + 1} ${l > k + 1 ? '>' : '<'} 1. The Poisson rises while k + 1 < λ and falls after, so its peak is at the whole part of λ.` }); } },
  { d: 2, f: () => { const lh = pick([1.2, 1.5, 1.8]), la = pick([0.9, 1.1, 1.3]), a = (1 - Math.exp(-lh)) * (1 - Math.exp(-la)), E = l => `e<sup>−${l}</sup>`, C = `(1 − ${E(lh)}) × (1 − ${E(la)})`;
    return MC({ q: `Football match: home goals ~ Poisson(${lh}), away goals ~ Poisson(${la}), independent. Which calculation gives the probability that <b>both teams score</b>?`, a: C, x: [`1 − ${E(lh)} × ${E(la)}`, `(1 − ${E(lh)}) + (1 − ${E(la)})`, `1 − ${E(lh)} − ${E(la)}`],
      h: 'Pr(a team scores) = 1 − Pr(0 goals) = 1 − e<sup>−λ</sup>, with λ = its expected goals.', s: ['Both events must happen, and the teams are independent.'], e: `<b>${C}</b> ≈ ${f2(a)}. 1 − ${E(lh)} × ${E(la)} is the chance of at least one goal in the match, and adding the two terms double-counts. A fair price for this market is 1 / ${f2(a)} = ${f2(1 / a)}.` }); } },
], []);

addCtx(CH3_BELTS, 'brown', [
  cq(1, 'You predict next season’s wins by plugging the posterior mean of p into a binomial. Compared with the full posterior predictive, this prediction is…', 'Too narrow: it ignores the uncertainty about p',
    ['Too wide: it counts the game-to-game randomness twice', 'Identical, since the means are equal', 'Biased toward 0.5 by the flat prior'],
    'Two sources of uncertainty: process and parameter.', 'Process uncertainty (game-to-game luck) is in the binomial; parameter uncertainty (what p is) comes from the posterior. Fixing p drops the second.'),
  { d: 2, f: () => { const a = rint(10, 14), b = rint(6, 10), n = pick([17, 20]), m = pick([2, 3]), first = Math.random() < .5, A = first ? 'Team A' : 'Team B', small = `Beta(${a}, ${b})`, big = `Beta(${m * a}, ${m * b})`;
    return MC({ q: `Two teams have posterior win probabilities Team A: ${first ? small : big} and Team B: ${first ? big : small}. Both have mean ${f3(a / (a + b))}, so both expect the same number of wins in the next ${n} games. Whose posterior predictive distribution of wins is wider?`, a: A, x: [first ? 'Team B' : 'Team A', 'Both equally wide'],
      h: 'The predictive combines game-to-game luck with the uncertainty about p.', s: [`${big} carries ${m} times as much information as ${small}, so it is narrower.`], e: `<b>${A}</b>, the one with ${small}. Game-to-game luck is the same for both (same p on average, same ${n} games), but the extra uncertainty about p spreads the predicted wins. Expected wins are ${n} × ${f3(a / (a + b))} ≈ ${fx(n * a / (a + b), 1)} for both.` }); } },
], []);

// ---------- Module 3 · business exercises (elasticity, forecasting, pricing decisions) ----------
const Y3EPS = [-1.5, -2, -2.5, -3, -4];
const y3pstar = (c, e) => c * e / (1 + e);   // profit-maximizing price for constant elasticity e < -1, unit cost c
const y3draws = (n, lo, hi, d = 1) => Array.from({ length: n }, () => rint(lo, hi) / d);

addCtx(CH3_BELTS, 'white', [
  { d: 1, f: () => { const n = 200; let br, se, fp, tp, fa; do { br = pick([.1, .15, .2]); se = pick([.7, .8, .9]); fp = pick([.1, .15, .2]); tp = n * br * se; fa = n * (1 - br) * fp; } while (Math.abs(tp - fa) < 4); const a = tp / (tp + fa), O = ['More true alerts than false alerts', 'More false alerts than true alerts', 'About as many true as false alerts'], A = O[tp > fa ? 0 : 1];
    return MC({ q: `Over ${n} weeks, ${pc(br)} had a real demand surge. A forecasting alert fires in ${pc(se)} of surge weeks and in ${pc(fp)} of normal weeks. Among the weeks with an alert, which is true?`, a: A, x: O.filter(z => z !== A),
      h: 'Count weeks: true alerts = surges × hit rate; false alerts = normal weeks × false-alarm rate.', s: [`True alerts: ${n * br} × ${se} = ${fr(tp, 1)}.`, `False alerts: ${fr(n * (1 - br), 1)} × ${fp} = ${fr(fa, 1)}.`], e: `<b>${A}</b>: ${fr(tp, 1)} vs ${fr(fa, 1)}, so Pr(surge | alert) = ${f2(a)}.` }); } },
  { d: 3, f: () => { const br = pick([.2, .25, .3]), se = pick([.7, .8]), fp = pick([.1, .15]), p1 = br * se / (br * se + (1 - br) * fp), a = p1 * se / (p1 * se + (1 - p1) * fp), nb = fr(1 - br, 2), F = (x, y) => `${br} × ${x} / (${br} × ${x} + ${nb} × ${y})`, C = F(`${se}²`, `${fp}²`);
    return MC({ q: `${pc(br)} of SKUs are truly elastic (ε < −2). A price test flags ${pc(se)} of elastic SKUs and ${pc(fp)} of the others. A SKU is flagged by two independent tests. Which calculation gives the probability that it is truly elastic?`, a: C, x: [F(`${se}²`, fp), F(se, fp), F(`2 × ${se}`, `2 × ${fp}`)],
      h: 'Independent tests: the chance of two flags is the product of the two flag rates, within each group.', s: [`An elastic SKU gets two flags with probability ${se} × ${se}; an inelastic one with ${fp} × ${fp}.`], e: `<b>${C}</b> = ${f2(a)}. It equals updating twice: ${f2(p1)} after one flag, then ${f2(a)} after the second. Doubling both rates cancels out and gives the one-flag answer.` }); } },
], []);

addCtx(CH3_BELTS, 'yellow', [
  { d: 1, f: () => { const v = y3draws(10, 120, 300, -100), k = v.filter(x => x < -2).length;
    return NUM({ q: `Ten posterior draws of a SKU’s price elasticity: ${v.join(', ')}. A 15% discount pays off only if ε < −2. What share of the draws supports the discount?`, ans: k / 10, tol: .001, fa: fr(k / 10, 1),
      h: 'Count the draws below −2 and divide by 10.', s: [`${k} draws below −2.`], e: `<b>${fr(k / 10, 1)}</b>: the posterior probability that the discount pays off.` }); } },
  { d: 3, f: () => { const c = pick([8, 10, 12, 20]), e = shuffle(Y3EPS).slice(0, 4), ps = e.map(x => y3pstar(c, x)), m = sum(ps) / 4, me = sum(e) / 4, pm = y3pstar(c, me), A = 'Mean of p* across the draws';
    return MC({ q: `Four posterior draws of elasticity: ${e.join(', ')}. Unit cost is R$ ${c}. For each draw the profit-maximizing price is p* = c·ε / (1 + ε). Compare the mean of p* over the four draws with p* computed at the mean elasticity, ${fr(me, 3)}. Which is larger?`, a: A, x: ['p* at the mean elasticity', 'Both are exactly equal', 'It depends on the unit cost c'],
      h: 'p* = c·ε/(1 + ε) is not a straight line in ε: it explodes as ε approaches −1.', s: ['Try two draws: ε = −1.5 gives p* = 3c and ε = −4 gives p* = 4c/3. Their mean ε = −2.75 gives p* ≈ 1.6c, below the 2.2c average.'], e: `<b>${A}</b>: R$ ${f2(m)} vs R$ ${f2(pm)}. p* is convex in ε, so draws near −1 pull the average up (Jensen’s inequality). Plugging in a point estimate hides that.` }); } },
], []);

addCtx(CH3_BELTS, 'orange', [
  { d: 1, f: () => { const g = [-3, -2.5, -2, -1.5, -1, -0.5], w = g.map(() => rint(1, 6)), s = w.map(x => x / sum(w)), a = sum(s.filter((_, i) => g[i] < -1));
    return NUM({ q: `Grid posterior for elasticity ε at ${g.join(', ')} with probabilities ${s.map(x => fr(x, 3)).join(', ')}. A price cut raises revenue only if ε < −1. What is Pr(ε < −1)? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Revenue = P × Q rises after a cut when |%ΔQ| > |%ΔP|, i.e. ε < −1. Add the mass below −1.', s: [`Grid points below −1: ${g.filter(x => x < -1).join(', ')}.`], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const b = [rint(5, 15), rint(15, 30), rint(25, 40)], o = 100 - sum(b) > 0 ? 100 - sum(b) : 5, bins = [...b, o], tot = sum(bins), a = (bins[1] + bins[2]) / tot;
    return NUM({ q: `10,000 posterior predictive draws of next month’s demand, binned: below 900: ${bins[0] * 100}, 900–1,000: ${bins[1] * 100}, 1,000–1,100: ${bins[2] * 100}, above 1,100: ${bins[3] * 100}. What is Pr(900 ≤ demand < 1,100)? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Add the two middle bins and divide by the total.', s: [`(${bins[1] * 100} + ${bins[2] * 100}) / ${tot * 100}.`], e: `<b>${f2(a)}</b>.` }); } },
], []);

addCtx(CH3_BELTS, 'green', [
  cq(2, 'Weekly demand for a slow-moving SKU is skewed, with its most likely value at 0 units. Which 90% interval best shows the most plausible demand values?', 'The highest posterior density interval',
    ['The central 5%–95% percentile interval of all draws', 'The mean plus or minus 1.645 sd', 'The range of the observed weekly sales'],
    'With a mode at 0, a central interval can exclude the most likely value.', 'The HPDI is the narrowest interval holding 90% of the mass, so it starts at 0. The percentile interval cuts 5% from each tail and can leave out 0.'),
  { d: 3, f: () => { const lo = -rint(25, 32) / 10, hi = -rint(10, 16) / 10, cut = pick([5, 10, 15]);
    return NUM({ q: `The 90% interval for a SKU’s elasticity is [${lo}, ${hi}]. You cut the price ${cut}%. Using %ΔQ ≈ ε × %ΔP, what is the <b>upper</b> end of the 90% interval for the % change in quantity? Round to 1 decimal.`, ans: lo * -cut, tol: .06, fa: f1e(lo * -cut),
      h: '%ΔQ ≈ ε × %ΔP, with %ΔP = −' + cut + '. The most negative ε gives the largest increase.', s: [`${lo} × (−${cut}) = ${fr(lo * -cut, 1)}.`, `${hi} × (−${cut}) = ${fr(hi * -cut, 1)}.`], e: `<b>${f1e(lo * -cut)}%</b>. The interval for %ΔQ is [${f1e(hi * -cut)}%, ${f1e(lo * -cut)}%]: a monotone transform maps the interval ends.` }); } },
], []);

addCtx(CH3_BELTS, 'blue', [
  cq(1, 'The cost of a demand-forecast error is proportional to its absolute size. Which point forecast minimizes the expected cost?', 'The median of the posterior predictive',
    ['The mean of the posterior predictive', 'The mode of the posterior predictive', 'The 90th percentile of the posterior predictive'],
    'Absolute loss → median; squared loss → mean.', 'Under absolute loss the median minimizes the expected cost. Asymmetric costs (stockout vs leftover) move you to another quantile.'),
  { d: 3, f: () => { const c = 6, q0 = 100, pr = pick([[.3, .5, .2], [.2, .5, .3], [.25, .5, .25]]), E = [-1, -2, -3], P2 = pick([11, 12]), eq = sum(E.map((e, i) => q0 * Math.pow(P2 / 10, e) * pr[i])), prof = (P2 - c) * eq, A = 'Average each price’s profit over the three elasticities';
    return MC({ q: `At R$ 10 you sell ${q0} units; unit cost is R$ ${c}. Your posterior gives elasticity −1, −2 or −3 with probabilities ${pr.join(', ')}. With constant elasticity, raising the price to R$ ${P2} increases profit if ε = −1 and lowers it if ε = −3. How should you decide whether to raise the price?`, a: A, x: ['Use the profit at the most likely elasticity, −2', 'Use the profit at the posterior mean elasticity', 'Pick the price that does best in the worst-case elasticity'],
      h: 'Profit depends on the unknown ε; the posterior says how much weight each value deserves.', s: ['Expected profit at a price = Σ Pr(ε) × profit(ε). Compute it for both prices, then compare.'], e: `<b>${A}</b>, weighting by ${pr.join(', ')}, then pick the price with the higher expected profit: here R$ ${Math.round(prof)} at R$ ${P2} vs R$ ${(10 - c) * q0} at R$ 10. Profit is not linear in ε, so plugging in one ε (mode or mean) can pick the wrong price, and worst-case thinking ignores the probabilities.` }); } },
], []);

addCtx(CH3_BELTS, 'purple', [
  { d: 1, f: () => { const l = pick([.5, .8, 1.2, 1.5]), E = `e<sup>−${l}</sup>`;
    return MC({ q: `An intermittent SKU sells a Poisson number of units per day with mean ${l}. Which expression gives the probability of zero sales tomorrow?`, a: E, x: [`1 − ${E}`, `${l} × ${E}`],
      h: 'Poisson: Pr(k) = e<sup>−λ</sup> λ<sup>k</sup> / k!, with λ = mean daily sales and k = units sold.', s: ['Set k = 0: λ<sup>0</sup> = 1 and 0! = 1.'], e: `<b>${E}</b> ≈ ${f3(Math.exp(-l))}. 1 − ${E} is the chance of at least one sale, and ${l} × ${E} the chance of exactly one.` }); } },
  { d: 3, f: () => { let pa, pb, da, db, ra, rb; do { pa = pick([50, 60]); pb = pick([70, 80]); da = pick([.1, .12, .14]); db = pick([.07, .08, .09, .1]); ra = pa * da; rb = pb * db; } while (Math.abs(ra - rb) < .05); const w = ra > rb ? `R$ ${pa}` : `R$ ${pb}`;
    return MC({ q: `Thompson sampling between two prices. One draw from each conversion posterior: R$ ${pa} → ${da}, R$ ${pb} → ${db}. Ranking by sampled revenue per visitor, which price is shown to the next visitor?`, a: w, x: [ra > rb ? `R$ ${pb}` : `R$ ${pa}`, 'Both, split 50/50'],
      h: 'Revenue per visitor = price × sampled conversion.', s: [`R$ ${pa}: ${fr(ra, 2)}. R$ ${pb}: ${fr(rb, 2)}.`], e: `${w}. Thompson sampling shows the price whose <i>sampled</i> value wins, so uncertain prices still get explored.` }); } },
], []);

addCtx(CH3_BELTS, 'brown', [
  cq(3, 'A Poisson model with mean 3 units/day predicts zero sales on 5% of days. In the data, 30% of days have zero sales. What does this posterior predictive check suggest?', 'Extra zeros, e.g. stockouts or days off display',
    ['The mean of 3 units per day is far too low for this SKU', 'The posterior is too narrow to compare', 'Zero-sale days should be deleted first'],
    'Is the problem the mean or the zeros?', 'The model cannot produce that many zeros. Stockouts censor demand; a zero-inflated or censored model is needed, not a different mean.'),
  { d: 1, f: () => { const m = rint(30, 60), r = pick([2, 3, 4, 5]), v = m * r;
    return NUM({ q: `A Poisson forecast of weekly sales implies variance = mean. Observed weekly sales have mean ${m} and variance ${v}. What is the variance-to-mean ratio?`, ans: r,
      h: 'Divide the observed variance by the mean.', s: [`${v} / ${m}.`], e: `<b>${r}</b>: overdispersion. Prediction intervals from the Poisson model will be too narrow; a negative binomial fits better.` }); } },
], []);


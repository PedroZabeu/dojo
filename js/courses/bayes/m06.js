// ================= Module 6 · Confounding and Causal DAGs =================
// running examples: selection on two scores, collinear predictors, promo → traffic → sales,
// season → price → demand, plus the classic legs, plants, marriage and grandparent DAGs
const rn6 = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
// small DAG: n = {id: [x, y]}, e = [[from, to]], c = conditioned (boxed), u = unobserved (dashed)
function dag6(o) {
  const W = o.w || 240, H = o.h || 130, r = 14, N = o.n, c = o.c || [], u = o.u || [];
  const edges = o.e.map(([a, b]) => {
    const [x1, y1] = N[a], [x2, y2] = N[b], L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    const tx = x2 - ux * (r + 1), ty = y2 - uy * (r + 1), bx = tx - ux * 8, by = ty - uy * 8, nx = -uy * 4, ny = ux * 4;
    const dash = u.includes(a) ? ' stroke-dasharray="4 3"' : '';
    return `<line x1="${fx(x1 + ux * r, 1)}" y1="${fx(y1 + uy * r, 1)}" x2="${fx(bx, 1)}" y2="${fx(by, 1)}" stroke="var(--ink)" stroke-width="1.4"${dash}/><polygon points="${fx(tx, 1)},${fx(ty, 1)} ${fx(bx + nx, 1)},${fx(by + ny, 1)} ${fx(bx - nx, 1)},${fx(by - ny, 1)}" fill="var(--ink)"/>`;
  }).join('');
  const nodes = Object.entries(N).map(([k, [x, y]]) => {
    const st = `fill="var(--bg)" stroke="${u.includes(k) ? 'var(--muted)' : 'var(--ink)'}" stroke-width="1.4"${u.includes(k) ? ' stroke-dasharray="3 3"' : ''}`;
    const shape = c.includes(k) ? `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" rx="3" ${st}/>` : `<circle cx="${x}" cy="${y}" r="${r}" ${st}/>`;
    return `${shape}<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="${k.length > 1 ? 10 : 12}" font-weight="600" fill="${u.includes(k) ? 'var(--muted)' : 'var(--ink)'}">${k}</text>`;
  }).join('');
  return `<svg class="plot" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="${o.label || 'causal diagram'}">${edges}${nodes}</svg>`;
}
const DAGS6 = {
  fork: { n: { X: [40, 95], Z: [120, 30], Y: [200, 95] }, e: [['Z', 'X'], ['Z', 'Y']], label: 'fork' },
  chain: { n: { X: [40, 65], Z: [120, 65], Y: [200, 65] }, e: [['X', 'Z'], ['Z', 'Y']], label: 'chain' },
  collider: { n: { X: [40, 30], Z: [120, 95], Y: [200, 30] }, e: [['X', 'Z'], ['Y', 'Z']], label: 'collider' },
  descendant: { n: { X: [40, 25], Z: [120, 70], Y: [200, 25], D: [120, 115] }, e: [['X', 'Z'], ['Y', 'Z'], ['Z', 'D']], h: 135, label: 'descendant of a collider' },
  selection: { n: { N: [40, 30], S: [120, 95], T: [200, 30] }, e: [['N', 'S'], ['T', 'S']], c: ['S'], label: 'selection on a common effect' },
  legs: { n: { L: [40, 30], R: [200, 30], H: [120, 100] }, e: [['H', 'L'], ['H', 'R']], label: 'height causes both legs' },
  plant: { n: { H0: [40, 40], H1: [120, 40], F: [200, 40], T: [200, 105] }, e: [['H0', 'H1'], ['F', 'H1'], ['T', 'F']], label: 'treatment, fungus and growth' },
  promo: { n: { T: [40, 65], M: [120, 65], Y: [200, 65] }, e: [['T', 'M'], ['M', 'Y']], label: 'promotion, traffic, sales' },
  marriage: { n: { H: [40, 30], M: [120, 95], A: [200, 30] }, e: [['H', 'M'], ['A', 'M']], label: 'happiness, marriage, age' },
  grand: { n: { G: [40, 30], P: [40, 105], C: [200, 105], U: [200, 30] }, e: [['G', 'P'], ['G', 'C'], ['P', 'C'], ['U', 'P'], ['U', 'C']], u: ['U'], h: 135, label: 'grandparents, parents, children' },
  price: { n: { S: [120, 25], P: [40, 100], D: [200, 100] }, e: [['S', 'P'], ['S', 'D'], ['P', 'D']], label: 'season, price, demand' },
  roads: { n: { A: [120, 20], U: [40, 65], C: [200, 65], B: [120, 95], X: [40, 130], Y: [200, 130] }, e: [['A', 'U'], ['A', 'C'], ['U', 'X'], ['U', 'B'], ['C', 'B'], ['C', 'Y'], ['X', 'Y']], u: ['U'], h: 150, label: 'two backdoor paths' },
  waffle: { n: { S: [40, 25], W: [200, 25], A: [40, 115], M: [120, 70], D: [200, 115] }, e: [['S', 'A'], ['S', 'M'], ['S', 'W'], ['A', 'M'], ['A', 'D'], ['M', 'D'], ['W', 'D']], h: 140, label: 'region, store density, age, marriage, divorce' },
};
const dg = (k, extra = {}) => dag6({ ...DAGS6[k], ...extra });
const LEG6 = {
  selection: 'N = newsworthiness · T = trustworthiness · S = selected (box = conditioned on)',
  plant: 'H0 = initial height · H1 = final height · F = fungus · T = treatment',
  promo: 'T = promotion · M = store traffic (mediator) · Y = sales',
  marriage: 'H = happiness · A = age · M = married',
  grand: 'G = grandparent · P = parent · C = child · U = unobserved neighborhood (dashed)',
  price: 'S = season · P = price · D = demand',
  roads: 'X = exposure · Y = outcome · U = unobserved (dashed) · A, B, C = observed',
  waffle: 'S = South · W = waffle stores per capita · A = median age at marriage · M = marriage rate · D = divorce rate',
};
const leg = k => `<p class="terms">${LEG6[k]}</p>`;
// scatter of two independent scores; the top 10% by the sum are highlighted
function berkPlot() {
  const n = 200, p = Array.from({ length: n }, () => [rn6(), rn6()]), s = p.map(([a, b]) => a + b).sort((a, b) => b - a), cut = s[19];
  const W = 240, H = 150, X = v => fx(20 + (W - 30) * (v + 3) / 6, 1), Y = v => fx(H - 18 - (H - 28) * (v + 3) / 6, 1);
  return `<svg class="plot" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="selection creates a negative correlation">
    <line x1="20" y1="${H - 18}" x2="${W - 10}" y2="${H - 18}" stroke="#C9CDCB"/><line x1="20" y1="10" x2="20" y2="${H - 18}" stroke="#C9CDCB"/>
    ${p.map(([a, b]) => a + b >= cut ? `<circle cx="${X(a)}" cy="${Y(b)}" r="3" fill="var(--green)"/>` : `<circle cx="${X(a)}" cy="${Y(b)}" r="2.4" fill="var(--marble)" fill-opacity=".45"/>`).join('')}
    <text x="${W - 10}" y="${H - 22}" text-anchor="end" class="pt">newsworthiness</text><text x="24" y="18" class="pt">trustworthiness</text></svg>`;
}

const CH6_LESSONS = {
white: `
${kt([['Selection bias', 'The sample keeps a unit only if it passes a filter based on the variables', 'keep if N + T > cutoff'], ['Berkson’s paradox', 'Independent traits become correlated inside the selected group', 'cor(N, T | selected) < 0'], ['Collider', 'A variable caused by both traits', 'N → S ← T'], ['Conditioning', 'Filtering, stratifying or adding to a regression', 'all three count']])}
${panels([['Top 10% by N + T (green)', berkPlot()], ['The causal diagram', dg('selection')]])}
${leg('selection')}
<p>Reviewers fund proposals by the sum of two independent scores. Among the funded ones, the more newsworthy a proposal, the less trustworthy it tends to be: a weak score on one side must be compensated by a strong score on the other. The same filter appears in business: products kept in a catalog because margin <i>or</i> volume is high, candidates hired on overall score.</p>`,
yellow: `
${kt([['Multicollinearity', 'Predictors strongly correlated with each other', 'cor(x<sub>1</sub>, x<sub>2</sub>) ≈ 1'], ['Non-identifiability', 'The data cannot separate the two coefficients', 'only β<sub>1</sub> + β<sub>2</sub> is learned'], ['Posterior correlation', 'β<sub>1</sub> and β<sub>2</sub> trade off in the joint posterior', 'cor(β<sub>1</sub>, β<sub>2</sub>) ≈ −1'], ['Predictions', 'Still good: the sum is precise', 'μ depends on β<sub>1</sub> + β<sub>2</sub>']])}
${panels([['Both legs are caused by height', dg('legs')]])}
<p class="terms">H = height · L = left leg · R = right leg</p>
<div class="eq">Var(β<sub>1</sub> + β<sub>2</sub>) = Var(β<sub>1</sub>) + Var(β<sub>2</sub>) + 2 Cov(β<sub>1</sub>, β<sub>2</sub>)</div>
<p class="terms">β<sub>1</sub>, β<sub>2</sub> = coefficients of the two correlated predictors · Cov = posterior covariance (strongly negative here)</p>
<p>Each leg is about 45% of height, so either leg alone predicts height with slope ≈ 1 / 0.45 = 2.2. With both legs, each coefficient is wide and can even be negative, but their sum stays at ≈ 2.2 with a tight interval. The model answered the question you asked: “what is the value of one leg once I know the other?” Almost nothing.</p>`,
orange: `
${kt([['Treatment', 'The intervention whose effect you want', 'T = anti-fungal soil, promotion'], ['Post-treatment variable', 'Measured after the treatment and caused by it', 'F = fungus, M = traffic'], ['Mediator', 'A variable on the causal path T → M → Y', 'chain'], ['Post-treatment bias', 'Adjusting for a mediator blocks the effect you want to measure', 'β<sub>T</sub> ≈ 0 with M in the model']])}
${panels([['Plant experiment', dg('plant')], ['Promotion', dg('promo')]])}
${leg('plant')}${leg('promo')}
<div class="eq">total effect of T = c + a × b&nbsp;&nbsp;·&nbsp;&nbsp;direct effect (M held fixed) = c</div>
<p class="terms">a = effect of T on M · b = effect of M on Y · c = effect of T on Y not through M</p>
<p>The anti-fungal treatment works <i>by</i> reducing fungus. Once you know whether a plant had fungus, the treatment tells you nothing more about growth, so a model with both shows β<sub>T</sub> ≈ 0. For the total effect, leave post-treatment variables out.</p>`,
green: `
${kt([['Collider bias', 'Conditioning on a common effect opens a path between its causes', 'X → C ← Y, condition on C'], ['Spurious association', 'Association with no causal path behind it', 'age “reduces” happiness'], ['Unobserved confounder', 'An unmeasured common cause', 'U, drawn dashed'], ['Direct effect', 'Effect of X on Y not through a mediator', 'needs the mediator held fixed']])}
${panels([['Marriage is a collider', dg('marriage')], ['An unobserved confounder', dg('grand')]])}
${leg('marriage')}${leg('grand')}
<p><b>Marriage.</b> Happiness and age both raise the chance of being married, but age does not change happiness. Within married people, younger ones tend to be happier (they married early because they are happy); within unmarried people, older ones tend to be less happy. A regression with married as a control finds a negative age effect that does not exist.</p>
<p><b>Grandparents.</b> To get the direct effect of G on C you must hold P fixed. But P is also a collider on G → P ← U → C. Conditioning on P opens that path, and the estimate of G becomes negative even when the true direct effect is zero. Without measuring U, no regression fixes it.</p>`,
blue: `
${kt([['Fork', 'Z is a common cause: X ← Z → Y', 'X ⊥̸ Y, but X ⊥ Y | Z'], ['Chain', 'Z is a mediator: X → Z → Y', 'X ⊥̸ Y, but X ⊥ Y | Z'], ['Collider', 'Z is a common effect: X → Z ← Y', 'X ⊥ Y, but X ⊥̸ Y | Z'], ['Descendant', 'D is caused by Z', 'conditioning on D partly conditions on Z']])}
${panels([['Fork', dg('fork')], ['Chain', dg('chain')], ['Collider', dg('collider')], ['Descendant', dg('descendant')]])}
<p class="terms">⊥ = independent · ⊥̸ = associated · | Z = after conditioning on Z</p>
<p><b>d-separation.</b> A path is <b>closed</b> if it contains a non-collider that you condition on, or a collider that you do <i>not</i> condition on (nor any of its descendants). X and Y are d-separated by a set S when every path between them is closed. Every DAG, however large, is built from these four relations.</p>`,
purple: `
${kt([['Backdoor path', 'A path from X to Y that starts with an arrow into X', 'P ← S → D'], ['Confounding', 'An open backdoor path', 'non-causal association'], ['Backdoor criterion', 'S blocks every backdoor path and contains no descendant of X', 'adjust for S'], ['Randomization', 'Removes every arrow into X', 'no backdoors']])}
${panels([['Season confounds price', dg('price')], ['Two backdoor paths', dg('roads')]])}
${leg('price')}${leg('roads')}
<div class="eq">slope of D on P alone = b + a·c / (a² + 1)</div>
<p class="terms">b = causal effect of P on D · a = effect of S on P · c = effect of S on D · S and the noise terms have variance 1</p>
<p><b>Recipe.</b> (1) List every path between X and Y. (2) Keep those that start with an arrow into X. (3) Mark each open or closed. (4) Pick a set that closes every open backdoor without opening a closed one. In the second diagram, X ← U ← A → C → Y is open and X ← U → B ← C → Y is closed by B. Adjust for A or for C; never for B alone; U cannot be used.</p>`,
brown: `
${kt([['Testable implication', 'A conditional independence the DAG predicts', 'A ⊥ W | S'], ['Testing it', 'Regress one on the other plus the conditioning set', 'coefficient ≈ 0?'], ['Markov equivalence', 'Different DAGs with the same implications', 'data cannot pick among them'], ['Good, bad and neutral controls', 'Confounders good; mediators, colliders and descendants of X bad; causes of Y only neutral', 'neutral ones add precision']])}
${panels([['Region and divorce', dg('waffle')]])}
${leg('waffle')}
<p>This DAG implies three independencies: A ⊥ W | S, M ⊥ W | S and D ⊥ S | A, M, W. If a regression of M on W and S still shows a clear W coefficient, the DAG is missing something. If all tests pass, the DAG is <i>consistent</i> with the data, not proven: its Markov-equivalent DAGs pass the same tests.</p>
<p>A control that only causes Y (not X) does not bias the estimate of X and makes it more precise. A control that only causes X (an instrument) adds no bias but widens the interval.</p>`,
black: `<p>The grading mixes every belt of this module, with and without R.</p><ul><li>10 questions at Level 2 and 3.</li><li>No hints.</li><li>8 correct earns the black belt, and every belt you have not earned yet.</li></ul>
<p><b>Same idea, other names.</b> Chain = pipe = mediation path. Fork = common cause = confounder. Collider = common effect = inverted fork. Berkson’s paradox = selection distortion = collider-stratification bias. Post-treatment bias = overcontrol bias. Unobserved confounder = latent common cause. Credible interval = posterior interval = compatibility interval.</p>`,
};

// ---------- White · Selection bias (Berkson’s paradox) ----------
const avgV = (k, m) => { const v = [1, 2, 3].filter(x => m + x >= k); return sum(v) / v.length; };
const m6White = [
  cq(1, 'Proposals are funded by the sum of newsworthiness and trustworthiness, which are independent in the population. Among funded proposals the two are negatively correlated. Why?', 'Selecting on their sum conditions on a common effect', ['Newsworthy research is less trustworthy in general', 'Reviewers penalize proposals that are too newsworthy', 'The sample of funded proposals is too small'],
    'Did anything connect the two scores before the selection?', 'Funding is caused by both scores. Keeping only funded proposals conditions on that common effect, which creates the association.'),
  tq(1, 'If two traits are independent in the population, they remain independent in any subsample.', false,
    'Think about a filter that depends on both traits.', 'False. A subsample chosen using both traits can show a strong association between them (Berkson’s paradox).'),
  { d: 2, f: () => { const k = pick([4, 5]), m = k === 4 ? pick([1, 2, 3]) : pick([2, 3]), keep = [1, 2, 3].filter(x => m + x >= k), a = avgV(k, m);
    const rows = [1, 2, 3].map(M => [`<b>${M}</b>`, ...[1, 2, 3].map(V => M + V >= k ? '✓' : '·')]);
    return NUM({ q: `Products get a margin score M and a volume score V, each 1, 2 or 3, independent and equally common. The catalog keeps a product if M + V ≥ ${k} (✓ below). Among kept products with M = ${m}, what is the average V?`, v: tbl(['M \\ V', '1', '2', '3'], rows), ans: a, tol: .006, fa: fr(a, 2),
      h: `List the V values allowed when M = ${m}.`, s: [`M + V ≥ ${k} with M = ${m} keeps V ∈ {${keep.join(', ')}}.`], e: `<b>${fr(a, 2)}</b>. Compare across rows: kept products with higher margin have lower average volume, although M and V are independent.` }); } },
  cq(2, 'Which diagram describes selection on two independent traits A and B?', 'A → S ← B, with S conditioned on', ['A ← S → B, with S conditioned on', 'A → S → B, with S conditioned on', 'S → A → B, with A conditioned on'],
    'The selection decision is caused by both traits.', 'S is a collider. Conditioning on it (keeping only S = 1) opens the path between A and B.'),
  { d: 3, f: () => { const [a, b] = shuffle([.1, .2, .3]), A = pc(a), Bp = pc(b), ans = `${A} with B, 100% without B`;
    return MC({ q: `Two independent conditions: A affects ${A} of people, B affects ${Bp}. A clinic admits anyone with A or B. Inside the clinic, what is Pr(A) among patients with B, and among patients without B?`, a: ans,
      x: [`${A} in both groups, as outside`, `100% with B, ${A} without B`, `${Bp} with B, 100% without B`],
      h: 'Split the admitted patients by B. Why was each group admitted?', s: ['Patients with B got in because of B, whatever their A. Patients without B got in only because of A.'],
      e: `<b>${ans}</b>. Among patients with B, A has its population rate ${A} (the conditions are independent). Every patient without B must have A. So inside the clinic, having B makes A look less likely: a pure selection effect from conditioning on a collider (admission).` }); } },
  cq(3, 'Among professional basketball players, height barely predicts points scored. The most likely explanation:', 'Selection on overall ability', ['Height does not help in basketball', 'Points are measured with error', 'Tall players play fewer minutes'],
    'Who gets into the sample?', 'Selection on ability (caused by height and by other skills) weakens or reverses the height effect inside the selected group.'),
];
// ---------- Module 6 · R practice (complete the code, write it yourself, find the bug, read the output) ----------
// covariance of a linear Gaussian SEM; vars in causal order, B = { child: { parent: coef } }, s2 = noise variances (default 1)
const z6cov = (vars, B, s2 = {}) => { const n = vars.length, S = vars.map(() => Array(n).fill(0)), ix = v => vars.indexOf(v);
  for (let i = 0; i < n; i++) { const bi = Object.entries(B[vars[i]] || {});
    for (let k = 0; k < i; k++) { const c = bi.reduce((a, [p, b]) => a + b * S[ix(p)][k], 0); S[i][k] = S[k][i] = c; }
    S[i][i] = bi.reduce((a, [p, b]) => a + bi.reduce((a2, [q, bq]) => a2 + b * bq * S[ix(p)][ix(q)], 0), 0) + (s2[vars[i]] ?? 1); }
  return { S, ix }; };
// population OLS slopes of y on xs (intercept irrelevant: all variables have mean 0)
const z6ols = (C, y, xs) => { const A = xs.map(a => xs.map(b => C.S[C.ix(a)][C.ix(b)])), r = xs.map(a => C.S[C.ix(a)][C.ix(y)]), n = xs.length;
  for (let i = 0; i < n; i++) { for (let j = i + 1; j < n; j++) { const f = A[j][i] / A[i][i]; for (let k = i; k < n; k++) A[j][k] -= f * A[i][k]; r[j] -= f * r[i]; } }
  const b = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) b[i] = (r[i] - A[i].slice(i + 1).reduce((a, v, k) => a + v * b[i + 1 + k], 0)) / A[i][i];
  return b; };
const z6cor = (C, a, b) => C.S[C.ix(a)][C.ix(b)] / Math.sqrt(C.S[C.ix(a)][C.ix(a)] * C.S[C.ix(b)][C.ix(b)]);
// precomputed with 4 million draws in R
const Z6TOP = { .8: [-.64, .099], .9: [-.71, .05], .95: [-.756, .0245] };          // top share by n + t: [cor(n, t), share with t < 0]
const Z6OR = { 1: [-.566, .292], 1.5: [-.657, .129], 2: [-.73, .045] };             // n > k | t > k: [cor, share kept]
const Z6SUB = { '1_0': -.269, '1_1': -.328, '4_0': -.119, '4_1': -.135 };          // slope of y on x within subset(c > k), c = x + y + N(0, s2)
const Z6CLOSE = { .5: .921, 1: .731 };                                              // cor(h, a) among |h − a| < w, standard Normal scores
const Z6ORTH = [[.5, .3, 1, -.9, .312], [.8, .6, 1, -.95, .514], [.4, .4, .5, -.9, .577]]; // P(b1 > 0 and b2 > 0): means, sd, cor, answer
const z6n = 'n <- 1e5';
const z6plant = ['n <- 1e4', 't <- rep(0:1, each = n / 2)                 # treatment', 'fungus <- rbinom(n, 1, 0.5 - 0.4 * t)       # treatment lowers fungus', 'h1 <- 10 + 2 - 3 * fungus + rnorm(n)        # fungus lowers final height'];

const m6rWhite = [
  { d: 1, f: () => { const q = pick([.8, .9, .95]);
    return NUM({ q: `Fund the proposals in the top ${pc(1 - q)} of the combined score. Complete the code: what does the last line print?`, v: code(z6n, 'news <- rnorm(n); trust <- rnorm(n)', 'score <- news + trust', `# TODO: logical vector funded, TRUE for the top ${pc(1 - q)} of score`, 'mean(funded)'), ans: 1 - q, tol: .006, fa: fr(1 - q, 2),
      h: 'The cutoff is a quantile of the combined score.', s: [`funded <- score > quantile(score, ____)`, SOL(z6n, 'news <- rnorm(n); trust <- rnorm(n)', 'score <- news + trust', `funded <- score > quantile(score, ${q})`, 'mean(funded)')], e: `<b>${fr(1 - q, 2)}</b>. The mean of a logical vector is the share of TRUE.` }); } },
  { d: 1, f: () => { const q = pick([.8, .9, .95]), r = Z6TOP[q][0];
    return NUM({ q: 'Complete the last line. About what does it print? Round to 2 decimals.', v: code(z6n, 'news <- rnorm(n); trust <- rnorm(n)', `funded <- (news + trust) > quantile(news + trust, ${q})`, '# TODO: correlation between news and trust among the funded proposals'), ans: r, tol: .03, fa: f2(r),
      h: 'Subset both vectors with the same logical index.', s: ['cor(news[____], trust[____])', SOL(z6n, 'news <- rnorm(n); trust <- rnorm(n)', `funded <- (news + trust) > quantile(news + trust, ${q})`, 'cor(news[funded], trust[funded])')], e: `About <b>${f2(r)}</b>. The traits are independent in the full population; the filter alone creates the negative correlation.` }); } },
  { d: 2, f: () => { const q = pick([.8, .9, .95]), v = Z6TOP[q][1];
    return NUM({ q: `Write it yourself. Simulate 100,000 proposals with independent standard Normal newsworthiness and trustworthiness. Fund those whose sum is in the top ${pc(1 - q)}. Among the funded, what share has <b>below-average</b> trustworthiness (trust &lt; 0)? Round to 3 decimals.`, ans: v, tol: .006, fa: f3(v),
      h: 'Three steps: simulate, select, take the share of a condition inside the selection.', s: ['funded <- (news + trust) > quantile(news + trust, ____)', 'mean(trust[funded] < 0)', SOL(z6n, 'news <- rnorm(n); trust <- rnorm(n)', `funded <- (news + trust) > quantile(news + trust, ${q})`, 'mean(trust[funded] < 0)')], e: `About <b>${f3(v)}</b>. Funded proposals with weak trust exist only when news is very high, so they are rare.` }); } },
  { d: 2, f: () => { const k = pick([1, 1.5, 2]), r = Z6OR[k][0];
    return NUM({ q: `A journal accepts papers that are strong in <b>either</b> novelty or rigor (score above ${k}). Complete the selection line. About what does the last line print? Round to 2 decimals.`, v: code(z6n, 'novelty <- rnorm(n); rigor <- rnorm(n)', `accepted <- ____   # TODO: above ${k} in novelty or in rigor`, 'cor(novelty[accepted], rigor[accepted])'), ans: r, tol: .03, fa: f2(r),
      h: 'In R, | is "or" for logical vectors.', s: [`accepted <- novelty > ${k} | ____`, SOL(z6n, 'novelty <- rnorm(n); rigor <- rnorm(n)', `accepted <- novelty > ${k} | rigor > ${k}`, 'cor(novelty[accepted], rigor[accepted])')], e: `About <b>${f2(r)}</b>. An "or" filter also creates a negative correlation: a paper weak in one trait must be strong in the other to get in.` }); } },
  { d: 3, f: () => { const q = pick([.9, .95]);
    return MC({ q: `The analyst expected a strong negative correlation among funded proposals but got almost zero. Which line is wrong?`, v: code(z6n, 'news <- rnorm(n); trust <- rnorm(n)            # line 2', `funded <- news > quantile(news, ${q})            # line 3`, 'cor(news[funded], trust[funded])                # line 4', '#> 0.003'),
      a: 'Line 3', x: ['Line 2', 'Line 4', 'None: n is too small'],
      h: 'Berkson’s paradox needs selection on a combination of both traits.', s: ['Line 3 filters on news alone, so trust is untouched by the selection.', SOL(z6n, 'news <- rnorm(n); trust <- rnorm(n)', `funded <- (news + trust) > quantile(news + trust, ${q})`, 'cor(news[funded], trust[funded])')], e: 'Line 3. Selecting on one trait leaves the other independent; selecting on the sum is what links them.' }); } },
  { d: 3, f: () => { const r = pick([-.25, -.3, -.35]);
    return MC({ q: `Hospital records (you do not have the data) give this output for patients <b>admitted</b> because of either condition A or condition B:${code('cor(cond_a, cond_b)   # admitted patients only', `#> ${r}`)}What is the most plausible correlation in the general population, if A and B are unrelated causally?`, a: 'About 0', x: [`About ${r}`, `About ${fr(-r, 2)}`, `About ${fr(2 * r, 2)}`],
      h: 'Admission depends on A or B: a collider.', s: ['Conditioning on admission creates a negative association that need not exist outside the hospital.'], e: 'About 0. The negative value is produced by the admission filter (Berkson’s paradox).' }); } },
  { d: 2, f: () => { const q = pick([.9, .95]), r = Z6TOP[q][0];
    return NUM({ q: `All-Star voting ranks players by offense + defense rating (independent standard Normal) and picks the top ${pc(1 - q)}. Complete the code. About what does the last line print? Round to 2 decimals.`, v: code(z6n, 'offense <- rnorm(n); defense <- rnorm(n)', '# TODO: logical vector allstar', 'cor(offense[allstar], defense[allstar])'), ans: r, tol: .03, fa: f2(r),
      h: 'Select on the sum of the two ratings.', s: [`allstar <- (offense + defense) > quantile(____, ${q})`, SOL(z6n, 'offense <- rnorm(n); defense <- rnorm(n)', `allstar <- (offense + defense) > quantile(offense + defense, ${q})`, 'cor(offense[allstar], defense[allstar])')], e: `About <b>${f2(r)}</b>: among All-Stars, great scorers look like weak defenders, an artifact of selection.` }); } },
  { d: 1, f: () => { const k = pick([1, 1.5, 2]), v = Z6OR[k][1];
    return NUM({ q: `The catalog keeps a SKU if its standardized margin <b>or</b> its standardized volume is above ${k}. Complete the code. What share of SKUs is kept? Round to 3 decimals.`, v: code(z6n, 'margin <- rnorm(n); volume <- rnorm(n)', '# TODO: logical vector keep', 'mean(keep)'), ans: v, tol: .006, fa: f3(v),
      h: 'Either condition is enough.', s: ['keep <- margin > ____ | volume > ____', SOL(z6n, 'margin <- rnorm(n); volume <- rnorm(n)', `keep <- margin > ${k} | volume > ${k}`, 'mean(keep)')], e: `About <b>${f3(v)}</b> = 1 − Φ(${k})². Inside the kept catalog, margin and volume look negatively related.` }); } },
  { d: 2, f: () => { const L = pick([8, 10, 12]), s = L + pick([-2, 0, 2]); let m = 0, cum = 0; for (let y = 0; y < 60; y++) { const p = dpois(y, L); m += Math.min(y, s) * p; }
    return NUM({ q: `Weekly demand is Poisson with mean ${L}, but the shelf holds only ${s} units, so recorded sales stop at ${s}. Complete the code. About what does the last line print? Round to 2 decimals.`, v: code('weeks <- 1e5', `demand <- rpois(weeks, ${L})`, `stock <- ${s}`, '# TODO: sales = recorded sales each week', 'mean(sales)'), ans: m, tol: .05, fa: f2(m),
      h: 'Each week you sell the smaller of demand and stock.', s: ['sales <- pmin(____, ____)', SOL('weeks <- 1e5', `demand <- rpois(weeks, ${L})`, `stock <- ${s}`, 'sales <- pmin(demand, stock)', 'mean(sales)')], e: `About <b>${f2(m)}</b>, below the true mean demand of ${L}: censored sales understate demand.` }); } },
  { d: 3, f: () => { const L = pick([8, 10, 12]), s = L + pick([-2, 0]); let m = 0; for (let y = 0; y < 60; y++) m += Math.min(y, s) * dpois(y, L); const b = L - m;
    return NUM({ q: `Write it yourself. Weekly demand is Poisson(${L}) and stock is ${s} units per week. A forecaster averages <b>recorded sales</b> as if it were demand. By how many units per week does this underestimate mean demand? Round to 2 decimals.`, ans: b, tol: .06, fa: f2(b),
      h: 'Simulate demand, censor it at the stock level, compare the two means.', s: ['sales <- pmin(demand, stock)', 'mean(demand) - mean(sales)', SOL('weeks <- 1e5', `demand <- rpois(weeks, ${L})`, `sales <- pmin(demand, ${s})`, 'mean(demand) - mean(sales)')], e: `About <b>${f2(b)}</b> units per week of lost (unrecorded) demand.` }); } },
];

// ---------- Yellow · Multicollinearity ----------
const m6Yellow = [
  cq(1, 'Two predictors each show a clear effect when used alone. Together, both coefficients have wide intervals that include zero. The most likely cause:', 'The two predictors are strongly correlated', ['The two predictors cancel each other’s effects', 'The prior on both slopes is too narrow', 'The outcome is far from Normal'],
    'What do the two predictors share?', 'When predictors carry the same information, the data cannot split the effect between them. The marginal posteriors widen.'),
  tq(1, 'Multicollinearity makes the model’s predictions unreliable.', false,
    'What is precise in the joint posterior?', 'False. Predictions depend on β<sub>1</sub> + β<sub>2</sub>, which is precise. Only the individual coefficients are poorly identified.'),
  { d: 2, f: () => { const f = pick([.4, .45, .5]), s = 1 / f;
    return NUM({ q: `Each leg length is about ${pc(f)} of a person’s height. You regress height on both legs. What is the posterior mean of β<sub>left</sub> + β<sub>right</sub>, approximately? Round to 2 decimals.`, v: dg('legs'), ans: s, tol: .006, fa: f2(s),
      h: 'One leg alone would predict height with slope 1 / (leg share).', s: [`1 / ${f}.`], e: `<b>${f2(s)}</b>. The sum equals the single-leg slope; how it splits between the two is not identified.` }); } },
  { d: 2, f: () => { const s = pick([2, 1]), r = pick([-.98, -.92, -.82]), vv = 2 * s * s * (1 + r), v = +Math.sqrt(vv).toFixed(2);
    return MC({ q: `Posterior sd of β<sub>1</sub> and of β<sub>2</sub>: ${s} each. Posterior correlation between them: ${r}. What is the sd of β<sub>1</sub> + β<sub>2</sub>?`, a: v.toFixed(1), x: [(2 * s).toFixed(1), s.toFixed(1), (1.4 * s).toFixed(1)],
      h: 'Var(β<sub>1</sub> + β<sub>2</sub>) = Var(β<sub>1</sub>) + Var(β<sub>2</sub>) + 2 r sd<sub>1</sub> sd<sub>2</sub>, where r = posterior correlation.', s: [`${s}² + ${s}² + 2 × (${r}) × ${s} × ${s} = ${fr(vv, 2)}. Which option squared gives that?`], e: `<b>${v.toFixed(1)}</b>, much smaller than ${s} (uncorrelated parameters would give about ${(1.4 * s).toFixed(1)}). The strong negative correlation cancels most of the uncertainty in the sum, but not all of it unless r = −1.` }); } },
  cq(3, 'In the joint posterior of β<sub>left</sub> and β<sub>right</sub>, the samples form…', 'A narrow ridge sloping down', ['A narrow ridge sloping up', 'A round cloud around the truth', 'Two separate clusters'],
    'If one coefficient goes up, what must the other do to keep predictions the same?', 'Any pair with the same sum predicts equally well, so the posterior spreads along a line of slope −1.'),
  cq(3, 'Milk energy is predicted by % fat and % lactose (correlation −0.94). Each is strong alone, both are weak together. What should you do?', 'Model the common factor behind both', ['Drop the predictor with the wider interval', 'Add predictors until both become significant', 'Use flatter priors on both slopes'],
    'Dropping by p-value is not a causal argument.', 'Collinearity is a property of the question, not a bug to fix mechanically. If a common cause (e.g. nursing frequency) drives both, model that.'),
];
const m6rYellow = [
  { d: 1, f: () => RMC({ q: 'Which line checks whether the two leg predictors in <code>d</code> are nearly collinear?', a: 'cor(d$leg_left, d$leg_right)', x: ['cor(d$height, d$leg_left)', 'coef(lm(height ~ leg_left, d))', 'cov(d$height, d$leg_right)'],
      h: 'Look at the two predictors, not the outcome.', e: 'A correlation near ±1 between predictors warns that their separate coefficients are not identified.' }) },
  { d: 1, f: () => { const sd = pick([.5, 1, 2]), le = pick([1, 2]), A = .2025 * 100 + le * le, r = Math.sqrt(A / (A + sd * sd));
    return NUM({ q: `The right leg is the left leg plus measurement noise (sd ${sd}). Complete the code. What does the last line print? Round to 3 decimals.`, v: code('n <- 1e4', 'height <- rnorm(n, 170, 10)', `leg_left <- 0.45 * height + rnorm(n, 0, ${le})`, '# TODO: leg_right', 'cor(leg_left, leg_right)'), ans: r, tol: .003, fa: f3(r),
      h: 'Add independent noise to the left leg.', s: ['leg_right <- leg_left + rnorm(n, 0, ____)', SOL('n <- 1e4', 'height <- rnorm(n, 170, 10)', `leg_left <- 0.45 * height + rnorm(n, 0, ${le})`, `leg_right <- leg_left + rnorm(n, 0, ${sd})`, 'cor(leg_left, leg_right)')], e: `About <b>${f3(r)}</b>: the two predictors carry the same information.` }); } },
  { d: 2, f: () => { const f = pick([.4, .45, .5]), le = pick([1, 2]), v = f * 100 / (f * f * 100 + le * le);
    return NUM({ q: 'Both legs are in the model. Complete the last line. About what does it print? Round to 2 decimals.', v: code('n <- 1e4', 'height <- rnorm(n, 170, 10)', `leg_left <- ${f} * height + rnorm(n, 0, ${le})`, 'leg_right <- leg_left + rnorm(n, 0, 0.02)', 'm <- lm(height ~ leg_left + leg_right)', '# TODO: the sum of the two leg coefficients'), ans: v, tol: .05, fa: f2(v),
      h: 'Each coefficient alone is unstable; their sum is what the data identify.', s: ['sum(coef(m)[c("leg_left", "leg_right")])', SOL('n <- 1e4', 'height <- rnorm(n, 170, 10)', `leg_left <- ${f} * height + rnorm(n, 0, ${le})`, 'leg_right <- leg_left + rnorm(n, 0, 0.02)', 'm <- lm(height ~ leg_left + leg_right)', 'sum(coef(m)[c("leg_left", "leg_right")])')], e: `About <b>${f2(v)}</b>, the slope of height on a single leg: Cov(height, leg) / Var(leg) = ${f}·100 / (${f}²·100 + ${le}²).` }); } },
  { d: 2, f: () => { const sd = pick([.05, .1, .2]), r = -1 / Math.sqrt(1 + sd * sd);
    return NUM({ q: 'Shots on target are almost the same signal as total shots. Complete the last line. About what does it print? Round to 3 decimals.', v: code('n <- 1e4', 'shots <- rnorm(n)', `sot <- shots + rnorm(n, 0, ${sd})`, 'points <- shots + sot + rnorm(n)', 'm <- lm(points ~ shots + sot)', '# TODO: correlation between the two slope estimates'), ans: r, tol: .006, fa: f3(r),
      h: 'vcov(m) holds the covariance of the estimates; cov2cor turns it into correlations.', s: ['cov2cor(vcov(m))[____, ____]', SOL('n <- 1e4', 'shots <- rnorm(n)', `sot <- shots + rnorm(n, 0, ${sd})`, 'points <- shots + sot + rnorm(n)', 'm <- lm(points ~ shots + sot)', 'cov2cor(vcov(m))["shots", "sot"]')], e: `About <b>${f3(r)}</b>, minus the correlation between the predictors: what one slope gains, the other loses.` }); } },
  { d: 3, f: () => { const s = pick([1, 1.5, 2]), r = pick([-.98, -.95, -.9]), v = s * Math.sqrt(2 * (1 + r));
    return NUM({ q: `The analyst wants the posterior sd of β<sub>1</sub> + β<sub>2</sub> but printed the wrong quantity. What should the correct line print? Round to 2 decimals.`, v: code(`S <- matrix(c(${s}^2, ${r} * ${s}^2, ${r} * ${s}^2, ${s}^2), 2)`, 'post <- MASS::mvrnorm(1e5, c(1, 1), S)', 'sd(post[, 1]) + sd(post[, 2])', `#> ${fr(2 * s, 2)}`), ans: v, tol: .03, fa: f2(v),
      h: 'The sd of a sum is not the sum of the sds when the terms are correlated.', s: ['Var(β₁ + β₂) = s² + s² + 2 r s².', SOL(`S <- matrix(c(${s}^2, ${r} * ${s}^2, ${r} * ${s}^2, ${s}^2), 2)`, 'post <- MASS::mvrnorm(1e5, c(1, 1), S)', 'sd(post[, 1] + post[, 2])')], e: `About <b>${f2(v)}</b>: the strong negative correlation cancels most of the uncertainty in the sum.` }); } },
  { d: 2, f: () => { const r2 = pick([.9, .96, .98, .99]), v = 1 / (1 - r2);
    return NUM({ q: `You do not have the data, only this output. What is the variance inflation factor (VIF) of list price? Round to 1 decimal.${code('summary(lm(list_price ~ net_price, data = weekly))$r.squared', `#> ${r2}`)}`, ans: v, tol: .06, fa: fx(v, 1),
      h: 'VIF = 1 / (1 − R²), with R² from regressing one predictor on the others.', s: [`1 / (1 − ${r2}).`], e: `<b>${fx(v, 1)}</b>: the sd of the list-price coefficient is √VIF ≈ ${fx(Math.sqrt(v), 1)} times larger than without net price in the model.` }); } },
  { d: 3, f: () => { const v1 = pick([.16, .25]), v2 = pick([.16, .25]), c = -pick([.12, .14]), sd = Math.sqrt(v1 + v2 + 2 * c);
    return NUM({ q: `Own price (list) and promo price (net) elasticities from a model you cannot re-run. What is the sd of their sum, the elasticity of a joint price move? Round to 3 decimals.${code('coef(m)[c("log_list", "log_net")]', '#>  log_list   log_net', '#>    -1.40     -0.30', 'vcov(m)[c("log_list", "log_net"), c("log_list", "log_net")]', `#>           log_list  log_net`, `#> log_list    ${v1}    ${c}`, `#> log_net     ${c}    ${v2}`)}`, ans: sd, tol: .003, fa: f3(sd),
      h: 'Var(a + b) = Var(a) + Var(b) + 2 Cov(a, b).', s: [`${v1} + ${v2} + 2 × (${c}) = ${fr(v1 + v2 + 2 * c, 4)}.`], e: `<b>${f3(sd)}</b>: much smaller than either sd alone. The sum (−1.70) is well identified even though the split is not.` }); } },
  { d: 2, f: () => { const b = pick([.9, .8, .95]), e = pick([.5, 1]), r5 = 5 * b / Math.sqrt(25 * b * b + e * e);
    return NUM({ q: `Write it yourself. Simulate 100,000 weeks: list price ~ Normal(100, 5) and net price = ${b} × list price + Normal(0, ${e}). What is the correlation between list and net price? Round to 3 decimals.`, ans: r5, tol: .003, fa: f3(r5),
      h: 'Two lines of simulation and one cor().', s: [`net <- ${b} * list + rnorm(____, 0, ${e})`, SOL('n <- 1e5', 'list <- rnorm(n, 100, 5)', `net <- ${b} * list + rnorm(n, 0, ${e})`, 'cor(list, net)')], e: `About <b>${f3(r5)}</b> = 5·${b} / √(25·${b}² + ${e}²). With both prices in one model, their separate elasticities would be poorly identified.` }); } },
  { d: 3, f: () => { const [m1, m2, sd, r, v] = pick(Z6ORTH);
    return NUM({ q: `Posterior of two collinear slopes: means ${m1} and ${m2}, sd ${sd} each, correlation ${r}. Complete the code. What share of the posterior has <b>both</b> slopes positive? Round to 2 decimals.`, v: code(`S <- matrix(c(${sd}^2, ${r} * ${sd}^2, ${r} * ${sd}^2, ${sd}^2), 2)`, `post <- MASS::mvrnorm(1e5, c(${m1}, ${m2}), S)`, '# TODO: share of draws with both columns above 0'), ans: v, tol: .02, fa: f2(v),
      h: 'Combine two logical conditions with & and average.', s: ['mean(post[, 1] > 0 & ____)', SOL(`S <- matrix(c(${sd}^2, ${r} * ${sd}^2, ${r} * ${sd}^2, ${sd}^2), 2)`, `post <- MASS::mvrnorm(1e5, c(${m1}, ${m2}), S)`, 'mean(post[, 1] > 0 & post[, 2] > 0)')], e: `About <b>${f2(v)}</b>. The ridge runs along a line of slope −1, so draws where one slope is high have the other low.` }); } },
  { d: 1, f: () => { const v = pick([.04, .09, .16]), r2 = pick([.75, .9, .96]), vi = v / (1 - r2);
    return NUM({ q: `A slope has variance ${v} when its predictor is alone. Adding a second predictor with R² = ${r2} against the first inflates the variance by the VIF. Complete the code. What does the last line print? Round to 2 decimals.`, v: code(`v_alone <- ${v}`, `r2 <- ${r2}`, '# TODO: vif', 'v_alone * vif'), ans: vi, tol: .006, fa: f2(vi),
      h: 'VIF = 1 / (1 − R²).', s: ['vif <- 1 / (1 - ____)', SOL(`v_alone <- ${v}`, `r2 <- ${r2}`, 'vif <- 1 / (1 - r2)', 'v_alone * vif')], e: `<b>${f2(vi)}</b>.` }); } },
];

// ---------- Orange · Post-treatment bias ----------
const m6Orange = [
  cq(1, 'A post-treatment variable is…', 'A variable affected by the treatment', ['A variable measured after the outcome', 'A variable that affects the treatment', 'A variable measured before the treatment'],
    'What does it depend on?', 'It is a consequence of the treatment, often a mediator on the causal path.'),
  tq(1, 'Adding a variable measured after the treatment always improves the estimate of the treatment effect.', false,
    'What if the variable is how the treatment works?', 'False. If it is a mediator, it absorbs the effect: post-treatment bias.'),
  cq(2, 'In the plant experiment, the model final height ~ initial height + treatment + fungus gives a treatment coefficient ≈ 0. Conclusion:', 'Fungus is a mediator of the treatment', ['The treatment does not affect growth', 'Fungus confounds the treatment effect', 'Initial height is a collider here'],
    'How does the treatment act on growth?', 'Treatment → less fungus → more growth. Knowing fungus, the treatment adds nothing; that does not mean it is useless.'),
  { d: 2, f: () => { const a = pick([80, 120, 150]), b = pick([.2, .3, .5]), t = a * b;
    return NUM({ q: `A promotion raises store traffic by ${a} visits per day. Each visit adds ${b} units of sales. Promotion has no other effect. What is the total effect of the promotion on daily sales, in units?`, v: dg('promo') + leg('promo'), ans: t, tol: .01, fa: fr(t, 1),
      h: 'Multiply the effects along the chain.', s: [`${a} × ${b}.`], e: `<b>${fr(t, 1)}</b>. A regression of sales on promotion <i>and</i> traffic would report ≈ 0.` }); } },
  { d: 3, f: () => { const a = pick([80, 120]), b = pick([.2, .5]), c = pick([5, 10]), adj = pick([true, false]), v = adj ? c : c + a * b;
    return NUM({ q: `The promotion raises traffic by ${a} visits per day, each visit adds ${b} units, and the promotion also adds ${c} units directly (a coupon effect). What does a regression of sales on promotion ${adj ? '<b>and traffic</b>' : '<b>alone</b>'} estimate for the promotion, in units?`, ans: v, tol: .01, fa: fr(v, 1),
      h: adj ? 'Holding traffic fixed blocks the path through traffic.' : 'Without traffic in the model, both paths count.', s: [adj ? `Only the direct part: ${c}.` : `${c} + ${a} × ${b}.`], e: `<b>${fr(v, 1)}</b>. ${adj ? 'That is the direct effect' : 'That is the total effect'}; total = ${c + a * b}, direct = ${c}.` }); } },
  cq(3, 'When is it correct to include the mediator in the model?', 'When you want the direct effect', ['When you want the total effect', 'Whenever it improves the fit', 'Only when treatment is randomized'],
    'Which effect do you want?', 'Including the mediator answers a different, legitimate question: the direct effect. It is wrong only for the total effect.'),
];
const m6rOrange = [
  { d: 1, f: () => NUM({ q: 'The treatment works only by reducing fungus. Complete the code to estimate its <b>total</b> effect on final height. About what does the last line print? Round to 1 decimal.', v: code(...z6plant, '# TODO: model m for the total effect of t', 'coef(m)["t"]'), ans: 1.2, tol: .12, fa: '1.2',
      h: 'Leave the post-treatment variable out of the model.', s: ['m <- lm(h1 ~ ____)', SOL(...z6plant, 'm <- lm(h1 ~ t)', 'coef(m)["t"]')], e: '<b>1.2</b> = 0.4 less fungus × 3 cm per fungus case.' }) },
  { d: 2, f: () => { const a = pick([.3, .4]), b = pick([2, 3]);
    return NUM({ q: 'Write it yourself, then compare. Fit the model <b>with</b> fungus as a control and report the treatment coefficient minus the total effect. Round to 1 decimal.', v: code('n <- 1e4', 't <- rep(0:1, each = n / 2)', `fungus <- rbinom(n, 1, 0.5 - ${a} * t)`, `h1 <- 12 - ${b} * fungus + rnorm(n)`), ans: -a * b, tol: .12, fa: fr(-a * b, 1),
      h: 'Two models: h1 ~ t and h1 ~ t + fungus. Subtract the t coefficients.', s: ['coef(lm(h1 ~ t + fungus))["t"] - coef(lm(h1 ~ t))["t"]', SOL('n <- 1e4', 't <- rep(0:1, each = n / 2)', `fungus <- rbinom(n, 1, 0.5 - ${a} * t)`, `h1 <- 12 - ${b} * fungus + rnorm(n)`, 'coef(lm(h1 ~ t + fungus))["t"] - coef(lm(h1 ~ t))["t"]')], e: `About <b>${fr(-a * b, 1)}</b>: controlling for the mediator removes the whole effect (${fr(a * b, 1)}).` }); } },
  { d: 2, f: () => { const a = pick([60, 80, 120]), b = pick([.2, .3, .5]), c = pick([5, 10]), v = c + a * b;
    return NUM({ q: `Write it yourself. 10,000 store-days; half get a promotion. The promotion adds ${a} visits; each visit adds ${b} units; the promotion also adds ${c} units directly; noise sd 10 on visits and on sales. Estimate the <b>total</b> promotion effect on sales. Round to 0 decimals.`, ans: v, tol: Math.max(1, v * .03), fa: fr(v, 0),
      h: 'Simulate traffic, then sales; regress sales on the promotion only.', s: [`traffic <- 500 + ${a} * promo + rnorm(n, 0, 10)`, SOL('n <- 1e4', 'promo <- rep(0:1, each = n / 2)', `traffic <- 500 + ${a} * promo + rnorm(n, 0, 10)`, `sales <- ${c} * promo + ${b} * traffic + rnorm(n, 0, 10)`, 'coef(lm(sales ~ promo))["promo"]')], e: `About <b>${fr(v, 0)}</b> = ${c} direct + ${a} × ${b} through traffic.` }); } },
  { d: 3, f: () => { const a = pick([60, 80]), b = pick([.2, .5]), c = pick([5, 10]), v = c + a * b;
    return NUM({ q: 'The analyst wants the total effect of the promotion, to decide whether to keep it. The code runs, but the number is wrong. What is the correct total effect? Round to 0 decimals.', v: code('n <- 1e4', 'promo <- rep(0:1, each = n / 2)', `traffic <- 500 + ${a} * promo + rnorm(n, 0, 10)`, `sales <- ${c} * promo + ${b} * traffic + rnorm(n, 0, 10)`, 'coef(lm(sales ~ promo + traffic))["promo"]', `#> ${c}`), ans: v, tol: Math.max(1, v * .03), fa: fr(v, 0),
      h: 'Which variable sits on the path from promo to sales?', s: ['Drop traffic from the model.', SOL('n <- 1e4', 'promo <- rep(0:1, each = n / 2)', `traffic <- 500 + ${a} * promo + rnorm(n, 0, 10)`, `sales <- ${c} * promo + ${b} * traffic + rnorm(n, 0, 10)`, 'coef(lm(sales ~ promo))["promo"]')], e: `About <b>${fr(v, 0)}</b>. Controlling for traffic left only the direct part (${c}).` }); } },
  { d: 1, f: () => RMC({ q: 'Data frame <code>d</code> has h0 (before), treatment, fungus and h1 (after). Which model estimates the total effect of the treatment?', a: 'lm(h1 ~ h0 + treatment, data = d)', x: ['lm(h1 ~ h0 + treatment + fungus, data = d)', 'lm(h1 ~ treatment + fungus, data = d)', 'lm(fungus ~ h0 + treatment, data = d)'],
      h: 'Keep pre-treatment variables; leave out what the treatment changes.', e: 'h0 is measured before treatment (a precision control); fungus is a consequence of treatment.' }) },
  { d: 2, f: () => { const a = pick([-.6, -.8, -1.1]), b = pick([-.3, -.5, -.9]), v = a + b;
    return NUM({ q: `Sales = traffic × conversion. You do not have the data, only two fitted log-log slopes. What is the total price elasticity of sales? Round to 2 decimals.${code('coef(lm(log(traffic) ~ log(price), data = weekly))[2]', `#> ${a}`, 'coef(lm(log(conversion) ~ log(price), data = weekly))[2]', `#> ${b}`)}`, ans: v, tol: .006, fa: f2(v),
      h: 'log(sales) = log(traffic) + log(conversion).', s: [`${a} + (${b}).`], e: `<b>${f2(v)}</b>. A model of sales on price with traffic as a control would report only the conversion part (${b}).` }); } },
  { d: 3, f: () => { const a = pick([1.5, 2]), b = pick([.15, .2]), c = pick([.1, .2]);
    return NUM({ q: `Write it yourself. A pressing tactic (0/1, half the matches) adds ${a} shots; each shot adds ${b} goals; the tactic also adds ${c} goals directly. Noise sd 1 on shots and goals, 20,000 matches. Estimate the <b>direct</b> effect of the tactic. Round to 2 decimals.`, ans: c, tol: .04, fa: f2(c),
      h: 'The direct effect holds the mediator fixed.', s: ['coef(lm(goals ~ tactic + ____))["tactic"]', SOL('n <- 2e4', 'tactic <- rep(0:1, each = n / 2)', `shots <- 10 + ${a} * tactic + rnorm(n)`, `goals <- ${c} * tactic + ${b} * shots + rnorm(n)`, 'coef(lm(goals ~ tactic + shots))["tactic"]')], e: `About <b>${f2(c)}</b>; the total effect would be ${c} + ${a} × ${b} = ${fr(c + a * b, 2)}.` }); } },
  { d: 1, f: () => { const a = pick([10, 20]), b = pick([.5, .25]), c = pick([2, 3]), v = c + a * b;
    return NUM({ q: `You do not have the data. From these two fits, what is the total effect of t on y? Round to 1 decimal.${code('coef(lm(m ~ t, data = d))["t"]', `#> ${a}`, 'coef(lm(y ~ t + m, data = d))[c("t", "m")]', `#>    t    m`, `#>  ${c}  ${b}`)}`, ans: v, tol: .06, fa: fr(v, 1),
      h: 'Total = direct + (effect of t on m) × (effect of m on y).', s: [`${c} + ${a} × ${b}.`], e: `<b>${fr(v, 1)}</b>.` }); } },
  { d: 3, f: () => { const a = pick([60, 80, 120]), b = pick([.2, .3, .5]), c = pick([5, 10]), v = a * b / (c + a * b);
    return NUM({ q: 'Complete the code. What share of the total promotion effect works through traffic? Round to 2 decimals.', v: code('n <- 1e4', 'promo <- rep(0:1, each = n / 2)', `traffic <- 500 + ${a} * promo + rnorm(n, 0, 10)`, `sales <- ${c} * promo + ${b} * traffic + rnorm(n, 0, 10)`, 'total  <- coef(lm(sales ~ promo))["promo"]', '# TODO: direct effect', '# TODO: share mediated'), ans: v, tol: .02, fa: f2(v),
      h: 'Indirect = total − direct.', s: ['direct <- coef(lm(sales ~ promo + traffic))["promo"]', '(total - direct) / total', SOL('n <- 1e4', 'promo <- rep(0:1, each = n / 2)', `traffic <- 500 + ${a} * promo + rnorm(n, 0, 10)`, `sales <- ${c} * promo + ${b} * traffic + rnorm(n, 0, 10)`, 'total  <- coef(lm(sales ~ promo))["promo"]', 'direct <- coef(lm(sales ~ promo + traffic))["promo"]', '(total - direct) / total')], e: `About <b>${f2(v)}</b> = ${a}·${b} / (${c} + ${a}·${b}).` }); } },
  { d: 2, f: () => RMC({ q: 'The DAG T → F → H1 implies H1 ⟂ T | F. With data frame <code>d</code>, which line checks this implication?', a: 'coef(lm(h1 ~ t + fungus, data = d))["t"]', x: ['coef(lm(h1 ~ t, data = d))["t"]', 'coef(lm(fungus ~ t, data = d))["t"]', 'coef(lm(h1 ~ fungus, data = d))["fungus"]'],
      h: 'Condition on F, then look at T.', e: 'If the coefficient of t is near 0 once fungus is in the model, the implication holds.' }) },
];

// ---------- Green · Collider bias and unobserved confounders ----------
const m6Green = [
  cq(1, 'In X → C ← Y with no other arrows, X and Y are…', 'Independent, unless you condition on C', ['Associated, unless you condition on C', 'Associated, even if you condition on C', 'Independent, even if you condition on C'],
    'Does information flow through a collider by default?', 'A collider blocks the path. Conditioning on it (or a descendant) opens it.'),
  tq(1, 'Analyzing only the rows where a variable equals 1 counts as conditioning on that variable.', true,
    'Filtering, stratifying and adding a control all fix the variable’s value.', 'True. Selection is conditioning, which is why Berkson’s paradox is collider bias.'),
  cq(2, 'A regression of happiness on age and married finds a negative age coefficient, although age does not affect happiness. Why?', 'Married is a collider of age and happiness', ['Older people really are less happy on average', 'Age confounds the effect of marriage', 'Married mediates the effect of age'],
    'Draw the arrows into married.', 'H → M ← A. Within married (or unmarried) people, age and happiness become associated.'),
  { d: 2, f: () => { const ask = pick([['collider', 'P'], ['unobserved confounder of P and C', 'U'], ['mediator between G and C', 'P']]);
    return MC({ q: `In this diagram, which variable is the ${ask[0]}?`, v: dg('grand') + leg('grand'), a: ask[1], x: ['G', 'C', ask[1] === 'P' ? 'U' : 'P'],
      h: ask[1] === 'U' ? 'Which dashed variable points into two observed ones?' : 'Look at the arrows into and out of P.', e: ask[0] === 'collider' ? 'P is a collider on G → P ← U.' : ask[1] === 'U' ? 'U causes both P and C and is not measured.' : 'P lies on G → P → C.' }); } },
  cq(3, 'In the grandparent diagram the true direct effect of G on C is zero and U raises both P and C. You fit C ~ G + P. The G coefficient will be…', 'Negative', ['About zero', 'Positive', 'Exactly the same as in C ~ G'],
    'Among parents with the same P, a high G means U must be lower.', 'Conditioning on P makes G and U negatively associated, and low U means low C. G looks harmful.'),
  cq(3, 'Can you estimate the direct effect of G on C without measuring U?', 'No: adjusting for P opens a path via U', ['Yes: adjusting for P closes every path', 'Yes: dropping P gives the direct effect', 'No: G has no effect on C to estimate'],
    'What does each option leave open?', 'Without P the estimate mixes the path G → P → C; with P the collider path G → P ← U → C opens. You need U, or another design.'),
];
const m6rGreen = [
  { d: 1, f: () => { const s2 = pick([1, 2, 4]), v = -1 / (1 + s2);
    return NUM({ q: `x and y are independent; c is their common effect. Complete the code: what does the last line print, approximately? Round to 2 decimals.`, v: code('n <- 1e5', 'x <- rnorm(n); y <- rnorm(n)', `c <- x + y + rnorm(n, 0, sqrt(${s2}))`, '# TODO: model m of y on x that conditions on the collider', 'coef(m)["x"]'), ans: v, tol: .02, fa: f2(v),
      h: 'Put the collider in the model.', s: ['m <- lm(y ~ x + ____)', SOL('n <- 1e5', 'x <- rnorm(n); y <- rnorm(n)', `c <- x + y + rnorm(n, 0, sqrt(${s2}))`, 'm <- lm(y ~ x + c)', 'coef(m)["x"]')], e: `About <b>${f2(v)}</b> = −1 / (1 + σ²), with σ² = ${s2} the noise variance of c. The true effect of x on y is 0.` }); } },
  { d: 2, f: () => { const s2 = pick([1, 4]), k = pick([0, 1]), v = Z6SUB[`${s2}_${k}`];
    return NUM({ q: `Same independent x and y, but now you <b>filter</b> on the collider instead of adding it. Complete the code. About what does the last line print? Round to 2 decimals.`, v: code('n <- 1e5', 'x <- rnorm(n); y <- rnorm(n)', `c <- x + y + rnorm(n, 0, sqrt(${s2}))`, 'd <- data.frame(x, y, c)', `# TODO: slope of y on x using only rows with c > ${k}`), ans: v, tol: .02, fa: f2(v),
      h: 'subset() keeps the rows; lm() then fits y ~ x on them.', s: [`coef(lm(y ~ x, data = subset(d, ____)))["x"]`, SOL('n <- 1e5', 'x <- rnorm(n); y <- rnorm(n)', `c <- x + y + rnorm(n, 0, sqrt(${s2}))`, 'd <- data.frame(x, y, c)', `coef(lm(y ~ x, data = subset(d, c > ${k})))["x"]`)], e: `About <b>${f2(v)}</b>. Selecting rows on a collider is conditioning on it.` }); } },
  { d: 2, f: () => { const bgp = pick([.5, 1]), bup = pick([1, 2]), bpc = pick([.5, 1]), buc = pick([1, 2]), C = z6cov(['G', 'U', 'P', 'C'], { P: { G: bgp, U: bup }, C: { P: bpc, U: buc } }), v = z6ols(C, 'C', ['G', 'P'])[0];
    return NUM({ q: `Write it yourself. Grandparents G affect parents P (${bgp}); an unobserved neighborhood U affects P (${bup}) and children C (${buc}); P affects C (${bpc}); G has <b>no</b> direct effect on C. All variables standard Normal noise, 100,000 families. What is the G coefficient in C ~ G + P? Round to 2 decimals.`, ans: v, tol: .03, fa: f2(v),
      h: 'Simulate G and U first, then P, then C.', s: [`P <- ${bgp} * G + ${bup} * U + rnorm(n)`, SOL('n <- 1e5', 'G <- rnorm(n); U <- rnorm(n)', `P <- ${bgp} * G + ${bup} * U + rnorm(n)`, `C <- ${bpc} * P + ${buc} * U + rnorm(n)`, 'coef(lm(C ~ G + P))["G"]')], e: `About <b>${f2(v)}</b>, although the true direct effect is 0: conditioning on P (a collider of G and U) links G to U.` }); } },
  { d: 3, f: () => { const g = pick([.5, 1]), b = pick([.5, 1]), e = pick([-1.2, -1.5, -2]);
    return NUM({ q: `Write the second stage. Demand shocks move both price and sales; supplier cost moves price only. Complete the code to recover the true elasticity with two-stage least squares. Round to 2 decimals.`, v: code('n <- 1e5', 'cost <- rnorm(n); shock <- rnorm(n)', `log_p <- 0.5 * cost + ${g} * shock + rnorm(n, 0, 0.3)`, `log_q <- ${e} * log_p + ${b} * shock + rnorm(n)`, 'p_hat <- fitted(lm(log_p ~ cost))', '# TODO: second stage, slope of log_q on p_hat'), ans: e, tol: .06, fa: f2(e),
      h: 'Regress the outcome on the first-stage fitted values.', s: ['coef(lm(log_q ~ ____))[2]', SOL('n <- 1e5', 'cost <- rnorm(n); shock <- rnorm(n)', `log_p <- 0.5 * cost + ${g} * shock + rnorm(n, 0, 0.3)`, `log_q <- ${e} * log_p + ${b} * shock + rnorm(n)`, 'p_hat <- fitted(lm(log_p ~ cost))', 'coef(lm(log_q ~ p_hat))[2]')], e: `About <b>${f2(e)}</b>. p_hat keeps only the cost-driven part of price, which the demand shock does not touch.` }); } },
  { d: 2, f: () => { const g = pick([.5, 1]), b = pick([.5, 1]), e = pick([-1.2, -1.5]), C = z6cov(['cost', 'shock', 'p', 'q'], { p: { cost: .5, shock: g }, q: { p: e, shock: b } }, { p: .09 }), v = z6ols(C, 'q', ['p'])[0];
    return NUM({ q: `Write it yourself: simulate the same market (cost and shock standard Normal; log price = 0.5·cost + ${g}·shock + Normal(0, 0.3); log sales = ${e}·log price + ${b}·shock + Normal(0, 1)) and fit the <b>naive</b> regression of log sales on log price. About what slope do you get? Round to 2 decimals.`, ans: v, tol: .03, fa: f2(v),
      h: 'The naive slope mixes the elasticity with the shock’s effect.', s: ['coef(lm(log_q ~ log_p))[2]', SOL('n <- 1e5', 'cost <- rnorm(n); shock <- rnorm(n)', `log_p <- 0.5 * cost + ${g} * shock + rnorm(n, 0, 0.3)`, `log_q <- ${e} * log_p + ${b} * shock + rnorm(n)`, 'coef(lm(log_q ~ log_p))[2]')], e: `About <b>${f2(v)}</b>, biased toward 0 from the true ${e}: high-shock weeks have both higher prices and higher sales.` }); } },
  { d: 1, f: () => RMC({ q: 'In <code>d</code>, married depends on age and on happiness; age does not affect happiness. Which model shows a spurious age effect on happiness?', a: 'lm(happiness ~ age + married, d)', x: ['lm(happiness ~ age + I(age^2), d)', 'lm(married ~ age + happiness, d)', 'lm(happiness ~ married, d)'],
      h: 'Which model conditions on the common effect?', e: 'Adding married conditions on a collider of age and happiness.' }) },
  { d: 1, f: () => { const s = pick([-.45, -.5, -.6]);
    return MC({ q: `You cannot see the data. c is a common effect of x and y. Which number is the causal effect of x on y?${code('coef(lm(y ~ x, data = d))["x"]', '#> 0.01', 'coef(lm(y ~ x + c, data = d))["x"]', `#> ${s}`)}`, a: 'About 0', x: [`About ${s}`, `About ${fr(-s, 2)}`, `About ${fr(s / 2, 2)}`],
      h: 'Adding a collider opens a path that was closed.', s: ['The model without c leaves the collider path blocked.'], e: 'About 0. The second number is collider bias.' }); } },
  { d: 3, f: () => { const t = pick([-.2, -.25, -.1]), v = Math.sqrt(-1 / t - 1);
    return NUM({ q: `c = x + y + Normal(0, σ) with x, y independent standard Normal. For which σ does lm(y ~ x + c) give an x coefficient of ${t}? Check your answer with a simulation. Round to 2 decimals.`, ans: v, tol: .02, fa: f2(v),
      h: 'The x coefficient is −1 / (1 + σ²).', s: [`1 + σ² = ${fr(-1 / t, 2)}.`, SOL(`sigma <- ${fr(v, 4)}`, 'n <- 1e5; x <- rnorm(n); y <- rnorm(n)', 'c <- x + y + rnorm(n, 0, sigma)', 'coef(lm(y ~ x + c))["x"]   # close to the target', 'sigma')], e: `σ = <b>${f2(v)}</b>. The noisier the collider, the weaker the bias.` }); } },
  { d: 2, f: () => { const k = pick([1, 1.5]), v = Z6OR[k][0] * -1;
    return NUM({ q: `A homepage features a product if its standardized price is below −${k} <b>or</b> its rating is above ${k}. Price and rating are independent. Complete the code. About what does the last line print? Round to 2 decimals.`, v: code(z6n, 'price <- rnorm(n); rating <- rnorm(n)', '# TODO: logical vector featured', 'cor(price[featured], rating[featured])'), ans: v, tol: .03, fa: f2(v),
      h: 'Cheap or well rated.', s: [`featured <- price < -${k} | ____`, SOL(z6n, 'price <- rnorm(n); rating <- rnorm(n)', `featured <- price < -${k} | rating > ${k}`, 'cor(price[featured], rating[featured])')], e: `About <b>${f2(v)}</b>: on the homepage, expensive products look better rated, an artifact of the featuring rule.` }); } },
  { d: 1, f: () => { const bgp = pick([.5, 1, 1.5]), bpc = pick([.4, .8]), v = bgp * bpc;
    return NUM({ q: 'Same grandparent model (U is independent of G). Complete the code. About what does the last line print? Round to 2 decimals.', v: code('n <- 1e5', 'G <- rnorm(n); U <- rnorm(n)', `P <- ${bgp} * G + 1.5 * U + rnorm(n)`, `C <- ${bpc} * P + 1.5 * U + rnorm(n)`, '# TODO: coefficient of G in a regression of C on G alone'), ans: v, tol: .03, fa: f2(v),
      h: 'Without P in the model, G reaches C only through P.', s: ['coef(lm(C ~ ____))["G"]', SOL('n <- 1e5', 'G <- rnorm(n); U <- rnorm(n)', `P <- ${bgp} * G + 1.5 * U + rnorm(n)`, `C <- ${bpc} * P + 1.5 * U + rnorm(n)`, 'coef(lm(C ~ G))["G"]')], e: `About <b>${f2(v)}</b> = ${bgp} × ${bpc}: the total effect of G, all through P.` }); } },
];

// ---------- Blue · Four elemental relations and d-separation ----------
const REL6 = { fork: 'Fork (common cause)', chain: 'Chain (mediator)', collider: 'Collider (common effect)' };
const assoc6 = (k, cond) => k === 'collider' ? cond : !cond;
const m6Blue = [
  { d: 1, f: () => { const k = pick(['fork', 'chain', 'collider']);
    return MC({ q: 'Which elemental relation is this?', v: dg(k), a: REL6[k], x: [...Object.values(REL6).filter(t => t !== REL6[k]), 'Descendant (proxy of a node)'],
      h: 'Look at the arrows touching Z.', e: { fork: 'Z sends arrows to both: X ← Z → Y.', chain: 'Z passes the effect along: X → Z → Y.', collider: 'Both arrows point into Z: X → Z ← Y.' }[k] }); } },
  { d: 1, f: () => { const k = pick(['fork', 'chain', 'collider']), a = assoc6(k, false);
    return MC({ q: 'Without conditioning on anything, are X and Y associated?', v: dg(k), a: a ? 'Yes' : 'No', x: [a ? 'No' : 'Yes'],
      h: 'Only a collider blocks the path by default.', e: a ? 'Yes. Information flows through a fork or a chain.' : 'No. A collider blocks the path until you condition on it.' }); } },
  { d: 2, f: () => { const k = pick(['fork', 'chain', 'collider']), a = assoc6(k, true);
    return MC({ q: 'After conditioning on Z, are X and Y associated?', v: dg(k, { c: ['Z'] }), a: a ? 'Yes' : 'No', x: [a ? 'No' : 'Yes'],
      h: 'Conditioning closes forks and chains, and opens colliders.', e: a ? 'Yes. Conditioning on a collider opens the path.' : 'No. Conditioning on a fork or chain blocks the path.' }); } },
  tq(2, 'Conditioning on a descendant of a collider partially opens the path through the collider.', true,
    'A descendant carries information about its parent.', 'True. The more strongly D reflects Z, the more it acts like conditioning on Z.'),
  { d: 3, f: () => { const S = pick([[], ['A'], ['B'], ['A', 'B']]), open = S.includes('A') && !S.includes('B');
    return MC({ q: `Path X → A ← B → Y. Conditioning set: ${S.length ? '{' + S.join(', ') + '}' : 'nothing'}. Is the path open?`, a: open ? 'Open' : 'Closed', x: [open ? 'Closed' : 'Open'],
      h: 'A is a collider on this path, B is a fork.', s: ['Open requires: every collider conditioned on, and no non-collider conditioned on.'], e: open ? 'Open: the collider A is conditioned on and the fork B is not.' : 'Closed: either the collider A is not conditioned on, or the fork B is.' }); } },
  cq(3, 'In season → price → demand with no other arrows, which statement does the diagram imply?', 'Season ⊥ demand | price', ['Season ⊥ price | demand', 'Price ⊥ demand | season', 'Season ⊥ demand, unconditionally'],
    'It is a chain.', 'In a chain, the ends are independent once you condition on the middle.'),
];
const m6rBlue = [
  { d: 1, f: () => { const a = pick([.5, 1, 2]), b = pick([.5, 1, 1.5]), v = a * b / (a * a + 1);
    return NUM({ q: 'A fork: z causes both x and y. Complete the code. About what does the last line print? Round to 2 decimals.', v: code('n <- 1e5', 'z <- rnorm(n)', `x <- ${a} * z + rnorm(n)`, `y <- ${b} * z + rnorm(n)`, '# TODO: slope of y on x, without z'), ans: v, tol: .02, fa: f2(v),
      h: 'Regress y on x alone.', s: ['coef(lm(y ~ ____))["x"]', SOL('n <- 1e5', 'z <- rnorm(n)', `x <- ${a} * z + rnorm(n)`, `y <- ${b} * z + rnorm(n)`, 'coef(lm(y ~ x))["x"]')], e: `About <b>${f2(v)}</b> = ${a}·${b} / (${a}² + 1): a non-causal association through the fork.` }); } },
  { d: 1, f: () => { const a = pick([.5, .8, 1.5]), b = pick([.5, 1, 2]), v = a * b;
    return NUM({ q: 'A chain: x → z → y. Complete the code. About what does the last line print? Round to 2 decimals.', v: code('n <- 1e5', 'x <- rnorm(n)', `z <- ${a} * x + rnorm(n)`, `y <- ${b} * z + rnorm(n)`, '# TODO: slope of y on x, without z'), ans: v, tol: .02, fa: f2(v),
      h: 'The effect of x flows only through z.', s: ['coef(lm(y ~ ____))["x"]', SOL('n <- 1e5', 'x <- rnorm(n)', `z <- ${a} * x + rnorm(n)`, `y <- ${b} * z + rnorm(n)`, 'coef(lm(y ~ x))["x"]')], e: `About <b>${f2(v)}</b> = ${a} × ${b}: the causal effect, carried by z.` }); } },
  { d: 2, f: () => { const s1 = pick([.5, 1]), s2 = pick([1, 2]), v = -1 / (1 + s1 * s1 + s2 * s2);
    return NUM({ q: 'x → c ← y, and d is a noisy descendant of the collider c. Complete the code. About what does the last line print? Round to 2 decimals.', v: code('n <- 1e5', 'x <- rnorm(n); y <- rnorm(n)', `c <- x + y + rnorm(n, 0, ${s1})`, `d <- c + rnorm(n, 0, ${s2})`, '# TODO: x coefficient in a model of y on x and d'), ans: v, tol: .02, fa: f2(v),
      h: 'Conditioning on a descendant of a collider partly opens the path.', s: ['coef(lm(y ~ x + ____))["x"]', SOL('n <- 1e5', 'x <- rnorm(n); y <- rnorm(n)', `c <- x + y + rnorm(n, 0, ${s1})`, `d <- c + rnorm(n, 0, ${s2})`, 'coef(lm(y ~ x + d))["x"]')], e: `About <b>${f2(v)}</b> = −1 / (1 + ${s1}² + ${s2}²): weaker than conditioning on c itself (−1 / (1 + ${s1}²)).` }); } },
  { d: 2, f: () => { const a = pick([.6, .8]), b = pick([.5, .7]), C = z6cov(['X', 'Z', 'Y'], { Z: { X: a }, Y: { Z: b } }), v = z6cor(C, 'X', 'Y');
    return NUM({ q: `Write it yourself. Simulate 100,000 draws of a chain X → Z → Y with Z = ${a}·X + noise and Y = ${b}·Z + noise (all noise and X standard Normal). What is cor(X, Y)? Round to 3 decimals.`, ans: v, tol: .006, fa: f3(v),
      h: 'Simulate in causal order, then cor().', s: [`Z <- ${a} * X + rnorm(n)`, SOL('n <- 1e5', 'X <- rnorm(n)', `Z <- ${a} * X + rnorm(n)`, `Y <- ${b} * Z + rnorm(n)`, 'cor(X, Y)')], e: `About <b>${f3(v)}</b> = Cov(X, Y) / (sd X · sd Y) = ${fr(a * b, 2)} / √(${fr(C.S[2][2], 3)}).` }); } },
  { d: 3, f: () => { const a = pick([.8, 1.2]), b = pick([.5, 1]), v = a * b;
    return NUM({ q: 'The analyst wants the <b>total</b> effect of x on y in the chain x → z → y and got almost zero. What should the correct model report? Round to 2 decimals.', v: code('n <- 1e5', 'x <- rnorm(n)', `z <- ${a} * x + rnorm(n)`, `y <- ${b} * z + rnorm(n)`, 'coef(lm(y ~ x + z))["x"]', '#> 0.002'), ans: v, tol: .02, fa: f2(v),
      h: 'z is a mediator, not a confounder.', s: ['Drop z from the model.', SOL('n <- 1e5', 'x <- rnorm(n)', `z <- ${a} * x + rnorm(n)`, `y <- ${b} * z + rnorm(n)`, 'coef(lm(y ~ x))["x"]')], e: `About <b>${f2(v)}</b>. Conditioning on the middle of a chain blocks it.` }); } },
  { d: 3, f: () => MC({ q: `You cannot re-run this analysis. Which structure is consistent with the three outputs?${code('coef(lm(z ~ x, d))["x"]       #> 0.80', 'coef(lm(y ~ x, d))["x"]       #> 0.40', 'coef(lm(y ~ x + z, d))["x"]   #> 0.01')}`, a: 'A chain or a fork through z', x: ['A collider at z with no other path', 'A direct arrow from x to y only', 'Two unrelated variables x and y'],
      h: 'x and y are associated, and the association disappears given z.', s: ['Both x → z → y and x ← z → y imply that pattern.'], e: 'A chain or a fork through z: they are Markov equivalent, so these data alone cannot tell them apart.' }) },
  { d: 1, f: () => RMC({ q: 'Which line declares a fork with Z as the common cause of X and Y?', a: 'dagitty("dag{ X <- Z -> Y }")', x: ['dagitty("dag{ X -> Z -> Y }")', 'dagitty("dag{ X -> Z <- Y }")', 'dagitty("dag{ Z <- X -> Y }")'],
      h: 'In a fork, both arrows leave Z.', e: '<code>X &lt;- Z -&gt; Y</code>: Z points to both.' }) },
  { d: 1, f: () => { const r1 = pick([.5, .6, .8]), r2 = pick([.5, .7, .9]), v = r1 * r2;
    return NUM({ q: 'Standardized chain weather → traffic → sales. Complete the code. About what does the last line print? Round to 2 decimals.', v: code('n <- 1e5', 'weather <- rnorm(n)', `traffic <- ${r1} * weather + rnorm(n, 0, sqrt(1 - ${r1}^2))`, `sales <- ${r2} * traffic + rnorm(n, 0, sqrt(1 - ${r2}^2))`, '# TODO: correlation between weather and sales'), ans: v, tol: .01, fa: f2(v),
      h: 'One cor() call.', s: ['cor(____, ____)', SOL('n <- 1e5', 'weather <- rnorm(n)', `traffic <- ${r1} * weather + rnorm(n, 0, sqrt(1 - ${r1}^2))`, `sales <- ${r2} * traffic + rnorm(n, 0, sqrt(1 - ${r2}^2))`, 'cor(weather, sales)')], e: `About <b>${f2(v)}</b> = ${r1} × ${r2}: correlations multiply along a standardized chain.` }); } },
  { d: 2, f: () => { const a = pick([.6, 1]), b = pick([.5, .8]), v = a * b / (a * a + 1);
    return NUM({ q: 'A tough schedule (z) lowers both a team’s wins (x) and its power-ranking score (y); wins do not affect the ranking here. Complete the code. About what does the last line print? Round to 2 decimals.', v: code('n <- 1e5', 'z <- rnorm(n)                # schedule strength', `x <- -${a} * z + rnorm(n)     # wins`, `y <- -${b} * z + rnorm(n)     # ranking score`, '# TODO: slope of y on x, ignoring z'), ans: v, tol: .02, fa: f2(v),
      h: 'Two negative arrows out of a fork give a positive association.', s: ['coef(lm(y ~ x))["x"]', SOL('n <- 1e5', 'z <- rnorm(n)', `x <- -${a} * z + rnorm(n)`, `y <- -${b} * z + rnorm(n)`, 'coef(lm(y ~ x))["x"]')], e: `About <b>${f2(v)}</b> = (−${a})(−${b}) / (${a}² + 1), purely through the schedule.` }); } },
  { d: 3, f: () => { const w = pick([.5, 1]), v = Z6CLOSE[w];
    return NUM({ q: `Write it yourself. Home and away scoring strengths are independent standard Normal. A study keeps only "close" games, where |home − away| &lt; ${w}. Simulate 100,000 games: what is the correlation between home and away strength in the close games? Round to 2 decimals.`, ans: v, tol: .02, fa: f2(v),
      h: 'Closeness depends on both teams: a collider. Filter, then cor().', s: [`close <- abs(home - away) < ${w}`, SOL('n <- 1e5', 'home <- rnorm(n); away <- rnorm(n)', `close <- abs(home - away) < ${w}`, 'cor(home[close], away[close])')], e: `About <b>${f2(v)}</b>, a strong positive correlation created only by keeping close games.` }); } },
];

// ---------- Purple · Backdoor criterion ----------
const confSlope = (a, b, c) => b + a * c / (a * a + 1);
const m6Purple = [
  cq(1, 'A backdoor path from X to Y is…', 'A path that starts with an arrow into X', ['A path that starts with an arrow out of X', 'A path that ends with an arrow into Y', 'A path through an unobserved variable'],
    'Look at the first arrow.', 'Backdoor paths enter X from behind. When open, they add non-causal association.'),
  tq(1, 'Randomizing the treatment closes every backdoor path.', true,
    'What does randomization do to the arrows into X?', 'True. If a coin decides X, nothing else causes X, so no path starts with an arrow into X.'),
  { d: 2, f: () => { const k = pick(['price', 'roads', 'waffle']), ex = { price: ['P', 'D', 1, 1], roads: ['X', 'Y', 2, 1], waffle: ['W', 'D', 4, 3] }[k], askOpen = pick([true, false]), v = askOpen ? ex[3] : ex[2];
    return NUM({ q: `How many backdoor paths from ${ex[0]} to ${ex[1]} are ${askOpen ? '<b>open</b> (with no adjustment)' : 'there in total'}?`, v: dg(k) + leg(k), ans: v,
      h: `List paths that start with an arrow into ${ex[0]}.`, s: [{ price: ['P ← S → D.'], roads: ['X ← U ← A → C → Y (open).', 'X ← U → B ← C → Y (closed at the collider B).'], waffle: ['W ← S → A → D, W ← S → M → D, W ← S → A → M → D are open.', 'W ← S → M ← A → D is closed at the collider M.'] }[k].join(' ')], e: `<b>${v}</b>.` }); } },
  { d: 2, f: () => { const k = pick(['price', 'roads', 'waffle']), o = { price: ['{S}', ['{}', '{D}', '{P}']], roads: ['{C}', ['{U}', '{B}', '{}']], waffle: ['{S}', ['{M}', '{A}', '{}']] }[k];
    return MC({ q: `Which is a valid adjustment set for the effect of ${k === 'waffle' ? 'W on D' : k === 'price' ? 'P on D' : 'X on Y'}?`, v: dg(k) + leg(k), a: o[0], x: o[1],
      h: 'Close every open backdoor without opening a collider; unobserved variables are not available.', e: { price: '{S} closes P ← S → D.', roads: '{C} closes the open path at C; {A} also works. U is unobserved and B is a collider.', waffle: '{S} closes all three open paths. {A, M} also works; {M} alone opens the collider path.' }[k] }); } },
  { d: 3, f: () => { const a = pick([1, 2]), b = pick([-1, -2]), c = pick([1, 2, 3]), v = confSlope(a, b, c);
    return NUM({ q: `Season raises price (effect ${a}) and demand (effect ${c}). The causal effect of price on demand is ${b}. All noise terms and the season variable have variance 1. What slope does a regression of demand on price <b>alone</b> estimate? Round to 2 decimals.`, v: dg('price') + leg('price'), ans: v, tol: .006, fa: f2(v),
      h: 'slope = b + a·c / (a² + 1).', s: [`${b} + ${a} × ${c} / (${a}² + 1).`], e: `<b>${f2(v)}</b> instead of ${b}. The open backdoor through season makes demand look less price-sensitive.` }); } },
  cq(3, 'Why must an adjustment set contain no descendant of the exposure X?', 'It may be a mediator or a collider', ['It is usually measured with more error', 'It makes the regression non-linear in X', 'It always has a zero effect on Y'],
    'Recall post-treatment bias and collider bias.', 'Both biases come from conditioning on consequences of X.'),
];
const m6rPurple = [
  { d: 1, f: () => { const a = pick([.6, .8, 1]), c = pick([1, 1.5]), e = pick([-1.2, -.8]), v = c * a / (a * a + 1);
    return NUM({ q: 'Season drives both price and demand. Complete the code: how far is the naive slope from the adjusted one? Round to 2 decimals.', v: code('n <- 1e5', 'season <- rnorm(n)', `price <- ${a} * season + rnorm(n)`, `demand <- ${e} * price + ${c} * season + rnorm(n)`, 'naive <- coef(lm(demand ~ price))["price"]', '# TODO: adjusted slope of price', 'naive - adjusted'), ans: v, tol: .02, fa: f2(v),
      h: 'Close the backdoor through season.', s: ['adjusted <- coef(lm(demand ~ price + ____))["price"]', SOL('n <- 1e5', 'season <- rnorm(n)', `price <- ${a} * season + rnorm(n)`, `demand <- ${e} * price + ${c} * season + rnorm(n)`, 'naive <- coef(lm(demand ~ price))["price"]', 'adjusted <- coef(lm(demand ~ price + season))["price"]', 'naive - adjusted')], e: `About <b>${f2(v)}</b> = ${c}·${a} / (${a}² + 1): the confounding bias.` }); } },
  { d: 2, f: () => { const a1 = pick([.5, 1]), a2 = pick([.5, 1]), c2 = pick([1, 1.5]), be = pick([-.5, -1]), v = be + c2 * a2 / (a2 * a2 + 1);
    return NUM({ q: `Write it yourself. Rest days (x) depend on travel (z1, effect ${a1}) and schedule density (z2, effect ${a2}); performance (y) = ${be}·x + 0.8·z1 + ${c2}·z2 + noise; all noise and z's standard Normal; 100,000 games. If you adjust for travel but <b>forget</b> schedule density, what x coefficient do you get? Round to 2 decimals.`, ans: v, tol: .02, fa: f2(v),
      h: 'One backdoor stays open, through z2.', s: ['coef(lm(y ~ x + z1))["x"]', SOL('n <- 1e5', 'z1 <- rnorm(n); z2 <- rnorm(n)', `x <- ${a1} * z1 + ${a2} * z2 + rnorm(n)`, `y <- ${be} * x + 0.8 * z1 + ${c2} * z2 + rnorm(n)`, 'coef(lm(y ~ x + z1))["x"]')], e: `About <b>${f2(v)}</b> = ${be} + ${c2}·${a2} / (${a2}² + 1). Adjust for both to recover ${be}.` }); } },
  { d: 2, f: () => MC({ q: `The DAG gives these minimal adjustment sets. You measured A and B, but not C. With data frame <code>d</code>, which model estimates the effect of X on Y?${code('adjustmentSets(dag, exposure = "X", outcome = "Y")', '#> { C }', '#> { A, B }')}`, a: '<code>lm(Y ~ X + A + B, d)</code>', x: ['<code>lm(Y ~ X + A, d)</code>', '<code>lm(Y ~ X + B, d)</code>', '<code>lm(Y ~ X, d)</code>'],
      h: 'Each line is one complete set; you need all variables of one set.', s: ['{C} is not available, so use {A, B}.'], e: 'Use the full set {A, B}. Either alone leaves a backdoor open.' }) },
  { d: 3, f: () => { const a = pick([60, 80]), b = pick([.2, .5]), c = pick([5, 10]), f = pick([.8, 1.2]), v = c + a * b;
    return NUM({ q: 'Promotions are planned from a demand forecast; the promotion raises traffic, which raises sales. The analyst wants the <b>total</b> promotion effect, but the model is wrong. What should the correct model report? Round to 0 decimals.', v: code('n <- 1e5', 'forecast <- rnorm(n)', `promo <- rbinom(n, 1, plogis(${f} * forecast))`, `traffic <- 500 + ${a} * promo + rnorm(n, 0, 10)`, `sales <- ${c} * promo + ${b} * traffic + 20 * forecast + rnorm(n, 0, 10)`, 'coef(lm(sales ~ promo + forecast + traffic))["promo"]', `#> ${c}`), ans: v, tol: Math.max(1, v * .03), fa: fr(v, 0),
      h: 'Keep the confounder, drop the mediator.', s: ['coef(lm(sales ~ promo + forecast))["promo"]', SOL('n <- 1e5', 'forecast <- rnorm(n)', `promo <- rbinom(n, 1, plogis(${f} * forecast))`, `traffic <- 500 + ${a} * promo + rnorm(n, 0, 10)`, `sales <- ${c} * promo + ${b} * traffic + 20 * forecast + rnorm(n, 0, 10)`, 'coef(lm(sales ~ promo + forecast))["promo"]')], e: `About <b>${fr(v, 0)}</b> = ${c} + ${a} × ${b}. Forecast closes the backdoor; traffic must stay out.` }); } },
  { d: 1, f: () => RMC({ q: 'In <code>d</code>, season confounds price and demand. Which model estimates the causal effect of price?', a: 'lm(demand ~ price + season, d)', x: ['lm(demand ~ price + price:season, d)', 'lm(price ~ demand + season, d)', 'lm(log(demand) ~ season, d)'],
      h: 'Close the backdoor price ← season → demand.', e: 'Adjusting for season blocks the only backdoor path.' }) },
  { d: 2, f: () => { const e = pick([-.6, -1.4, -2.2]), c = pick([.8, 1.2]), v = (Math.pow(1.1, 1 + e) - 1) * 100;
    return NUM({ q: 'Competitor price and season both confound your price. Complete the code: what revenue change (%) does the adjusted elasticity imply for a 10% price increase? Round to 1 decimal.', v: code('n <- 1e5', 'season <- rnorm(n); comp <- rnorm(n)', 'log_p <- 0.5 * season + 0.5 * comp + rnorm(n, 0, 0.5)', `log_q <- ${e} * log_p + ${c} * season + 0.7 * comp + rnorm(n, 0, 0.5)`, '# TODO: adjusted elasticity eps', '100 * (1.1^(1 + eps) - 1)'), ans: v, tol: .4, fa: fx(v, 1),
      h: 'Adjust for both confounders, then use revenue ∝ P^(1+ε).', s: ['eps <- coef(lm(log_q ~ log_p + season + comp))["log_p"]', SOL('n <- 1e5', 'season <- rnorm(n); comp <- rnorm(n)', 'log_p <- 0.5 * season + 0.5 * comp + rnorm(n, 0, 0.5)', `log_q <- ${e} * log_p + ${c} * season + 0.7 * comp + rnorm(n, 0, 0.5)`, 'eps <- coef(lm(log_q ~ log_p + season + comp))["log_p"]', '100 * (1.1^(1 + eps) - 1)')], e: `About <b>${fx(v, 1)}%</b>, from ε ≈ ${e}. ${e < -1 ? 'Elastic: a price rise loses revenue.' : 'Inelastic: a price rise gains revenue.'}` }); } },
  { d: 3, f: () => { const be = pick([.5, 1]), C = z6cov(['U1', 'U2', 'X', 'M', 'Y'], { X: { U1: 1 }, M: { U1: 1, U2: 1 }, Y: { X: be, U2: 1 } }), v = z6ols(C, 'Y', ['X', 'M'])[0];
    return NUM({ q: `Write it yourself (M-bias). Unobserved U1 → X and U1 → M; unobserved U2 → M and U2 → Y; X → Y with effect ${be}. All coefficients 1 except X → Y; standard Normal noise; 100,000 rows. M is measured <b>before</b> X. What X coefficient do you get if you adjust for M? Round to 2 decimals.`, ans: v, tol: .02, fa: f2(v),
      h: 'M is a collider of U1 and U2: adjusting for it opens X ← U1 → M ← U2 → Y.', s: ['coef(lm(Y ~ X + M))["X"]', SOL('n <- 1e5', 'U1 <- rnorm(n); U2 <- rnorm(n)', 'X <- U1 + rnorm(n)', 'M <- U1 + U2 + rnorm(n)', `Y <- ${be} * X + U2 + rnorm(n)`, 'coef(lm(Y ~ X + M))["X"]')], e: `About <b>${f2(v)}</b>, not ${be}. A pre-treatment variable can still be a bad control.` }); } },
  { d: 2, f: () => { const e = pick([-.3, -.5, -.8, -1.3]), v = (Math.pow(1.1, 1 + e) - 1) * 100;
    return NUM({ q: `You do not have the data. The adjusted model printed this elasticity. What revenue change (%) does it imply for a 10% price increase? Round to 1 decimal.${code('coef(lm(log_q ~ log_p + season + comp_price, data = weekly))["log_p"]', `#> ${e}`)}`, ans: v, tol: .06, fa: fx(v, 1),
      h: 'Revenue = P × Q ∝ P^(1 + ε).', s: [`1.1^(1 ${e < 0 ? '−' : '+'} ${fr(Math.abs(e), 2)}) − 1.`], e: `<b>${fx(v, 1)}%</b>.` }); } },
  { d: 1, f: () => { const a = pick([.5, 1]), c = pick([.5, 1]), v = c * a / (a * a + 1);
    return NUM({ q: 'Travel lowers both rest days and performance. Complete the code: what is the confounding bias in the naive rest-day effect? Round to 2 decimals.', v: code('n <- 1e5', 'travel <- rnorm(n)', `rest <- -${a} * travel + rnorm(n)`, `perf <- 0.3 * rest - ${c} * travel + rnorm(n)`, 'naive <- coef(lm(perf ~ rest))["rest"]', '# TODO: adjusted effect of rest', 'naive - adjusted'), ans: v, tol: .02, fa: f2(v),
      h: 'Adjust for the common cause.', s: ['adjusted <- coef(lm(perf ~ rest + ____))["rest"]', SOL('n <- 1e5', 'travel <- rnorm(n)', `rest <- -${a} * travel + rnorm(n)`, `perf <- 0.3 * rest - ${c} * travel + rnorm(n)`, 'naive <- coef(lm(perf ~ rest))["rest"]', 'adjusted <- coef(lm(perf ~ rest + travel))["rest"]', 'naive - adjusted')], e: `About <b>${f2(v)}</b>: teams that travel less both rest more and play better, which inflates the naive estimate.` }); } },
  { d: 3, f: () => { const a = pick([.5, 1]), m = pick([.6, 1]), dir = pick([.2, .4]), v = dir + a * m;
    return NUM({ q: `Write it yourself. Z → X (1), Z → Y (1), X → M (${a}), M → Y (${m}), X → Y directly (${dir}); standard Normal noise; 100,000 rows. Fit the model that gives the <b>total</b> effect of X on Y. What is it? Round to 2 decimals.`, ans: v, tol: .02, fa: f2(v),
      h: 'Adjust for the confounder Z, not for the mediator M.', s: ['coef(lm(Y ~ X + Z))["X"]', SOL('n <- 1e5', 'Z <- rnorm(n)', 'X <- Z + rnorm(n)', `M <- ${a} * X + rnorm(n)`, `Y <- ${dir} * X + ${m} * M + Z + rnorm(n)`, 'coef(lm(Y ~ X + Z))["X"]')], e: `About <b>${f2(v)}</b> = ${dir} + ${a} × ${m}.` }); } },
];

// ---------- Brown · Testable implications and good and bad controls ----------
const CTRL6 = [
  ['confounder: causes both price and demand', 'Good control: removes bias'],
  ['mediator: caused by price, causes demand', 'Bad control: creates bias'],
  ['collider: caused by both price and demand', 'Bad control: creates bias'],
  ['causes demand only', 'Neutral: improves precision'],
  ['causes price only', 'Neutral: reduces precision'],
];
const CTRLOPT = ['Good control: removes bias', 'Bad control: creates bias', 'Neutral: improves precision', 'Neutral: reduces precision'];
const m6Brown = [
  { d: 1, f: () => { const [r, a] = pick(CTRL6);
    return MC({ q: `You estimate the effect of price on demand. A candidate control is a <b>${r}</b>. Classify it.`, a, x: CTRLOPT.filter(t => t !== a),
      h: 'Does it open, close or leave untouched the paths between price and demand?', e: `${a}.` }); } },
  tq(1, 'If the data agree with every conditional independence implied by a DAG, the DAG is correct.', false,
    'Can two different DAGs imply the same independencies?', 'False. Markov-equivalent DAGs pass the same tests; the data are only consistent with the DAG.'),
  { d: 2, f: () => MC({ q: 'Which independence does this DAG imply?', v: dg('waffle') + leg('waffle'), a: 'M ⊥ W | S', x: ['M ⊥ S | W', 'A ⊥ M | S', 'D ⊥ W | S'],
      h: 'Which pairs have no arrow between them, and what closes their paths?', e: 'M and W are connected only through S (and paths via D, a collider). Conditioning on S closes them.' }) },
  { d: 2, f: () => { const k = pick([['A → B → C', 1], ['A → B → C → D', 3], ['A → B ← C', 1], ['A → B, A → C, B → D, C → D', 2]]);
    return NUM({ q: `How many minimal conditional independencies does the DAG <b>${k[0]}</b> imply (one per non-adjacent pair)?`, ans: k[1],
      h: 'Count the pairs with no arrow between them.', s: ['Each non-adjacent pair gives one implied independence.'], e: `<b>${k[1]}</b>.` }); } },
  cq(2, 'The DAG implies M ⊥ W | S. Regressing M on W and S gives β<sub>W</sub> = 0.02, 89% interval [−0.10, 0.14]. Conclusion:', 'The DAG is consistent with these data', ['The DAG is proven correct by this test', 'The DAG is wrong about M and W', 'W has no effect on anything in the DAG'],
    'What is the most a passed test can tell you?', 'Consistent, not proven: other DAGs could imply the same.'),
  cq(3, 'The same test gives β<sub>W</sub> = 0.50, 89% interval [0.30, 0.70]. Conclusion:', 'The DAG misses a link between M and W', ['The DAG is fine; S was measured badly', 'W should be added to every model', 'The interval is too wide to tell'],
    'The implication failed.', 'A failed implication means some path between M and W remains open: add an arrow or a confounder and re-derive.'),
];
const m6rBrown = [
  { d: 1, f: () => { const c = pick([.3, .5, .8]);
    return NUM({ q: `Your DAG says A → S → W, which implies A ⟂ W | S. The data were actually generated with an extra direct arrow A → W. Complete the code. About what does the last line print? Round to 2 decimals.`, v: code('n <- 1e5', 'A <- rnorm(n)', 'S <- A + rnorm(n)', `W <- 0.7 * S + ${c} * A + rnorm(n)`, '# TODO: the coefficient that tests A ⟂ W | S'), ans: c, tol: .02, fa: f2(c),
      h: 'Condition on S, look at A.', s: ['coef(lm(W ~ A + ____))["A"]', SOL('n <- 1e5', 'A <- rnorm(n)', 'S <- A + rnorm(n)', `W <- 0.7 * S + ${c} * A + rnorm(n)`, 'coef(lm(W ~ A + S))["A"]')], e: `About <b>${f2(c)}</b>, clearly not 0: the implication fails, so the DAG is missing an arrow.` }); } },
  { d: 2, f: () => { const bw = pick([1, 2, 3]), s = pick([1, 2]), v = s / Math.sqrt(bw * bw + s * s);
    return NUM({ q: 'w affects y only (a good control for precision). Complete the code: by what factor does adding w shrink the standard error of the x coefficient? Round to 2 decimals.', v: code('n <- 1e5', 'x <- rnorm(n); w <- rnorm(n)', `y <- 2 * x + ${bw} * w + rnorm(n, 0, ${s})`, 'se <- function(m) summary(m)$coefficients["x", "Std. Error"]', '# TODO: ratio se(with w) / se(without w)'), ans: v, tol: .02, fa: f2(v),
      h: 'Fit both models and divide their standard errors.', s: ['se(lm(y ~ x + w)) / se(lm(y ~ ____))', SOL('n <- 1e5', 'x <- rnorm(n); w <- rnorm(n)', `y <- 2 * x + ${bw} * w + rnorm(n, 0, ${s})`, 'se <- function(m) summary(m)$coefficients["x", "Std. Error"]', 'se(lm(y ~ x + w)) / se(lm(y ~ x))')], e: `About <b>${f2(v)}</b> = σ / √(${bw}² + σ²): w removes outcome noise.` }); } },
  { d: 2, f: () => { const a = pick([1, 2, 3]), v = Math.sqrt(a * a + 1);
    return NUM({ q: 'z affects x only (a bad control for precision). Complete the code: by what factor does adding z <b>inflate</b> the standard error of the x coefficient? Round to 2 decimals.', v: code('n <- 1e5', 'z <- rnorm(n)', `x <- ${a} * z + rnorm(n)`, 'y <- 1 * x + rnorm(n)', 'se <- function(m) summary(m)$coefficients["x", "Std. Error"]', '# TODO: ratio se(with z) / se(without z)'), ans: v, tol: .03, fa: f2(v),
      h: 'Adding z removes most of the variation in x.', s: ['se(lm(y ~ x + z)) / se(lm(y ~ x))', SOL('n <- 1e5', 'z <- rnorm(n)', `x <- ${a} * z + rnorm(n)`, 'y <- 1 * x + rnorm(n)', 'se <- function(m) summary(m)$coefficients["x", "Std. Error"]', 'se(lm(y ~ x + z)) / se(lm(y ~ x))')], e: `About <b>${f2(v)}</b> = √(${a}² + 1). No bias, but a noisier estimate.` }); } },
  { d: 3, f: () => MC({ q: `You cannot re-run this. Your DAG implies three conditional independencies; these are the coefficients that test them. Which implication fails?${code('#> (1) A _||_ W | S    coef = 0.02  (se 0.03)', '#> (2) D _||_ S | A, M  coef = 0.41  (se 0.05)', '#> (3) M _||_ W | S    coef = -0.03 (se 0.04)')}`, a: 'Only (2)', x: ['Only (1)', 'Only (3)', '(1) and (3)'],
      h: 'Compare each coefficient with its standard error.', s: ['(2) is about 8 standard errors from 0; the others are within 1.'], e: 'Only (2): the DAG is missing a path between D and S.' }) },
  { d: 1, f: () => RMC({ q: 'Which line marks the exposure and the outcome inside the DAG text?', a: 'dagitty("dag{ X [exposure] Y [outcome] X -> Y }")', x: ['dagitty("dag{ X -> Y }", exposure = Y)', 'dagitty("dag{ exposure: X outcome: Y }")', 'dagitty("dag{ X [outcome] Y [exposure] X -> Y }")'],
      h: 'Tags go in square brackets after the variable name.', e: '<code>X [exposure]</code> and <code>Y [outcome]</code> inside the DAG string.' }) },
  { d: 2, f: () => { const r1 = pick([.6, .8]), r2 = pick([.5, .7]), dw = pick([.2, .3]), C = z6cov(['W', 'T', 'S'], { T: { W: r1 }, S: { T: r2, W: dw } }), rt = z6ols(C, 'S', ['T']), rw = z6ols(C, 'W', ['T']);
    const vs = C.S[2][2] - rt[0] * C.S[1][2], vw = C.S[0][0] - rw[0] * C.S[0][1], cv = C.S[0][2] - rw[0] * C.S[1][2], v = cv / Math.sqrt(vs * vw);
    return NUM({ q: `Write it yourself. Weather → traffic (${r1}) → sales (${r2}), plus a direct weather → sales effect (${dw}); all noise standard Normal; 100,000 days. Compute the <b>partial correlation</b> of weather and sales given traffic (correlate the residuals of each on traffic). Round to 3 decimals.`, ans: v, tol: .006, fa: f3(v),
      h: 'Residualize both variables on traffic, then correlate the residuals.', s: ['cor(resid(lm(weather ~ traffic)), resid(lm(sales ~ traffic)))', SOL('n <- 1e5', 'weather <- rnorm(n)', `traffic <- ${r1} * weather + rnorm(n)`, `sales <- ${r2} * traffic + ${dw} * weather + rnorm(n)`, 'cor(resid(lm(weather ~ traffic)), resid(lm(sales ~ traffic)))')], e: `About <b>${f3(v)}</b>, not 0: the chain-only DAG fails its test because of the direct effect.` }); } },
  { d: 2, f: () => { const bw = pick([2, 4]), s = pick([2, 3]), v = s / Math.sqrt(bw * bw + s * s);
    return NUM({ q: 'Rest days affect the point margin but are unrelated to home advantage. Complete the code: by what factor does adding rest shrink the standard error of the home coefficient? Round to 2 decimals.', v: code('n <- 1e5', 'home <- rbinom(n, 1, 0.5); rest <- rnorm(n)', `margin <- 3 * home + ${bw} * rest + rnorm(n, 0, ${s})`, 'se <- function(m) summary(m)$coefficients["home", "Std. Error"]', '# TODO: ratio se(with rest) / se(without rest)'), ans: v, tol: .02, fa: f2(v),
      h: 'Same recipe as for any precision control.', s: ['se(lm(margin ~ home + rest)) / se(lm(margin ~ home))', SOL('n <- 1e5', 'home <- rbinom(n, 1, 0.5); rest <- rnorm(n)', `margin <- 3 * home + ${bw} * rest + rnorm(n, 0, ${s})`, 'se <- function(m) summary(m)$coefficients["home", "Std. Error"]', 'se(lm(margin ~ home + rest)) / se(lm(margin ~ home))')], e: `About <b>${f2(v)}</b> = σ / √(${bw}² + σ²).` }); } },
  { d: 3, f: () => MC({ q: `You cannot re-run this. These implied independencies were checked against data and all hold. Which statement is justified?${code('#> X _||_ Y | Z   coef = 0.01 (se 0.02)', '#> (no other implications)')}`, a: 'Chain and fork through Z both fit', x: ['The DAG must be a chain X → Z → Y', 'The DAG must be a fork X ← Z → Y', 'Z must be a collider of X and Y'],
      h: 'Which DAGs imply exactly X ⟂ Y | Z?', s: ['X → Z → Y, X ← Z ← Y and X ← Z → Y share that implication; a collider does not.'], e: 'They are Markov equivalent: the data cannot pick between the chain and the fork.' }) },
  { d: 1, f: () => MC({ q: `What does this output mean?${code('g <- dagitty("dag{ X -> Y; X -> Z; Z -> Y }")', 'impliedConditionalIndependencies(g)', '#> (prints nothing)')}`, a: 'Every pair of variables is adjacent', x: ['The DAG contains a cycle through X and Y', 'X and Y are independent given Z', 'dagitty could not parse the DAG text'],
      h: 'An implication needs a pair of variables with no arrow between them.', s: ['X–Y, X–Z and Z–Y are all connected by arrows.'], e: 'No testable implications: every pair is adjacent, so any data fit this DAG.' }) },
  { d: 3, f: () => { const be = pick([1, 2]), sd = pick([1, 2]), C = z6cov(['X', 'Y', 'D'], { Y: { X: be }, D: { Y: 1 } }, { D: sd * sd }), v = z6ols(C, 'Y', ['X', 'D'])[0];
    return NUM({ q: `Write it yourself. y = ${be}·x + Normal(0, 1) and d = y + Normal(0, ${sd}) is a descendant of the outcome (say, next month's review score). 100,000 rows. What x coefficient do you get if you wrongly control for d? Round to 2 decimals.`, ans: v, tol: .02, fa: f2(v),
      h: 'Controlling for a consequence of y absorbs part of x’s effect.', s: ['coef(lm(y ~ x + d))["x"]', SOL('n <- 1e5', 'x <- rnorm(n)', `y <- ${be} * x + rnorm(n)`, `d <- y + rnorm(n, 0, ${sd})`, 'coef(lm(y ~ x + d))["x"]')], e: `About <b>${f2(v)}</b> instead of ${be}: a bad control even though it never touches x.` }); } },
];

const BOSS6 = {
  white: () => { const a = pick([.1, .2]), b = pick([.3, .4]);
    return { ref: 'Inspired by the grant-selection example at the start of the chapter', parts: [
      MC({ q: `(a) Independent conditions A and B with rates ${pc(a)} and ${pc(b)}; a clinic admits anyone with either. Among admitted patients <b>without</b> B, what is Pr(A)?`, a: '1', x: [fr(a, 2), fr(b, 2), fr(a + b - a * b, 2)], h: '', s: [], e: `<b>1</b>: without B, the only way in is A. Among admitted patients with B, Pr(A) stays ${fr(a, 2)}.` }),
      NUM({ q: '(b) Scores M, V ∈ {1, 2, 3}, independent and equally common; keep if M + V ≥ 5. Average V among kept products with M = 2?', ans: avgV(5, 2), h: '', s: [], e: 'Only V = 3 qualifies: <b>3</b>.' }),
      MC({ q: '(c) Independent scores n and t. You keep only units with n − t > 1. Among them, the correlation of n and t is…', a: 'Positive', x: ['Negative', 'About zero', 'Exactly 1'], h: '', e: 'The kept band runs along n − t = constant, so n and t move together.' })] }; },
  yellow: () => { const s = pick([3, 2]), f = pick([.4, .5]);
    return { ref: 'Inspired by the leg-length and milk-energy examples (6.1)', parts: [
      NUM({ q: `(a) sd(β<sub>1</sub>) = sd(β<sub>2</sub>) = ${s}, correlation −0.98. sd of β<sub>1</sub> + β<sub>2</sub>? Round to 2 decimals.`, ans: s * Math.sqrt(.04), tol: .006, fa: f2(s * .2), h: '', s: [], e: `<b>${f2(s * .2)}</b>.` }),
      NUM({ q: `(b) Each leg is ${pc(f)} of height. Posterior mean of β<sub>left</sub> + β<sub>right</sub>?`, ans: 1 / f, tol: .006, fa: f2(1 / f), h: '', s: [], e: `<b>${f2(1 / f)}</b>.` }),
      MC({ q: '(c) Fat and lactose are both strong alone and weak together. Which statement is right?', a: 'Each adds little once the other is known', x: ['Neither one predicts milk energy at all', 'One of them must be removed from the model', 'The model is misspecified and must be refit'], h: '', e: 'The model answers “what does one add given the other?”: little.' })] }; },
  orange: () => { const a = pick([100, 150]), b = pick([.2, .4]), c = pick([5, 8]);
    return { ref: 'Inspired by the plant-and-fungus example (6.2) and practice problems 6M', parts: [
      NUM({ q: `(a) Promotion → traffic (+${a} visits), each visit +${b} units, plus a direct +${c} units. Total effect?`, ans: c + a * b, tol: .01, fa: fr(c + a * b, 1), h: '', s: [], e: `<b>${fr(c + a * b, 1)}</b>.` }),
      NUM({ q: '(b) Same setting. What does a regression on promotion and traffic report for promotion?', ans: c, h: '', s: [], e: `<b>${c}</b>: the direct effect.` }),
      MC({ q: '(c) Fungus is measured, but only for plants that survived; the treatment also raises survival. Analyzing survivors only adds…', a: 'Collider bias on top of post-treatment bias', x: ['No bias, since survival is not in the model', 'Only random noise from the smaller sample', 'A larger treatment effect, always'], h: '', e: 'Survival is caused by the treatment and by growth-related factors; filtering on it is conditioning on a collider.' })] }; },
  green: () => { const s = pick([1, 2]);
    return { ref: 'Inspired by the happiness-and-age and grandparent examples (6.3)', parts: [
      NUM({ q: `(a) x, y independent; c = x + y + Normal(0, ${s}). Coefficient of x in lm(y ~ x + c)? Round to 2 decimals.`, ans: -1 / (1 + s * s), tol: .006, fa: f2(-1 / (1 + s * s)), h: '', s: [], e: `<b>${f2(-1 / (1 + s * s))}</b>.` }),
      MC({ q: '(b) True direct effect of G on C is 0; U raises P and C. Sign of G in C ~ G + P?', a: 'Negative', x: ['Positive', 'About zero'], h: '', e: 'Negative.' }),
      MC({ q: '(c) U lowers P but raises C. Sign of G in C ~ G + P?', a: 'Positive', x: ['Negative', 'About zero'], h: '', e: 'Within a P stratum, high G now means high U, and high U raises C.' })] }; },
  blue: () => { const a = pick([1, 2]), b = pick([1, 3]);
    return { ref: 'Inspired by the four elemental confounds (6.4)', parts: [
      NUM({ q: `(a) z causes x (×${a}) and y (×${b}), unit-variance noise. Slope of y on x alone? Round to 2 decimals.`, ans: a * b / (a * a + 1), tol: .006, fa: f2(a * b / (a * a + 1)), h: '', s: [], e: `<b>${f2(a * b / (a * a + 1))}</b>.` }),
      MC({ q: '(b) Path X ← A → B ← C → Y. Conditioning on B only. The path is…', a: 'Open', x: ['Closed'], h: '', e: 'Forks A and C are not conditioned on; the collider B is.' }),
      MC({ q: '(c) Path X ← A → B ← C → Y. Conditioning on {B, C}. The path is…', a: 'Closed', x: ['Open'], h: '', e: 'C is a non-collider and is conditioned on.' })] }; },
  purple: () => { const a = pick([1, 2]), c = pick([2, 3]);
    return { ref: 'Inspired by the two-roads and waffle-divorce examples (6.4)', parts: [
      NUM({ q: `(a) Season → price (${a}), season → demand (${c}), price → demand (−1). Slope of demand on price alone? Round to 2 decimals.`, ans: confSlope(a, -1, c), tol: .006, fa: f2(confSlope(a, -1, c)), h: '', s: [], e: `<b>${f2(confSlope(a, -1, c))}</b>.` }),
      NUM({ q: '(b) In the region DAG, how many backdoor paths run from W to D in total?', ans: 4, h: '', s: [], e: '<b>4</b>, of which 3 are open.' }),
      MC({ q: '(c) Which set is valid in the region DAG?', a: '{A, M}', x: ['{M}', '{A, D}', '{M, D}'], h: '', e: '{A, M}: A closes the paths through A, so conditioning on the collider M is harmless.' })] }; },
  brown: () => ({ ref: 'Inspired by practice problems 6H and the waffle-divorce implications', parts: [
      NUM({ q: '(a) How many independencies does A → B → C → D imply?', ans: 3, h: '', s: [], e: '<b>3</b>.' }),
      NUM({ q: '(b) How many DAGs are Markov-equivalent to X → Z → Y (including itself)?', ans: 3, h: '', s: [], e: '<b>3</b>.' }),
      MC({ q: '(c) Estimating the effect of price on demand: a variable caused by both price and demand is a…', a: 'Bad control', x: ['Good control', 'Neutral control'], h: '', e: 'It is a collider.' })] }),
};

const CH6_BELTS = [
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#C9CDCB', section: '6.0 Selection bias', skill: 'Berkson’s paradox', blurb: 'Filters create correlations.', gens: m6White, rgens: m6rWhite, boss: BOSS6.white, rnote: ['n <- rnorm(200); t <- rnorm(200)', 's <- n + t', 'sel <- s >= quantile(s, 0.9)  # top 10%', 'cor(n, t)            # ~ 0', 'cor(n[sel], t[sel])  # ~ -0.7'] },
  { id: 'yellow', name: 'Yellow', color: '#F5C842', edge: '#C99A12', section: '6.1 Multicollinearity', skill: 'Correlated predictors', blurb: 'When the data cannot split an effect.', gens: m6Yellow, rgens: m6rYellow, boss: BOSS6.yellow, rnote: ['cor(d$leg_left, d$leg_right)', 'm <- lm(height ~ leg_left + leg_right, d)', 'b <- MASS::mvrnorm(1e4, coef(m), vcov(m))', 'plot(b[, 2], b[, 3]); sd(b[, 2] + b[, 3])'] },
  { id: 'orange', name: 'Orange', color: '#F28C38', edge: '#C2620F', section: '6.2 Post-treatment bias', skill: 'Mediators and overcontrol', blurb: 'Do not adjust away the effect.', gens: m6Orange, rgens: m6rOrange, boss: BOSS6.orange, rnote: ['m_total  <- lm(h1 ~ h0 + treatment, d)', 'm_direct <- lm(h1 ~ h0 + treatment + fungus, d)', 'library(dagitty)', 'g <- dagitty("dag{ H0 -> H1 <- F <- T }")', 'impliedConditionalIndependencies(g)'] },
  { id: 'green', name: 'Green', color: '#2E9E61', edge: '#1F7A4D', section: '6.3 Collider bias', skill: 'Colliders and unobserved confounders', blurb: 'Conditioning that invents effects.', gens: m6Green, rgens: m6rGreen, boss: BOSS6.green, rnote: ['x <- rnorm(1e5); y <- rnorm(1e5)', 'c <- x + y + rnorm(1e5)', 'coef(lm(y ~ x))        # ~ 0', 'coef(lm(y ~ x + c))    # x ~ -0.5'] },
  { id: 'blue', name: 'Blue', color: '#3B82F6', edge: '#2563C9', section: '6.4 Confronting confounding', skill: 'Forks, chains, colliders and d-separation', blurb: 'The four building blocks.', gens: m6Blue, rgens: m6rBlue, boss: BOSS6.blue, rnote: ['library(dagitty)', 'g <- dagitty("dag{ X <- Z -> Y }")', 'impliedConditionalIndependencies(g)', 'dseparated(g, "X", "Y", "Z")'] },
  { id: 'purple', name: 'Purple', color: '#8B5CF6', edge: '#6B3FD6', section: '6.4 Confronting confounding', skill: 'Backdoor criterion and adjustment sets', blurb: 'Close every open backdoor.', gens: m6Purple, rgens: m6rPurple, boss: BOSS6.purple, rnote: ['dag <- dagitty("dag{ U [unobserved]', '  A -> U; A -> C; U -> X', '  U -> B; C -> B; C -> Y; X -> Y }")', 'paths(dag, "X", "Y")', 'adjustmentSets(dag,', '  exposure = "X", outcome = "Y")'] },
  { id: 'brown', name: 'Brown', color: '#8A5A34', edge: '#64401F', section: '6.4 Confronting confounding', skill: 'Testable implications and good and bad controls', blurb: 'Check the DAG against the data.', gens: m6Brown, rgens: m6rBrown, boss: BOSS6.brown, rnote: ['dag <- dagitty("dag{ S -> A; S -> M; S -> W', '  A -> M; A -> D; M -> D; W -> D }")', 'impliedConditionalIndependencies(dag)', 'summary(lm(M ~ W + S, d))  # W ~ 0?', 'equivalentDAGs(dag)'] },
  { id: 'black', name: 'Black', color: '#1C1F24', edge: '#000000', section: 'Module exam', skill: 'Grading', blurb: '10 mixed questions. Pass with 8.', gens: [], rgens: [], exam: true },
];

// ---------- Module 6 · context exercises (sports models, business, pricing) ----------
const x6s = x => (x < 0 ? `− ${fr(-x, 3)}` : `+ ${fr(x, 3)}`);

// ---------- White · selection bias (Berkson's paradox) ----------
addCtx(CH6_BELTS, 'white', [
  cq(1, 'Among All-Star selections, scoring and defense look negatively correlated, though they are unrelated league-wide. Best explanation?', 'Selection on their sum creates the negative link',
    ['Good scorers neglect defense on purpose', 'The league measures defense with more error than scoring', 'Defense ratings use a different scale'],
    'Who gets selected with weak defense?', 'Players are picked for scoring + defense. A selected player with weak defense must score a lot, and vice versa: conditioning on selection creates the correlation.'),
  cq(2, 'Products are featured on the homepage if their price is low <b>or</b> their rating is high. Among featured items, what relation between price and rating do you expect?', 'Higher prices go with higher ratings',
    ['Higher prices go with lower ratings', 'No relation, as in the full catalog', 'A relation that depends only on sales'],
    'How does an expensive product get featured?', 'An expensive featured product must be highly rated. Cheap ones get in whatever their rating. Selection creates a positive price–rating link.'),
  { d: 3, f: () => { const [a, b] = pick([[10, 15], [12, 18], [15, 15], [9, 21], [6, 14], [15, 10], [16, 24]]), c = rint(15, 30);
    return NUM({ q: `Players by scoring and defense: ${a} high/high, ${b} high scoring/low defense, ${c} low scoring/high defense, and the rest low/low. A team signs everyone who is high on at least one skill. Among signed high scorers, what share also has high defense? Round to 2 decimals.`, ans: a / (a + b), tol: .006, fa: f2(a / (a + b)),
      h: 'Signed high scorers are the high/high and high/low groups.', s: [`${a} / (${a} + ${b}).`], e: `<b>${f2(a / (a + b))}</b>, while 100% of signed low scorers have high defense. Signing on “either skill” makes the skills look like substitutes.` }); } },
], []);

// ---------- Yellow · multicollinearity ----------
addCtx(CH6_BELTS, 'yellow', [
  cq(1, 'You regress wins on both goals scored and shots on target. Each coefficient is very uncertain, yet the model predicts well. Why?', 'Both predictors carry almost the same information',
    ['Neither predictor is related to wins in this league', 'The model has too few parameters for the data', 'Wins are measured with large error each season'],
    'Ask what the second predictor adds once you know the first.', 'Highly correlated predictors: the data pin down their combined effect, not how to split it. Predictions stay good.'),
  { d: 2, f: () => { const r2 = pick([.8, .9, .95, .96, .75]), v = 1 / (1 - r2);
    return NUM({ q: `List price and net price are both in a demand model. Regressing list price on net price gives R² = ${r2}. What is the variance inflation factor (VIF)? Round to 1 decimal.`, ans: v, tol: .06, fa: fx(v, 1),
      h: 'VIF = 1 / (1 − R²).', s: [`1 / (1 − ${r2}).`], e: `<b>${fx(v, 1)}</b>. R² = share of one predictor explained by the other. The variance of its coefficient is ${fx(v, 1)} times larger than without the overlap.` }); } },
  { d: 3, f: () => { const s = pick([.04, .05, .06]), r2 = pick([.75, .96, .84]), v = s / Math.sqrt(1 - r2);
    return NUM({ q: `Alone in the model, the elasticity has posterior sd ${s}. Adding a predictor with R² = ${r2} against it inflates the sd by √VIF. New sd? Round to 3 decimals.`, ans: v, tol: .0006, fa: f3(v),
      h: 'sd × √(1 / (1 − R²)).', s: [`√(1 / ${fr(1 - r2, 2)}) = ${fr(1 / Math.sqrt(1 - r2), 3)}.`], e: `<b>${f3(v)}</b>.` }); } },
], []);

// ---------- Orange · post-treatment bias and mediators ----------
addCtx(CH6_BELTS, 'orange', [
  cq(1, 'A new pressing tactic creates more shots, and shots produce goals. To estimate the total effect of the tactic on goals, should you control for shots?', 'No: shots are a mediator of the tactic',
    ['Yes: shots are a confounder of the tactic', 'Yes: more predictors always reduce bias', 'No: shots are measured after the season'],
    'Is shots a cause of the tactic, or a consequence?', 'Tactic → shots → goals. Controlling for shots blocks the path you want to measure (post-treatment bias).'),
  { d: 2, f: () => { const a = pick([2, 3, 4, 5]), b = pick([.08, .1, .12]), c = pick([0, .1, .2]), t = c + a * b;
    return NUM({ q: `A tactic adds ${a} shots per game, each shot adds ${b} expected goals, and the tactic’s direct effect (not through shots) is ${c}. What is its total effect on goals per game? Round to 2 decimals.`, ans: t, tol: .006, fa: f2(t),
      h: 'Total = direct + (tactic → shots) × (shots → goals).', s: [`${c} + ${a} × ${b}.`], e: `<b>${f2(t)}</b>. A regression of goals on tactic <i>and</i> shots would only show the direct ${c}.` }); } },
  cq(3, 'Faster play draws more penalties, giving more power-play minutes, which yield goals. Controlling for power-play minutes, the tactic’s coefficient shrinks toward 0. What does that show?', 'Most of the tactic’s effect runs through power plays',
    ['The tactic has no effect on goals in any way', 'Power-play minutes confound the tactic’s effect on goals', 'Power-play goals should not count toward the total'],
    'Power-play minutes come after the tactic.', 'That is mediation: the direct effect is small, the total effect is not. Report the total effect from the model without the mediator.'),
], []);

// ---------- Green · colliders and unobserved confounders ----------
addCtx(CH6_BELTS, 'green', [
  cq(2, 'You estimate team strength only from games that reached overtime (tied after regulation). What is the risk?', 'Selecting tied games hides real strength gaps',
    ['Overtime games are too long to analyze', 'Ties occur only between equally rated teams', 'Overtime rules differ between leagues and seasons'],
    'Being tied depends on the strength of both teams and on luck.', 'A tie is a collider of home strength, away strength and luck. Among tied games, a strong team that was tied had bad luck or a weak game, so gaps look smaller.'),
  cq(1, 'Unobserved team morale raises both attendance and wins. Regressing wins on attendance gives…', 'A biased attendance effect, even with many games',
    ['An unbiased effect once the sample is large enough', 'An effect of exactly zero, since morale is unseen', 'A collider bias that cancels out on average'],
    'More data does not remove a common cause.', 'Morale is an unobserved confounder (a fork). The bias stays at any sample size unless you measure it or find another identification strategy.'),
  { d: 3, f: () => { const s2 = pick([.25, 1, 4]), c = -1 / (1 + s2);
    return NUM({ q: `Offense O and defense D are independent. A market rating is R = O + D + noise, with noise variance ${s2} (O and D have variance 1). Regress D on O and R. What coefficient do you expect on O? Round to 2 decimals.`, ans: c, tol: .006, fa: f2(c),
      h: 'E[D | O, R] = (R − O) / (1 + noise variance).', s: [`Coefficient on O = −1 / (1 + ${s2}).`], e: `<b>${f2(c)}</b>, although the true effect is 0. R is a collider of O and D.` }); } },
], []);

// ---------- Blue · forks, chains, colliders and d-separation ----------
const x6TRI = [['Schedule strength → rating; schedule strength → wins', 'Fork'], ['Tactic → shots → goals', 'Chain'], ['Offense → All-Star selection ← defense', 'Collider'],
  ['Season → price; season → demand', 'Fork'], ['Price → conversion → revenue', 'Chain'], ['Low price → featured on homepage ← high rating', 'Collider'], ['Home → crowd noise → referee calls', 'Chain'], ['Home strength → tied after regulation ← away strength', 'Collider']];
addCtx(CH6_BELTS, 'blue', [
  { d: 1, f: () => { const [t, a] = pick(x6TRI);
    return MC({ q: `What kind of junction is this?<br><b>${t}</b>`, a, x: ['Fork', 'Chain', 'Collider', 'Descendant'].filter(z => z !== a), h: 'Common cause, path through, or common effect?', e: `<b>${a}.</b>` }); } },
  { d: 2, f: () => { const [t, typ] = pick(x6TRI), cond = Math.random() < .5, open = typ === 'Collider' ? cond : !cond;
    return MC({ q: `<b>${t}</b><br>You ${cond ? '<b>condition</b> on the middle variable' : 'do <b>not</b> condition on anything'}. Is the path between the two ends open or closed?`, a: open ? 'Open' : 'Closed', x: [open ? 'Closed' : 'Open'],
      h: 'Forks and chains are open unless you condition; colliders are closed unless you condition.', e: `${open ? 'Open' : 'Closed'}. This is a ${typ.toLowerCase()}.` }); } },
], []);

// ---------- Purple · backdoor criterion and adjustment sets ----------
const x6BD = [
  { leg: 'T = tactic · W = wins · Q = coach quality · H = shots', n: { Q: [120, 22], T: [40, 100], H: [120, 100], W: [200, 100] }, e: [['Q', 'T'], ['Q', 'W'], ['T', 'H'], ['H', 'W']], x: 'T', y: 'W', c: 'Q', m: 'H' },
  { leg: 'P = promotion · Y = sales · F = demand forecast · V = store traffic', n: { F: [120, 22], P: [40, 100], V: [120, 100], Y: [200, 100] }, e: [['F', 'P'], ['F', 'Y'], ['P', 'V'], ['V', 'Y']], x: 'P', y: 'Y', c: 'F', m: 'V' },
];
addCtx(CH6_BELTS, 'purple', [
  { d: 2, f: () => { const g = pick(x6BD);
    return MC({ q: `Which set closes every backdoor path from ${g.x} to ${g.y} without blocking the causal path?`, v: dag6({ n: g.n, e: g.e }) + `<p class="note">${g.leg}</p>`, a: `{${g.c}}`, x: [`{${g.m}}`, `{${g.c}, ${g.m}}`, '{ }'],
      h: 'A backdoor path starts with an arrow into the exposure.', e: `{${g.c}}: it closes ${g.x} ← ${g.c} → ${g.y}. ${g.m} is a mediator; conditioning on it blocks part of the effect.` }); } },
  { d: 3, f: () => MC({ q: 'Effect of rest days (X) on winning (Y). Backdoor paths: X ← C → Y and X ← A → B → Y. Which is a valid adjustment set?', v: dag6({ n: { A: [40, 22], B: [200, 22], C: [120, 70], X: [40, 118], Y: [200, 118] }, e: [['A', 'X'], ['A', 'B'], ['B', 'Y'], ['C', 'X'], ['C', 'Y'], ['X', 'Y']] }) + '<p class="note">X = rest days · Y = win · C = schedule congestion · A = travel distance · B = fatigue</p>',
      a: '{C, B}', x: ['{A, B}', '{C} only', '{B} only'], h: 'Each backdoor path must be closed by at least one variable.', e: '{C, B} closes both paths ({C, A} would too). {B} or {A} alone leaves X ← C → Y open.' }) },
], []);

// ---------- Brown · testable implications and good and bad controls ----------
const x6CTRL = [
  ['Season, which affects both price and sales', 'Good control: confounder'], ['Store traffic caused by the price cut', 'Bad control: mediator'], ['Weather that affects only sales', 'Neutral: precision only'],
  ['Being featured, which depends on price and sales', 'Bad control: collider'], ['Strength of schedule, which affects tactic choice and wins', 'Good control: confounder'], ['Shots generated by the tactic', 'Bad control: mediator'],
  ['Opponent injuries, which affect only the result', 'Neutral: precision only'], ['Making the playoffs, which depends on tactic and wins', 'Bad control: collider']];
addCtx(CH6_BELTS, 'brown', [
  { d: 1, f: () => { const [t, a] = pick(x6CTRL);
    return MC({ q: `Estimating the effect of price (or of a tactic) on sales (or wins). What kind of control is this?<br><b>${t}</b>`, a, x: ['Good control: confounder', 'Bad control: mediator', 'Bad control: collider', 'Neutral: precision only'].filter(z => z !== a),
      h: 'Common cause, consequence of the treatment, common effect, or cause of the outcome only?', e: `<b>${a}.</b>` }); } },
  cq(2, 'Your DAG is S → R → W (schedule strength, rating, wins), with no direct S → W. In the data, S and W remain correlated after conditioning on R. What should you do?', 'Revise the DAG, e.g. add S → W',
    ['Keep the DAG and drop S from the data', 'Condition on W to remove the link', 'Conclude that R causes S instead'],
    'The DAG implied S ⊥ W | R. Did it hold?', 'A failed testable implication means the DAG is wrong somewhere. A direct S → W arrow (fatigue from a hard schedule) would explain it.'),
  cq(3, 'The DAGs A → B → C and A ← B ← C (e.g. budget, talent, wins vs the reverse) imply…', 'The same conditional independencies',
    ['Different conditional independencies', 'Opposite signs for every correlation', 'That B is a collider in both'],
    'Both are chains through B.', 'Both imply A ⊥ C | B: they are Markov equivalent. Data alone cannot tell them apart; direction needs domain knowledge.'),
], []);

// ---------- Module 6 · business exercises (elasticity, forecasting, pricing) ----------
const y6r = (a, b) => rint(a * 10, b * 10) / 10;
const y6TRI = [['Season → price and season → sales', 'Fork'], ['Price → conversion → revenue', 'Chain'], ['Price → stockout ← demand', 'Collider'],
  ['Ad spend → site traffic → orders', 'Chain'], ['Holiday → promotion and holiday → demand', 'Fork'], ['Discount → featured listing ← high rating', 'Collider'],
  ['Forecast → promotion plan and forecast → demand', 'Fork'], ['Price → units sold → stock left at week end', 'Chain']];
const y6CTRL = [['Season, which affects both price and sales', 'Good control: removes bias'], ['Store traffic, which is caused by the price', 'Bad control: creates bias'],
  ['Weather, which affects only sales', 'Neutral: improves precision'], ['Stock left at week end, caused by sales', 'Bad control: creates bias'],
  ['Supplier cost, which affects only price', 'Neutral: reduces precision'], ['Competitor price, which affects price and sales', 'Good control: removes bias']];
const y6CATS = ['Good control: removes bias', 'Bad control: creates bias', 'Neutral: improves precision', 'Neutral: reduces precision'];

addCtx(CH6_BELTS, 'white', [
  cq(1, 'A retailer studies only SKUs on its “top sellers” list, which requires a high margin <b>or</b> a high volume. Among top sellers, margin and volume are negatively correlated. Why?', 'Selecting on either trait creates the negative correlation',
    ['High margins directly cause customers to buy less of the item', 'Volume and margin are measured on different scales', 'Top sellers always have the lowest prices in the store'],
    'Think about which SKUs are allowed in the sample.', 'A SKU with a low margin needs a high volume to enter the list, and vice versa. Filtering on the sum of two traits induces a negative correlation (Berkson’s paradox) even if they are independent overall.'),
  { d: 3, f: () => { const S = rint(9, 12) * 10, dem = Array.from({ length: 5 }, () => rint(7, 15) * 10), sales = dem.map(x => Math.min(x, S)), gap = (sum(dem) - sum(sales)) / 5;
    return NUM({ q: `A demand forecast is trained on recorded sales. Over 5 weeks, true demand was ${dem.join(', ')} units, but the store held only ${S} units each week, so recorded sales = min(demand, stock). By how many units per week does the recorded average understate demand?`, ans: gap, tol: .06, fa: f1e(gap),
      h: 'Recorded sales are censored at the stock level.', s: [`Recorded sales: ${sales.join(', ')}.`, `Mean demand ${fr(sum(dem) / 5, 1)}, mean recorded ${fr(sum(sales) / 5, 1)}.`], e: `<b>${f1e(gap)}</b> units per week. A forecast trained on censored sales inherits this downward bias; treat stockout weeks as censored.` }); } },
], []);

addCtx(CH6_BELTS, 'yellow', [
  cq(1, 'Regular price and promo price move almost together in your data. In a regression of sales on both, what happens?', 'Each slope is uncertain but their sum is precise',
    ['Both slopes are estimated precisely and separately', 'The model fails to fit because of a numerical error', 'The promo slope is shrunk to exactly zero by R'],
    'Correlated predictors carry almost the same information.', 'The data cannot tell the two effects apart, so each slope has a wide posterior and the two are negatively correlated. Their sum, the effect of moving both together, is well identified.'),
  { d: 2, f: () => { const bo = -y6r(1.2, 2.6), bc = y6r(.4, 1.4), s = bo + bc, dp = pick([3, 5, 10]), ch = s * dp;
    return NUM({ q: `log Q = α + β<sub>own</sub> log P<sub>own</sub> + β<sub>comp</sub> log P<sub>comp</sub>. Own and competitor prices are almost collinear; posterior means are β<sub>own</sub> = ${bo} and β<sub>comp</sub> = ${bc}. If both prices rise by ${dp}%, by approximately what percent do your sales change?`, ans: ch, tol: .06, fa: f1e(ch),
      h: '%ΔQ ≈ (β<sub>own</sub> + β<sub>comp</sub>) × %ΔP, where β<sub>own</sub> = own-price elasticity, β<sub>comp</sub> = cross-price elasticity and %ΔP = common price change.', s: [`β<sub>own</sub> + β<sub>comp</sub> = ${fr(s, 2)}.`, `${fr(s, 2)} × ${dp}.`], e: `<b>${f1e(ch)}%</b>. The sum is the well-identified quantity when the two prices move together.` }); } },
], []);

addCtx(CH6_BELTS, 'orange', [
  cq(1, 'You estimate the effect of a price cut on revenue and include units sold as a control. What is the problem?', 'Units sold is a mediator that blocks the effect',
    ['Units sold is a confounder of the price and revenue', 'Revenue cannot be modeled with a linear regression', 'Controlling for units only removes harmless noise'],
    'Draw price → units → revenue.', 'Most of the price effect on revenue flows through units sold. Conditioning on a post-treatment variable removes that path and biases the estimated effect.'),
  { d: 2, f: () => { const et = -y6r(.2, .6), ec = -y6r(.6, 1.4), tot = et + ec;
    return NUM({ q: `Sales = traffic × conversion. A price increase lowers store traffic with elasticity ${et} and lowers conversion with elasticity ${ec}. A model that controls for traffic reports ${ec}. What is the <b>total</b> price elasticity of sales?`, ans: tot, tol: .006, fa: fr(tot, 2),
      h: 'In logs, log sales = log traffic + log conversion, so elasticities add.', s: [`${et} + (${ec}).`], e: `<b>${fr(tot, 2)}</b>. Controlling for traffic (a mediator) leaves only the conversion part and understates price sensitivity.` }); } },
], []);

addCtx(CH6_BELTS, 'green', [
  cq(2, 'A store raises prices in weeks when it expects high demand (holidays). Regressing sales on price without holiday information gives an elasticity that is…', 'Biased toward zero, or even positive',
    ['Unbiased, since price is observed', 'Biased away from zero, more negative', 'Exactly zero by construction'],
    'High prices coincide with high demand.', 'Demand shocks push price and sales up together, adding a positive association on top of the negative causal effect. This is price endogeneity, a confounding problem.'),
  { d: 3, f: () => { const e = -y6r(1.2, 2.4), g = pick([.8, 1, 1.2]), b = pick([.3, .5, .6, .8]), nv = e + g * b;
    return NUM({ q: `True price elasticity is ${e}. A demand shock D raises log sales by ${g} per unit of D, and regressing D on log price gives a slope of ${b} (prices rise with demand). D is not observed. What elasticity does the naive regression of log sales on log price estimate?`, ans: nv, tol: .006, fa: fr(nv, 2),
      h: 'Omitted-variable bias: naive = ε + γ × b, where ε = true elasticity, γ = effect of D on log sales and b = slope of D on log price.', s: [`${g} × ${b} = ${fr(g * b, 2)}.`, `${e} + ${fr(g * b, 2)}.`], e: `<b>${fr(nv, 2)}</b>: the estimate is pulled toward zero.` }); } },
], []);

addCtx(CH6_BELTS, 'blue', [
  { d: 1, f: () => { const [t, a] = pick(y6TRI);
    return MC({ q: `What kind of junction is this?<br><b>${t}</b>`, a, x: ['Fork', 'Chain', 'Collider', 'Descendant'].filter(z => z !== a),
      h: 'Fork: one common cause. Chain: a path through a middle variable. Collider: two arrows pointing into the same variable.', e: `<b>${a}.</b>` }); } },
  cq(2, 'Path: price ← season → forecast → sales. You condition on the forecast. The path is now…', 'Closed: the forecast is a chain node',
    ['Opened: the forecast acts as a collider', 'Open, whatever you condition on', 'A direct causal effect of price'],
    'Arrows on the forecast: season → forecast → sales.', 'The forecast lies in the middle of a chain on this backdoor path. Conditioning on a chain node blocks the path.'),
], []);

addCtx(CH6_BELTS, 'purple', [
  cq(1, 'DAG for a price elasticity: season → price, season → sales, competitor price → price, competitor price → sales, price → sales. Which adjustment set identifies the effect of price?', 'Season and competitor price',
    ['Season only, as the main confounder', 'Competitor price and units sold', 'No adjustment: price is set by the firm'],
    'Close every backdoor path into price.', 'Two backdoor paths: through season and through competitor price. Both must be closed; units sold is the outcome itself.'),
  cq(2, 'Promotions were planned from last month’s demand forecast, and that forecast also predicts actual demand. To estimate the promo effect, the model must include…', 'The forecast used to plan promotions',
    ['Next week’s realized store traffic', 'The units sold during the promotion', 'Nothing: the promotions look random'],
    'Forecast → promo and forecast → demand.', 'The forecast is a common cause of promo and demand, so it opens a backdoor path. Including it closes the path; the other options are post-treatment.'),
], []);

addCtx(CH6_BELTS, 'brown', [
  { d: 1, f: () => { const [t, a] = pick(y6CTRL);
    return MC({ q: `You want the causal effect of price on sales. What kind of control is this?<br><b>${t}</b>`, a, x: y6CATS.filter(z => z !== a),
      h: 'Common causes are good controls; consequences of price or sales are bad; causes of only one side are neutral.', e: `<b>${a}.</b>` }); } },
  { d: 3, f: () => { const a = pick([.5, .6, .7]), b = pick([.4, .5, .6]), dr = pick([0, .12, .2]), r = +(a * b + dr).toFixed(2), pc0 = (r - a * b) / Math.sqrt((1 - a * a) * (1 - b * b)),
      O = ['Consistent, the partial correlation is about 0', 'Inconsistent, the partial correlation is positive', 'Inconsistent, the partial correlation is negative', 'Inconsistent, weather and sales are correlated'], ans = dr ? O[1] : O[0];
    return MC({ q: `Your forecast assumes the chain weather → store traffic → sales. Correlations: weather–traffic ${a}, traffic–sales ${b}, weather–sales ${r}. Is the data consistent with the chain’s testable implication, weather ⊥ sales | traffic?`, a: ans, x: O.filter(t => t !== ans),
      h: 'The partial correlation of weather and sales given traffic has numerator r<sub>ws</sub> − r<sub>wt</sub> r<sub>ts</sub>, where w = weather, t = traffic, s = sales. Its denominator is always positive.', s: [`r<sub>wt</sub> × r<sub>ts</sub> = ${a} × ${b} = ${fr(a * b, 2)}. Compare it with r<sub>ws</sub> = ${r}.`],
      e: `<b>${ans}</b>. The partial correlation is ${f2(pc0)}. ${dr ? 'Weather–sales is stronger than the chain alone can produce, so weather also reaches sales by another path and the chain fails its testable implication.' : 'A chain predicts r<sub>ws</sub> = r<sub>wt</sub> × r<sub>ts</sub>, which is what you see: weather ⊥ sales | traffic holds. A marginal correlation of weather and sales is expected in a chain.'}` }); } },
], []);


const RETHINK_LESSONS = {
white: `
<p>Two worlds (L. J. Savage’s terms, common in decision theory):</p>
<ul>
<li><b>Small world</b>: the self-contained logical world of the model. If its assumptions hold, Bayesian inference is the optimal way to learn from data.</li>
<li><b>Large world</b>: reality, where you use the model. Things the model never imagined can happen here.</li>
</ul>
<p><b>Columbus</b> did the math correctly from a wrong premise (a much smaller Earth). Valid in the small world, wrong in the large one.</p>
<h4>Vocabulary</h4>
<ul>
<li><b>Data</b>: what you observe. Example: 6 W in 9 tosses.</li>
<li><b>Parameter</b>: an unobserved quantity you infer. Example: p, the proportion of water.</li>
<li><b>Assumption</b>: a rule the model takes as given. Example: tosses are independent.</li>
</ul>`,
yellow: `
<p>A bag holds 4 marbles, each blue or white. There are 5 conjectures: 0, 1, 2, 3 or 4 blue.</p>
<p>You draw, with replacement: ${seqHTML(['b','w','b'])}. Under the conjecture ${bagHTML(4,1)} the first blue can come from 1 marble, the white from 3, the last blue from 1.</p>
<div class="eq">ways = k<sup>b</sup> × (n − k)<sup>w</sup> = 1 × 3 × 1 = <b>3</b></div>
<p class="terms">n = marbles in the bag · k = blue marbles under the conjecture · b = blue draws · w = white draws</p>
${tbl(['Conjecture','Ways'],[[bagHTML(4,0),'0 × 4 × 0 = 0'],[bagHTML(4,1),'1 × 3 × 1 = 3'],[bagHTML(4,2),'2 × 2 × 2 = 8'],[bagHTML(4,3),'3 × 1 × 3 = 9'],[bagHTML(4,4),'4 × 0 × 4 = 0']],3)}
<p style="margin-top:10px">More ways = more plausible. One impossible draw gives zero ways.</p>`,
orange: `
<p>New data do not require recounting. Multiply the old count by the ways for the new draw.</p>
<div class="eq">[2 blue] had 8 ways for ${seqHTML(['b','w','b'])}. New blue draw → 8 × 2 = <b>16</b></div>
<p>Prior information works the same way. If the factory makes 3 bags of [1 blue] for each bag of [3 blue]:</p>
<div class="eq">new count = prior count × ways</div>
<p class="terms">prior count = what you believed before (factory or yesterday’s posterior) · ways = paths that produce the new data</p>
<ul><li>Order of draws does not matter: multiplication commutes.</li><li>Yesterday’s posterior is today’s prior.</li></ul>`,
green: `
<p>Counts become plausibilities by dividing each one by the total.</p>
<div class="eq">plausibility of p = ways(p) × prior(p) / sum of [ways × prior]</div>
<p class="terms">p = proportion of blue under the conjecture (k / n) · ways(p) = ways to produce the data · prior(p) = prior plausibility</p>
${tbl(['p','Ways','Plausibility'],[['0','0','0'],['0.25','3','0.15'],['0.5','8','0.40'],['0.75','9','0.45'],['1','0','0']],3)}
<ul style="margin-top:10px"><li>Plausibilities are ≥ 0 and sum to 1. They behave like probabilities.</li><li>Multiplying all counts by the same number changes nothing.</li></ul>`,
blue: `
<p>The globe: toss it, record W (water) or L (land) under your finger. p is the proportion of water.</p>
<div class="eq">Pr(W | N, p) = N! / (W! (N − W)!) · p<sup>W</sup> · (1 − p)<sup>N − W</sup></div>
<p class="terms">W = waters observed · N = tosses · p = proportion of water · N! / (W! (N − W)!) = number of orders, C(N, W)</p>
<div class="eq">6 W in 9 tosses, p = 0.5: 84 × 0.5<sup>9</sup> = 84 / 512 = <b>0.164</b></div>
<ul><li>Assumptions: independent tosses, same p every toss. Order does not matter.</li><li>The likelihood is a probability of the data. As a function of p it is not a distribution and does not need to integrate to 1.</li><li>It peaks at p = W / N.</li></ul>`,
purple: `
<div class="eq">Pr(p | W) = Pr(W | p) × Pr(p) / Pr(W)</div>
<p class="terms">Pr(p | W) = posterior · Pr(W | p) = likelihood · Pr(p) = prior · Pr(W) = average probability of the data = Σ Pr(W | p<sub>i</sub>) Pr(p<sub>i</sub>)</p>
<p>Grid p ∈ {0.25, 0.5, 0.75}, flat prior, data W L W (W = 2, N = 3):</p>
${tbl(['p','Likelihood','Posterior'],[['0.25','3 × 0.25² × 0.75 = 0.141','0.15'],['0.5','3 × 0.5² × 0.5 = 0.375','0.40'],['0.75','3 × 0.75² × 0.25 = 0.422','0.45']],2)}
<p style="margin-top:10px">Same 0.15 / 0.40 / 0.45 as the marbles. Counting ways <i>is</i> Bayes.</p>
<ul><li>The binomial coefficient is the same at every p: drop it before normalizing.</li><li>A prior of 0 stays 0, whatever the data.</li></ul>`,
brown: `
<p>Update one toss at a time: the posterior becomes the next prior. Flat prior on {0.25, 0.5, 0.75}:</p>
${tbl(['After','p = 0.25','0.5','0.75'],[['W (× p)','0.17','0.33','0.50'],['W L (× (1 − p))','0.30','0.40','0.30']])}
<p style="margin-top:10px">Batch or sequential, any order: same posterior.</p>
<h4>Summaries (flat prior)</h4>
<ul><li>MAP = W / N. Posterior mean = (W + 1) / (N + 2), from Beta(W + 1, N − W + 1).</li></ul>
<h4>Three engines</h4>
<ul><li><b>Grid</b>: m points per parameter → m<sup>k</sup> points for k parameters. 100² = 10,000.</li>
<li><b>Quadratic approximation</b>: a Gaussian at the peak, sd ≈ √(p̂ (1 − p̂) / N), where p̂ = W / N. For 6 / 9: 0.157 (exact Beta sd: 0.139). Improves as N grows.</li>
<li><b>MCMC</b>: sampling, for later chapters.</li></ul>`,
black: `
<p>The grading mixes every belt, from counting ways to quadratic approximation.</p>
<ul><li>10 questions at Level 2 and 3.</li><li>No hints.</li><li>8 correct earns the black belt, and every belt you have not earned yet.</li></ul>
<p>You can take it at any time, as a course challenge.</p>`
};

// ---------- state ----------
const TARGET = 6, LV = ['', 'Warm-up', 'Practice', 'Challenge'];
// courses: each one is a belt ladder with its own saved progress
const COURSES = {
  intro: { id: 'intro', skill: 'bayesintro', title: 'Bayesian Reasoning Basics', key: 'dojo-bayes-intro-v2', belts: INTRO_BELTS, lessons: INTRO_LESSONS },
  ch1: { id: 'ch1', skill: 'bayes', title: 'Statistical Models and Scientific Inference', key: 'dojo-bayes-m1-v1', belts: CH1_BELTS, lessons: CH1_LESSONS, conceptOnly: true },
  rethink2: { id: 'rethink2', skill: 'bayes', title: 'Bayesian Inference Fundamentals', key: 'dojo-bayes-m2-v3', belts: CH2_BELTS, lessons: CH2_LESSONS },
  ch3: { id: 'ch3', skill: 'bayes', title: 'Working with Posterior Samples', key: 'dojo-bayes-m3-v1', belts: CH3_BELTS, lessons: CH3_LESSONS },
  ch4: { id: 'ch4', skill: 'bayes', title: 'Bayesian Linear Regression', key: 'dojo-bayes-m4-v1', belts: CH4_BELTS, lessons: CH4_LESSONS },
  ch5: { id: 'ch5', skill: 'bayes', title: 'Multiple Regression and Causal Graphs', key: 'dojo-bayes-m5-v1', belts: CH5_BELTS, lessons: CH5_LESSONS },
  ch6: { id: 'ch6', num: 6, skill: 'bayes', title: 'Confounding and Causal DAGs', key: 'dojo-bayes-m6-v1', belts: CH6_BELTS, lessons: CH6_LESSONS },
  ch7: { id: 'ch7', num: 7, skill: 'bayes', title: 'Overfitting, Regularization and Model Comparison', key: 'dojo-bayes-m7-v1', belts: CH7_BELTS, lessons: CH7_LESSONS },
  ch8: { id: 'ch8', num: 8, skill: 'bayes', title: 'Interactions and Effect Modification', key: 'dojo-bayes-m8-v1', belts: CH8_BELTS, lessons: CH8_LESSONS },
  ch9: { id: 'ch9', num: 9, skill: 'bayes', title: 'Markov Chain Monte Carlo', key: 'dojo-bayes-m9-v1', belts: CH9_BELTS, lessons: CH9_LESSONS },
  ch10: { id: 'ch10', num: 10, skill: 'bayes', title: 'Maximum Entropy and Generalized Linear Models', key: 'dojo-bayes-m10-v1', belts: CH10_BELTS, lessons: CH10_LESSONS },
  ch11: { id: 'ch11', num: 11, skill: 'bayes', title: 'Binomial and Poisson Regression', key: 'dojo-bayes-m11-v1', belts: CH11_BELTS, lessons: CH11_LESSONS },
  ch12: { id: 'ch12', num: 12, skill: 'bayes', title: 'Overdispersion, Mixtures and Ordinal Models', key: 'dojo-bayes-m12-v1', belts: CH12_BELTS, lessons: CH12_LESSONS },
  ch13: { id: 'ch13', num: 13, skill: 'bayes', title: 'Multilevel Models and Partial Pooling', key: 'dojo-bayes-m13-v1', belts: CH13_BELTS, lessons: CH13_LESSONS },
  ch14: { id: 'ch14', num: 14, skill: 'bayes', title: 'Varying Slopes, Instruments and Gaussian Processes', key: 'dojo-bayes-m14-v1', belts: CH14_BELTS, lessons: CH14_LESSONS },
  ch15: { id: 'ch15', num: 15, skill: 'bayes', title: 'Measurement Error and Missing Data', key: 'dojo-bayes-m15-v1', belts: CH15_BELTS, lessons: CH15_LESSONS },
  ch16: { id: 'ch16', num: 16, skill: 'bayes', title: 'Mechanistic and Nonlinear Models', key: 'dojo-bayes-m16-v1', belts: CH16_BELTS, lessons: CH16_LESSONS },
  p01: { id: 'p01', num: 1, skill: 'pricefound', title: 'Pricing and Revenue Optimization Fundamentals', key: 'dojo-pricing-m1-v1', belts: P1_BELTS, lessons: P1_LESSONS, conceptOnly: true },
};
const loadState = key => { try { const raw = localStorage.getItem(key); if (raw) return Object.assign({ points: 0, belts: {} }, JSON.parse(raw)); } catch (e) {} return { points: 0, belts: {} }; };
let C, BELTS, LESSONS, KEY, S;
const useCourse = id => { C = COURSES[id]; BELTS = C.belts; LESSONS = C.lessons; KEY = C.key; S = loadState(KEY); };
useCourse('ch1');
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} syncState(KEY, S); };
// dojo-wide profile: avatar look, total XP and black belts across chapters
const PKEY = 'dojo-profile-v1';
let PR = { look: { gender: 'male', skin: SKINS[1][0], hair: HAIRS[0][0], style: 'short' } };
try { const raw = localStorage.getItem(PKEY); if (raw) { const p = JSON.parse(raw); PR.look = Object.assign(PR.look, p.look || {}); } } catch (e) {}
const savePR = () => { try { localStorage.setItem(PKEY, JSON.stringify(PR)); } catch (e) {} syncState(PKEY, PR); };
const addXP = n => { S.points += n; };
// power: each skill counts once, by its highest belt
const BELT_PTS = [1, 2, 3, 5, 8, 13, 21, 34];
const SUBJECTS = [
  { id: 'stats', name: 'Statistics' },
  { id: 'ml', name: 'Machine Learning' },
  { id: 'micro', name: 'Microeconomics' },
  { id: 'pricing', name: 'Pricing' },
];
const SKILLS = [
  { id: 'explore', subject: 'stats', name: 'Exploring one-variable data and collecting data', topics: 'Distributions, center and spread, sampling, study design.' },
  { id: 'prob', subject: 'stats', name: 'Probability, random variables and probability distributions', topics: 'Probability rules, random variables, binomial and normal distributions.' },
  { id: 'inference', subject: 'stats', name: 'Inference: proportions and means', topics: 'Sampling distributions, confidence intervals and hypothesis tests for proportions and means.' },
  { id: 'linreg', subject: 'stats', name: 'Linear regression', topics: 'Simple and multiple regression, least squares, residuals, inference on coefficients.' },
  { id: 'bayesintro', subject: 'stats', name: 'Bayesian reasoning', topics: 'Probability basics, Venn diagrams and probability matrices, conditional probability, Bayes’ theorem, prior, likelihood and posterior, Monty Hall.', courses: ['intro'] },
  { id: 'bayes', subject: 'stats', name: 'Bayesian statistics', topics: 'Statistical models and scientific inference, Bayesian updating, likelihood, grid and quadratic approximation, posterior samples, intervals and predictive checks, Bayesian linear regression, multiple regression and causal DAGs, confounding and masking, categorical predictors, collider and selection bias, backdoor criterion, overfitting, regularization and model comparison, interactions and effect modification, MCMC (Metropolis, Gibbs, Hamiltonian Monte Carlo, convergence diagnostics), maximum entropy and generalized linear models, GLMs for counts (logistic, aggregated binomial, Poisson with offsets, multinomial, censored survival), overdispersion and mixtures (beta-binomial, negative binomial, zero-inflated), ordinal outcomes and predictors, multilevel models and partial pooling, varying slopes and covariance, instrumental variables, Gaussian processes, measurement error, missing data and imputation, mechanistic and nonlinear models (saturation, diffusion, dynamic systems). Builds on Bayesian reasoning.', courses: ['ch1', 'rethink2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9', 'ch10', 'ch11', 'ch12', 'ch13', 'ch14', 'ch15', 'ch16'] },
  { id: 'mlbasics', subject: 'ml', name: 'Key concepts', topics: 'Supervised vs unsupervised, classification vs regression, model families and where they fit (a random forest is supervised and does both), regularization, bootstrapping, boosting.' },
  { id: 'biasvar', subject: 'ml', name: 'Bias, variance and validation', topics: 'The bias-variance tradeoff, overfitting, train and test splits, cross-validation.' },
  { id: 'metrics', subject: 'ml', name: 'Measuring and comparing models', topics: 'Loss functions, confusion matrix, precision and recall, ROC and AUC, choosing between models.' },
  { id: 'consumer', subject: 'micro', name: 'Consumer choice', topics: 'Preferences, utility, budget constraints, optimal choice.' },
  { id: 'firm', subject: 'micro', name: 'Firm choice', topics: 'Production, costs, profit maximization.' },
  { id: 'demand', subject: 'micro', name: 'Demand and elasticity', topics: 'Market demand, price, income and cross elasticities, revenue.' },
  // Pricing follows R. L. Phillips, Pricing and Revenue Optimization (2nd ed.); module numbers run across the whole subject
  { id: 'pricefound', subject: 'pricing', name: 'Pricing foundations', topics: 'Origins of analytical pricing, the profit leverage of price, traditional pricing approaches, relevant costs, the price waterfall, the PRO process, price-response functions, elasticity, estimation from tests and data, price optimization.', courses: ['p01'], soon: [[2, 'Price-Response Functions and Elasticity'], [3, 'Estimating Price Response'], [4, 'Price Optimization']] },
  { id: 'pricediff', subject: 'pricing', name: 'Price differentiation', topics: 'Group, channel, regional and time-based pricing, fences, volume discounts, bundling.', soon: [[5, 'Price Differentiation']] },
  { id: 'rm', subject: 'pricing', name: 'Capacity and revenue management', topics: 'Pricing with constrained supply, opportunity cost, revenue management systems, capacity allocation (two-class, EMSR), network management and bid prices, overbooking.', soon: [[6, 'Pricing with Constrained Supply'], [7, 'Revenue Management Systems'], [8, 'Capacity Allocation'], [9, 'Network Revenue Management'], [10, 'Overbooking']] },
  { id: 'markdown', subject: 'pricing', name: 'Markdown and customized pricing', topics: 'Markdown timing and depth, strategic customers, bid-response functions, B2B quote pricing.', soon: [[11, 'Markdown Optimization'], [12, 'Customized and Bid Pricing']] },
  { id: 'behavioral', subject: 'pricing', name: 'Behavioral pricing', topics: 'Reference prices, framing, price fairness, behavioral effects on price response.', soon: [[13, 'Behavioral Economics and Pricing']] },
];
// power: every module counts by its highest belt
const courseBelt = c => { const st = c === C ? S : loadState(c.key); let r = null; c.belts.forEach(b => { if (st.belts[b.id] && st.belts[b.id].earned) r = b; }); return r; };
const beltIdx = b => RETHINK_BELTS.findIndex(x => x.id === b.id);
const coursePts = c => { const b = courseBelt(c), st = c === C ? S : loadState(c.key); return (b ? BELT_PTS[beltIdx(b)] : 0) + Object.values(st.belts).filter(x => x.stripe).length; };
const skillCourses = k => (k.courses || []).map(id => COURSES[id]);
const skillPts = k => skillCourses(k).reduce((s, c) => s + coursePts(c), 0);
const skillMax = k => 34 * Math.max(1, skillCourses(k).length);
const power = () => SKILLS.reduce((s, k) => s + skillPts(k), 0);
const maxPower = () => SKILLS.reduce((s, k) => s + skillMax(k), 0);
const blackCount = () => Object.values(COURSES).filter(c => { const b = courseBelt(c); return b && b.id === 'black'; }).length;
const tierOf = (p = power()) => TIERS.reduce((t, T, i) => p >= T.pts ? i : t, 0);
const bestBelt = () => Object.values(COURSES).map(courseBelt).filter(Boolean).sort((a, b) => beltIdx(b) - beltIdx(a))[0] || null;
const hasR = b => !!(b.rgens && b.rgens.length);
const bs = id => S.belts[id] || (S.belts[id] = { t: { base: { streak: 0, done: false }, r: { streak: 0, done: false } }, att: 0, cor: 0, earned: false });
const TRACKS = { base: 'Without R', r: 'With R' };
const trackOf = st => st.t[V.track];
const firstTrack = st => st.t.base.done && !st.t.r.done ? 'r' : 'base';
const earnedCount = () => BELTS.filter(b => bs(b.id).earned).length;
const unlocked = i => i === 0 || BELTS[i].exam || bs(BELTS[i - 1].id).earned;

let V = { view: 'path' }, P = null, recent = [], sel = null, answered = false, hintUsed = false, confirmReset = false;
const root = document.getElementById('root');

function glyph(b, size = 64, stripe = 0) {
  const w = size, h = size * .62;
  return `<svg class="glyph" width="${w}" height="${h}" viewBox="0 0 64 40" aria-hidden="true">
    <rect x="1.5" y="9" width="61" height="10" rx="3" fill="${b.color}" stroke="${b.edge}" stroke-width="1.4"/>
    <path d="M29 20 L22 37 L28 38 L32.5 22 Z" fill="${b.color}" stroke="${b.edge}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M35 20 L42 37 L36 38 L31.5 22 Z" fill="${b.color}" stroke="${b.edge}" stroke-width="1.4" stroke-linejoin="round"/>
    <rect x="26" y="6" width="12" height="16" rx="3" fill="${b.color}" stroke="${b.edge}" stroke-width="1.4"/>
    ${b.id === 'black' ? '<rect x="48" y="9.7" width="5" height="8.6" fill="#C8102E"/>' : ''}
    ${stripe ? `<rect x="54.5" y="9.7" width="2.6" height="8.6" fill="${b.id === 'black' ? '#FFFFFF' : '#1C1F24'}"/>` : ''}
  </svg>`;
}
const rankBelt = () => { let r = null; BELTS.forEach(b => { if (bs(b.id).earned) r = b; }); return r; };
const dots = (n, popAt) => `<span class="dots" aria-label="${n} of ${TARGET} in a row">${Array.from({ length: TARGET }, (_, i) => `<span class="dot${i < n ? ' on' : ''}${i === popAt ? ' pop' : ''}"></span>`).join('')}</span>`;
const levelOf = tr => tr.streak < 2 ? 1 : tr.streak < 4 ? 2 : 3;
const rLocked = st => !st.t.base.done;   // R practice opens only after the no-R streak
const lvChip = d => `<span class="lvchip"><i>${[1, 2, 3].map(i => `<b class="${i <= d ? 'on' : ''}"></b>`).join('')}</i>Level ${d} · ${LV[d]}</span>`;
const crumb = extra => { const k = SKILLS.find(x => (x.courses || []).includes(C.id)), m = `Module ${C.num || k.courses.indexOf(C.id) + 1} · ${C.title}`; return `<div class="crumb"><button type="button" data-go="home">Dojo</button><span aria-hidden="true">›</span><span>${k.name}</span><span aria-hidden="true">›</span>${extra ? `<button type="button" data-go="path">${m}</button><span aria-hidden="true">›</span>${extra}` : `<b>${m}</b>`}</div>`; };
const topbar = () => `<div class="topbar">${document.querySelector('.rail a.on svg').outerHTML}<span>Dojo</span></div>`;

// ---------- power and customizer ----------
function nextReq(t) {
  const T = TIERS[t + 1];
  return T ? `${T.pts - power()} points to ${T.name}` : 'Top of the mountain';
}
function powerBar() {
  const p = power(), t = tierOf(), T = TIERS[t], N = TIERS[t + 1];
  const pct = N ? 100 * (p - T.pts) / (N.pts - T.pts) : 100;
  return `<div class="power"><span class="rank">${T.name}</span><span class="pbar" aria-hidden="true"><i style="width:${pct}%"></i></span>
    <span class="note">${p} power points · ${nextReq(t)}</span>
    <button type="button" class="link" data-custom="toggle">${V.custom ? 'Close avatar' : 'Customize avatar'}</button></div>`;
}
function customizer() {
  const b = bestBelt() || BELTS[0], cur = tierOf(), pv = V.preview !== undefined ? V.preview : cur, L = PR.look;
  const sw = (key, list) => list.map(([v, name]) => `<button type="button" class="sw${L[key] === v ? ' on' : ''}" data-look="${key}" data-val="${v}" style="--c:${v}" aria-label="${name}" title="${name}"></button>`).join('');
  return `<section class="custom" aria-label="Customize avatar">
    <div class="cprev">${avatar(b, 150, pv > cur ? 'locked' : '', { tier: pv })}<div class="tn">${TIERS[pv].name}${pv > cur ? ' · preview' : ''}</div><div class="note">${TIERS[pv].perk}</div></div>
    <div class="ctrl">
      <div class="fld"><span class="l">Body</span><div class="seg">${[['male', 'Male'], ['female', 'Female']].map(([v, n]) => `<button type="button" class="${L.gender === v ? 'on' : ''}" data-look="gender" data-val="${v}">${n}</button>`).join('')}</div></div>
      <div class="fld"><span class="l">Skin</span><div class="sws">${sw('skin', SKINS)}</div></div>
      <div class="fld"><span class="l">Hair color</span><div class="sws">${sw('hair', HAIRS)}</div></div>
      <div class="fld"><span class="l">Hairstyle</span><div class="chips">${STYLES.map(([v, n]) => `<button type="button" class="hs${L.style === v ? ' on' : ''}" data-look="style" data-val="${v}">${n}</button>`).join('')}</div></div>
      <div class="fld"><span class="l">Path of power</span>
        <div class="tiers">${TIERS.map((T, i) => `<button type="button" class="tier${i === pv ? ' on' : ''}${i > cur ? ' lock' : ''}" data-preview="${i}">${avatar(b, 58, '', { tier: i })}<b>${T.name}</b><span>${i === 0 ? 'Start' : `${T.pts} points`}</span></button>`).join('')}</div>
        <span class="note">Each skill counts once, by its highest belt: white 1, yellow 2, orange 3, green 5, blue 8, purple 13, brown 21, black 34. Legend takes black belts in about seven skills.</span>
      </div>
    </div></section>`;
}

function celebration() {
  if (V.celebrate === undefined) return '';
  const b = BELTS[V.celebrate], n = BELTS[V.celebrate + 1];
  const next = n ? `<button type="button" class="btn btn-p btn-lg" ${n.exam ? 'data-exam="1"' : `data-open="${V.celebrate + 1}"`}>${n.exam ? 'Go to the grading' : `Start ${n.name.toLowerCase()} belt`}</button>` : '';
  return `<div class="earn">${avatar(b, 92, 'jump')}<div class="t"><b>${b.name} belt earned</b><span>Lesson complete: ${b.skill.toLowerCase()}.${V.up !== undefined ? ` Power up: you are now a ${TIERS[V.up].name}.` : ''}</span></div>${next}<button type="button" class="link" data-open="${V.celebrate}">Keep practicing</button></div>`;
}

// ---------- dojo home ----------
const NOBELT = { id: 'none', name: 'No', color: '#EEF0EE', edge: '#C9CDCB' };
const rerender = () => V.view === 'home' ? renderHome() : renderPath();
function renderHome() {
  const sub = V.subject || 'all';
  const legend = BELTS.map((b, i) => `${i ? '<span class="sep"></span>' : ''}<span class="rk">${glyph(b, 44)}<span>${b.name} · <b>${BELT_PTS[i]}</b></span></span>`).join('');
  const chips = [{ id: 'all', name: 'All subjects' }, ...SUBJECTS].map(s => {
    const n = s.id === 'all' ? SKILLS.length : SKILLS.filter(k => k.subject === s.id).length;
    return `<button type="button" class="fchip${sub === s.id ? ' on' : ''}" data-subject="${s.id}">${s.name} <span>${n}</span></button>`;
  }).join('');
  const groups = SUBJECTS.filter(s => sub === 'all' || sub === s.id).map(s => {
    const list = SKILLS.filter(k => k.subject === s.id);
    const pts = list.reduce((a, k) => a + skillPts(k), 0), mx = list.reduce((a, k) => a + skillMax(k), 0);
    const rows = list.map((k, u) => {
      const ladder = bi => BELTS.map((x, i) => `<i style="background:${i <= bi ? x.color : '#EEF0EE'};border-color:${i <= bi ? x.edge : '#DADDDB'}" title="${x.name}"></i>`).join('');
      const mods = skillCourses(k).map((c, m) => { const b = courseBelt(c), bi = b ? beltIdx(b) : -1;
        return `<div class="mod"><div class="mt"><span class="un">Module ${c.num || m + 1}</span><b>${c.title}</b>${c.conceptOnly ? '<span class="tag">Concepts only</span>' : ''}</div>
          <div class="ub"><div class="ladder" aria-label="${b ? b.name + ' belt' : 'No belt yet'}">${ladder(bi)}</div><span class="note">${b ? `${b.name} belt · ${BELT_PTS[bi]} pts` : 'No belt yet'}</span></div>
          <div class="ua"><button type="button" class="btn btn-p" data-course="${c.id}">${b ? 'Continue' : 'Start'}</button></div></div>`; }).join('')
        + (k.soon || []).map(([n, t]) => `<div class="mod"><div class="mt"><span class="un">Module ${n}</span><b>${t}</b></div>
          <div class="ub"><div class="ladder">${ladder(-1)}</div><span class="note">No belt yet</span></div><div class="ua"><span class="chip c-lock">Coming soon</span></div></div>`).join('');
      return `<div class="unit${mods ? ' live' : ''}">
        <div class="ut"><span class="un">Unit ${u + 1}</span><h3>${k.name}</h3><p>${k.topics}</p></div>
        ${mods ? '' : `<div class="ub"><div class="ladder">${ladder(-1)}</div><span class="note">No belt yet</span></div><div class="ua"><span class="chip c-lock">Coming soon</span></div>`}
        ${mods ? `<div class="mods">${mods}</div>` : ''}
      </div>`;
    }).join('');
    return `<section class="subj"><header><h2>${s.name}</h2><span class="note">${list.length} units · ${pts} / ${mx} points</span></header>${rows}</section>`;
  }).join('');
  root.innerHTML = `${topbar()}<div class="crumb"><b>Dojo</b></div>
    <div class="head"><div class="hero">${avatar(bestBelt() || BELTS[0], 120)}<div><h1>Dojo</h1><p class="sub">Every skill has its own belt ladder. Your best belt in each skill adds power points, and power is what shapes your fighter. It’s a long way to the top.</p>${powerBar()}</div></div>
      <div class="stats"><div class="stat"><div class="l">Power</div><div class="v">${power()}<small> / ${maxPower()}</small></div></div>
      <div class="stat"><div class="l">Black belts</div><div class="v">${blackCount()}<small> / ${Object.keys(COURSES).length} modules</small></div></div></div></div>
    ${V.custom ? customizer() : ''}
    <div class="rack legend" aria-label="Points per belt">${legend}</div>
    <div class="filters" role="group" aria-label="Filter by subject">${chips}</div>
    ${groups}
    <div class="io"><button type="button" class="link" data-io="export">Export progress</button><label class="link">Import progress<input type="file" accept=".json" hidden data-io="import"></label></div>`;
}

// ---------- path view ----------
function renderPath() {
  const ec = earnedCount(), tot = Object.values(S.belts).reduce((a, s) => [a[0] + s.att, a[1] + s.cor], [0, 0]);
  const rack = BELTS.map((b, i) => `${i ? `<span class="sep${bs(BELTS[i - 1].id).earned && bs(b.id).earned ? ' done' : ''}"></span>` : ''}<button type="button" class="rk${bs(b.id).earned ? '' : ' dim'}" data-open="${i}" aria-label="${b.name} belt">${glyph(b, 52)}<span>${b.name}</span></button>`).join('');
  const cards = BELTS.map((b, i) => {
    const st = bs(b.id), lock = !unlocked(i);
    const chip = st.earned ? '<span class="chip c-done">✓ Earned</span>' : lock ? '<span class="chip c-lock">Locked</span>' : st.att ? `<span class="chip c-prog">In training</span>` : '<span class="chip c-new">Not started</span>';
    let acts;
    if (b.exam) acts = `<button type="button" class="btn btn-p" data-exam="1">${st.earned ? 'Retake grading' : 'Take the grading'}</button>`;
    else if (lock) acts = `<button type="button" class="btn btn-g" data-testout="${i}">Test out</button><span class="note" style="align-self:center">or earn the ${BELTS[i - 1].name.toLowerCase()} belt</span>`;
    else acts = `<button type="button" class="btn btn-p" data-open="${i}">${st.earned ? 'Keep practicing' : st.att ? 'Continue' : 'Start'}</button>`;
    if (b.boss && st.earned) acts += st.stripe ? '<span class="chip c-done">Stripe ✓</span>' : `<button type="button" class="btn btn-g" data-boss="${i}">Stripe challenge</button>`;
    return `<article class="bcard${st.earned ? ' earned' : ''}${lock ? ' locked' : ''}">
      <div class="top">${glyph(b, 64, st.stripe ? 1 : 0)}${chip}</div>
      <div><div class="lv">${b.name} belt</div><h3>${b.skill}</h3></div>
      <p>${b.blurb}</p>
      ${b.exam ? '' : Object.keys(TRACKS).filter(k => k === 'base' || hasR(b)).map(k => `<div class="streak">${dots(st.t[k].done ? TARGET : st.t[k].streak)}<span>${C.conceptOnly ? 'Concepts' : TRACKS[k]}${st.t[k].done ? ' ✓' : ''}</span></div>`).join('')}
      <div class="acts">${acts}</div>
    </article>`;
  }).map((h, i) => (BELTS[i].section && BELTS[i].section !== (BELTS[i - 1] || {}).section ? `<h3 class="sec">${BELTS[i].section}</h3>` : '') + h).join('');
  root.innerHTML = `${topbar()}${crumb()}
    <div class="head"><div class="hero">${avatar(bestBelt() || BELTS[0], 104)}<div><h1>${C.title}</h1><p class="sub">${C.conceptOnly ? `Earn each belt with ${TARGET} correct answers in a row. All questions are conceptual.` : `Earn each belt with ${TARGET} in a row without R, then ${TARGET} in a row with R.`} Questions get harder as your streak grows.</p>${powerBar()}</div></div>
      <div class="stats"><div class="stat"><div class="l">Belts</div><div class="v">${ec}<small> / ${BELTS.length}</small></div></div>
      <div class="stat"><div class="l">Accuracy</div><div class="v">${tot[0] ? Math.round(100 * tot[1] / tot[0]) + '%' : '–'}<small> ${tot[0] ? `of ${tot[0]}` : ''}</small></div></div>
      <div class="stat"><div class="l">Module points</div><div class="v">${coursePts(C)}<small> / 34</small></div></div></div></div>
    ${V.custom ? customizer() : ''}
    ${celebration()}
    <div class="rack" aria-label="Belt progress">${rack}</div>
    <div class="grid">${cards}</div>
    <div class="foot"><span>Progress is saved in this browser.</span>${confirmReset ? `<span class="confirm">Erase all belts and points? <button type="button" class="btn btn-g" data-reset="yes">Erase</button><button type="button" class="link" data-reset="no">Cancel</button></span>` : `<button type="button" class="link" data-reset="ask">Reset progress</button>`}</div>`;
}

// ---------- training view ----------
function nextProblem(beltIdx, minD) {
  const b = BELTS[beltIdx], st = bs(b.id), all = V.track === 'r' ? b.rgens : b.gens;
  const d = minD || levelOf(trackOf(st));
  let pool = all.filter(g => g.d === d); if (!pool.length) pool = all;
  let cand = pool.filter(g => !recent.includes(g)); if (!cand.length) cand = pool;
  const g = pick(cand); recent = [g, ...recent].slice(0, 3);
  const p = g.f(); p.d = g.d; p.track = V.track === 'r' ? 'r' : 'base'; p.gid = gidOf(g, C.id, b.id, p.track); return p;
}
function trackTabs(st, popAt) {
  return Object.keys(TRACKS).filter(k => k === 'base' || hasR(BELTS[V.belt])).map(k => { const tr = st.t[k], on = k === V.track, lock = k === 'r' && rLocked(st);
    return `<button type="button" class="trk${on ? ' on' : ''}${lock ? ' lock' : ''}" data-track="${k}" role="tab" aria-selected="${on}"${lock ? ' disabled' : ''}><b>${C.conceptOnly ? 'Concepts' : TRACKS[k]}</b>${dots(tr.done ? TARGET : tr.streak, on ? popAt : -1)}<span>${tr.done ? 'Mastered' : lock ? `After ${TARGET} without R` : `${tr.streak}/${TARGET}`}</span></button>`; }).join('');
}
function lessonCard(b, open) {
  return `<details class="lesson" ${open ? 'open' : ''}><summary>${glyph(b, 52)}<span class="t"><span class="lv">${b.name} belt · Lesson</span><h2>${b.skill}</h2></span></summary><div class="body">${LESSONS[b.id]}${b.rnote ? `<h4>In R</h4>${code(...b.rnote)}` : ''}</div></details>`;
}
function problemHTML(p, opts) {
  let ans;
  if (p.type === 'mc') ans = `<div class="choices" role="radiogroup">${p.choices.map((c, i) => `<button type="button" class="opt" data-opt="${i}" role="radio" aria-checked="false"><span class="k">${'ABCD'[i]}</span><span>${c.t}</span></button>`).join('')}</div>`;
  else ans = `<div class="numrow"><span class="inwrap"><input id="ans" type="text" inputmode="decimal" autocomplete="off" placeholder="${p.ph}" aria-label="Your answer"${SFX[p.fmt.u] ? ` class="hasu"` : ''}>${SFX[p.fmt.u] ? `<span class="usfx">${SFX[p.fmt.u]}</span>` : ''}</span></div><p class="fmt">${fmtNote(p.fmt)}</p>`;
  const rnote = V.track === 'r' && V.view === 'train' ? '<p class="note rnote">Write or complete the code in R yourself. The visible code alone does not print the answer; the full solution is in the hints.</p>' : '';
  return `<div class="q">${p.q}</div>${p.visual || ''}${rnote}${ans}
    <div id="hint"></div>
    <div class="actions"><button type="button" class="btn btn-p btn-lg" id="check" ${p.type === 'mc' ? 'disabled' : ''}>Check</button>
    ${opts.hints ? `<button type="button" class="btn btn-g btn-lg" id="hintBtn">Get a hint <span class="note">(${p.hints.length} steps)</span></button>` : ''}<span class="grow"></span>
    ${opts.skip ? '<button type="button" class="link" id="skip">Skip this one</button>' : ''}</div>
    <div id="fb"></div>`;
}
function renderTrain(popAt) {
  const i = V.belt, b = BELTS[i], st = bs(b.id);
  if (!V.track || (V.track === 'r' && rLocked(st))) V.track = firstTrack(st);
  if (!P) P = nextProblem(i);
  sel = null; answered = false; hintUsed = false;
  const banner = V.justEarned ? `<div class="earn">${glyph(b, 96)}<div class="t"><b>${b.name} belt earned</b><span>${TARGET} in a row on ${b.skill.toLowerCase()}.</span></div>${i + 1 < BELTS.length ? `<button type="button" class="btn btn-p btn-lg" data-open="${i + 1}" ${BELTS[i + 1].exam ? 'data-exam="1"' : ''}>${BELTS[i + 1].exam ? 'Go to the grading' : `Start ${BELTS[i + 1].name.toLowerCase()} belt`}</button>` : ''}</div>` : '';
  root.innerHTML = `${topbar()}${crumb(`<b>${b.name} belt</b>`)}${banner}
    <div class="train">${lessonCard(b, !window.matchMedia('(max-width:760px)').matches || st.att === 0)}
      <section class="ex" aria-live="polite">
        <div class="tracks" role="tablist">${trackTabs(st, popAt)}</div>
        <div class="exhead">${lvChip(levelOf(trackOf(st)))}<span class="note">${st.earned ? 'Belt earned · keep practicing' : hasR(b) ? `Belt needs ${TARGET} in a row without R, then ${TARGET} with R` : `Belt needs ${TARGET} in a row`}</span></div>
        ${problemHTML(P, { hints: true, skip: true })}
      </section></div>`;
  wireProblem(onTrainResult);
}
function onTrainResult(ok) {
  logAttempt(P, ok, hintUsed);
  const b = BELTS[V.belt], st = bs(b.id);
  st.att++; if (ok) st.cor++;
  let pop = -1;
  const before = tierOf();
  const tr = trackOf(st);
  if (ok && !hintUsed) { tr.streak++; pop = tr.streak - 1; addXP([0, 10, 15, 20][P.d] || 10); }
  else if (ok) addXP(5);
  else tr.streak = 0;
  if (tr.streak >= TARGET && !tr.done) { tr.done = true; if (hasR(b) && !st.t[V.track === 'r' ? 'base' : 'r'].done) V.trackDone = true; }
  if (tr.streak > TARGET) tr.streak = TARGET;
  if (st.t.base.done && (st.t.r.done || !hasR(b)) && !st.earned) { st.earned = true; V.justEarned = true; }
  if (tierOf() > before) V.levelUp = tierOf();
  save();
  document.querySelector('.tracks').innerHTML = trackTabs(st, pop);
  if (V.levelUp !== undefined && !V.justEarned) {
    document.querySelector('.train').insertAdjacentHTML('beforebegin', `<div class="earn">${avatar(bestBelt() || BELTS[0], 84, 'jump')}<div class="t"><b>Power up: you are now a ${TIERS[V.levelUp].name}</b><span>${TIERS[V.levelUp].perk}.</span></div></div>`);
    V.levelUp = undefined;
  }
  return ok && hintUsed ? 'Correct, with a hint. Your streak stays where it was.' : ok ? '' : 'Your streak resets to 0.';
}

// ---------- exam / test-out ----------
function buildExam(kind, idx) {
  const qs = [];
  if (kind === 'boss') { const B = BELTS[idx].boss(); B.parts.forEach(p => { p.belt = idx; p.d = 3; }); return { kind, idx, qs: B.parts, n: B.parts.length, pass: B.parts.length, i: 0, res: [], ref: B.ref }; }
  const gen = (bi, dmin) => { const b = BELTS[bi]; let pool = b.gens.concat(b.rgens).filter(g => g.d >= dmin); const g = pick(pool); const p = g.f(); p.d = g.d; p.belt = bi; p.track = b.rgens.includes(g) ? 'r' : 'base'; p.gid = gidOf(g, C.id, b.id, p.track); return p; };
  if (kind === 'exam') {
    for (let bi = 0; bi < 7; bi++) qs.push(gen(bi, 2));
    for (let k = 0; k < 3; k++) qs.push(gen(rint(1, 6), 3));
    return { kind, idx: 7, qs, n: 10, pass: 8, i: 0, res: [] };
  }
  for (let k = 0; k < 3; k++) qs.push(gen(idx, 3));
  const prev = shuffle(Array.from({ length: idx }, (_, j) => j)).slice(0, 2);
  prev.forEach(j => qs.unshift(gen(j, 2)));
  return { kind, idx, qs, n: qs.length, pass: qs.length, i: 0, res: [] };
}
function renderExam() {
  const E = V.exam, b = BELTS[E.idx];
  const title = E.kind === 'exam' ? 'Black belt grading' : E.kind === 'boss' ? `${b.name} belt · stripe challenge` : `Test out to the ${b.name.toLowerCase()} belt`;
  if (E.i >= E.n) {
    const score = E.res.filter(Boolean).length, passed = score >= E.pass;
    const before = tierOf();
    if (passed && !E.paid && E.kind === 'boss') { E.paid = true; bs(b.id).stripe = true; save(); }
    if (passed && !E.paid) { E.paid = true; for (let j = 0; j <= E.idx; j++) bs(BELTS[j].id).earned = true; addXP(E.kind === 'exam' ? 100 : 40); save(); }
    const up = tierOf() > before ? tierOf() : -1;
    root.innerHTML = `${topbar()}${crumb(`<b>${title}</b>`)}
      <section class="ex"><div class="result">${passed ? avatar(b, 110, 'jump') : glyph(b, 110)}
        <div class="big">${score} / ${E.n}</div>
        <div class="marks">${E.res.map((r, k) => `<span class="${r ? 'y' : 'n'}">${k + 1}</span>`).join('')}</div>
        ${up >= 0 ? `<span class="rank big">Power up: you are now a ${TIERS[up].name}</span>` : ''}
        <p class="q" style="margin:0">${E.kind === 'boss' ? (passed ? `Challenge cleared. Your ${b.name.toLowerCase()} belt gets a stripe and +1 power point.` : 'Every part must be right. New numbers on the next try.') : passed ?`Passed. ${E.kind === 'exam' ? 'Black belt earned, plus every belt below it.' : `The ${b.name.toLowerCase()} belt and every belt below it are earned.`}` : `You needed ${E.pass}. Train the belts where you missed and try again.`}</p>
        <div class="actions"><button type="button" class="btn btn-p btn-lg" data-go="path">Back to the belts</button>${passed ? '' : `<button type="button" class="btn btn-g btn-lg" ${E.kind === 'exam' ? 'data-exam="1"' : E.kind === 'boss' ? `data-boss="${E.idx}"` : `data-testout="${E.idx}"`}>Try again</button>`}</div>
      </div></section>`;
    return;
  }
  P = E.qs[E.i]; sel = null; answered = false; hintUsed = false;
  root.innerHTML = `${topbar()}${crumb(`<b>${title}</b>`)}
    <div class="train">${lessonCard(b, false)}
    <section class="ex" aria-live="polite">
      <div class="exhead"><span class="lvchip">Question ${E.i + 1} of ${E.n} · ${BELTS[P.belt].name} belt</span><div class="prog" aria-hidden="true"><i style="width:${100 * E.i / E.n}%"></i></div><span class="note">${E.kind === 'boss' ? `All parts right · ${E.ref}` : `Pass: ${E.pass}/${E.n}`}</span></div>
      ${problemHTML(P, { hints: false, skip: false })}
    </section></div>`;
  wireProblem(ok => { E.res.push(ok); logAttempt(P, ok, false); return ''; }, true);
}

// ---------- answering ----------
function parseNum(s) {
  s = s.trim().replace(/[\s_]/g, '').replace(/(%|pp)$/i, '').replace(/^\+/, '').replace(/\u2212/g, '-');
  if ((s.match(/,/g) || []).length > 1) s = s.replace(/,/g, ''); else s = s.replace(',', '.');
  const fm = s.match(/^(-?\d*\.?\d+)\/(\d*\.?\d+)$/);
  if (fm) return +fm[1] / +fm[2];
  return s === '' ? NaN : Number(s);
}
function wireProblem(onResult, examMode) {
  const check = document.getElementById('check'), fb = document.getElementById('fb'), inp = document.getElementById('ans');
  document.querySelectorAll('.opt').forEach(o => o.addEventListener('click', () => {
    if (answered) return;
    sel = +o.dataset.opt;
    document.querySelectorAll('.opt').forEach(x => { x.classList.toggle('sel', x === o); x.setAttribute('aria-checked', String(x === o)); });
    check.disabled = false;
  }));
  if (inp) { inp.focus({ preventScroll: true }); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check.click(); } }); }
  const hb = document.getElementById('hintBtn');
  let shown = 0;
  if (hb) hb.addEventListener('click', () => {
    if (answered || shown >= P.hints.length) return;
    hintUsed = true; shown++;
    const box = document.getElementById('hint');
    if (shown === 1) box.innerHTML = `<div class="hintbox"><ol class="steps"></ol><div class="hnote">Hints are free, but this question no longer counts toward your streak.</div></div>`;
    const last = shown === P.hints.length;
    box.querySelector('.steps').insertAdjacentHTML('beforeend', `<li class="${last ? 'fin' : ''}">${P.hints[shown - 1]}</li>`);
    hb.innerHTML = last ? 'No more hints' : `Next hint <span class="note">(${shown + 1} of ${P.hints.length})</span>`;
    if (last) hb.disabled = true;
  });
  const sk = document.getElementById('skip');
  if (sk) sk.addEventListener('click', () => { P = nextProblem(V.belt); V.justEarned = false; renderTrain(); });
  check.addEventListener('click', () => {
    if (answered) { // acts as Next
      if (examMode) { V.exam.i++; renderExam(); }
      else if (V.justEarned) go('path', { celebrate: V.belt, up: V.levelUp });
      else if (V.trackDone) { V.trackDone = false; V.track = V.track === 'r' ? 'base' : 'r'; recent = []; P = nextProblem(V.belt); renderTrain(); }
      else { P = nextProblem(V.belt); renderTrain(); }
      return;
    }
    let ok, readAs = '';
    if (P.type === 'mc') {
      if (sel === null) return;
      ok = P.choices[sel].ok;
      document.querySelectorAll('.opt').forEach((o, i) => { o.disabled = true; if (P.choices[i].ok) o.classList.add('right'); else if (i === sel) o.classList.add('wrong'); o.classList.remove('sel'); });
    } else {
      let x = parseNum(inp.value);
      if (!isFinite(x)) { fb.innerHTML = `<div class="fb no"><span>Type a number, like 0.42, 3/8 or 1e6.</span></div>`; inp.focus(); return; }
      const near = v => Math.abs(v - P.ans) <= Math.max(P.tol, P.rel * Math.abs(P.ans)) + 1e-9, u = P.fmt.u, typedPct = /%\s*$/.test(inp.value);
      if ((u === 'prob' || u === 'dec') && typedPct) x /= 100;
      ok = near(x);
      if (!ok && (u === 'pct' || u === 'pp') && Math.abs(x) <= 1 && near(x * 100)) { ok = true; readAs = `Read ${inp.value.trim()} as ${fmtShow(x * 100, P.fmt)}. Next time type it in ${u === 'pp' ? 'percentage points' : 'percent'}.`; }
      if (!ok && (u === 'prob' || u === 'dec') && !typedPct && Math.abs(x) > 1 && Math.abs(x) <= 100 && near(x / 100)) { ok = true; readAs = `Read ${inp.value.trim()} as ${fmtShow(x / 100, P.fmt)}. Next time type the decimal.`; }
      inp.classList.add(ok ? 'right' : 'wrong'); inp.readOnly = true;
    }
    answered = true;
    const extra = onResult(ok);
    const shownAns = P.type === 'num' ? (ok ? (readAs ? `<span>${readAs}</span>` : '') : `<span>Answer: <b>${fmtShow(P.ans, P.fmt)}</b></span>`) : '';
    fb.innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><span class="h">${ok ? pick(['Correct.', 'Nice.', 'That’s it.', 'Right.']) : 'Not quite.'}${extra ? ` <span style="font-weight:500">${extra}</span>` : ''}</span>${shownAns}<span>${P.explain}</span></div>`;
    check.textContent = examMode && V.exam.i + 1 >= V.exam.n ? 'See result' : V.justEarned ? 'Finish belt' : V.trackDone ? `Go to ${V.track === 'r' ? 'practice without R' : 'R practice'}` : 'Next question';
    if (V.trackDone) fb.insertAdjacentHTML('beforeend', `<div class="fb ok" style="margin-top:10px"><span class="h">${TARGET} in a row ${V.track === 'r' ? 'with R' : 'without R'}. Half the belt is done.</span></div>`);
    if (V.justEarned) { const sk2 = document.getElementById('skip'); if (sk2) sk2.hidden = true; fb.insertAdjacentHTML('beforeend', `<div class="fb ok" style="margin-top:10px"><span class="h">${TARGET} in a row. The ${BELTS[V.belt].name.toLowerCase()} belt is yours.</span></div>`); }
    if (hb) hb.disabled = true;
    // after a wrong answer, let the learner walk through the hints to see where the reasoning broke
    if (!ok && P.hints && shown < P.hints.length) {
      if (hb) hb.hidden = true;
      fb.insertAdjacentHTML('beforeend', `<div class="review"><button type="button" class="btn btn-g" id="solBtn">Walk through the solution <span class="note">(${P.hints.length - shown} steps)</span></button><button type="button" class="link" id="solAll">Show all steps</button></div>`);
      const reveal = all => {
        const box = document.getElementById('hint');
        if (!box.querySelector('.steps')) box.innerHTML = `<div class="hintbox"><ol class="steps"></ol><div class="hnote">Review: compare each step with what you did.</div></div>`;
        do { shown++; box.querySelector('.steps').insertAdjacentHTML('beforeend', `<li class="${shown === P.hints.length ? 'fin' : ''}">${P.hints[shown - 1]}</li>`); } while (all && shown < P.hints.length);
        const sb = document.getElementById('solBtn'), sa = document.getElementById('solAll');
        if (shown >= P.hints.length) { sb.disabled = true; sb.textContent = 'All steps shown'; sa.hidden = true; }
        else sb.innerHTML = `Next step <span class="note">(${shown + 1} of ${P.hints.length})</span>`;
      };
      document.getElementById('solBtn').addEventListener('click', () => reveal(false));
      document.getElementById('solAll').addEventListener('click', () => reveal(true));
    }
    check.focus({ preventScroll: true });
  });
}

// ---------- navigation ----------
// copy any R block: drop printed-output lines (#>) so the paste runs as-is
document.addEventListener('click', e => {
  const b = e.target.closest('.cpy'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const txt = b.parentElement.querySelector('code').textContent.split('\n').filter(l => !/^\s*#>/.test(l)).join('\n');
  const done = () => { b.textContent = 'Copied'; b.classList.add('done'); setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('done'); }, 1400); };
  const fallback = () => { const ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (err) {} ta.remove(); };
  try { navigator.clipboard.writeText(txt).then(done, fallback); } catch (err) { fallback(); }
});
function go(view, extra) {
  V = Object.assign({ view }, extra || {}); recent = []; confirmReset = false;
  if (view === 'home') { P = null; renderHome(); }
  else if (view === 'path') { P = null; renderPath(); }
  else if (view === 'train') { P = null; renderTrain(); }
  else renderExam();
  window.scrollTo({ top: 0 });
}
root.addEventListener('click', e => {
  const t = e.target.closest('[data-boss],[data-track],[data-course],[data-subject],[data-go],[data-open],[data-exam],[data-testout],[data-reset],[data-custom],[data-look],[data-preview],[data-io="export"]');
  if (!t) return;
  if (t.dataset.io) return dojoExport(t);
  if (t.dataset.boss) return go('exam', { exam: buildExam('boss', +t.dataset.boss) });
  if (t.dataset.track) { if (t.dataset.track === 'r' && rLocked(bs(BELTS[V.belt].id))) return; if (answered || t.dataset.track === V.track) { if (t.dataset.track === V.track) return; } V.track = t.dataset.track; V.trackDone = false; recent = []; P = nextProblem(V.belt); return renderTrain(); }
  if (t.dataset.course) { useCourse(t.dataset.course); return go('path'); }
  if (t.dataset.subject) { V.subject = t.dataset.subject; return renderHome(); }
  if (t.dataset.custom) { V.custom = !V.custom; V.preview = undefined; return rerender(); }
  if (t.dataset.look) { PR.look[t.dataset.look] = t.dataset.val; if (t.dataset.look === 'gender') PR.look.style = t.dataset.val === 'female' ? (['ponytail', 'bun', 'long'].includes(PR.look.style) ? PR.look.style : 'ponytail') : (['ponytail', 'bun', 'long'].includes(PR.look.style) ? 'short' : PR.look.style); savePR(); return rerender(); }
  if (t.dataset.preview !== undefined) { V.preview = +t.dataset.preview; return rerender(); }
  if (t.dataset.exam) return go('exam', { exam: buildExam('exam') });
  if (t.dataset.testout) return go('exam', { exam: buildExam('testout', +t.dataset.testout) });
  if (t.dataset.open !== undefined) {
    const i = +t.dataset.open;
    if (BELTS[i].exam) return go('exam', { exam: buildExam('exam') });
    if (!unlocked(i)) return go('exam', { exam: buildExam('testout', i) });
    return go('train', { belt: i });
  }
  if (t.dataset.go) return go(t.dataset.go);
  if (t.dataset.reset === 'ask') { confirmReset = true; renderPath(); }
  else if (t.dataset.reset === 'no') { confirmReset = false; renderPath(); }
  else if (t.dataset.reset === 'yes') { S = { points: 0, belts: {} }; save(); confirmReset = false; renderPath(); }
});
root.addEventListener('change', e => { if (e.target.dataset.io === 'import' && e.target.files[0]) dojoImport(e.target.files[0]); });
document.querySelector('.rail').addEventListener('click', e => { if (e.target.closest('a')) e.preventDefault(); if (e.target.closest('a.on')) go('home'); });
document.addEventListener('keydown', e => {
  if (!P || answered || P.type !== 'mc' || e.target.tagName === 'INPUT') return;
  const k = 'abcd'.indexOf(e.key.toLowerCase()); const o = document.querySelectorAll('.opt')[k];
  if (o) o.click();
  if (e.key === 'Enter' && sel !== null) document.getElementById('check').click();
});
renderHome();

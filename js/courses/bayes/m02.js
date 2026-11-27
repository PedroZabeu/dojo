// ---------- WHITE: small and large worlds ----------
const CLASSIFY = [
  ['The 6 W observed in 9 globe tosses', 'Data'],
  ['The sequence blue, white, blue drawn from the bag', 'Data'],
  ['N = 9, the number of tosses you made', 'Data'],
  ['p, the proportion of water on the globe', 'Parameter'],
  ['The number of blue marbles inside the bag', 'Parameter'],
  ['Each toss is independent of the others', 'Assumption'],
  ['The chance of W is the same on every toss', 'Assumption'],
  ['Marbles are drawn with replacement', 'Assumption'],
];
const white = [
  cq(1, 'In decision-theory language (L. J. Savage), the <b>small world</b> is…', 'The logical world defined by the model',
    ['The narrow population the data came from', 'The real world where the model is used', 'The subset of data used to fit the model'],
    'Think of the world that exists only inside the model’s assumptions.',
    'The small world is the model’s own logical world. Inside it, given the assumptions, Bayesian inference is the best you can do.'),
  cq(1, 'The <b>large world</b> is…', 'The real context where the model is used',
    ['The full population the sample is drawn from', 'The world inside the model where its assumptions hold', 'A dataset with more than 30 observations'],
    'It is where things the model never imagined can happen.',
    'The large world is reality: the context where you apply the model, and where events outside the model can occur.'),
  { d: 1, f: () => { const [t, a] = pick(CLASSIFY); return MC({ q: `In the chapter’s models, what is this?<br><b>“${t}”</b>`, a, x: ['Data', 'Parameter', 'Assumption'].filter(z => z !== a), h: 'Data are observed. Parameters are unobserved and inferred. Assumptions are rules the model takes as given.', e: `<b>${a}.</b> Data are what you observe, parameters are the unobserved quantities you infer, and assumptions are the rules the model takes as given.` }); } },
  cq(2, 'What does the Columbus example illustrate?', 'Sound logic can fail when a premise is wrong',
    ['A wrong model is fixed by collecting more data', 'A wrong conclusion means the logic was flawed', 'Small samples make any model unreliable'],
    'Columbus reasoned correctly from a premise about the size of the Earth.',
    'Columbus’s calculation was logically fine. His premise about the Earth’s size was wrong, so a valid small-world argument failed in the large world.'),
  cq(2, 'Which statement is <b>INCORRECT</b>?', 'Small-world correctness ensures large-world success',
    ['The large world is the context where the model is used', 'Events the model never imagined can occur in the large world', 'Given its assumptions, Bayes is optimal in the small world'],
    'Look for the statement that promises something about reality.',
    'Logical correctness in the small world gives no guarantee in the large world. The other three statements are true.'),
  tq(2, 'True or false: a model can be logically correct in the small world and still give bad answers in the large world.', true,
    'This is the central point of the chapter’s title.',
    '<b>True.</b> Small-world correctness is about logic given the assumptions. Large-world performance depends on whether those assumptions match reality.'),
  cq(3, 'Four people toss the globe 25 times each. Three of them record 17 W; one records 7 W. The pooled posterior (flat prior) peaks near 0.58, but the Earth is about 71% water. What is the most useful diagnosis?',
    'One person likely recorded W and L differently',
    ['The binomial formula is mathematically wrong', 'Bayes’ theorem fails with 100 observations', 'The flat prior was too strong for the data'],
    'The prior was already flat, and the math is the same for every person. What differs between people?',
    'The small-world machinery is fine and the prior was flat. One person’s data look different, which points to the process that generated the data: a large-world problem.'),
  cq(3, 'Bayesian updating is guaranteed to be…', 'Optimal within the model’s assumptions',
    ['Correct whenever the sample is large', 'Unaffected by the choice of prior', 'Unbiased for any sample size in reality'],
    'The guarantee lives where the assumptions are true by definition.',
    'The guarantee holds only inside the model. Whether the model is a good description of reality is a separate, large-world question.'),
  cq(3, 'Which check belongs to the <b>large world</b>?', 'Checking that everyone recorded tosses alike',
    ['Verifying that the posterior sums to 1', 'Multiplying the prior by the likelihood', 'Counting the ways each conjecture produces the data'],
    'Three of these are steps inside the model’s logic.',
    'Normalizing, multiplying and counting are small-world operations. Checking how the data were collected is about reality.'),
];

// ---------- YELLOW: counting the ways ----------
function waysProblem(n, L, kRange) {
  const k = rint(...kRange), s = randSeq(L), w = ways(n, k, s);
  return NUM({
    q: `The bag holds ${n} marbles. Conjecture: <b>${conj(n, k)}</b>. You draw ${L} marbles with replacement and see the sequence below. How many ways can this conjecture produce that sequence?`,
    v: vis([['Conjecture', bagHTML(n, k)], ['Draws', seqHTML(s)]]), ans: w,
    h: `Each blue draw can come from any of the ${k} blue marbles; each white draw from any of the ${n - k} white ones. Multiply one factor per draw.`,
    s: [`One factor per draw: ${s.map(c => c === 'b' ? `blue → ${k}` : `white → ${n - k}`).join(', ')}.`, `Multiply them: ${factorTxt(n, k, s)}.`],
    e: `One factor per draw (blue → ${k}, white → ${n - k}): ${factorTxt(n, k, s)} = <b>${w}</b>.${w === 0 ? ' A single impossible draw makes the whole count zero.' : ''}`
  });
}
const yellow = [
  { d: 1, f: () => { const n = rint(3, 6); return NUM({ q: `A bag holds <b>${n}</b> marbles, each either blue or white. How many different conjectures about the bag’s composition are possible?`, v: vis([['Bag', unknownBag(n)]]), ans: n + 1, h: `List the possible numbers of blue marbles: 0, 1, 2, … up to ${n}.`, s: [`The list is ${Array.from({ length: n + 1 }, (_, i) => i).join(', ')}. Count the items.`], e: `The number of blue marbles can be 0, 1, …, ${n}. That gives <b>${n + 1}</b> conjectures.` }); } },
  { d: 1, f: () => waysProblem(4, 2, [1, 3]) },
  { d: 1, f: () => waysProblem(4, 3, [1, 3]) },
  { d: 2, f: () => waysProblem(4, rint(3, 4), [0, 4]) },
  { d: 2, f: () => {
    let s, c, j; do { s = randSeq(rint(3, 4), true); c = [0, 1, 2, 3, 4].map(k => ways(4, k, s)); j = argmaxUnique(c); } while (j < 0);
    return MC({ q: 'The bag holds 4 marbles. You draw the sequence below with replacement. Which conjecture has the <b>most</b> ways to produce it?', v: vis([['Draws', seqHTML(s)]]), a: conj(4, j), x: [0, 1, 2, 3, 4].filter(k => k !== j).map(k => conj(4, k)).slice(0, 3).concat([]),
      h: 'Count the ways for every conjecture: blue draws use k, white draws use 4 − k.', s: [`Ways for 0, 1, 2, 3, 4 blue: ${c.join(', ')}.`],
      e: `Ways for 0…4 blue: ${c.join(', ')}. The most is <b>${conj(4, j)}</b> with ${c[j]}.` });
  } },
  { d: 2, f: () => { const n = rint(3, 5), L = rint(2, 4); return NUM({ q: `Ignore the colors for a moment. A bag has ${n} marbles and you draw ${L} times with replacement. How many distinct paths does the tree of possible draws have in total?`, ans: n ** L, h: 'Each draw branches into one path per marble in the bag.', s: [`So multiply ${n} by itself ${L} times: ${n}<sup>${L}</sup> = ${Array(L).fill(n).join(' × ')}.`], e: `Each of the ${L} draws branches into ${n} paths: ${n}<sup>${L}</sup> = <b>${n ** L}</b>.` }); } },
  cq(2, 'With data blue, white, blue, the conjecture [0 blue, 4 white] gets zero ways because…', 'A blue draw is impossible from that bag',
    ['Its prior count is zero before any draw', 'The white draw cancels the blue draws', 'Too few draws to support that bag'],
    'Look at the first draw.', 'Any blue draw has 0 ways under [0 blue], and multiplying by 0 makes the total 0. The prior plays no role here.'),
  { d: 3, f: () => waysProblem(5, rint(4, 5), [1, 4]) },
  { d: 3, f: () => {
    let s, kA, kB, wA, wB; do { s = randSeq(rint(3, 4), true); kA = rint(1, 3); kB = rint(1, 3); wA = ways(4, kA, s); wB = ways(4, kB, s); } while (kA === kB || wA === 0);
    const r = wB / wA;
    return NUM({ q: `Bag of 4. Conjecture A = <b>${conj(4, kA)}</b>, conjecture B = <b>${conj(4, kB)}</b>. For the draws below, how many times more ways does B have than A? Round to 2 decimals.`, v: vis([['Draws', seqHTML(s)], ['A', bagHTML(4, kA)], ['B', bagHTML(4, kB)]]), ans: r, tol: .006,
      h: 'Count the ways for A and for B, then divide B by A.', s: [`A: ${factorTxt(4, kA, s)} = ${wA}.`, `B: ${factorTxt(4, kB, s)} = ${wB}.`, `Divide: ${wB} / ${wA}.`], e: `A: ${factorTxt(4, kA, s)} = ${wA}. B: ${factorTxt(4, kB, s)} = ${wB}. Ratio ${wB} / ${wA} = <b>${fx(r, 2)}</b>.` });
  } },
];

// ---------- ORANGE: updating counts ----------
function randFactory() { return [0, rint(1, 5), rint(1, 5), rint(1, 5), 0]; }
const factoryTbl = F => tbl(['Conjecture', 'Bags made'], [1, 2, 3].map(k => [bagHTML(4, k), F[k]]).concat([[bagHTML(4, 0) + ' or ' + bagHTML(4, 4), 0]]));
const orange = [
  { d: 1, f: () => {
    const k = rint(1, 3), s = randSeq(3), c = ways(4, k, s), nd = Math.random() < .5 ? 'b' : 'w', f = nd === 'b' ? k : 4 - k;
    return NUM({ q: `Conjecture <b>${conj(4, k)}</b> had <b>${c}</b> ways to produce the earlier draws. You draw one more marble and it is <b>${nd === 'b' ? 'blue' : 'white'}</b>. What is the new count of ways?`,
      v: vis([['Conjecture', bagHTML(4, k)], ['Earlier', seqHTML(s) + ` <span class="note">→ ${c} ways</span>`], ['New draw', seqHTML([nd])]]), ans: c * f,
      h: `The new ${nd === 'b' ? 'blue' : 'white'} draw can come from ${f} marble${f > 1 ? 's' : ''} of this bag. Multiply the old count by that.`, s: [`Multiply: ${c} × ${f}.`],
      e: `Old count × ways for the new draw = ${c} × ${f} = <b>${c * f}</b>. No need to recount the whole sequence.` });
  } },
  cq(1, 'You draw blue, white, blue. A friend draws the same three marbles as blue, blue, white. Do your counts of ways differ?', 'No, only the number of each color matters',
    ['Yes, the first draw carries more weight', 'Yes, the last draw carries more weight', 'Only when the bag holds more than 4 marbles'],
    'The count is a product of factors.', 'Ways are a product of one factor per draw, and multiplication does not care about order.'),
  { d: 2, f: () => {
    const k = rint(1, 3), s = randSeq(3), c = ways(4, k, s), nd = randSeq(2), f = ways(4, k, nd);
    return NUM({ q: `Conjecture <b>${conj(4, k)}</b> had <b>${c}</b> ways for the earlier draws. Two more draws arrive (below). What is the updated count?`,
      v: vis([['Conjecture', bagHTML(4, k)], ['Earlier', `<span class="note">${c} ways</span>`], ['New draws', seqHTML(nd)]]), ans: c * f,
      h: 'Multiply the old count by one factor for each new draw.', s: [`The new draws give ${factorTxt(4, k, nd)} = ${f}.`, `Multiply: ${c} × ${f}.`], e: `${c} × ${factorTxt(4, k, nd)} = <b>${c * f}</b>.` });
  } },
  { d: 2, f: () => {
    const F = randFactory(), k = rint(1, 3), s = randSeq(3, true), c = ways(4, k, s);
    return NUM({ q: `The factory reports how many bags of each kind it makes (table). For the data, conjecture <b>${conj(4, k)}</b> has <b>${c}</b> ways. Combining the data with the factory information, what is its new count?`,
      v: factoryTbl(F), ans: c * F[k], h: 'The factory count works as a prior count. Multiply prior count × ways.', s: [`From the table, the factory makes ${F[k]} bag${F[k] > 1 ? 's' : ''} of ${conj(4, k)}.`, `Multiply: ${F[k]} × ${c}.`], e: `Prior count × ways = ${F[k]} × ${c} = <b>${c * F[k]}</b>.` });
  } },
  cq(2, 'In Bayesian updating, the posterior counts from yesterday’s data become today’s…', 'Prior', ['Likelihood', 'Data', 'Denominator'],
    'What do you multiply the new ways by?', 'Yesterday’s posterior is today’s prior: you multiply it by the ways for the new data.'),
  { d: 3, f: () => {
    const F = randFactory(), k = rint(1, 3), s = randSeq(3, true), c = ways(4, k, s);
    return NUM({ q: `Factory counts are in the table. You draw the sequence below. What is the combined count (factory × ways) for <b>${conj(4, k)}</b>?`,
      v: vis([['Draws', seqHTML(s)]]) + factoryTbl(F), ans: c * F[k], h: 'First count the ways for the draws, then multiply by the factory count.', s: [`Ways: ${factorTxt(4, k, s)} = ${c}.`, `Factory count for ${conj(4, k)}: ${F[k]}.`, `Multiply: ${F[k]} × ${c}.`], e: `Ways: ${factorTxt(4, k, s)} = ${c}. Combined: ${F[k]} × ${c} = <b>${c * F[k]}</b>.` });
  } },
  { d: 3, f: () => {
    let F, s, comb, j; do { F = randFactory(); s = randSeq(rint(3, 4), true); comb = [0, 1, 2, 3, 4].map(k => F[k] * ways(4, k, s)); j = argmaxUnique(comb); } while (j < 0);
    return MC({ q: 'Combine the factory counts (table) with the draws below. Which conjecture is now most plausible?', v: vis([['Draws', seqHTML(s)]]) + factoryTbl(F), a: conj(4, j), x: [1, 2, 3].filter(k => k !== j).map(k => conj(4, k)).concat([conj(4, 4)]),
      h: 'For each conjecture, multiply factory count × ways.', s: [`Ways for 1, 2, 3 blue: ${[1, 2, 3].map(k => ways(4, k, s)).join(', ')}.`, `Combined: ${[1, 2, 3].map(k => `${F[k]} × ${ways(4, k, s)} = ${comb[k]}`).join('; ')}.`], e: `Combined counts for 1, 2, 3 blue: ${[1, 2, 3].map(k => `${F[k]} × ${ways(4, k, s)} = ${comb[k]}`).join('; ')}. Highest: <b>${conj(4, j)}</b>.` });
  } },
  cq(3, 'Why do counts get <b>multiplied</b> (not added) when a new draw arrives?', 'Each old path branches into new paths',
    ['Each new draw adds a fixed number of paths', 'Adding would let counts become negative', 'Plausibilities must sum to 1 at each step'],
    'Picture the tree of possible draws: what happens at the end of each existing path?', 'Every existing path forks into k paths (blue) or n − k paths (white). Paths × forks = multiplication.'),
];

// ---------- GREEN: plausibility ----------
function plausFromSeq(n, L) {
  let s, c; do { s = randSeq(L, true); c = Array.from({ length: n + 1 }, (_, k) => ways(n, k, s)); } while (sum(c) === 0);
  const opts = c.map((v, k) => v > 0 ? k : -1).filter(k => k >= 0), k = pick(opts), ans = c[k] / sum(c);
  return NUM({ q: `Bag of ${n}. You draw the sequence below. What is the plausibility of <b>${conj(n, k)}</b>? Round to 2 decimals.`, v: vis([['Draws', seqHTML(s)]]), ans, tol: .006,
    h: 'Count the ways for every conjecture, then divide this one by the total.', s: [`Ways for 0…${n} blue: ${c.join(', ')}.`, `Total = ${c.join(' + ')} = ${sum(c)}.`, `Divide: ${c[k]} / ${sum(c)}.`], e: `Ways for 0…${n} blue: ${c.join(', ')} (total ${sum(c)}). Plausibility = ${c[k]} / ${sum(c)} = <b>${fx(ans, 2)}</b>.` });
}
function countsTbl(c, n) { return tbl(['Conjecture', 'p', 'Ways'], c.map((v, k) => [bagHTML(n, k), fr(k / n, 2), v])); }
const green = [
  { d: 1, f: () => {
    let s, c; do { s = randSeq(3, true); c = [0, 1, 2, 3, 4].map(k => ways(4, k, s)); } while (sum(c) === 0);
    const k = pick([1, 2, 3]), ans = c[k] / sum(c);
    return NUM({ q: `The table shows the ways each conjecture produces the data. What is the plausibility of <b>${conj(4, k)}</b>? Round to 2 decimals.`, v: countsTbl(c, 4), ans, tol: .006,
      h: 'Plausibility = this conjecture’s ways ÷ the sum of all ways.', s: [`Sum of all ways: ${c.join(' + ')} = ${sum(c)}.`, `Divide: ${c[k]} / ${sum(c)}.`], e: `Sum of ways = ${c.join(' + ')} = ${sum(c)}. Plausibility = ${c[k]} / ${sum(c)} = <b>${fx(ans, 2)}</b>.` });
  } },
  { d: 1, f: () => { const n = pick([4, 5, 10]), k = rint(1, n - 1); return NUM({ q: `For a bag of ${n} marbles, the conjecture with <b>${k}</b> blue marbles corresponds to which value of p, the proportion of blue? Round to 2 decimals.`, ans: k / n, tol: .006, h: 'p = blue marbles ÷ total marbles.', s: [`p = ${k} / ${n}.`], e: `p = ${k} / ${n} = <b>${fx(k / n, 2)}</b>.` }); } },
  cq(1, 'Which statement about plausibility is <b>INCORRECT</b>?', 'A plausibility can drop below zero',
    ['After normalizing, plausibilities sum to 1', 'Zero ways means zero plausibility', 'Plausibilities behave like probabilities'],
    'What is the smallest possible count of ways?', 'Counts are never below zero, so plausibilities are never negative. The minimum is 0.'),
  { d: 2, f: () => plausFromSeq(4, 3) },
  { d: 2, f: () => {
    let s, c; do { s = randSeq(3, true); c = [0, 1, 2, 3, 4].map(k => ways(4, k, s)); } while (sum(c) === 0);
    const k = pick([1, 2, 3]), ans = c[k] / sum(c), c10 = c.map(v => v * 10);
    return NUM({ q: `A colleague multiplied every count by 10 (table). What is the plausibility of <b>${conj(4, k)}</b> now? Round to 2 decimals.`, v: countsTbl(c10, 4), ans, tol: .006,
      h: 'Normalize as usual. Watch what happens to the factor of 10.', s: [`Sum of the new counts: ${sum(c10)}.`, `Divide: ${c10[k]} / ${sum(c10)}, the same as ${c[k]} / ${sum(c)}.`], e: `${c10[k]} / ${sum(c10)} = <b>${fx(ans, 2)}</b>, exactly the same as ${c[k]} / ${sum(c)}. A common factor cancels in the normalization.` });
  } },
  tq(2, 'True or false: if a conjecture has zero ways to produce the data, its posterior plausibility is zero, whatever its prior.', true,
    'Posterior ∝ prior × ways.', '<b>True.</b> Any prior times 0 is 0.'),
  { d: 3, f: () => {
    let F, s, comb, k; do { F = randFactory(); s = randSeq(3, true); comb = [0, 1, 2, 3, 4].map(j => F[j] * ways(4, j, s)); k = pick([1, 2, 3]); } while (comb[k] === 0 || 2 * comb[k] === sum(comb));
    const up = 2 * comb[k] > sum(comb);
    return MC({ q: `Combine the factory counts (table) with the draws below and normalize.<br>True or false: <b>${conj(4, k)}</b> now has a plausibility above 0.5.`, v: vis([['Draws', seqHTML(s)]]) + factoryTbl(F), tf: up,
      h: 'Combined count = factory × ways for each conjecture. A plausibility above 0.5 means its combined count beats all the others put together.',
      e: `<b>${up ? 'True' : 'False'}.</b> Combined counts for 1, 2, 3 blue: ${[1, 2, 3].map(j => `${F[j]} × ${ways(4, j, s)} = ${comb[j]}`).join('; ')}. ${conj(4, k)} has ${comb[k]} of ${sum(comb)}, a plausibility of ${fx(comb[k] / sum(comb), 2)}.` });
  } },
  { d: 3, f: () => {
    let s, c, k; do { s = randSeq(rint(4, 5), true); c = Array.from({ length: 6 }, (_, j) => ways(5, j, s)); k = rint(1, 4); } while (c[k] === 0);
    const L = s.length, paths = 5 ** L;
    return MC({ q: `Bag of 5. You draw the sequence below. A colleague writes: “<b>${conj(5, k)}</b> has ${c[k]} ways out of 5<sup>${L}</sup> = ${paths} possible paths, so its plausibility is ${c[k]} / ${paths} = ${fx(c[k] / paths, 3)}.” What is wrong?`, v: vis([['Draws', seqHTML(s)]]),
      a: 'The divisor should be the sum of ways over all conjectures', x: ['The divisor should be 5, the number of marbles in the bag', 'The ways should be added over the draws, not multiplied', 'Nothing is wrong, since every path is equally likely'],
      h: 'Plausibilities must add up to 1 across the conjectures. Would the colleague’s numbers do that?', s: [`Ways for 0…5 blue: ${c.join(', ')}.`, `Their sum: ${sum(c)}.`],
      e: `<b>The divisor should be the sum of ways over all conjectures.</b> ${c[k]} / ${paths} is the share of this bag’s paths that match the data, the probability of the data given the conjecture. Plausibility compares conjectures: ${c[k]} / ${sum(c)} = ${fx(c[k] / sum(c), 2)}.` });
  } },
];

// ---------- BLUE: likelihood ----------
const PS = [.2, .25, .3, .4, .5, .6, .7, .75, .8];
const binSteps = (W, N, p) => [`C(${N}, ${W}) = ${choose(N, W)}.`, `p<sup>W</sup> = ${p}<sup>${W}</sup> = ${fr(Math.pow(p, W), 5)} and (1 − p)<sup>N − W</sup> = ${fr(1 - p, 2)}<sup>${N - W}</sup> = ${fr(Math.pow(1 - p, N - W), 5)}.`, `Multiply: ${choose(N, W)} × ${fr(Math.pow(p, W), 5)} × ${fr(Math.pow(1 - p, N - W), 5)}.`];
const binomE =(W, N, p) => `Pr(W | N, p) = C(N, W) · p<sup>W</sup> · (1 − p)<sup>N − W</sup> = ${choose(N, W)} × ${p}<sup>${W}</sup> × ${fr(1 - p, 2)}<sup>${N - W}</sup>`;
const blue = [
  cq(1, 'In the globe-tossing example, the parameter p is…', 'The proportion of the globe that is water',
    ['The proportion of tosses that landed on water', 'The number of W in the observed tosses', 'The prior probability that a toss lands W'],
    'It is the unobserved quantity we want to learn.', 'p is the proportion of water on the globe. The share of tosses that landed on water, W / N, is data: an estimate of p, not p itself.'),
  cq(1, 'Which distribution gives the likelihood of W waters in N tosses?', 'Binomial', ['Normal', 'Poisson', 'Bernoulli'],
    'Each toss has two outcomes and a fixed chance of W.', 'A count of successes in N independent trials with the same p is binomial. A Bernoulli describes a single toss.'),
  { d: 1, f: () => { const N = rint(3, 6), W = rint(1, N - 1); return NUM({ q: `In how many different orders can ${W} W and ${N - W} L appear in ${N} tosses?`, v: vis([['Example order', tosses([...Array(W).fill('W'), ...Array(N - W).fill('L')])]]), ans: choose(N, W),
    h: `This is the binomial coefficient C(N, W) = N! / (W! (N − W)!), where N = tosses and W = waters.`, s: [`${N}! = ${fact(N)}, ${W}! = ${fact(W)}, ${N - W}! = ${fact(N - W)}.`, `Divide: ${fact(N)} / (${fact(W)} × ${fact(N - W)}).`], e: `C(${N}, ${W}) = ${N}! / (${W}! × ${N - W}!) = <b>${choose(N, W)}</b>.` }); } },
  { d: 2, f: () => {
    let N, W; do { N = rint(3, 6); W = rint(1, N - 1); } while (2 * W === N);
    const p = pick([.2, .3, .4, .6, .7, .8]), q = fr(1 - p, 1), C = choose(N, W), a = `${C} × ${p}<sup>${W}</sup> × ${q}<sup>${N - W}</sup>`;
    return MC({ q: `You toss the globe ${N} times and get ${W} W. Which expression is the likelihood Pr(W = ${W} | N = ${N}, p = ${p})?`,
      a, x: [`${p}<sup>${W}</sup> × ${q}<sup>${N - W}</sup>`, `${C} × ${p}<sup>${N - W}</sup> × ${q}<sup>${W}</sup>`, `${C} × ${p}<sup>${W}</sup> × ${p}<sup>${N - W}</sup>`],
      h: 'Three pieces: the number of orders C(N, W), the chance of the waters p<sup>W</sup>, and the chance of the lands (1 − p)<sup>N − W</sup>.', s: [`C(${N}, ${W}) = ${C}.`, `Waters: ${p}<sup>${W}</sup>. Lands: ${q}<sup>${N - W}</sup>.`],
      e: `<b>${a}</b>. Without C(${N}, ${W}) you get the probability of one particular order; swapping the exponents describes ${N - W} W instead of ${W}; using ${p} for the lands forgets that a land has probability 1 − p.` });
  } },
  tq(2, 'True or false: seen as a function of p, the likelihood is a probability distribution over p, so it must integrate to 1.', false,
    'The likelihood is a probability of the data. Which variable does it sum to 1 over?',
    '<b>False.</b> For a fixed p, Pr(W | N, p) sums to 1 over the possible W. Viewed as a function of p, it does not need to integrate to 1.'),
  cq(2, 'Which is <b>NOT</b> an assumption of the binomial globe model?', 'The order of W and L changes the likelihood',
    ['Tosses are independent of each other', 'The chance of W is the same on every toss', 'Each toss is either W or L, nothing else'],
    'The binomial only uses the counts.', 'The binomial uses W and N only; the order of outcomes is irrelevant. The other three are assumptions of the model.'),
  { d: 3, f: () => {
    let N, W; do { N = rint(6, 9); W = rint(2, N - 2); } while (2 * W === N);
    const p = pick([.3, .4, .6, .7]), q = fr(1 - p, 1), C = choose(N, W), err = rint(0, 3);
    const calc = [`${C} × ${p}<sup>${N - W}</sup> × ${q}<sup>${W}</sup>`, `${p}<sup>${W}</sup> × ${q}<sup>${N - W}</sup>`, `${C} × ${p}<sup>${W}</sup> × ${p}<sup>${N - W}</sup>`, `${C} × ${p}<sup>${W}</sup> × ${q}<sup>${N - W}</sup>`][err];
    const D = ['The two exponents are swapped', 'The binomial coefficient is missing', 'The lands use p instead of 1 − p', 'The calculation is already right'];
    return MC({ q: `${W} W in ${N} tosses. A colleague writes Pr(W = ${W} | N = ${N}, p = ${p}) = ${calc}. Is it right?`, a: D[err], x: D.filter((_, i) => i !== err),
      h: 'Check the three pieces in turn: C(N, W) orders, p to the power of the waters, 1 − p to the power of the lands.', s: [`C(${N}, ${W}) = ${C}, ${W} waters, ${N - W} lands.`],
      e: `<b>${D[err]}.</b> The likelihood is ${C} × ${p}<sup>${W}</sup> × ${q}<sup>${N - W}</sup>: C(${N}, ${W}) = ${C} orders, ${W} waters at ${p} each and ${N - W} lands at ${q} each.` });
  } },
  { d: 3, f: () => { const N = rint(5, 12), W = rint(1, N - 1); return NUM({ q: `You observe ${W} W in ${N} tosses. At what value of p is the likelihood highest? Round to 2 decimals.`, ans: W / N, tol: .006, h: 'The binomial likelihood peaks at the observed proportion.', s: [`Observed proportion = W / N = ${W} / ${N}.`], e: `The peak is at p = W / N = ${W} / ${N} = <b>${fx(W / N, 2)}</b>.` }); } },
  { d: 3, f: () => {
    let N, W, p1, p2, h, tie; do { N = rint(4, 8); W = rint(1, N - 1); [p1, p2] = shuffle([.3, .4, .5, .6, .7]).slice(0, 2); h = W / N; tie = 2 * W === N && Math.abs(p1 + p2 - 1) < 1e-9; } while (!tie && h > Math.min(p1, p2) && h < Math.max(p1, p2));
    const r = kern(W, N, p1) / kern(W, N, p2), best = tie ? 'Equal at both values' : r > 1 ? `Larger at p = ${p1}` : `Larger at p = ${p2}`;
    return MC({ q: `${W} W in ${N} tosses. Compare the likelihood at p = ${p1} with the likelihood at p = ${p2}. Which is right?`,
      a: best, x: [`Larger at p = ${p1}`, `Larger at p = ${p2}`, 'Equal at both values', 'Depends on the prior'].filter(z => z !== best),
      h: 'The binomial likelihood rises up to p = W / N and falls after it. Where does W / N sit relative to the two values?', s: [`W / N = ${W}/${N} = ${fr(h, 3)}.`],
      e: `<b>${best}.</b> ${tie ? `With as many W as L the likelihood is symmetric around 0.5, and ${p1} and ${p2} are equally far from it.` : `W / N = ${fr(h, 3)} is at or ${h >= Math.max(p1, p2) ? 'above both values, where the likelihood is still rising' : 'below both values, where the likelihood is already falling'}, so the value nearer to it wins.`} The ratio is ${fx(r, 2)}. The prior plays no role in the likelihood.` });
  } },
];

// ---------- PURPLE: Bayes on a grid ----------
function postRows(G, prior, lik) { const u = G.map((_, i) => prior[i] * lik[i]), t = sum(u); return { u, t, post: u.map(x => x / t) }; }
const purple = [
  cq(1, 'By Bayes’ theorem, the posterior is proportional to…', 'Likelihood × prior', ['Likelihood + prior', 'Likelihood ÷ prior', 'Prior ÷ likelihood'],
    'Counts were multiplied in the marble example.', 'Posterior ∝ likelihood × prior. The denominator only rescales.'),
  cq(1, 'What does the denominator Pr(W) do in Bayes’ theorem?', 'It rescales the posterior to sum to 1',
    ['It changes the shape of the posterior', 'It weights each p by its prior', 'It picks out the most likely p value'],
    'It is the same number for every p.', 'Pr(W) is a constant, the average likelihood over the prior. Dividing by it standardizes without changing the shape.'),
  { d: 1, f: () => {
    const N = rint(2, 3), W = rint(0, N), L = G3.map(p => +dbin(W, N, p).toFixed(3)), t = sum(L), j = rint(0, 2), v = fx(L[j], 3);
    return MC({ q: `${W} W in ${N} tosses. The table gives a flat prior and the likelihood at three grid points. How do you get the posterior probability of p = ${G3[j]}?`,
      v: tbl(['p', 'Prior', 'Likelihood', 'Posterior'], G3.map((p, i) => [p, 1, fx(L[i], 3), i === j ? '?' : '']), j),
      a: `Divide ${v} by the sum of all likelihoods`, x: [`Keep the likelihood ${v} unchanged`, `Divide ${v} by the largest likelihood`, `Multiply ${v} by the number of points`],
      h: 'With a flat prior, prior × likelihood is just the likelihood. The posterior values must add up to 1.',
      e: `<b>Divide ${v} by the sum of all likelihoods.</b> Posterior = prior × likelihood / Σ (prior × likelihood). Here the sum is ${fr(t)}, so the posterior is ${fx(L[j] / t, 2)}.` + bars(G3, L.map(x => x / t), j) });
  } },
  cq(1, 'The posterior distribution contains…', 'The plausibility of each p after the data',
    ['The probability of the data for each p', 'The plausibility of each p before the data', 'The single most plausible value of p'],
    'Before data = prior; probability of data = likelihood.', 'The posterior ranks every possible p by plausibility after combining prior and likelihood.'),
  { d: 2, f: () => {
    const s = randTosses(rint(2, 3)), N = s.length, W = nW(s), k = G3.map(p => kern(W, N, p)), { post } = postRows(G3, [1, 1, 1], k);
    const hi = k.indexOf(Math.max(...k)), lo = k.indexOf(Math.min(...k)), j = pick([hi, lo].filter(i => k.filter(v => v === k[i]).length === 1)), up = j === hi, a = up ? 'Above 1/3' : 'Below 1/3';
    return MC({ q: `Grid p ∈ {0.25, 0.5, 0.75}, flat prior (1/3 each). You observe the tosses below. Is the posterior probability of p = ${G3[j]} above or below its prior 1/3?`, v: vis([['Tosses', tosses(s)]]),
      a, x: [up ? 'Below 1/3' : 'Above 1/3', 'Exactly 1/3', 'Exactly 0'],
      h: 'Normalizing raises the grid point where the data are most likely and lowers the one where they are least likely. Compare p<sup>W</sup>(1 − p)<sup>N − W</sup> across the three points.', s: [`W = ${W}, N = ${N}: W / N = ${fr(W / N, 2)}.`],
      e: `<b>${a}</b>. p<sup>${W}</sup>(1 − p)<sup>${N - W}</sup> at 0.25, 0.5, 0.75: ${k.map(v => fr(v, 4)).join(', ')}. p = ${G3[j]} has the ${up ? 'largest' : 'smallest'}, so its posterior is ${fx(post[j], 2)}.` + bars(G3, post, j) });
  } },
  { d: 2, f: () => {
    const s = randTosses(rint(2, 4)), N = s.length, W = nW(s), pr = [0, 1, 1], k = G3.map(p => kern(W, N, p)), { post } = postRows(G3, pr, k), j = post.indexOf(Math.max(...post));
    return MC({ q: `Grid p ∈ {0.25, 0.5, 0.75} with a <b>step prior</b>: 0 for p < 0.5 and 1 otherwise. You observe the tosses below. Which grid point has the highest posterior?`, v: vis([['Tosses', tosses(s)]]) + tbl(['p', 'Prior'], G3.map((p, i) => [p, pr[i]])),
      a: String(G3[j]), x: G3.filter((_, i) => i !== j).map(String),
      h: 'The step prior wipes out p = 0.25. Among the rest, the likelihood is highest at the point nearest to W / N.', s: [`W / N = ${W}/${N} = ${fr(W / N, 2)}.`],
      e: `<b>${G3[j]}</b>. The prior sets p = 0.25 to 0${k[0] === Math.max(...k) ? ', even though the data alone favor it' : ''}; between 0.5 and 0.75, ${G3[j]} is nearer to W / N = ${fr(W / N, 2)}. Posterior: ${post.map(v => fx(v, 2)).join(', ')}.` + bars(G3, post, j) });
  } },
  cq(2, 'A step prior gives p < 0.5 a prior probability of exactly 0. Then you observe 20 L in 20 tosses. The posterior for p < 0.5 is…', 'Still 0',
    ['Close to 1', 'Exactly 0.5', 'Equal to the likelihood'], 'Posterior ∝ likelihood × prior.', 'Zero times anything is zero. Data can never revive a region the prior rules out completely.'),
  cq(2, 'What makes an analysis Bayesian?', 'Describing parameter uncertainty with probability',
    ['Using Bayes’ theorem anywhere in the analysis', 'Starting every analysis from a flat prior', 'Fitting the model by MCMC rather than optimization'], 'Non-Bayesian methods also use Bayes’ theorem.', 'The defining move is treating parameters as uncertain and describing that uncertainty with probability.'),
  { d: 3, f: () => {
    const N = rint(2, 4), W = rint(0, N), pr = pick([[.5, .3, .2], [.2, .3, .5], [.25, .5, .25], [.6, .2, .2]]), L = G3.map(p => dbin(W, N, p)), a = sum(L.map((v, i) => v * pr[i]));
    return MC({ q: `Grid p ∈ {0.25, 0.5, 0.75} with prior ${pr.join(', ')}. You observe ${W} W in ${N} tosses. What is Pr(W), the average probability of the data in the denominator of Bayes’ theorem?`,
      v: tbl(['p', 'Prior', 'Likelihood'], G3.map((p, i) => [p, pr[i], fx(L[i], 3)])),
      a: 'Likelihoods averaged with prior weights', x: ['Likelihoods averaged with equal weights', 'Sum of likelihoods over the grid', 'Largest likelihood times its prior'],
      h: 'Pr(W) = Σ Pr(W | p<sub>i</sub>) · Pr(p<sub>i</sub>), where Pr(W | p<sub>i</sub>) is the likelihood at grid point i and Pr(p<sub>i</sub>) its prior.',
      e: `<b>Likelihoods averaged with prior weights.</b> Pr(W) = ${L.map((v, i) => `${pr[i]} × ${fx(v, 3)}`).join(' + ')} = ${fx(a, 3)}. Equal weights are right only for a flat prior; the plain sum is not a probability; the largest term is just one piece of it.` });
  } },
  { d: 3, f: () => {
    let pr, N, W, k, u, j, kmax; do { pr = [rint(1, 3), rint(1, 3), rint(1, 3)]; N = rint(2, 4); W = rint(0, N); k = G3.map(p => +kern(W, N, p).toFixed(3)); u = k.map((v, i) => v * pr[i]); j = u.indexOf(Math.max(...u)); kmax = k.indexOf(Math.max(...k)); } while (u.some((v, i) => i !== j && u[j] < 1.15 * v) || (j === kmax && Math.random() < .5));
    return MC({ q: `Grid p ∈ {0.25, 0.5, 0.75}. The table gives prior weights and p<sup>W</sup>(1 − p)<sup>N − W</sup> for ${W} W in ${N} tosses. Which grid point has the highest posterior?`,
      v: tbl(['p', 'Prior weight', 'p<sup>W</sup>(1 − p)<sup>N − W</sup>'], G3.map((p, i) => [p, pr[i], fx(k[i], 3)])), a: String(G3[j]), x: G3.filter((_, i) => i !== j).map(String),
      h: 'Weights do not need to sum to 1: posterior ∝ weight × likelihood. Compare the three products.', s: [`Products: ${u.map((v, i) => `${pr[i]} × ${fx(k[i], 3)} = ${fr(v, 3)}`).join('; ')}.`],
      e: `<b>${G3[j]}</b>. Weight × likelihood: ${u.map(v => fr(v, 3)).join(', ')}. ${j !== kmax ? `The data alone favor ${G3[kmax]}, but the prior weights tip the balance.` : pr[j] === Math.max(...pr) ? 'The data and the prior weights point the same way here.' : 'The prior weights favor another point, but the data outweigh them.'}` + bars(G3, u.map(v => v / sum(u)), j) });
  } },
];

// ---------- BROWN: updating and engines ----------
const brown = [
  cq(1, 'You update one toss at a time, or you update with all tosses at once. The final posteriors are…', 'Identical, for any choice of prior', ['Different: one at a time is more accurate', 'Different: all at once is more accurate', 'Identical only with a flat prior'],
    'Each update multiplies by one more likelihood factor.', 'Multiplying the factors one at a time or all together gives the same product, with any prior.'),
  { d: 1, f: () => {
    const G = pick([G3, [.2, .4, .6, .8]]), o = pick(['W', 'L']), f = G.map(p => o === 'W' ? p : 1 - p), t = sum(f), j = rint(0, G.length - 1), a = f[j] / t;
    return NUM({ q: `Grid p ∈ {${G.join(', ')}} with a flat prior. You toss once and get <b>${o}</b>. What is the posterior probability of p = ${G[j]}? Round to 2 decimals.`, ans: a, tol: .006,
      h: `With one toss, the likelihood of ${o} is ${o === 'W' ? 'p' : '1 − p'}. Normalize those values.`, s: [`${o === 'W' ? 'p' : '1 − p'} at each grid point: ${f.map(v => fr(v, 2)).join(', ')}.`, `Sum = ${fr(t, 2)}. Divide: ${fr(f[j], 2)} / ${fr(t, 2)}.`],
      e: `Likelihoods: ${f.map(v => fr(v, 2)).join(', ')} (sum ${fr(t, 2)}). Posterior = ${fr(f[j], 2)} / ${fr(t, 2)} = <b>${fx(a, 2)}</b>.` + bars(G, f.map(v => v / t), j) });
  } },
  cq(1, 'You shuffle the order of 100 tosses and redo the sequential updating. The final posterior…', 'Does not change', ['Changes a little', 'Changes a lot', 'Depends on the first toss'],
    'Only W and N enter the binomial.', 'With independent tosses, only the counts matter, so the order is irrelevant.'),
  { d: 2, f: () => {
    let pr, o, j, f, avg; do { const pd = randTosses(rint(1, 2)); pr = postRows(G3, [1, 1, 1], G3.map(p => kern(nW(pd), pd.length, p))).post.map(v => +v.toFixed(2)); o = pick(['W', 'L']); j = rint(0, 2); f = G3.map(p => o === 'W' ? p : 1 - p); avg = sum(pr.map((v, i) => v * f[i])) / sum(pr); } while (Math.abs(f[j] - avg) < .04);
    const up = f[j] > avg, a = up ? 'It goes up' : 'It goes down', nw = pr[j] * f[j] / sum(pr.map((v, i) => v * f[i]));
    return MC({ q: `Your current posterior over p ∈ {0.25, 0.5, 0.75} is in the table. It now becomes the prior. The next toss is <b>${o}</b>. What happens to the posterior for p = ${G3[j]}?`,
      v: tbl(['p', 'Current posterior'], G3.map((p, i) => [p, fx(pr[i], 2)])), a, x: [up ? 'It goes down' : 'It goes up', 'It stays the same', 'It drops to 0'],
      h: `Every value is multiplied by the likelihood of ${o} (${o === 'W' ? 'p' : '1 − p'}) and then all are renormalized. A value gains share when its factor beats the average factor.`, s: [`Factors at 0.25, 0.5, 0.75: ${f.join(', ')}.`, `Average factor under the current posterior: ${fr(avg, 3)}.`],
      e: `<b>${a}</b>. p = ${G3[j]} is multiplied by ${f[j]}, against an average of ${fr(avg, 3)}: ${fx(pr[j], 2)} → ${fx(nw, 3)}.` + bars(G3, pr.map((v, i) => v * f[i] / sum(pr.map((w, m) => w * f[m]))), j) });
  } },
  { d: 2, f: () => { const N = rint(20, 100), W = rint(Math.round(.3 * N), Math.round(.8 * N)); return NUM({ q: `Flat prior, ${W} W in ${N} tosses. Where is the peak of the posterior (the MAP)? Round to 2 decimals.`, ans: W / N, tol: .006, h: 'With a flat prior, posterior ∝ likelihood.', s: ['The binomial likelihood peaks at the observed proportion W / N.', `W / N = ${W} / ${N}.`], e: `Flat prior → the posterior has the shape of the likelihood, which peaks at W / N = ${W} / ${N} = <b>${fx(W / N, 2)}</b>.` }); } },
  { d: 2, f: () => { const mm = pick([10, 50, 100, 200]), k = rint(2, 4); return NUM({ q: `Grid approximation with ${mm} points per parameter. How many grid points do you need for a model with ${k} parameters? (You can type 1e6 style.)`, ans: mm ** k, h: 'The grid is every combination of the points for each parameter.', s: [`So multiply ${mm} by itself ${k} times: ${Array(k).fill(mm).join(' × ')}.`], e: `${mm}<sup>${k}</sup> = <b>${(mm ** k).toLocaleString('en-US')}</b>. This exponential growth is why grids fail for models with many parameters.` }); } },
  cq(2, 'Posterior A uses 6 W in 9 tosses; posterior B uses 60 W in 90 tosses (flat prior). Which statement is right?', 'Both peak near 0.67, and B is much narrower',
    ['Both peak near 0.67 and are equally wide', 'Both peak near 0.67, and A is much narrower', 'A is narrower because it has fewer data'], 'Same proportion, ten times the data.', 'Same W / N gives the same peak; more data concentrates the posterior around it.'),
  cq(2, 'Which is <b>NOT</b> one of the three conditioning engines in chapter 2?', 'Bootstrap', ['Grid approximation', 'Quadratic approximation', 'Markov chain Monte Carlo'],
    'The chapter builds posteriors three ways.', 'The engines are grid approximation, quadratic approximation and MCMC.'),
  cq(2, 'With few data, the prior has ___ influence on the posterior than with many data.', 'More', ['Less', 'The same', 'No'],
    'The likelihood gets sharper as N grows.', 'As data accumulate, the likelihood dominates and the prior matters less.'),
  { d: 3, f: () => { const kind = rint(0, 2); let A, B;
    if (kind === 0) { const N = pick([50, 100]), w = pick([.2, .3, .4]); A = [Math.round(w * N), N]; B = [N - A[0], N]; }
    else if (kind === 1) { const N = pick([50, 100]); A = [Math.round(pick([.1, .2, .3]) * N), N]; B = [Math.round(pick([.4, .5]) * N), N]; }
    else { const ph = pick([.3, .4, .6, .7]), n1 = pick([20, 40]); A = [Math.round(ph * n1), n1]; B = [4 * A[0], 4 * n1]; }
    if (Math.random() < .5) [A, B] = [B, A];
    const sd = ([w, n]) => Math.sqrt(w / n * (1 - w / n) / n), sA = sd(A), sB = sd(B), ans = Math.abs(sA - sB) < 1e-9 ? 'They are equal' : sA > sB ? 'A' : 'B';
    return MC({ q: `Quadratic approximation, flat prior. Data A: ${A[0]} W in ${A[1]} tosses. Data B: ${B[0]} W in ${B[1]} tosses. Which Gaussian has the larger standard deviation?`,
      a: ans, x: ['A', 'B', 'They are equal', 'Cannot tell without a grid'].filter(z => z !== ans),
      h: 'sd ≈ √(p̂(1 − p̂)/N), with p̂ = W / N. Two levers: p̂(1 − p̂) is largest at p̂ = 0.5, and more tosses shrink the sd.', s: [`p̂: A = ${fr(A[0] / A[1], 2)}, B = ${fr(B[0] / B[1], 2)}.`],
      e: `<b>${ans}</b>. ${kind === 0 ? 'The two shares mirror each other around 0.5, so p̂(1 − p̂) is the same, and so is N.' : kind === 1 ? 'Same N; the share nearer 0.5 has the larger p̂(1 − p̂).' : 'Same share; four times the tosses halve the sd.'} sd: A = ${fx(sA, 3)}, B = ${fx(sB, 3)}.` }); } },
  { d: 3, f: () => { const N = rint(5, 30), W = rint(1, N - 1), a = (W + 1) / (N + 2);
    return NUM({ q: `Flat prior, ${W} W in ${N} tosses. The exact posterior is Beta(W + 1, N − W + 1). What is the posterior <b>mean</b>? Round to 3 decimals.`, ans: a, tol: .0015,
      h: 'The mean of Beta(α, β) is α / (α + β), with α = W + 1 and β = N − W + 1.', s: [`α = ${W} + 1 = ${W + 1}, β = ${N} − ${W} + 1 = ${N - W + 1}.`, `Mean = ${W + 1} / (${W + 1} + ${N - W + 1}) = ${W + 1} / ${N + 2}.`], e: `Mean = (W + 1) / (N + 2) = ${W + 1} / ${N + 2} = <b>${fx(a, 3)}</b>. Compare with the MAP, W / N = ${fx(W / N, 3)}.` }); } },
  cq(3, 'Which statement about quadratic approximation is <b>INCORRECT</b>?', 'It is exact for any sample size',
    ['It approximates the region near the posterior peak with a Gaussian', 'It tends to improve with more data', 'It can be poor when the posterior is skewed, as with few data'],
    'It is an approximation.', 'Quap is exact only if the posterior is Gaussian. With 6 W in 9 tosses its sd (0.157) differs from the exact Beta sd (0.139).'),
  cq(3, 'Why does grid approximation scale badly?', 'Points grow exponentially with parameters',
    ['It needs MCMC to evaluate each grid point', 'It only works with a flat or normal prior', 'It cannot handle more than 100 observations'],
    'Count the points for 2, 3, 10 parameters.', '100 points per parameter means 100<sup>k</sup> evaluations for k parameters.'),
];

const RETHINK_BELTS = [
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#C9CDCB', skill: 'Model world vs real world', blurb: 'What a model is, and where it can fail.', gens: white },
  { id: 'yellow', name: 'Yellow', color: '#F5C842', edge: '#C99A12', skill: 'Counting possible outcomes', blurb: 'Enumerate every way the data could arise.', gens: yellow },
  { id: 'orange', name: 'Orange', color: '#F28C38', edge: '#C2620F', skill: 'Updating counts', blurb: 'New data and prior information multiply.', gens: orange },
  { id: 'green', name: 'Green', color: '#2E9E61', edge: '#1F7A4D', skill: 'From counts to plausibility', blurb: 'Normalize the ways into probabilities.', gens: green },
  { id: 'blue', name: 'Blue', color: '#3B82F6', edge: '#2563C9', skill: 'Likelihood', blurb: 'The binomial and the globe.', gens: blue },
  { id: 'purple', name: 'Purple', color: '#8B5CF6', edge: '#6B3FD6', skill: 'Prior × likelihood', blurb: 'Bayes’ theorem on a grid.', gens: purple },
  { id: 'brown', name: 'Brown', color: '#8A5A34', edge: '#64401F', skill: 'Sequential updating and approximation', blurb: 'Grid, quadratic approximation, MCMC.', gens: brown },
  { id: 'black', name: 'Black', color: '#1C1F24', edge: '#000000', skill: 'Grading', blurb: '10 mixed questions. Pass with 8.', gens: [], exam: true },
];
if (typeof module !== 'undefined') module.exports = { RETHINK_BELTS };

// ---------- avatar: look is customizable, power tier comes from overall XP and black belts ----------
const SKINS = [['#F7DCC2', 'Porcelain'], ['#EFC7A0', 'Light'], ['#D9A57A', 'Tan'], ['#B97F55', 'Medium'], ['#8D5A3B', 'Brown'], ['#5C3924', 'Deep']];
const HAIRS = [['#1E1E22', 'Black'], ['#3B2618', 'Dark brown'], ['#7A4B26', 'Brown'], ['#D4AE58', 'Blonde'], ['#A8462A', 'Red'], ['#A3A8AD', 'Grey']];
const STYLES = [['short', 'Short'], ['spiky', 'Spiky'], ['buzz', 'Buzz'], ['bald', 'Bald'], ['ponytail', 'Ponytail'], ['bun', 'Bun'], ['long', 'Long']];
const TIERS = [
  { name: 'Novice', pts: 0, perk: 'Fresh gi, big smile' },
  { name: 'Apprentice', pts: 8, perk: 'Headband' },
  { name: 'Fighter', pts: 34, perk: 'Fighting stance, hand wraps' },
  { name: 'Warrior', pts: 80, perk: 'Torn sleeves, battle scar' },
  { name: 'Master', pts: 150, perk: 'Spirit aura' },
  { name: 'Legend', pts: 240, perk: 'Golden flame, eyes of fire' },
];
const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v * f)); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
let avN = 0;

function avatar(b, size = 120, cls = '', o = {}) {
  const look = o.look || PR.look, t = o.tier !== undefined ? o.tier : tierOf();
  const id = 'av' + (avN++), fem = look.gender === 'female';
  const skin = look.skin, skL = shade(skin, .74), hair = look.hair, dark = '#23252A';
  const gi = '#FFFFFF', giL = '#BFC4C1', giS = '#E9ECEA', band = '#C8102E';
  const guard = t >= 2, bare = t >= 3, k = fem ? 2.5 : 0;
  const limb = (d, w, fill, line) => `<path d="${d}" fill="none" stroke="${line}" stroke-width="${w + 2.6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let s = '';

  // power effects behind the body
  if (t === 4) s += `<defs><radialGradient id="${id}a" cx="50%" cy="52%" r="50%"><stop offset="0" stop-color="#6CD49C" stop-opacity=".7"/><stop offset=".7" stop-color="#6CD49C" stop-opacity=".18"/><stop offset="1" stop-color="#6CD49C" stop-opacity="0"/></radialGradient></defs>
    <ellipse class="aura" cx="60" cy="84" rx="58" ry="78" fill="url(#${id}a)"/>
    <path d="M10 70 v18 M16 96 v14 M104 64 v20 M110 92 v12 M20 40 v12 M98 34 v14" stroke="#2E9E61" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>`;
  if (t >= 5) s += `<defs><linearGradient id="${id}f" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFB020" stop-opacity=".95"/><stop offset=".6" stop-color="#FFD54A" stop-opacity=".7"/><stop offset="1" stop-color="#FFF3B0" stop-opacity=".15"/></linearGradient></defs>
    <path class="aura" d="M60 2 L66 17 L75 4 L77 21 L90 10 L87 30 L102 24 L95 44 L111 45 L99 60 L113 70 L99 78 L108 94 L94 97 L101 114 L88 113 L93 131 L80 125 L81 144 L60 134 L39 144 L40 125 L27 131 L32 113 L19 114 L26 97 L12 94 L21 78 L7 70 L21 60 L9 45 L25 44 L18 24 L33 30 L30 10 L43 21 L45 4 L54 17 Z" fill="url(#${id}f)"/>
    <path d="M14 30 l6 9 l-4 1 l6 10 M104 104 l-6 8 l4 1 l-6 9 M106 26 l-5 8 l4 0 l-5 9" fill="none" stroke="#FFC400" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="22" cy="120" r="1.8" fill="#FFC400"/><circle cx="100" cy="52" r="1.5" fill="#FFC400"/><circle cx="14" cy="60" r="1.2" fill="#FFC400"/><circle cx="108" cy="122" r="1.6" fill="#FFC400"/>`;

  s += `<ellipse cx="60" cy="153" rx="${guard ? 40 : 34}" ry="4.5" fill="#1C1F24" opacity=".1"/>`;

  // legs and feet
  if (guard) s += `<path d="M40 100 L27 144 L45 146 L56 111 L64 111 L75 146 L93 144 L80 100 Z" fill="${gi}" stroke="${giL}" stroke-width="1.4" stroke-linejoin="round"/>
    <ellipse cx="35" cy="148" rx="10" ry="4" fill="${skin}" stroke="${skL}" stroke-width="1.2"/><ellipse cx="85" cy="148" rx="10" ry="4" fill="${skin}" stroke="${skL}" stroke-width="1.2"/>`;
  else s += `<path d="M40 100 L35 145 L52 145 L58 110 L62 110 L68 145 L85 145 L80 100 Z" fill="${gi}" stroke="${giL}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M59.5 110 L60 140" stroke="${giS}" stroke-width="2"/>
    <ellipse cx="44" cy="147.5" rx="9.5" ry="4" fill="${skin}" stroke="${skL}" stroke-width="1.2"/><ellipse cx="76" cy="147.5" rx="9.5" ry="4" fill="${skin}" stroke="${skL}" stroke-width="1.2"/>`;

  // hair that falls behind the body
  if (look.style === 'long') s += `<path d="M41 30 Q37 58 43 70 Q52 66 60 66 Q68 66 77 70 Q83 58 79 30 Z" fill="${hair}"/>`;
  if (look.style === 'ponytail') s += `<path d="M72 25 Q94 28 92 54 Q90 66 83 70 Q87 52 75 38 Z" fill="${hair}"/>`;

  // torso
  s += fem ? `<path d="M36 63 Q60 53 84 63 Q80 83 84 103 Q60 108 36 103 Q40 83 36 63 Z" fill="${gi}" stroke="${giL}" stroke-width="1.4" stroke-linejoin="round"/>`
    : `<path d="M32 62 Q60 50 88 62 L86 103 Q60 108 34 103 Z" fill="${gi}" stroke="${giL}" stroke-width="1.4" stroke-linejoin="round"/>`;
  s += `<path d="M52 55 L60 ${bare ? 80 : 74} L68 55 Z" fill="${skin}" stroke="${skL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M68 55 L71 56 L58 92 L54 88 Z" fill="${giS}" stroke="${giL}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M52 55 L49 56 L57 82" fill="none" stroke="${giL}" stroke-width="1.2"/>`;
  if (bare && !fem) s += `<path d="M56 64 Q60 66 64 64" fill="none" stroke="${skL}" stroke-width="1" opacity=".7"/>`;

  // belt
  s += `<rect x="33.5" y="94" width="53" height="8.5" rx="2" fill="${b.color}" stroke="${b.edge}" stroke-width="1.3"/>
    ${t >= 5 ? '<path d="M35 98.2 H85" stroke="#E7B400" stroke-width="1.3"/>' : ''}
    <path d="M57 101 L${guard ? 47 : 50} 121 L${guard ? 53 : 56} 122 L60 104 Z" fill="${b.color}" stroke="${b.edge}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M63 101 L${guard ? 73 : 70} 121 L${guard ? 67 : 64} 122 L60 104 Z" fill="${b.color}" stroke="${b.edge}" stroke-width="1.3" stroke-linejoin="round"/>
    <rect x="54.5" y="91.5" width="11" height="13" rx="3" fill="${b.color}" stroke="${b.edge}" stroke-width="1.3"/>
    ${b.id === 'black' ? `<path d="M${guard ? 48 : 51} 118 l3 -1.2 l1.2 3.2 l-3 1.2z M${guard ? 72 : 69} 118 l-3 -1.2 l-1.2 3.2 l3 1.2z" fill="${band}"/>` : ''}`;

  // arms
  const L = guard ? `M${37 + k} 66 L${25 + k} 86 L${39 + k} 62` : `M${37 + k} 66 L${31 + k} 84 L38 97`;
  const R = guard ? `M${83 - k} 66 L${95 - k} 86 L${81 - k} 62` : `M${83 - k} 66 L${89 - k} 84 L82 97`;
  if (bare) {
    const w = fem ? 9 : 10.5;
    s += limb(L, w, skin, skL) + limb(R, w, skin, skL);
    if (guard) s += `<ellipse cx="${30 + k}" cy="75" rx="${fem ? 5 : 6.5}" ry="${fem ? 6.5 : 8}" transform="rotate(28 ${30 + k} 75)" fill="${skin}" stroke="${skL}" stroke-width="1.1"/>
      <ellipse cx="${90 - k}" cy="75" rx="${fem ? 5 : 6.5}" ry="${fem ? 6.5 : 8}" transform="rotate(-28 ${90 - k} 75)" fill="${skin}" stroke="${skL}" stroke-width="1.1"/>`;
    s += `<path d="M${31 + k} 60 L${46 + k} 57 L${45 + k} 66 L${42 + k} 62 L${40 + k} 68 L${37 + k} 63 L${34 + k} 68 Z" fill="${gi}" stroke="${giL}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M${89 - k} 60 L${74 - k} 57 L${75 - k} 66 L${78 - k} 62 L${80 - k} 68 L${83 - k} 63 L${86 - k} 68 Z" fill="${gi}" stroke="${giL}" stroke-width="1.2" stroke-linejoin="round"/>`;
  } else s += limb(L, 12, gi, giL) + limb(R, 12, gi, giL);

  // head
  s += `<circle cx="42.5" cy="37" r="3.6" fill="${skin}" stroke="${skL}" stroke-width="1.1"/><circle cx="77.5" cy="37" r="3.6" fill="${skin}" stroke="${skL}" stroke-width="1.1"/>
    <circle cx="60" cy="36" r="17.5" fill="${skin}" stroke="${skL}" stroke-width="1.2"/>`;

  // hair (front)
  const fringe = `M42.6 35 Q41 16 60 16.5 Q79 16 77.4 35 Q75 24 66 22 Q58 30 46 28 Q44 31 42.6 35 Z`;
  const hairFront = {
    short: `M42.6 34 Q42 16 60 16.5 Q78 16 77.4 34 Q74 25 64 24.5 Q60 28 52 26.5 Q45 28 42.6 34 Z`,
    spiky: `M42.6 34 L40 19 L48 24 L49 11 L56 21 L61 9 L65 21 L72 12 L72.5 24 L80 19 L77.4 34 Q74 26 64 25 Q60 28 52 27 Q45 28 42.6 34 Z`,
    buzz: `M42.8 31 Q44 18.6 60 18.6 Q76 18.6 77.2 31 Q70 25 60 25 Q50 25 42.8 31 Z`,
    ponytail: fringe, long: fringe, bun: fringe,
  }[look.style];
  if (look.style === 'bun') s += `<circle cx="60" cy="14" r="7.5" fill="${hair}"/>`;
  if (hairFront) s += `<path d="${hairFront}" fill="${hair}" ${look.style === 'buzz' ? 'opacity=".85"' : ''}/>`;
  if (look.style === 'bald') s += `<ellipse cx="53" cy="24" rx="5" ry="2.4" fill="#FFFFFF" opacity=".35" transform="rotate(-20 53 24)"/>`;

  // headband
  if (t >= 1) {
    s += `<path d="M42.8 30.5 Q60 23.5 77.2 30.5 L77.4 34 Q60 27 42.6 34 Z" fill="${band}"/>`;
    s += t >= 4 ? `<path d="M77 31 Q90 22 104 30 Q94 28 82 35 Z M77 33 Q92 36 100 46 Q90 39 79 36.5 Z" fill="${band}"/>`
      : `<path d="M76.5 31 l7 -3 l-1.5 5 z M76.5 32 l6 3.5 l-5.5 1.5 z" fill="${band}"/>`;
  }

  // eyes and brows
  if (t >= 5) s += `<circle cx="53.5" cy="38.5" r="4" fill="#FFD54A" opacity=".55"/><circle cx="66.5" cy="38.5" r="4" fill="#FFD54A" opacity=".55"/>
    <ellipse cx="53.5" cy="38.5" rx="2.3" ry="1.7" fill="#FFF8D6" stroke="#E7A500" stroke-width=".9"/><ellipse cx="66.5" cy="38.5" rx="2.3" ry="1.7" fill="#FFF8D6" stroke="#E7A500" stroke-width=".9"/>`;
  else if (t >= 4) s += `<path d="M51.2 38.6 Q53.5 37 55.8 38.6 Q53.5 40 51.2 38.6 Z M64.2 38.6 Q66.5 37 68.8 38.6 Q66.5 40 64.2 38.6 Z" fill="${dark}"/>`;
  else s += `<ellipse cx="53.5" cy="38.5" rx="1.9" ry="2.3" fill="${dark}"/><ellipse cx="66.5" cy="38.5" rx="1.9" ry="2.3" fill="${dark}"/>`;
  if (fem && t < 4) s += `<path d="M51.6 37 l-1.9 -1.1 M68.4 37 l1.9 -1.1" stroke="${dark}" stroke-width="1" stroke-linecap="round"/>`;
  const brow = t >= 4 ? 'M49.5 33 L56.5 36 M70.5 33 L63.5 36' : t >= 2 ? 'M50 33.6 L56 35.4 M70 33.6 L64 35.4' : 'M50.5 34.5 l5 -.8 M69.5 34.5 l-5 -.8';
  s += `<path d="${brow}" stroke="${shade(hair === '#A3A8AD' ? '#6B6F73' : hair, 1)}" stroke-width="${t >= 4 ? 2.2 : t >= 2 ? 1.8 : 1.4}" stroke-linecap="round"/>`;

  // scar
  if (t >= 3) s += `<path d="M49.5 30.5 L54.5 42" stroke="${shade(skin, .62)}" stroke-width="1.3" stroke-linecap="round"/><path d="M50.6 34.6 l2.6 -1 M51.8 37.6 l2.6 -1" stroke="${shade(skin, .62)}" stroke-width=".9" stroke-linecap="round"/>`;

  // mouth
  const lip = fem ? '#B5585A' : '#9A5B3A';
  s += [
    `<path d="M55.5 45 Q60 48.5 64.5 45" fill="none" stroke="${lip}" stroke-width="1.5" stroke-linecap="round"/>`,
    `<path d="M55 44.5 Q60 49.5 65 44.5" fill="none" stroke="${lip}" stroke-width="1.6" stroke-linecap="round"/>`,
    `<path d="M56 46.2 Q61 47.2 65 44.4" fill="none" stroke="${lip}" stroke-width="1.6" stroke-linecap="round"/>`,
    `<path d="M56 46 L64 45.6" fill="none" stroke="${lip}" stroke-width="1.7" stroke-linecap="round"/>`,
    `<rect x="55" y="44" width="10" height="4" rx="1.6" fill="#FFFFFF" stroke="${dark}" stroke-width="1.1"/><path d="M58.3 44 v4 M61.7 44 v4 M55 46 h10" stroke="${dark}" stroke-width=".6"/>`,
    `<path d="M55.5 46 Q61 48 65.5 44" fill="none" stroke="${lip}" stroke-width="1.8" stroke-linecap="round"/>`,
  ][t];
  if (t <= 1) s += `<circle cx="49.5" cy="43.5" r="2.6" fill="#F2A08A" opacity=".45"/><circle cx="70.5" cy="43.5" r="2.6" fill="#F2A08A" opacity=".45"/>`;

  // fists (in front of the head in guard)
  const fists = guard ? [[39 + k, 59], [81 - k, 59]] : [[38, 100], [82, 100]];
  fists.forEach(([x, y]) => {
    s += `<circle cx="${x}" cy="${y}" r="6.5" fill="${skin}" stroke="${skL}" stroke-width="1.2"/>`;
    if (t >= 2) s += `<path d="M${x - 6.3} ${y + 1} h12.6 v3.2 a6.5 6.5 0 0 1 -12.6 0 z" fill="#F3F3EE" stroke="${giL}" stroke-width=".9"/>`;
    s += `<path d="M${x - 3} ${y - 1.5} h6" stroke="${skL}" stroke-width="1" stroke-linecap="round"/>`;
  });

  return `<svg class="avatar t${t} ${cls}" width="${size}" height="${size * 4 / 3}" viewBox="0 0 120 160" role="img" aria-label="${TIERS[t].name} karateka wearing the ${b.name.toLowerCase()} belt">${s}</svg>`;
}

// ---------- Rethinking ch. 2 ----------
const rWhite = [
  { d: 1, f: () => RMC({ q: 'Which line reads the tosses file from the R challenge into a data frame?', a: 'd <- read.csv("data/globe_tosses.csv")', x: ['d <- read("data/globe_tosses.csv")', 'd <- csv.read("data/globe_tosses.csv")', 'd <- load.csv("data/globe_tosses.csv")'],
      h: 'Base R reads comma-separated files with one function whose name says exactly that.', e: '<code>read.csv()</code> returns a data frame; the other functions do not exist in base R.' }) },
  { d: 1, f: () => { const x = randTosses(rint(6, 9)), w = nW(x);
    return NUM({ q: 'What does the last line print?', v: code(`x <- ${rvec(x.map(c => `"${c}"`))}`, 'sum(x == "W")'), ans: w,
      h: '<code>x == "W"</code> gives TRUE/FALSE for each toss; <code>sum()</code> counts the TRUEs.', s: [`TRUE where x is "W": ${x.map(c => c === 'W' ? 'T' : 'F').join(' ')}.`], e: `${w} of the ${x.length} tosses are W, so it prints <b>${w}</b>.` }); } },
  { d: 2, f: () => { const x = randTosses(rint(6, 10)), a = nW(x) / x.length;
    return NUM({ q: 'What does the last line print? Round to 2 decimals.', v: code(`x <- ${rvec(x.map(c => `"${c}"`))}`, 'mean(x == "W")'), ans: a, tol: .006,
      h: 'The mean of a TRUE/FALSE vector is the share of TRUEs.', s: [`${nW(x)} TRUEs out of ${x.length}.`], e: `${nW(x)} / ${x.length} = <b>${f2(a)}</b>, the observed proportion of water.` }); } },
  { d: 2, f: () => RMC({ q: 'Four people tossed the globe. Which line gives the number of W <b>per person</b>?', v: code('head(d)', '#   ordem pessoa lance resultado', '# 1     1    Ana     1         W'),
      a: 'tapply(d$resultado == "W", d$pessoa, sum)', x: ['tapply(d$pessoa == "W", d$resultado, sum)', 'tapply(d$resultado == "W", d$pessoa, mean)', 'sapply(d$resultado == "W", d$pessoa, sum)'],
      h: '<code>tapply(values, groups, f)</code> applies f within each group.', e: '<code>tapply</code> splits the TRUE/FALSE vector by person and sums each piece. With <code>mean</code> you get each person’s share, not the count; swapping the arguments groups by result; <code>sapply</code> has no grouping argument.' }) },
  { d: 3, f: () => { const ppl = ['Ana', 'Bruno', 'Carla', 'Diego'], ws = ppl.map(() => rint(14, 19)), odd = rint(0, 3); ws[odd] = rint(5, 9); const j = pick([0, 1, 2, 3]);
    return NUM({ q: `Each person tossed 25 times. The output is below. What is the share of W for ${ppl[j]}? Round to 2 decimals.`, v: code('tapply(d$resultado == "W", d$pessoa, sum)', `#   ${ppl.join('  ')}`, `#   ${ws.map((v, i) => String(v).padStart(ppl[i].length)).join('  ')}`), ans: ws[j] / 25, tol: .006,
      h: 'Divide the count by the 25 tosses each person made.', s: [`${ppl[j]}: ${ws[j]} / 25.`], e: `${ws[j]} / 25 = <b>${f2(ws[j] / 25)}</b>. ${ppl[odd]} stands out with ${ws[odd]}: a large-world question about how the data were collected, not about the model.` }); } },
  { d: 3, f: () => RMC({ q: 'One person’s share of W is far below the others. Before fitting any model, which line is the best large-world check?', a: 'table(d$pessoa, d$resultado)', x: ['tapply(d$resultado, d$pessoa, length)', 'mean(d$resultado == "W")', 'seq(0, 1, length.out = 100)'],
      h: 'You want to look at the raw data split by who collected it.', e: 'A cross-table of person × result shows how each person recorded the tosses. The other lines assume the data are fine.' }) },
];
const rYellow = [
  { d: 1, f: () => { const v = Array.from({ length: 5 }, () => rint(0, 30)), i = rint(2, 5);
    return NUM({ q: 'What does the last line print?', v: code(`ways <- ${rvec(v)}`, `ways[${i}]`), ans: v[i - 1],
      h: 'R vectors start at position 1, not 0.', s: [`Position ${i} counts from the first element as 1.`], e: `The ${i}th element is <b>${v[i - 1]}</b>. R indexing starts at 1.` }); } },
  { d: 1, f: () => { const n = 4, k = rint(1, 3), b = rint(1, 3), w = rint(0, 2);
    return NUM({ q: `A bag of ${n} marbles, conjecture with k = ${k} blue. The data have ${b} blue and ${w} white draws. What does the code print?`, v: code(`n <- ${n}; k <- ${k}`, `k^${b} * (n - k)^${w}`), ans: k ** b * (n - k) ** w,
      h: '<code>k^b</code> is k to the power b.', s: [`${k}^${b} = ${k ** b} and (${n} − ${k})^${w} = ${(n - k) ** w}.`], e: `${k ** b} × ${(n - k) ** w} = <b>${k ** b * (n - k) ** w}</b> ways.` }); } },
  { d: 2, f: () => { const b = rint(1, 3), w = rint(1, 2), j = rint(1, 5), v = waysVec(b, w);
    return NUM({ q: `What is the <b>${j}${['st', 'nd', 'rd', 'th', 'th'][j - 1]}</b> element of the result?`, v: code(`sapply(0:4, function(k) k^${b} * (4 - k)^${w})`), ans: v[j - 1],
      h: `The ${j}${['st', 'nd', 'rd', 'th', 'th'][j - 1]} element uses the ${j}${['st', 'nd', 'rd', 'th', 'th'][j - 1]} value of 0:4, which is k = ${j - 1}.`, s: [`k = ${j - 1}: ${j - 1}^${b} × ${5 - j}^${w}.`], e: `Full result: ${v.join(', ')}. Element ${j} = <b>${v[j - 1]}</b>.` }); } },
  { d: 2, f: () => RMC({ q: 'Bag of 4 marbles, data blue, white, blue. Which body completes the line?', v: code('ways <- sapply(0:4, function(k) ____ )'), a: 'k^2 * (4 - k)', x: ['k * 2 + (4 - k)', 'k^2 + (4 - k)', '(k / 4)^2'],
      h: 'Two blue draws and one white draw: one factor per draw, multiplied.', e: 'k ways for each blue draw (twice) and 4 − k for the white draw: k² × (4 − k).' }) },
  { d: 3, f: () => { let v, j; do { v = waysVec(rint(1, 3), rint(1, 3)); j = argmaxUnique(v); } while (j < 0);
    return NUM({ q: 'What does the last line print?', v: code(`ways <- ${rvec(v)}   # conjectures 0:4 blue`, 'which.max(ways)'), ans: j + 1,
      h: '<code>which.max</code> returns a position, and positions start at 1.', s: [`The largest value is ${v[j]}.`, `It sits at position ${j + 1}.`], e: `<b>${j + 1}</b>. Careful: position ${j + 1} is the conjecture with ${j} blue marbles.` }); } },
  { d: 3, f: () => MC({ q: 'This code should count the ways for <b>every</b> conjecture of a 4-marble bag. What is wrong?', v: code('ways <- sapply(1:4, function(k) k^2 * (4 - k))'), a: 'It skips the bag with 0 blue marbles', x: ['It skips the bag with 4 blue marbles', 'The exponent on k should be 3, not 2', 'It should use k - 4 instead of 4 - k'],
      h: 'How many conjectures does a bag of 4 have?', e: 'There are 5 conjectures (0 to 4 blue). <code>1:4</code> drops 0; it should be <code>0:4</code>.' }) },
];
const rOrange = [
  { d: 1, f: () => { const v = waysVec(2, 1), i = rint(2, 4);
    return NUM({ q: 'One more blue marble is drawn. What does the last line print?', v: code(`ways <- ${rvec(v)}`, 'new <- ways * 0:4', `new[${i}]`), ans: v[i - 1] * (i - 1),
      h: 'Multiplication is element by element: position i of ways times position i of 0:4.', s: [`Position ${i}: ${v[i - 1]} × ${i - 1}.`], e: `${v[i - 1]} × ${i - 1} = <b>${v[i - 1] * (i - 1)}</b>.` }); } },
  { d: 1, f: () => RMC({ q: 'Bag of 4, conjectures 0:4. Which line updates the counts after one more <b>blue</b> draw?', a: 'ways <- ways * 0:4', x: ['ways <- ways + 0:4', 'ways <- ways * 4:0', 'ways <- ways / 0:4'],
      h: 'A blue draw can come from k marbles under conjecture k.', e: 'Each conjecture k gets multiplied by k. <code>4:0</code> would be the update for a white draw.' }) },
  { d: 2, f: () => { const F = randFactory(), v = waysVec(2, 1), i = rint(2, 4), a = F[i - 1] * v[i - 1];
    return NUM({ q: 'The factory counts are the prior. What does the last line print?', v: code(`prior <- ${rvec(F)}`, `ways  <- ${rvec(v)}`, `(prior * ways)[${i}]`), ans: a,
      h: 'Multiply element by element, then take position i.', s: [`Position ${i}: ${F[i - 1]} × ${v[i - 1]}.`], e: `<b>${a}</b>.` }); } },
  { d: 2, f: () => RMC({ q: 'Which line updates the counts after a <b>white</b> draw?', a: 'ways <- ways * 4:0', x: ['ways <- ways * 0:4', 'ways <- ways - 0:4', 'ways <- ways * (4 - 1)'],
      h: 'Under conjecture k, a white draw can come from 4 − k marbles.', e: '<code>4:0</code> is 4 − k for k = 0, 1, 2, 3, 4.' }) },
  { d: 3, f: () => { const v = waysVec(1, 1), i = rint(2, 4), a = v[i - 1] * (i - 1) * (5 - i);
    return NUM({ q: 'Two more draws arrive: blue, then white. What does the last line print?', v: code(`ways <- ${rvec(v)}`, 'new <- ways * 0:4 * 4:0', `new[${i}]`), ans: a,
      h: 'Position i of 0:4 is i − 1; position i of 4:0 is 5 − i.', s: [`${v[i - 1]} × ${i - 1} × ${5 - i}.`], e: `<b>${a}</b>.` }); } },
  tq(3, 'True or false: <code>ways * 0:4 * 4:0</code> and <code>ways * 4:0 * 0:4</code> give the same result.', true, 'Does the order of the draws matter?', '<b>True.</b> Element-wise multiplication commutes, just like the order of the draws does not matter.'),
];
const rGreen = [
  { d: 1, f: () => { let s, v; do { s = randSeq(3, true); v = [0, 1, 2, 3, 4].map(k => ways(4, k, s)); } while (!sum(v)); const i = pick([2, 3, 4]), a = v[i - 1] / sum(v);
    return NUM({ q: 'What does the last line print? Round to 2 decimals.', v: code(`ways <- ${rvec(v)}`, 'plaus <- ways / sum(ways)', `plaus[${i}]`), ans: a, tol: .006,
      h: 'Divide position i by the total of the vector.', s: [`sum(ways) = ${sum(v)}.`, `${v[i - 1]} / ${sum(v)}.`], e: `<b>${f2(a)}</b>.` }); } },
  { d: 1, f: () => RMC({ q: 'Which line turns counts of ways into plausibilities?', a: 'plaus <- ways / sum(ways)', x: ['plaus <- ways / max(ways)', 'plaus <- ways / length(ways)', 'plaus <- ways - sum(ways)'],
      h: 'Plausibilities must add up to 1.', e: 'Dividing by the sum makes the vector add to 1. Dividing by the max or the length does not.' }) },
  { d: 2, f: () => { const n = pick([4, 5, 10]), i = rint(2, n);
    return NUM({ q: 'What does the last line print? Round to 2 decimals.', v: code(`p <- (0:${n}) / ${n}`, `p[${i}]`), ans: (i - 1) / n, tol: .006,
      h: `Position ${i} of 0:${n} is ${i - 1}.`, s: [`${i - 1} / ${n}.`], e: `<b>${f2((i - 1) / n)}</b>: the proportion of blue for that conjecture.` }); } },
  { d: 2, f: () => { const v = waysVec(rint(1, 3), rint(1, 2)).map(x => x * rint(1, 3));
    return NUM({ q: 'What does the last line print?', v: code(`ways <- ${rvec(v)}`, 'sum(ways / sum(ways))'), ans: 1,
      h: 'What do normalized values always add up to?', s: ['Each element is divided by the same total.'], e: 'Always <b>1</b>, whatever the counts.' }); } },
  { d: 3, f: () => { let F, s, x; do { F = randFactory(); s = randSeq(3, true); x = [0, 1, 2, 3, 4].map(k => F[k] * ways(4, k, s)); } while (!sum(x)); const v = [0, 1, 2, 3, 4].map(k => ways(4, k, s)), i = pick([2, 3, 4].filter(j => x[j - 1] > 0)), a = x[i - 1] / sum(x);
    return NUM({ q: 'What does the last line print? Round to 2 decimals.', v: code(`prior <- ${rvec(F)}`, `ways  <- ${rvec(v)}`, 'x <- prior * ways', `(x / sum(x))[${i}]`), ans: a, tol: .006,
      h: 'Build x element by element, then normalize.', s: [`x = ${rvec(x)}.`, `sum(x) = ${sum(x)}. Divide position ${i}.`], e: `${x[i - 1]} / ${sum(x)} = <b>${f2(a)}</b>.` }); } },
];
const rBlue = [
  { d: 1, f: () => RMC({ q: 'Which call gives the probability of 6 W in 9 tosses when p = 0.5?', a: 'dbinom(6, size = 9, prob = 0.5)', x: ['dbinom(9, size = 6, prob = 0.5)', 'pbinom(6, size = 9, prob = 0.5)', 'rbinom(6, size = 9, prob = 0.5)'],
      h: 'd = density (exact probability), p = cumulative, r = random draws. The first argument is the count observed.', e: '<code>dbinom(x, size, prob)</code>: x = 6 waters, size = 9 tosses. <code>pbinom</code> would give P(W ≤ 6).' }) },
  { d: 1, f: () => { let N, W, p, a; do { N = rint(2, 5); W = rint(0, N); p = pick(PS); a = dbin(W, N, p); } while (a < .02);
    return NUM({ q: 'What does the line print? Round to 3 decimals.', v: code(`dbinom(${W}, size = ${N}, prob = ${p})`), ans: a, tol: .0015,
      h: 'dbinom computes C(size, x) · prob<sup>x</sup> · (1 − prob)<sup>size − x</sup>.', s: binSteps(W, N, p), e: `<b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => { const N = rint(4, 10), W = rint(1, N - 1);
    return NUM({ q: 'What does the line print?', v: code(`choose(${N}, ${W})`), ans: choose(N, W), h: 'choose(n, k) = n! / (k! (n − k)!), the number of orders.', s: [`${N}! / (${W}! × ${N - W}!).`], e: `<b>${choose(N, W)}</b>.` }); } },
  { d: 2, f: () => RMC({ q: 'Which line <b>simulates</b> 1,000 experiments of 9 tosses each with p = 0.7?', a: 'rbinom(1000, size = 9, prob = 0.7)', x: ['dbinom(1000, size = 9, prob = 0.7)', 'pbinom(1000, size = 9, prob = 0.7)', 'sample(9, 1000, prob = 0.7)'],
      h: 'r is for random.', e: '<code>rbinom(n, size, prob)</code> returns n simulated counts of W.' }) },
  { d: 3, f: () => { const W = rint(1, 9);
    return NUM({ q: 'What does the last line print?', v: code('p_grid <- seq(0, 1, by = 0.1)', `which.max(dbinom(${W}, size = 10, prob = p_grid))`), ans: W + 1,
      h: 'The likelihood peaks at p = W / N, but which.max returns a position.', s: [`Peak at p = ${W}/10 = ${W / 10}.`, `p_grid starts at 0, so ${W / 10} is position ${W + 1}.`], e: `<b>${W + 1}</b> (the position of p = ${W / 10}).` }); } },
  { d: 3, f: () => { const N = rint(5, 12), p = pick([.3, .5, .7]);
    return NUM({ q: 'What does the line print?', v: code(`sum(dbinom(0:${N}, size = ${N}, prob = ${p}))`), ans: 1, tol: .001,
      h: 'For a fixed p, the probabilities of every possible W add up to…', s: ['W runs over all values 0 to N.'], e: '<b>1</b>. For fixed p it is a distribution over W. As a function of p it is not.' }); } },
];
const rPurple = [
  { d: 1, f: () => RMC({ q: 'Which line builds a grid of 20 values of p from 0 to 1?', a: 'p_grid <- seq(0, 1, length.out = 20)', x: ['p_grid <- seq(0, 1, by = 20)', 'p_grid <- seq(0, 20, length.out = 1)', 'p_grid <- seq(0.05, 1, length.out = 20)'],
      h: '<code>seq(from, to, length.out = n)</code> gives n evenly spaced values.', e: '<code>by = 20</code> steps by 20, so it returns only 0; <code>seq(0, 20, length.out = 1)</code> returns one value; <code>seq(0.05, 1, length.out = 20)</code> has 20 values but starts at 0.05, not 0.' }) },
  { d: 1, f: () => { const n = pick([5, 11, 21, 101]);
    return NUM({ q: 'What does the last line print? Round to 3 decimals.', v: code(`p_grid <- seq(0, 1, length.out = ${n})`, 'p_grid[2]'), ans: 1 / (n - 1), tol: .0015,
      h: `${n} points from 0 to 1 make ${n - 1} equal steps.`, s: [`Step = 1 / ${n - 1}. The second point is one step after 0.`], e: `<b>${f3(1 / (n - 1))}</b>.` }); } },
  { d: 2, f: () => RMC({ q: 'Complete the grid approximation.', v: code('likelihood <- dbinom(6, size = 9, prob = p_grid)', 'unstd <- likelihood * prior', 'posterior <- ____'), a: 'unstd / sum(unstd)', x: ['unstd * sum(unstd)', 'likelihood / prior', 'unstd / length(unstd)'],
      h: 'The posterior must add up to 1.', e: 'Normalize the product of likelihood and prior by its sum.' }) },
  { d: 2, f: () => RMC({ q: 'Which line builds a step prior: 0 below p = 0.5 and 1 from 0.5 up?', a: 'prior <- ifelse(p_grid < 0.5, 0, 1)', x: ['prior <- ifelse(p_grid < 0.5, 1, 0)', 'prior <- rep(0.5, length(p_grid))', 'prior <- exp(-5 * abs(p_grid - 0.5))'],
      h: '<code>ifelse(test, yes, no)</code>.', e: 'Where p_grid < 0.5 the prior is 0, otherwise 1. The last option is the “peak” prior from the R challenge.' }) },
  { d: 2, f: () => { const N = rint(2, 4), W = rint(0, N), j = rint(1, 3), k = G3.map(p => dbin(W, N, p)), a = k[j - 1] / sum(k);
    return NUM({ q: 'What does the last line print? Round to 2 decimals.', v: code('p_grid <- c(0.25, 0.5, 0.75)', `lik <- dbinom(${W}, size = ${N}, prob = p_grid)`, 'post <- lik / sum(lik)', `post[${j}]`), ans: a, tol: .006,
      h: 'With no prior written, the prior is flat: the posterior is the normalized likelihood.', s: [`lik = ${rvec(k.map(v => fr(v, 4)))}.`, `sum = ${fr(sum(k), 4)}. Divide position ${j}.`], e: `<b>${f2(a)}</b>.` + bars(G3, k.map(v => v / sum(k)), j - 1) }); } },
  { d: 3, f: () => { const N = rint(3, 5), W = rint(1, N), G = [.2, .4, .6, .8], k = G.map(p => kern(W, N, p)), post = k.map(v => v / sum(k)), a = post[0] + post[1];
    return NUM({ q: 'What does the last line print? Round to 2 decimals.', v: code('p_grid <- c(0.2, 0.4, 0.6, 0.8)', `post <- dbinom(${W}, ${N}, p_grid)`, 'post <- post / sum(post)', 'sum(post[p_grid < 0.5])'), ans: a, tol: .006,
      h: 'Add the posterior of the grid points below 0.5.', s: [`Posterior: ${rvec(post.map(v => fr(v, 3)))}.`, 'Points below 0.5: the first two.'], e: `${fr(post[0], 3)} + ${fr(post[1], 3)} = <b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => MC({ q: 'This code runs, but the posterior does not add up to 1. What is missing?', v: code('p_grid <- seq(0, 1, length.out = 100)', 'prior <- rep(1, 100)', 'posterior <- dbinom(6, 9, p_grid) * prior', 'sum(posterior)   # 9.9, not 1'), a: 'Dividing by sum(posterior)', x: ['Dividing by length(posterior)', 'Dividing by max(posterior)', 'Using pbinom instead of dbinom'],
      h: 'Prior × likelihood is only proportional to the posterior.', e: 'Add <code>posterior &lt;- posterior / sum(posterior)</code>.' }) },
];
const rBrown = [
  { d: 1, f: () => RMC({ q: 'Which model list goes into <code>quap()</code> for the globe with a flat prior?', a: 'alist(W ~ dbinom(W + L, p), p ~ dunif(0, 1))', x: ['alist(p ~ dbinom(W + L, W), W ~ dunif(0, 1))', 'alist(W ~ dunif(0, 1), p ~ dbinom(W + L, p))', 'alist(W ~ dbinom(W + L, p), p ~ dbinom(0, 1))'],
      h: 'Likelihood first (data ~ distribution), then the prior for the parameter.', e: 'W follows a binomial with W + L tosses and probability p; p gets a uniform prior. A prior on p needs a distribution over 0–1, not <code>dbinom</code>.' }) },
  { d: 1, f: () => { const N = rint(9, 100), W = rint(Math.round(.3 * N), Math.round(.8 * N));
    return NUM({ q: 'Flat prior. What does the code print? Round to 2 decimals.', v: code(`W <- ${W}; N <- ${N}`, 'W / N   # the MAP'), ans: W / N, tol: .006, h: 'Just divide.', s: [`${W} / ${N}.`], e: `<b>${f2(W / N)}</b>.` }); } },
  { d: 2, f: () => { const N = pick([9, 16, 25, 36, 100]), W = rint(Math.round(.3 * N), Math.round(.8 * N)), p = W / N, a = Math.sqrt(p * (1 - p) / N);
    return NUM({ q: 'What does the last line print (the quap standard deviation)? Round to 3 decimals.', v: code(`W <- ${W}; N <- ${N}`, 'p <- W / N', 'sqrt(p * (1 - p) / N)'), ans: a, tol: .0015,
      h: 'Compute p, then p(1 − p)/N, then the square root.', s: [`p = ${fr(p, 4)}.`, `p(1 − p)/N = ${fr(p * (1 - p) / N, 5)}.`], e: `<b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => RMC({ q: 'Flat prior, W waters in N tosses. Which line gives the <b>exact</b> posterior density on the grid?', a: 'dbeta(p_grid, W + 1, N - W + 1)', x: ['dnorm(p_grid, W / N, 0.1)', 'dbeta(p_grid, N - W + 1, W + 1)', 'dbeta(p_grid, W + 1, N + 1)'],
      h: 'With a uniform prior, the posterior is a Beta distribution.', e: 'Beta(W + 1, N − W + 1): successes + 1, failures + 1. Swapping them flips the curve; N + 1 counts the tosses twice. <code>dnorm</code> is only an approximation.' }) },
  { d: 2, f: () => { const N = rint(5, 30), W = rint(1, N - 1), a = (W + 1) / (N + 2);
    return NUM({ q: 'What does the line print (posterior mean, flat prior)? Round to 3 decimals.', v: code(`(${W} + 1) / (${N} + 2)`), ans: a, tol: .0015, h: 'Add, add, divide.', s: [`${W + 1} / ${N + 2}.`], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => RMC({ q: 'Sequential updating, one toss at a time. Which body goes inside the loop?', v: code('post <- rep(1, length(p_grid))', 'for (i in seq_along(x)) {', '  ____', '}'),
      a: 'post <- post * ifelse(x[i] == "W", p_grid, 1 - p_grid)', x: ['post <- ifelse(x[i] == "W", p_grid, 1 - p_grid)', 'post <- post + ifelse(x[i] == "W", p_grid, 1 - p_grid)', 'post <- post * ifelse(x[i] == "W", 1 - p_grid, p_grid)'],
      h: 'The current posterior is the prior for the next toss: multiply, then normalize.', e: 'Multiply the running posterior by the likelihood of one toss (p for W, 1 − p for L); normalize once after the loop. Without the multiplication the posterior forgets earlier tosses.' }) },
  { d: 3, f: () => { const m = pick([10, 50, 100]), k = rint(2, 3);
    return NUM({ q: 'How many rows does the grid have? (You can type 1e6 style.)', v: code(`g <- expand.grid(${Array.from({ length: k }, (_, i) => `p${i + 1} = seq(0, 1, length.out = ${m})`).join(', ')})`, 'nrow(g)'), ans: m ** k,
      h: 'expand.grid makes every combination.', s: [`${Array(k).fill(m).join(' × ')}.`], e: `<b>${(m ** k).toLocaleString('en-US')}</b> rows. Grids explode with the number of parameters.` }); } },
];

RETHINK_BELTS.forEach((b, i) => { b.rgens = [rWhite, rYellow, rOrange, rGreen, rBlue, rPurple, rBrown][i] || []; });
RETHINK_BELTS.forEach((b, i) => { if (R_NOTES.rethink2[i]) b.rnote = R_NOTES.rethink2[i]; });
// ================= Module 2 rebuilt by section: Bayesian Inference Fundamentals =================
// ---------- small plots of curves over p in [0, 1] ----------
const PGRID = Array.from({ length: 101 }, (_, i) => i / 100);
const PRIORS = { flat: () => 1, step: p => p < .5 ? 0 : 1, peaked: p => Math.exp(-5 * Math.abs(p - .5)) };
const curveOf = (w, l, prior = PRIORS.flat) => PGRID.map(p => prior(p) * Math.pow(p, w) * Math.pow(1 - p, l));
function plot(curves, o = {}) {
  const W = o.w || 200, H = o.h || 110, L = 10, R = W - 8, T = 10, B = H - 20;
  const mx = Math.max(...curves.flatMap(c => c.y)) || 1;
  const path = y => y.map((v, i) => `${i ? 'L' : 'M'}${(L + (R - L) * i / 100).toFixed(1)} ${(B - (B - T) * v / mx).toFixed(1)}`).join(' ');
  return `<svg class="plot" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="${o.label || 'curve'}">
    <line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="#C9CDCB"/>
    ${[0, .5, 1].map(v => `<text x="${L + (R - L) * v}" y="${H - 6}" text-anchor="middle" class="ax">${v}</text>`).join('')}
    ${curves.map(c => `<path d="${path(c.y)}" fill="none" stroke="${c.color || 'var(--ink)'}" stroke-width="${c.dash ? 1.6 : 2.2}" ${c.dash ? 'stroke-dasharray="4 3"' : ''}/>`).join('')}
    ${o.title ? `<text x="${L}" y="${T + 2}" class="pt">${o.title}</text>` : ''}
  </svg>`;
}
const lettered = m => { m.choices.sort((x, y) => x.t < y.t ? -1 : 1); return m; };
const panels = list => `<div class="panels">${list.map(([lab, svg]) => `<figure><figcaption>${lab}</figcaption>${svg}</figure>`).join('')}</div>`;
const tossSeq = s => tosses(s);

// ---------- Belt 1 · Counting ways (2.1) ----------
const n2White = [
  cq(1, 'In the marble example, a <b>conjecture</b> is…', 'One possible composition of the bag', ['The sequence of colors actually drawn', 'One possible order of the draws', 'The most plausible bag given the draws'],
    'It is a guess about what is inside the bag.', 'Each conjecture is a candidate explanation. With 4 marbles there are 5: 0, 1, 2, 3 or 4 blue.'),
  cq(1, 'The number of <b>ways</b> for a conjecture is…', 'The number of paths that match the data', ['The number of paths the bag can produce', 'The share of paths that match the data', 'The number of marbles of the drawn color'],
    'Picture every possible sequence of draws from that bag.', 'Each path is one specific sequence of marbles. Ways = number of paths that match the data, e.g. 3 for [1 blue, 3 white] and blue, white, blue.'),
  { d: 1, f: () => { const n = 4, k = rint(0, 4), c = pick(['b', 'w']), a = c === 'b' ? k : n - k;
    return NUM({ q: `Conjecture <b>${conj(n, k)}</b>. In how many ways can a <b>single</b> draw come out ${c === 'b' ? 'blue' : 'white'}?`, v: vis([['Conjecture', bagHTML(n, k)]]), ans: a,
      h: 'Each marble of the right color is one way.', s: [`The bag has ${c === 'b' ? k : n - k} ${c === 'b' ? 'blue' : 'white'} marble${a === 1 ? '' : 's'}.`], e: `<b>${a}</b> way${a === 1 ? '' : 's'}: one per ${c === 'b' ? 'blue' : 'white'} marble.` }); } },
  ...yellow,
];

// ---------- Belt 2 · Combining information and plausibility (2.1) ----------
const n2Yellow = [
  cq(1, 'The <b>plausibility</b> of a conjecture is…', 'Its ways divided by the sum of all ways', ['Its ways divided by the largest count', 'Its count of ways times its prior', 'One divided by the number of conjectures'],
    'Plausibilities must add up to 1.', 'Plausibility = ways(conjecture) / Σ ways. With counts 0, 3, 8, 9, 0 the plausibility of [2 blue] is 8 / 20 = 0.40.'),
  cq(1, 'A <b>prior count</b> is…', 'The ways a conjecture had before the new data', ['The ways a conjecture gets from the new data', 'The count after dividing by the total ways', 'The count of the most plausible conjecture'],
    'It is what you bring to the new data.', 'New count = prior count × ways for the new data. Prior counts can come from earlier draws or from outside information like the factory.'),
  ...orange, ...green,
];

// ---------- Belt 3 · Bayesian updating (2.2) ----------
const n2Orange = [
  { d: 1, f: () => { let s; do { s = randTosses(rint(1, 5)); } while (false); const nt = pick(['W', 'L']), w = nW(s), l = s.length - w;
    const before = curveOf(w, l), after = curveOf(w + (nt === 'W'), l + (nt === 'L'));
    return MC({ q: 'The dashed curve is the posterior before one more toss; the solid curve is the posterior after it. Was the new toss <b>W</b> or <b>L</b>?', v: plot([{ y: before.map(v => v / Math.max(...before)), dash: true, color: '#8A9694' }, { y: after.map(v => v / Math.max(...after)), color: 'var(--green-deep)' }], { w: 260, h: 130, label: 'posterior before and after' }) + `<p class="note">Horizontal axis: p, the proportion of water.</p>`,
      a: nt, x: [nt === 'W' ? 'L' : 'W'], h: 'A W makes larger values of p more plausible; an L makes smaller values more plausible.', s: ['Compare where the peaks are.'],
      e: `${nt}. Multiplying by ${nt === 'W' ? 'p' : '1 − p'} moves plausibility toward ${nt === 'W' ? 'higher' : 'lower'} p, so the curve shifts ${nt === 'W' ? 'right' : 'left'}.` }); } },
  cq(1, 'In sequential updating, the posterior after one observation becomes…', 'The prior for the next observation', ['The likelihood of the next observation', 'The data for the next observation', 'Irrelevant once new data arrive'],
    'The model learns one toss at a time.', 'Each update multiplies the current plausibilities by the likelihood of the new toss; the result is the starting point for the next one.'),
  cq(1, 'After the very first toss comes up W (flat prior), why is the posterior exactly 0 at p = 0?', 'At p = 0 a W has probability 0', ['The flat prior is 0 at p = 0', 'One toss is too few to judge p = 0', 'The grid excludes the value p = 0'],
    'What is the likelihood of W when p = 0?', 'The likelihood of W is p. At p = 0 it is 0, so the posterior is 0 there, and it rises in a straight line to p = 1.'),
  brown[0], brown[1], brown[2],
  { d: 3, f: () => { const n = rint(4, 6); let ws; do { ws = shuffle(Array.from({ length: n + 1 }, (_, i) => i)).slice(0, 4); } while (false);
    const t = rint(0, 3), labs = ['A', 'B', 'C', 'D'], seq = shuffle([...Array(ws[t]).fill('W'), ...Array(n - ws[t]).fill('L')]);
    return lettered(MC({ q: `Each panel is a posterior (flat prior) after ${n} tosses. Which panel comes from the tosses below?`, v: vis([['Tosses', tossSeq(seq)]]) + panels(ws.map((w, i) => [labs[i], plot([{ y: curveOf(w, n - w) }], { w: 150, h: 90 })])),
      a: labs[t], x: labs.filter((_, i) => i !== t), h: 'With a flat prior, the peak sits at the observed proportion W / N.', s: [`W = ${ws[t]}, N = ${n}: peak at ${fr(ws[t] / n, 2)}.`],
      e: `Panel ${labs[t]}: its peak is at ${ws[t]}/${n} = ${f2(ws[t] / n)}.` })); } },
  { d: 2, f: () => { const s = randTosses(rint(5, 9)), w = nW(s);
    return NUM({ q: 'Flat prior. Where is the peak of the posterior after these tosses? Round to 2 decimals.', v: vis([['Tosses', tossSeq(s)]]), ans: w / s.length, tol: .006,
      h: 'With a flat prior the posterior has the shape of the likelihood, which peaks at W / N.', s: [`W = ${w}, N = ${s.length}.`], e: `${w}/${s.length} = <b>${f2(w / s.length)}</b>.` }); } },
  { d: 2, f: () => { const k = rint(3, 7), n = 10, A = curveOf(k, n - k), B = curveOf(3 * k, 3 * (n - k)), big = Math.random() < .5;
    const c1 = big ? B : A, c2 = big ? A : B;
    return lettered(MC({ q: `Both posteriors peak at ${k / 10}. One uses ${n} tosses, the other ${3 * n}. Which one uses ${3 * n} tosses?`, v: panels([['A', plot([{ y: c1 }], { w: 150, h: 90 })], ['B', plot([{ y: c2 }], { w: 150, h: 90 })]]),
      a: big ? 'A' : 'B', x: [big ? 'B' : 'A'], h: 'More data, less uncertainty.', s: ['Look at the width of each curve.'], e: `${big ? 'A' : 'B'}: the narrower curve. Same proportion, three times the data, more concentrated posterior.` })); } },
  { d: 3, f: brown[3].f },
];

// ---------- Belt 4 · Evaluating the model (2.2) ----------
const n2Green = [
  ...white,
  tq(1, 'True or false: Bayesian updating can tell you whether your model is wrong about the world.', false,
    'Updating happens inside the model.', '<b>False.</b> Updating is guaranteed only within the model’s assumptions. Checking the model against reality is a separate step.'),
  cq(2, 'Your posterior is very narrow around p = 0.6. What does that guarantee?', 'That p is near 0.6 if the model is right',
    ['That the true proportion is close to 0.6', 'That the model fits the data well', 'That more data will barely move it'],
    'Certainty is relative to the model.', 'A confident model can be confidently wrong if an assumption, such as independent tosses, fails.'),
  cq(2, 'The data show 10 W in a row followed by 10 L in a row. Which model assumption is in doubt?', 'That each toss is independent of the last', ['That p lies strictly between 0 and 1', 'That 20 tosses are enough to estimate p', 'That W and L are the only outcomes'],
    'The binomial ignores order. Should order matter here?', 'Long streaks suggest each toss depends on the previous one. The binomial model assumes independence.'),
  cq(3, 'Which is a good way to check the model after fitting it?', 'Compare simulated data with the real data', ['Refit it with a finer grid of p values', 'Check that its posterior sums to exactly 1', 'Compare its peak with the prior peak'],
    'Can the model reproduce what you saw?', 'This is a posterior predictive check: features of the real data the model cannot reproduce point to broken assumptions.'),
];

// ---------- Belt 5 · Components of the model (2.3) ----------
const COMPONENTS = [['W, the number of water results', 'Data'], ['N, the number of tosses', 'Data'], ['p, the proportion of water', 'Parameter'],
  ['Pr(p): plausibility of each p before the data', 'Prior'], ['Pr(W | N, p): probability of the data for a given p', 'Likelihood'], ['Pr(p | W, N): plausibility of each p after the data', 'Posterior']];
const COMP_CATS = ['Data', 'Parameter', 'Prior', 'Likelihood', 'Posterior'];
const n2Blue = [
  { d: 1, f: () => { const [t, a] = pick(COMPONENTS);
    return MC({ q: `In the globe model, what is this?<br><b>“${t}”</b>`, a, x: shuffle(COMP_CATS.filter(c => c !== a)).slice(0, 3),
      h: 'Observed things are data; unobserved things are parameters; distributions over p are prior or posterior; the probability of the data is the likelihood.', e: `<b>${a}.</b>` }); } },
  cq(1, 'The <b>likelihood</b> is…', 'The probability of the data for a given p', ['The probability of p for the given data', 'The plausibility of p before the data', 'The probability of the data averaged over p'],
    'Data on the left of the bar, parameter on the right.', 'Pr(W | N, p): for each p, how likely are the data you saw. In the globe model it is the binomial.'),
  cq(2, 'Which of these is <b>not</b> observed in the globe model?', 'p, the proportion of water', ['W, the number of waters', 'L, the number of lands', 'N = W + L, the number of tosses'],
    'What do you have to infer?', 'W, L and N come from the tosses. p is a parameter: unobserved, so the model gives it a prior and a posterior.'),
  purple[3],
  ...blue,
];

// ---------- Belt 6 · Bayes' theorem and the shape of the posterior (2.4) ----------
const EQ_TERMS = [['Pr(W, L | p)', 'Likelihood'], ['Pr(p)', 'Prior'], ['Pr(W, L)', 'Evidence'], ['Pr(p | W, L)', 'Posterior']];
const n2Purple = [
  { d: 1, f: () => { const [t, a] = pick(EQ_TERMS);
    return MC({ q: `In Pr(p | W, L) = Pr(W, L | p) × Pr(p) / Pr(W, L), what is <b>${t}</b>?`, a, x: EQ_TERMS.map(z => z[1]).filter(z => z !== a),
      h: 'Read the bar as “given”. What is on its left is what the term is about.', e: `<b>${t}</b> is the ${a.toLowerCase()}. Posterior = likelihood × prior / evidence.` }); } },
  { d: 2, f: () => { const lik = pick([.1, .2, .3, .4]), pr = pick([.2, .25, .5]), ev = pick([.15, .2, .25, .3]), a = lik * pr / ev;
    return NUM({ q: `For one value of p: Pr(W, L | p) = ${lik}, Pr(p) = ${pr}, Pr(W, L) = ${ev}. What is Pr(p | W, L)? Round to 2 decimals.`, ans: a, tol: .006,
      h: 'Posterior = likelihood × prior / average probability of the data.', s: [`${lik} × ${pr} = ${fr(lik * pr, 3)}.`, `Divide by ${ev}.`], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const W = rint(3, 6), Lc = rint(2, 5), names = ['flat', 'step', 'peaked'], t = rint(0, 2), labs = shuffle(['A', 'B', 'C']);
    const lik = curveOf(W, Lc), posts = names.map(n => curveOf(W, Lc, PRIORS[n]));
    const priorCurve = PGRID.map(PRIORS[names[t]]);
    return lettered(MC({ q: `Multiply the prior by the likelihood (${W} W, ${Lc} L). Which panel shows the posterior?`,
      v: panels([['Prior', plot([{ y: priorCurve, color: '#8A9694' }], { w: 150, h: 90 })], ['Likelihood', plot([{ y: lik, color: '#3B82F6' }], { w: 150, h: 90 })]]) + panels(names.map((n, i) => [labs[i], plot([{ y: posts[i], color: 'var(--green-deep)' }], { w: 150, h: 90 })]).sort((x, y) => x[0] < y[0] ? -1 : 1)),
      a: labs[t], x: labs.filter((_, i) => i !== t), h: 'Where the prior is 0, the posterior is 0. Where the prior is high, the posterior is pulled up.', s: [`This prior is ${names[t]}.`],
      e: `Panel ${labs[t]}. ${['A flat prior leaves the likelihood shape unchanged.', 'The step prior wipes out every p below 0.5.', 'The peaked prior pulls the posterior toward 0.5.'][t]}` })); } },
  purple[0], purple[1], purple[2], purple[4], purple[5], purple[6], purple[7], purple[8], purple[9],
];

// ---------- Belt 7 · Grid, quadratic approximation and MCMC (2.4) ----------
const n2Brown = [
  cq(1, 'Grid approximation computes the posterior by…', 'Evaluating prior × likelihood on a list of p', ['Fitting a Gaussian at the posterior peak', 'Drawing random samples with a Markov chain', 'Solving the posterior integral in closed form'],
    'Grid = list of candidate values.', 'Define the grid, compute the prior and the likelihood at each point, multiply, divide by the sum.'),
  cq(1, 'Quadratic approximation describes the posterior with…', 'A Gaussian at the peak, with a mean and an sd', ['A histogram of samples drawn from the posterior', 'A table of posterior values on a grid of p', 'A Beta distribution matched to the data'],
    'Near the peak, the log-posterior looks like a parabola.', 'Find the peak (MAP) and the curvature there; that gives the mean and sd of the Gaussian.'),
  cq(2, 'MCMC produces…', 'Draws from the posterior distribution', ['An exact formula for the posterior', 'The single most plausible value of p', 'Posterior values on a fine grid of p'],
    'Markov chain Monte Carlo.', 'Instead of computing the posterior everywhere, MCMC draws values of the parameter in proportion to their posterior plausibility.'),
  { d: 1, f: () => { const n = pick([5, 11, 21]);
    return NUM({ q: `A grid of ${n} evenly spaced points from 0 to 1. What is the distance between neighboring points? Round to 3 decimals.`, ans: 1 / (n - 1), tol: .0015,
      h: `${n} points make ${n - 1} gaps.`, s: [`1 / ${n - 1}.`], e: `<b>${f3(1 / (n - 1))}</b>.` }); } },
  ...brown.slice(4),
];

// ---------- R practice ----------
const n2rOrange = [
  { d: 1, f: () => { const j = rint(1, 3), a = G3[j - 1] / 1.5;
    return NUM({ q: 'One toss, it is W. What does the last line print? Round to 2 decimals.', v: code('p_grid <- c(0.25, 0.5, 0.75)', 'post <- c(1, 1, 1)          # flat prior', 'post <- post * p_grid       # likelihood of W', 'post <- post / sum(post)', `post[${j}]`), ans: a, tol: .006,
      h: 'After multiplying, post = p_grid; the sum is 1.5.', s: [`${G3[j - 1]} / 1.5.`], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => RMC({ q: 'The next toss is <b>L</b>. Which line updates the plausibilities?', a: 'post <- post * (1 - p_grid)', x: ['post <- post * (p_grid - 1)', 'post <- post - (1 - p_grid)', 'post <- (1 - post) * p_grid'],
      h: 'The likelihood of L is 1 − p.', e: 'Multiply by 1 − p, then normalize.' }) },
  { d: 2, f: () => { const j = rint(1, 3), u = G3.map(p => p * (1 - p)), a = u[j - 1] / sum(u);
    return NUM({ q: 'Tosses W then L. What does the last line print? Round to 2 decimals.', v: code('p_grid <- c(0.25, 0.5, 0.75)', 'post <- p_grid * (1 - p_grid)', 'post <- post / sum(post)', `post[${j}]`), ans: a, tol: .006,
      h: 'Compute p(1 − p) at each point, then normalize.', s: [`p(1 − p) = ${rvec(u.map(v => fr(v, 4)))}.`, `sum = ${fr(sum(u), 4)}.`], e: `<b>${f2(a)}</b>.` }); } },
  rBrown[5],
];
const n2rBrown = [rBrown[0], rBrown[1], rBrown[2], rBrown[3], rBrown[4], rBrown[6],
  { d: 2, f: () => RMC({ q: 'With the rethinking package, which call fits the globe model by quadratic approximation?', a: 'quap(alist(W ~ dbinom(W + L, p), p ~ dunif(0, 1)), data = list(W = 6, L = 3))', x: ['quap(alist(p ~ dbinom(W + L, W), W ~ dunif(0, 1)), data = list(W = 6, L = 3))', 'quap(alist(W ~ dbinom(W + L, p), p ~ dunif(0, 1)), start = list(W = 6, L = 3))', 'quap(alist(W ~ dbinom(W + L, p), p ~ dunif(0, 1)), data = list(W = 6, N = 9))'],
      h: 'quap takes a model list and the data.', e: 'Model list first (likelihood, then prior), then <code>data</code> with the observed W and L. Swapping p and W breaks the model; <code>start</code> only sets initial values; the data must contain L, not N.' }) }];

// ---------- stripe challenges (rewritten from the end-of-chapter problems) ----------
const BOSS = {
  white: () => { const rr = rint(1, 3), rw = rint(1, 3), ww = rint(1, 2), w1 = 2 * rr, tot = 2 * rr + rw;
    const st = `A bag has ${rr} tile${rr > 1 ? 's' : ''} red on both sides, ${rw} tile${rw > 1 ? 's' : ''} red on one side and white on the other, and ${ww} tile${ww > 1 ? 's' : ''} white on both sides. You draw one and place it on the table: the face up is <b>red</b>.`;
    return { ref: 'Inspired by practice problems 2M4–2M5', parts: [
      NUM({ q: `${st}<br><br>(a) Count the ways: how many ways can the double-red tiles produce a red face up?`, ans: w1, h: '', s: [], e: `Each double-red tile has 2 red faces: 2 × ${rr} = <b>${w1}</b>.` }),
      NUM({ q: `${st}<br><br>(b) How many ways in total can the bag produce a red face up?`, ans: tot, h: '', s: [], e: `${w1} (double-red) + ${rw} (red-white) + 0 (double-white) = <b>${tot}</b>.` }),
      NUM({ q: `${st}<br><br>(c) What is the probability that the other side is also red? Round to 2 decimals.`, ans: w1 / tot, tol: .006, h: '', s: [], e: `Only double-red tiles have red on the other side: ${w1}/${tot} = <b>${f2(w1 / tot)}</b>.` })] }; },
  yellow: () => { const a = 1, b = rint(2, 3), c = rint(3, 4), x = 2 * a, y = b, ans = x / (x + y);
    const st = `Three tiles: red/red, red/white, white/white. Red paint is heavy, so for every 1 way of drawing the red/red tile there are ${b} ways of drawing the red/white tile and ${c} of drawing the white/white tile. A red face is up.`;
    return { ref: 'Inspired by practice problem 2M6', parts: [
      NUM({ q: `${st}<br><br>(a) Counts × prior ways: how many ways does the red/red tile produce a red face up?`, ans: x, h: '', s: [], e: `2 red faces × 1 = <b>${x}</b>.` }),
      NUM({ q: `${st}<br><br>(b) And the red/white tile?`, ans: y, h: '', s: [], e: `1 red face × ${b} = <b>${y}</b>.` }),
      NUM({ q: `${st}<br><br>(c) Probability that the other side is red? Round to 2 decimals.`, ans, tol: .006, h: '', s: [], e: `${x} / (${x} + ${y}) = <b>${f2(ans)}</b>.` })] }; },
  orange: () => { const a = pick([.1, .15]), b = pick([.2, .25, .3]), pA = a / (a + b), next = pA * a + (1 - pA) * b, pA2 = pA * (1 - a) / (pA * (1 - a) + (1 - pA) * (1 - b));
    const st = `A plant uses two machine types, A and B, equally common. Type A produces a defective batch ${pc(a)} of the time; type B ${pc(b)}. A machine of unknown type has just produced a defective batch.`;
    return { ref: 'Inspired by practice problems 2H1–2H3', parts: [
      NUM({ q: `${st}<br><br>(a) What is the probability that the machine is type A? Round to 3 decimals.`, ans: pA, tol: .0015, h: '', s: [], e: `0.5 × ${a} / (0.5 × ${a} + 0.5 × ${b}) = <b>${f3(pA)}</b>.` }),
      MC({ q: `${st}<br><br>(b) Compared with ${fr((a + b) / 2, 3)}, the average of the two defect rates, the probability that its <b>next</b> batch is also defective is…`, a: `Above ${fr((a + b) / 2, 3)}`, x: [`Below ${fr((a + b) / 2, 3)}`, `Exactly ${fr((a + b) / 2, 3)}`, `Exactly ${b}`], h: '', s: [],
        e: `<b>Above ${fr((a + b) / 2, 3)}</b>. The defective batch shifted belief toward type B (Pr(B) = ${f3(1 - pA)}), so the next-batch risk leans toward B’s ${pc(b)}: ${f3(pA)} × ${a} + ${f3(1 - pA)} × ${b} = ${f3(next)}. It stays below ${b} because type A is still possible.` }),
      MC({ q: `${st} Its next batch turns out fine.<br><br>(c) Compared with your answer to (a), ${f3(pA)}, the probability that the machine is type A is now…`, a: `Above ${f3(pA)}`, x: [`Below ${f3(pA)}`, `Still ${f3(pA)}`, 'Back to 0.5'], h: '', s: [],
        e: `<b>Above ${f3(pA)}</b>. A fine batch is more likely from type A (${fr(1 - a, 2)} vs ${fr(1 - b, 2)}), so it moves belief back toward A: ${f3(pA2)}. It stays below 0.5 because one fine batch is weaker evidence than one defective batch.` })] }; },
  green: () => ({ ref: 'Inspired by practice problem 2E4', parts: [
    MC({ q: 'After 100 tosses the posterior mean for the proportion of water is 0.7. What does “the probability of water is 0.7” express?', a: 'Our uncertainty, given the model and data', x: ['A physical property of every single toss', 'The long-run frequency over infinite tosses', 'A fact that holds regardless of the model'], h: '', e: 'Probability describes the information available to the observer, not a property of the globe or the toss.' }),
    MC({ q: 'A second analyst used a different prior and data recorded by a different person and got 0.62. Which explanation is most useful to check first?', a: 'Whether the data were recorded the same way', x: ['Whether one of the calculations used Bayes’ theorem wrongly', 'Whether 0.62 and 0.7 are both possible', 'Whether the grid had enough points'], h: '', e: 'With 100 tosses the prior matters little; a large gap points to the data-collection process.' }),
    MC({ q: 'Which result would make you doubt the binomial model itself?', a: 'Long runs of W, then long runs of L', x: ['A posterior peak well above 0.5 at 0.7', 'A posterior much narrower than the prior', 'Many more W than L across 100 tosses'], h: '', e: 'Runs suggest dependence between tosses, which the binomial assumes away.' })] }),
  blue: () => ({ ref: 'Inspired by practice problems 2E1–2E3', parts: [
    MC({ q: 'Which expression is “the probability of churn, given that the client is retail”?', a: 'Pr(churn | retail)', x: ['Pr(retail | churn)', 'Pr(churn) / Pr(retail)', 'Pr(churn, retail)'], h: '', e: 'The condition goes to the right of the bar.' }),
    MC({ q: 'Which expression also equals Pr(churn | retail)?', a: 'Pr(churn, retail) / Pr(retail)', x: ['Pr(churn, retail) / Pr(churn)', 'Pr(churn) × Pr(retail | churn)', 'Pr(retail | churn) / Pr(retail)'], h: '', e: 'Joint probability divided by the probability of the condition.' }),
    MC({ q: 'Which expression is “the probability that the client is retail, given that it churned”?', a: 'Pr(churn | retail) × Pr(retail) / Pr(churn)', x: ['Pr(churn | retail) × Pr(churn) / Pr(retail)', 'Pr(churn | retail) × Pr(retail)', 'Pr(retail | churn) × Pr(retail) / Pr(churn)'], h: '', e: 'Bayes’ theorem turns Pr(churn | retail) into Pr(retail | churn).' })] }),
  purple: () => { const h = pick([.7, .8]), pf = .5 * .5 / (.5 * .5 + .5 * (1 - h)), sa = pick([.8, .85]), sb = pick([.6, .65]), post = pf * sa / (pf * sa + (1 - pf) * (1 - sb));
    const st = `Two coins: a fair one and a biased one that lands heads ${pc(h)} of the time. One is picked at random and tossed once: <b>tails</b>.`;
    return { ref: 'Inspired by practice problems 2M3 and 2H4', parts: [
      NUM({ q: `${st}<br><br>(a) What is Pr(fair | tails)? Round to 3 decimals.`, ans: pf, tol: .0015, h: '', s: [], e: `0.5 × 0.5 / (0.5 × 0.5 + 0.5 × ${fr(1 - h, 2)}) = <b>${f3(pf)}</b>.` }),
      MC({ q: `${st} A lab test then says “fair”. The test says “fair” for ${pc(sa)} of fair coins and says “biased” for ${pc(sb)} of biased coins.<br><br>(b) Using (a) as the prior, Pr(fair | tails, test says fair) is…`, a: `Above ${f3(pf)}`, x: [`Below ${f3(pf)}`, `Still ${f3(pf)}`, `Exactly ${sa}`], h: '', s: [],
        e: `<b>Above ${f3(pf)}</b>. “Fair” is more likely from a fair coin (${sa}) than from a biased one (${fr(1 - sb, 2)}), so the test pushes Pr(fair) up: ${f3(pf)} × ${sa} / (${f3(pf)} × ${sa} + ${f3(1 - pf)} × ${fr(1 - sb, 2)}) = ${f3(post)}.` })] }; },
  brown: () => { const s = randTosses(4), W = nW(s), N = 4, h = W / N, step = Math.max(h, .5), G = [0, .25, .5, .75, 1], k = G.map(p => kern(W, N, p)), u = k.map(v => v / sum(k)), ks = k.map((v, i) => G[i] < .5 ? 0 : v), us = ks.map(v => v / sum(ks));
    return { ref: 'Inspired by practice problems 2M1–2M2', parts: [
      MC({ q: `Grid p ∈ {0, 0.25, 0.5, 0.75, 1}. Tosses: ${s.join(' ')}.<br><br>(a) Uniform prior: which grid value of p has the highest posterior?`, a: fx(h, 2), x: shuffle(G.filter(v => v !== h)).slice(0, 3).map(v => fx(v, 2)), h: '', s: [],
        e: `<b>${fx(h, 2)}</b>. With a uniform prior the posterior has the shape of the likelihood, which peaks at W / N = ${W}/${N}.` + bars(G, u, G.indexOf(h)) }),
      MC({ q: `Same grid and tosses (${s.join(' ')}).<br><br>(b) Switch to a step prior: 0 below 0.5, constant from 0.5 up. Compared with (a), the posterior at p = 0.75 is…`, a: 'Higher', x: ['Lower', 'Unchanged', 'Zero'], h: '', s: [],
        e: `<b>Higher</b>. The step prior removes p = 0 and 0.25 and renormalizes what is left, so every surviving value gains: ${f2(u[3])} → ${f2(us[3])}.` + bars(G, us, 3) }),
      MC({ q: `(c) Under the step prior, which grid value of p has the highest posterior?`, a: fx(step, 2), x: ['0.25', '0.50', '0.75', '1.00'].filter(z => z !== fx(step, 2)), h: '', s: [],
        e: `<b>${fx(step, 2)}</b>. ${h >= .5 ? `W / N = ${h} is allowed by the step prior, so the peak stays there.` : `W / N = ${h} is ruled out. The likelihood falls as p moves away from ${h}, so the highest allowed value is the nearest one, 0.5.`}` + bars(G, us, G.indexOf(step)) })] }; },
};

// ---------- lessons: key terms first, then how to compute ----------
const kt = rows => tbl(['Term', 'Meaning', 'How to compute'], rows);
const CH2_LESSONS = {
white: `
${kt([['Data', 'What you observed', 'blue, white, blue'], ['Conjecture', 'One possible composition of the bag', '[1 blue, 3 white]'], ['Path', 'One specific sequence of marbles that could be drawn', 'blue₁, white₂, blue₁'], ['Ways', 'Number of paths under a conjecture that match the data', 'k<sup>b</sup> × (n − k)<sup>w</sup>']])}
<p class="terms" style="margin-top:8px">n = marbles in the bag · k = blue marbles in the conjecture · b, w = blue and white draws observed</p>
${tbl(['Conjecture', 'Ways for blue, white, blue'], [[bagHTML(4, 0), '0 × 4 × 0 = 0'], [bagHTML(4, 1), '1 × 3 × 1 = 3'], [bagHTML(4, 2), '2 × 2 × 2 = 8'], [bagHTML(4, 3), '3 × 1 × 3 = 9'], [bagHTML(4, 4), '4 × 0 × 4 = 0']], 3)}`,
yellow: `
${kt([['Prior count', 'Ways each conjecture already had before the new data', 'earlier ways, or outside information'], ['Updated count', 'Ways after the new data', 'prior count × new ways'], ['Plausibility', 'Share of all ways that belong to a conjecture', 'count / Σ counts'], ['p', 'The conjecture written as a proportion', 'k / n']])}
${tbl(['p', 'Ways (b, w, b)', '× ways of new blue', 'Updated count', 'Plausibility'], [['0', '0', '0', '0', '0'], ['0.25', '3', '1', '3', '0.07'], ['0.5', '8', '2', '16', '0.35'], ['0.75', '9', '3', '27', '0.59'], ['1', '0', '4', '0', '0']], 3)}
<p style="margin-top:10px">Total updated count: 3 + 16 + 27 = 46. Plausibilities: 3/46 = 0.07, 16/46 = 0.35, 27/46 = 0.59. They sum to 1 and behave like probabilities.</p>`,
orange: `
${kt([['Prior', 'Plausibility of each p before a toss', 'flat: same value everywhere'], ['Likelihood of one toss', 'How likely that toss is for each p', 'W → p · L → 1 − p'], ['Posterior', 'Plausibility after the toss', 'prior × likelihood, normalized'], ['Sequential updating', 'Today’s posterior is tomorrow’s prior', 'repeat toss by toss']])}
${panels([['After W', plot([{ y: curveOf(1, 0) }], { w: 120, h: 80 })], ['W L', plot([{ y: curveOf(1, 1) }], { w: 120, h: 80 })], ['W L W', plot([{ y: curveOf(2, 1) }], { w: 120, h: 80 })], ['W L W W W L W L W', plot([{ y: curveOf(6, 3) }], { w: 120, h: 80 })]])}
<ul><li>A W shifts the curve right, an L shifts it left.</li><li>More tosses, narrower curve. With a flat prior the peak is at W / N.</li><li>Order does not matter: one toss at a time or all at once, same posterior.</li></ul>`,
green: `
${kt([['Small world', 'The world inside the model, where its assumptions hold', '—'], ['Large world', 'Reality, where the model is used', '—'], ['Assumptions', 'Independent tosses, the same p each toss', 'check them against the data'], ['Model check', 'Can the fitted model reproduce what you saw?', 'simulate data, compare with the real data']])}
<ul style="margin-top:10px"><li>Updating is guaranteed to be correct only inside the model.</li><li>A narrow posterior means “confident given the model”, not “right”.</li><li>Warning signs: long runs of W or L (dependence), one person whose data look different (collection problem).</li></ul>`,
blue: `
${kt([['Data', 'Observed variables', 'W, L, N = W + L'], ['Parameter', 'Unobserved variable to infer', 'p'], ['Likelihood', 'Probability of the data for each p', 'Pr(W | N, p) = C(N, W) p<sup>W</sup>(1 − p)<sup>N − W</sup>'], ['Prior', 'Plausibility of each p before the data', 'Pr(p), e.g. flat'], ['Posterior', 'Plausibility of each p after the data', 'Pr(p | W, N)']])}
<div class="eq" style="margin-top:10px">6 W in 9 tosses, p = 0.5: C(9, 6) × 0.5<sup>6</sup> × 0.5<sup>3</sup> = 84 / 512 = <b>0.164</b></div>
<p class="terms">C(N, W) = number of orders in which W waters can appear among N tosses</p>`,
purple: `
<div class="eq">Pr(p | W, L) = Pr(W, L | p) × Pr(p) / Pr(W, L)</div>
${kt([['Pr(p | W, L)', 'Posterior', 'what you want'], ['Pr(W, L | p)', 'Likelihood', 'binomial at each p'], ['Pr(p)', 'Prior', 'chosen before the data'], ['Pr(W, L)', 'Average probability of the data', 'Σ likelihood × prior over all p']])}
<p style="margin-top:10px">Posterior ∝ likelihood × prior. The denominator only rescales so everything sums to 1.</p>
${panels([['Flat prior', plot([{ y: curveOf(6, 3, PRIORS.flat) }], { w: 120, h: 80 })], ['Step prior', plot([{ y: curveOf(6, 3, PRIORS.step) }], { w: 120, h: 80 })], ['Peaked prior', plot([{ y: curveOf(6, 3, PRIORS.peaked) }], { w: 120, h: 80 })]])}
<p class="terms">Posteriors for 6 W, 3 L under three priors.</p>`,
brown: `
${kt([['Grid approximation', 'Evaluate on a list of p values', 'grid → prior → likelihood → product → divide by sum'], ['Quadratic approximation', 'Gaussian at the peak', 'mean = MAP, sd ≈ √(p̂(1 − p̂)/N)'], ['MCMC', 'Samples drawn in proportion to the posterior', 'histogram of samples ≈ posterior']])}
<ul style="margin-top:10px"><li>Grid: exact up to the grid, but m<sup>k</sup> points for k parameters.</li><li>Quap: fast; good when the posterior is close to Gaussian (more data helps). For 6 W in 9: sd 0.157 vs exact 0.139.</li><li>MCMC: works for complex models; you study the samples instead of a formula.</li></ul>`,
black: `<p>The grading mixes every belt of this module, with and without R.</p><ul><li>10 questions at Level 2 and 3.</li><li>No hints.</li><li>8 correct earns the black belt, and every belt you have not earned yet.</li></ul>`,
};

const CH2_BELTS = [
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#C9CDCB', section: '2.1 Counting possible outcomes', skill: 'Counting ways', blurb: 'Conjectures, paths and ways.', gens: n2White, rgens: rYellow, boss: BOSS.white, rnote: R_NOTES.rethink2[1] },
  { id: 'yellow', name: 'Yellow', color: '#F5C842', edge: '#C99A12', section: '2.1 Counting possible outcomes', skill: 'Combining information and plausibility', blurb: 'Prior counts × new ways, then normalize.', gens: n2Yellow, rgens: rOrange.concat(rGreen), boss: BOSS.yellow, rnote: R_NOTES.rethink2[2].concat(R_NOTES.rethink2[3]) },
  { id: 'orange', name: 'Orange', color: '#F28C38', edge: '#C2620F', section: '2.2 Building a model', skill: 'Bayesian updating', blurb: 'Toss by toss, and reading the curves.', gens: n2Orange, rgens: n2rOrange, boss: BOSS.orange, rnote: ['p_grid <- seq(0, 1, length.out = 100)', 'post <- rep(1, 100)', 'for (x in c("W", "L", "W")) {', '  post <- post * ifelse(x == "W", p_grid, 1 - p_grid)', '  post <- post / sum(post)', '}'] },
  { id: 'green', name: 'Green', color: '#2E9E61', edge: '#1F7A4D', section: '2.2 Building a model', skill: 'Evaluating the model', blurb: 'Small world, large world, checking assumptions.', gens: n2Green, rgens: rWhite, boss: BOSS.green, rnote: R_NOTES.rethink2[0] },
  { id: 'blue', name: 'Blue', color: '#3B82F6', edge: '#2563C9', section: '2.3 Components of the model', skill: 'Variables, likelihood, prior, posterior', blurb: 'Name every piece and compute the likelihood.', gens: n2Blue, rgens: rBlue, boss: BOSS.blue, rnote: R_NOTES.rethink2[4] },
  { id: 'purple', name: 'Purple', color: '#8B5CF6', edge: '#6B3FD6', section: '2.4 Computing the posterior', skill: 'Bayes’ theorem and the shape of the posterior', blurb: 'Term by term, and prior × likelihood in pictures.', gens: n2Purple, rgens: rPurple, boss: BOSS.purple, rnote: R_NOTES.rethink2[5] },
  { id: 'brown', name: 'Brown', color: '#8A5A34', edge: '#64401F', section: '2.4 Computing the posterior', skill: 'Grid, quadratic approximation and MCMC', blurb: 'Three ways to compute a posterior.', gens: n2Brown, rgens: n2rBrown, boss: BOSS.brown, rnote: R_NOTES.rethink2[6] },
  { id: 'black', name: 'Black', color: '#1C1F24', edge: '#000000', section: 'Module exam', skill: 'Grading', blurb: '10 mixed questions. Pass with 8.', gens: [], rgens: [], exam: true },
];

// ---------- Module 2 · context exercises (sports betting, business, pricing) ----------
// discrete conjectures k/4 for a success probability, with a context for the outcomes
const X2SEQ = [
  { what: 'a hockey team’s win probability', s: 'W', f: 'L', sN: 'win', fN: 'loss', obs: 'Results' },
  { what: 'the share of visitors who buy at a new price', s: 'B', f: 'N', sN: 'purchase', fN: 'no purchase', obs: 'Visitors' },
  { what: 'a striker’s penalty conversion rate', s: 'G', f: 'M', sN: 'goal', fN: 'miss', obs: 'Penalties' },
];
const x2conj = c => `Model ${c.what} with five conjectures: 0, 1/4, 2/4, 3/4 or 1. Think of a bag with 4 outcomes, k of them a ${c.sN}.`;
const x2seq = (n) => { let s; do { s = Array.from({ length: n }, () => Math.random() < .55 ? 1 : 0); } while (false); return s; };
const x2show = (c, s) => s.map(v => v ? c.s : c.f).join(' ');
const x2ways = (k, w, l) => Math.pow(k, w) * Math.pow(4 - k, l);
// binomial contexts: k successes out of n
const X2BIN = [
  { t: (k, n) => `A hockey team won ${k} of its ${n} games.`, p: 'its win probability' },
  { t: (k, n) => `At R$ 59, ${k} of ${n} visitors bought the product.`, p: 'the purchase probability at R$ 59' },
  { t: (k, n) => `A basketball player made ${k} of ${n} free throws.`, p: 'his free-throw probability' },
  { t: (k, n) => `After a 10% price increase, ${k} of ${n} subscribers renewed.`, p: 'the renewal probability at the new price' },
];
const X2ODDS = [1.8, 2.0, 2.2, 2.5, 3.0];

addCtx(CH2_BELTS, 'white', [
  { d: 1, f: () => { const c = pick(X2SEQ), s = x2seq(3), w = s.filter(v => v).length, l = 3 - w, k = rint(1, 3), a = x2ways(k, w, l);
    return NUM({ q: `${x2conj(c)}<br>${c.obs}: <b>${x2show(c, s)}</b>. In how many ways can the conjecture <b>${k}/4</b> produce this sequence?`, ans: a,
      h: `Each ${c.sN} can happen in k ways and each ${c.fN} in 4 − k ways. Multiply along the sequence.`, s: [`${k} for each ${c.s}, ${4 - k} for each ${c.f}.`, `${k}<sup>${w}</sup> × ${4 - k}<sup>${l}</sup>.`], e: `<b>${a}</b> ways.` }); } },
  { d: 2, f: () => { const c = pick(X2SEQ); let s, w; do { s = x2seq(3); w = s.filter(v => v).length; } while (w === 0 || w === 3);
    const l = 3 - w, ws = [1, 2, 3].map(k => x2ways(k, w, l)), best = ws.indexOf(Math.max(...ws)) + 1;
    return MC({ q: `${x2conj(c)}<br>${c.obs}: <b>${x2show(c, s)}</b>. Which conjecture has the most ways to produce the data?`, a: `${best}/4`, x: ['0/4', '1/4', '2/4', '3/4', '4/4'].filter(z => z !== `${best}/4`).slice(0, 3),
      h: 'Count k<sup>successes</sup> × (4 − k)<sup>failures</sup> for each conjecture.', s: [`Ways for 1/4, 2/4, 3/4: ${ws.join(', ')}. 0/4 and 4/4 give 0.`], e: `<b>${best}/4</b>, with ${Math.max(...ws)} ways.` }); } },
  { d: 3, f: () => { const c = pick(X2SEQ), w = rint(2, 3), l = 4 - w, r = x2ways(3, w, l) / x2ways(2, w, l);
    return NUM({ q: `${x2conj(c)}<br>Out of 4 observations you saw ${w} ${c.sN}${w > 1 ? 's' : ''} and ${l} ${c.fN}${l > 1 ? (c.fN.endsWith('s') ? 'es' : 's') : ''}. How many times more ways does <b>3/4</b> have than <b>2/4</b>? Round to 2 decimals.`, ans: r, tol: .006, fa: f2(r),
      h: 'Ways = k<sup>successes</sup> × (4 − k)<sup>failures</sup>.', s: [`3/4: 3<sup>${w}</sup> × 1<sup>${l}</sup> = ${x2ways(3, w, l)}.`, `2/4: 2<sup>4</sup> = 16.`], e: `${x2ways(3, w, l)} / 16 = <b>${f2(r)}</b>.` }); } },
], [
  { d: 1, f: () => { const w = rint(1, 3), l = rint(0, 2), j = rint(2, 4), a = x2ways(j - 1, w, l);
    return NUM({ q: 'A team’s results are coded as wins and losses. What does the last line print?', v: code('k <- 0:4                     # conjectures: k wins in a bag of 4', `w <- ${w}; l <- ${l}               # wins and losses observed`, 'ways <- k^w * (4 - k)^l', `ways[${j}]`), ans: a,
      h: `ways[${j}] is k = ${j - 1}. R indexes from 1.`, s: [`${j - 1}<sup>${w}</sup> × ${5 - j}<sup>${l}</sup>.`], e: `<b>${a}</b>.` }); } },
  { d: 2, f: () => RMC({ q: 'Visitors at a new price: buy, no buy, buy. Which line counts the ways for each conjecture <code>k &lt;- 0:4</code>?', a: 'k * (4 - k) * k', x: ['k + (4 - k) + k', '(k / 4) * 3', 'k^3 * (4 - k)^3'],
      h: 'Multiply the ways of each observation in turn.', e: '<code>k</code> ways for each purchase and <code>4 - k</code> for each non-purchase, multiplied.' }) },
]);

addCtx(CH2_BELTS, 'yellow', [
  { d: 1, f: () => { const pr = rint(1, 4), w = rint(2, 8);
    return NUM({ q: `Last season’s results give the conjecture “win probability 3/4” a prior count of ${pr}. This season’s games give it ${w} ways. What is its updated count?`, ans: pr * w,
      h: 'Updated count = prior count × new ways.', s: [`${pr} × ${w}.`], e: `<b>${pr * w}</b>.` }); } },
  { d: 2, f: () => { const ways = [0, rint(1, 4), rint(4, 9), rint(2, 9), 0], j = rint(1, 3), tot = sum(ways), a = ways[j] / tot;
    return NUM({ q: `In a price test, the conjectures 0, 1/4, 2/4, 3/4 and 1 for the purchase probability have ${ways.join(', ')} ways to produce the data. What is the plausibility of <b>${j}/4</b>? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Plausibility = ways / total ways.', s: [`Total = ${tot}.`], e: `${ways[j]} / ${tot} = <b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const pl = [rint(1, 4), rint(2, 6), rint(2, 6)], tot = sum(pl), o = pick([2.2, 2.5, 3.0, 3.5]), imp = 1 / o, ps = [.25, .5, .75], a = sum(pl.filter((_, i) => ps[i] > imp)) / tot;
    return NUM({ q: `A team’s win probability is 1/4, 2/4 or 3/4, with counts ${pl.join(', ')}. The bookmaker offers decimal odds of ${o} on a win. What is the plausibility that the true win probability is <b>above</b> the implied probability 1/odds? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Implied probability = 1 / decimal odds. Add the plausibility of the conjectures above it.', s: [`1 / ${o} = ${fr(imp, 3)}.`, `Plausibilities: ${pl.map(v => fr(v / tot, 3)).join(', ')}.`], e: `<b>${f2(a)}</b>.` }); } },
], [
  { d: 1, f: () => { const prior = [rint(1, 3), rint(1, 3), rint(1, 3)], ways = [rint(1, 4), rint(2, 6), rint(1, 6)], j = rint(1, 3), c = prior.map((v, i) => v * ways[i]), a = c[j - 1] / sum(c);
    return NUM({ q: 'What does the last line print? Round to 2 decimals.', v: code('p <- c(0.25, 0.50, 0.75)      # win probability conjectures', `prior <- c(${prior.join(', ')})              # counts from last season`, `ways  <- c(${ways.join(', ')})              # ways for this season`, 'post <- prior * ways', `round(post[${j}] / sum(post), 2)`), ans: +a.toFixed(2), tol: .006, fa: f2(a),
      h: 'Multiply element by element, then divide by the total.', s: [`post = ${c.join(', ')}, sum = ${sum(c)}.`], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const pl = [rint(1, 3), rint(1, 4), rint(1, 4)].map(v => v / 10), o = pick([1.8, 2.5, 3.0]), ps = [.3, .5, .7], s = pl.map(v => v / sum(pl)), a = sum(s.filter((_, i) => ps[i] > 1 / o));
    return NUM({ q: 'What does the last line print? Round to 2 decimals.', v: code('p <- c(0.3, 0.5, 0.7)', `post <- c(${pl.join(', ')}); post <- post / sum(post)`, `odds <- ${o}`, 'sum(post[p > 1 / odds])'), ans: a, tol: .006, fa: f2(a),
      h: `1 / ${o} = ${fr(1 / o, 3)}. Keep the conjectures above it.`, s: [`post = ${s.map(v => fr(v, 3)).join(', ')}.`], e: `<b>${f2(a)}</b>: the plausibility that the bet has an edge.` }); } },
]);

addCtx(CH2_BELTS, 'orange', [
  cq(1, 'A hockey team wins its next game. Its posterior for the win probability…', 'Shifts toward higher values of p',
    ['Shifts toward lower values of p', 'Stays the same, since one game is noise', 'Keeps its peak and only gets wider'],
    'Multiply the current posterior by the likelihood of a win.', 'The likelihood of a win is p, which favors larger p. The curve moves right; it also gets a little narrower.'),
  { d: 2, f: () => { const c = pick(X2BIN), n = pick([8, 10, 12, 20]), k = rint(2, n - 2);
    return NUM({ q: `${c.t(k, n)} With a flat prior, where is the peak of the posterior for ${c.p}? Round to 2 decimals.`, ans: k / n, tol: .006, fa: f2(k / n),
      h: 'With a flat prior the posterior has the shape of the likelihood, which peaks at the observed proportion.', s: [`${k} / ${n}.`], e: `<b>${f2(k / n)}</b>.` }); } },
  cq(2, 'Analyst A updates a team’s win probability after every game. Analyst B waits and updates once at the end of the season. Same prior, same games. Their posteriors are…', 'Identical, whatever the order of updating',
    ['Different: A reacts more to recent games', 'Different: B ignores the order of the games', 'Identical only if the team won every game'],
    'Multiplication does not care about order.', 'The posterior is prior × product of the likelihoods. Updating game by game or all at once gives the same product.'),
  { d: 3, f: () => { const n = 20, k1 = rint(11, 15), k2 = rint(4, 8), big = Math.random() < .5, A = curveOf(k1, n - k1), B = curveOf(k2, n - k2);
    return lettered(MC({ q: `Price test, ${n} visitors per price: ${k1} bought at R$ 49 and ${k2} at R$ 59. Each panel is a posterior for the purchase probability (flat prior). Which panel is for <b>R$ 59</b>?`, v: panels([['A', plot([{ y: big ? A : B }], { w: 150, h: 90 })], ['B', plot([{ y: big ? B : A }], { w: 150, h: 90 })]]),
      a: big ? 'B' : 'A', x: [big ? 'A' : 'B'], h: 'Each peak sits at purchases / visitors.', s: [`R$ 59: ${k2}/${n} = ${f2(k2 / n)}.`], e: `Panel ${big ? 'B' : 'A'}, peaking at ${f2(k2 / n)}. Fewer buyers at the higher price move the curve left.` })); } },
], [
  { d: 1, f: () => { const res = Array.from({ length: 3 }, () => rint(0, 1)), j = rint(1, 3), u = G3.map(p => res.reduce((m, r) => m * (r ? p : 1 - p), 1)), a = u[j - 1] / sum(u);
    return NUM({ q: 'Game results: 1 = win, 0 = loss. What does the last line print? Round to 2 decimals.', v: code('p <- c(0.25, 0.5, 0.75)', 'post <- c(1, 1, 1)                 # flat prior', `for (r in c(${res.join(', ')})) post <- post * ifelse(r == 1, p, 1 - p)`, 'post <- post / sum(post)', `round(post[${j}], 2)`), ans: +a.toFixed(2), tol: .006, fa: f2(a),
      h: 'Each win multiplies by p, each loss by 1 − p.', s: [`Unnormalized: ${u.map(v => fr(v, 4)).join(', ')}.`, `Sum = ${fr(sum(u), 4)}.`], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const k = rint(2, 8);
    return NUM({ q: `A product page had 10 visitors and ${k} purchases. What does the last line print?`, v: code('p_grid <- seq(0, 1, by = 0.1)', `post <- dbinom(${k}, 10, p_grid)          # flat prior`, 'p_grid[which.max(post)]'), ans: k / 10, tol: .001, fa: fr(k / 10, 1),
      h: 'With a flat prior, the peak is at purchases / visitors.', s: [`${k} / 10.`], e: `<b>${fr(k / 10, 1)}</b>.` }); } },
]);

addCtx(CH2_BELTS, 'green', [
  cq(1, 'A model treats a team’s win probability as constant all season, but the team changed coach in mid-season. Which assumption is in doubt?', 'That the win probability is the same in every game',
    ['That each game ends in exactly one of two outcomes', 'That the prior on the win probability is flat', 'That the win probability lies between 0 and 1'],
    'What could the coaching change alter?', 'The binomial assumes one p for all games. A new coach may change it, so before and after are different small worlds.'),
  cq(2, 'Conversion data from a price test count several visits by the same customers. Which assumption of the binomial model is weakest?', 'That each visit is independent of the others',
    ['That the purchase probability is between 0 and 1', 'That each visit ends in purchase or no purchase', 'That the price was the same for every visitor'],
    'Repeat visitors carry information from one visit to the next.', 'The same customer’s visits are correlated, so the data hold less information than the count suggests.'),
  tq(2, 'True or false: a narrow posterior for a team’s win probability, based on 82 games, guarantees a profit when betting on it.', false,
    'Narrow posterior vs a profitable bet.', '<b>False.</b> The posterior is conditional on the model being right, and profit also depends on the odds offered. A confident model can be confidently wrong.'),
  cq(3, 'You simulate seasons from the fitted model. Losing streaks of 9 games almost never occur, but the real team had one. What does this suggest?', 'Games are not independent of each other',
    ['The prior was too wide for 82 games of data', 'The team was simply unlucky, so ignore it', 'The team’s win probability is too low'],
    'This is a posterior predictive check.', 'The model cannot reproduce a feature of the data. Streaks point to dependence between games, which the binomial ignores.'),
], [
  { d: 1, f: () => { const n = pick([38, 82, 162]), p = pick([.45, .5, .55, .6]);
    return NUM({ q: `Simulating seasons of ${n} games. What does the last line print, approximately? Round to 1 decimal.`, v: code(`sim <- rbinom(1e5, ${n}, ${p})     # wins per simulated season`, 'mean(sim)'), ans: n * p, tol: .3, fa: f1e(n * p),
      h: 'The mean of a binomial is n × p.', s: [`${n} × ${p}.`], e: `About <b>${f1e(n * p)}</b> wins.` }); } },
  { d: 2, f: () => RMC({ q: 'Which line simulates 10,000 seasons of 82 games for a team with win probability 0.6?', a: 'rbinom(1e4, 82, 0.6)', x: ['rbinom(82, 1e4, 0.6)', 'dbinom(1e4, 82, 0.6)', 'sample(82, 1e4, prob = 0.6)'],
      h: 'rbinom(number of draws, size, prob).', e: 'Each draw is one season: the number of wins in 82 games.' }) },
  { d: 3, f: () => { const pv = pick([.001, .004, .02]);
    return MC({ q: 'What does the result tell you?', v: code('# sim_streak: longest losing streak in each of 10,000 simulated seasons', 'mean(sim_streak >= 9)', `#> ${pv}`),
      a: 'The model rarely produces a 9-game losing streak', x: ['The team loses 9 games in a row 0.4% of the time', 'The model’s win probability is set too high', 'The simulation needs many more seasons to tell'],
      h: 'It is the share of simulated seasons with a streak this long.', e: 'Only a small share of simulated seasons show such a streak. If the real team had one, the model misses something (a posterior predictive check).' }); } },
]);

const X2COMP = [['k, the number of customers who bought at R$ 59', 'Data'], ['θ, the purchase probability at R$ 59', 'Parameter'],
  ['The plausibility of each θ before the test, from past tests', 'Prior'], ['Pr(k | n, θ): the probability of the purchases for a given θ', 'Likelihood'],
  ['The number of games a team played', 'Data'], ['The team’s true win probability', 'Parameter'], ['The plausibility of each win probability after the season', 'Posterior']];
addCtx(CH2_BELTS, 'blue', [
  { d: 1, f: () => { const [t, a] = pick(X2COMP);
    return MC({ q: `In a Bayesian model of a price test or a team’s season, what is this?<br><b>“${t}”</b>`, a, x: shuffle(COMP_CATS.filter(c => c !== a)).slice(0, 3),
      h: 'Observed → data; unobserved → parameter; distributions over the parameter → prior or posterior; probability of the data → likelihood.', e: `<b>${a}.</b>` }); } },
  { d: 1, f: () => { const n = pick([4, 5, 6]), k = rint(1, n - 1), p = pick([.4, .5, .6, .7]);
    return MC({ q: `A team wins each game with probability ${p}, independently. The probability that it wins exactly ${k} of its next ${n} games is C(${n}, ${k}) × ${p}<sup>${k}</sup> × ${fr(1 - p, 2)}<sup>${n - k}</sup>. What does C(${n}, ${k}) count?`,
      a: `The orders in which the ${k} wins can occur`, x: ['The games the team is expected to win', `The chance of ${k} wins in a row`, `The ways the team can lose ${n - k} games in a row`],
      h: `${p}<sup>${k}</sup> × ${fr(1 - p, 2)}<sup>${n - k}</sup> is the chance of one particular win–loss sequence. How many sequences have exactly ${k} wins?`,
      e: `<b>The orders in which the ${k} wins can occur.</b> C(${n}, ${k}) = ${choose(n, k)} different win–loss sequences have exactly ${k} wins, and each has probability ${p}<sup>${k}</sup> × ${fr(1 - p, 2)}<sup>${n - k}</sup>.` }); } },
  { d: 2, f: () => { const n = 10, k = pick([6, 8, 9, 10]), r = dbin(k, n, .8) / dbin(k, n, .6), a = r > 1 ? 'Above 1' : 'Below 1';
    return MC({ q: `A striker scored ${k} of ${n} penalties. Is the likelihood ratio Pr(data | rate 0.8) / Pr(data | rate 0.6) above or below 1?`, a, x: [r > 1 ? 'Below 1' : 'Above 1', 'Exactly 1', 'Exactly 4/3'],
      h: 'The binomial likelihood peaks at the observed rate k / n. Which of 0.8 and 0.6 does the record favor?', s: [`Observed rate: ${k}/${n} = ${fr(k / n, 1)}.`],
      e: `<b>${a}</b>. The observed rate ${fr(k / n, 1)} ${k === 6 ? 'equals 0.6, the peak of the likelihood' : k === 8 ? 'equals 0.8, the peak of the likelihood' : 'is above both rates, where the likelihood keeps rising'}, so the data favor ${r > 1 ? '0.8' : '0.6'}: the ratio is ${fx(r, 2)}. 4/3 = 0.8 / 0.6 is the ratio for one goal, not for the whole record.` }); } },
  cq(3, 'Which expression is the <b>likelihood</b> in a model of a team’s wins?', 'Pr(3 wins in 5 games | win probability = 0.6)',
    ['Pr(win probability = 0.6 | 3 wins in 5 games)', 'Pr(win probability = 0.6), before any game', 'Pr(3 wins in 5 games), averaged over p'],
    'Data on the left of the bar, parameter on the right.', 'The likelihood is the probability of the data given the parameter. The second option is the posterior, the third the prior, the last the evidence.'),
], [
  { d: 1, f: () => { const n = pick([4, 5, 6]), k = rint(1, n - 1), p = pick([.3, .5, .7]), a = dbin(k, n, p);
    return NUM({ q: 'What does the last line print? Round to 3 decimals.', v: code(`n <- ${n}; k <- ${k}           # visitors and purchases`, `round(dbinom(k, n, ${p}), 3)`), ans: +a.toFixed(3), tol: .0006, fa: f3(a),
      h: 'C(n, k) p<sup>k</sup> (1 − p)<sup>n − k</sup>.', s: [`C(${n}, ${k}) = ${choose(n, k)}.`], e: `<b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => { const k = rint(6, 9), r = dbin(k, 10, .8) / dbin(k, 10, .6);
    return NUM({ q: 'What does the last line print? Round to 2 decimals.', v: code(`k <- ${k}                     # goals in 10 penalties`, 'dbinom(k, 10, 0.8) / dbinom(k, 10, 0.6)'), ans: r, tol: .006, fa: f2(r),
      h: 'The binomial coefficients cancel.', s: [`(4/3)<sup>${k}</sup> × (1/2)<sup>${10 - k}</sup>.`], e: `<b>${f2(r)}</b>.` }); } },
]);

addCtx(CH2_BELTS, 'purple', [
  { d: 2, f: () => { let pw, lw, ll, a; do { pw = pick([.5, .55, .6]); lw = pick([.6, .65, .7]); ll = pick([.2, .25, .3]); a = lw * pw / (lw * pw + ll * (1 - pw)); } while (Math.abs(a - lw) < .03);
    return MC({ q: `A hockey team wins ${pc(pw)} of its games. It leads after two periods in ${pc(lw)} of its wins and in ${pc(ll)} of its losses. Tonight it leads after two periods. Compared with its usual ${pc(pw)}, its probability of winning tonight is…`,
      a: `Above ${pc(pw)}`, x: [`Below ${pc(pw)}`, `Still ${pc(pw)}`, `Exactly ${pc(lw)}`],
      h: 'A lead is more common in wins than in losses. Is it evidence for a win or against it?', s: [`Pr(lead | win) = ${lw} vs Pr(lead | loss) = ${ll}.`],
      e: `<b>Above ${pc(pw)}</b>. A lead is ${fr(lw / ll, 2)} times more likely in a win, so it raises the win probability: ${lw} × ${pw} / (${lw} × ${pw} + ${ll} × ${fr(1 - pw, 2)}) = ${f2(a)}. ${pc(lw)} is Pr(lead | win), the swapped conditional.` }); } },
  { d: 2, f: () => { const pp = pick([.2, .25, .3]), sp = pick([.6, .7, .8]), sn = pick([.1, .15, .2]), np = fr(1 - pp, 2), a = sp * pp / (sp * pp + sn * (1 - pp)), ans = `${sp} × ${pp} / (${sp} × ${pp} + ${sn} × ${np})`;
    return MC({ q: `A Formula 1 driver finishes on the podium in ${pc(pp)} of races. When he finishes on the podium, he started in the top 3 ${pc(sp)} of the time; otherwise ${pc(sn)} of the time. He starts in the top 3 today. Which calculation gives the probability of a podium?`,
      a: ans, x: [`${pp} × ${sn} / (${pp} × ${sn} + ${sp} × ${np})`, `${sp} × ${pp} / (${sp} × ${pp} + ${sn} × ${pp})`, `${sp} × ${pp} / (${sp} + ${sn})`],
      h: 'Prior = podium rate; likelihood = Pr(top-3 start | podium). The denominator adds both ways of starting in the top 3.', s: ['Podium and top-3 start: podium rate × top-3 rate on podium days.', 'No podium and top-3 start: (1 − podium rate) × top-3 rate on the other days.'],
      e: `<b>${ans}</b> = ${f2(a)}. The numerator is the podium path; the denominator adds the path without a podium, ${sn} × ${np}, which uses the share of races without a podium.` }); } },
  { d: 2, f: () => { const ps = [.1, .2, .3], pr = [.5, .3, .2]; let n, k, lik, j, post, srt;
    do { n = pick([5, 8]); k = rint(0, 2); lik = ps.map(p => p ** k * (1 - p) ** (n - k)); srt = [...lik].sort((x, y) => x - y); j = pick([lik.indexOf(srt[2]), lik.indexOf(srt[0])]); post = pr[j] * lik[j] / sum(lik.map((v, i) => v * pr[i])); } while (srt[2] < 1.15 * srt[1] && lik[j] === srt[2] || srt[1] < 1.15 * srt[0] && lik[j] === srt[0] || Math.abs(post - pr[j]) < .03);
    const up = post > pr[j], a = up ? 'Goes up' : 'Goes down';
    return MC({ q: `Past tests suggest the conversion rate at a new price is 0.1, 0.2 or 0.3, with prior probabilities 0.5, 0.3, 0.2. Then ${k} of ${n} visitors buy. Compared with its prior ${pr[j]}, the posterior probability of <b>${ps[j]}</b>…`,
      a, x: [up ? 'Goes down' : 'Goes up', 'Stays the same', 'Drops to 0'],
      h: 'Posterior ∝ prior × likelihood. A value gains share when the data are more likely under it than on average.', s: [`Observed share: ${k}/${n} = ${fr(k / n, 3)}. Which of 0.1, 0.2, 0.3 explains it best, and which worst?`],
      e: `<b>${a}</b>. p<sup>${k}</sup>(1 − p)<sup>${n - k}</sup> at 0.1, 0.2, 0.3: ${lik.map(v => fr(v, 4)).join(', ')}. ${ps[j]} has the ${up ? 'highest' : 'lowest'} likelihood, so its share moves from ${pr[j]} to ${f2(post)}.` }); } },
  { d: 3, f: () => { const ps = [.3, .4, .5, .6]; let n, k, o, m; do { n = pick([5, 6]); k = rint(2, n - 1); const u = ps.map(p => p ** k * (1 - p) ** (n - k)); m = sum(u.map((v, i) => v * ps[i])) / sum(u); o = pick(X2ODDS); } while (Math.abs(m - 1 / o) < .04 || (k / n - 1 / o) * (.45 - 1 / o) <= 0);
    const val = m * o - 1 > 0;
    return MC({ q: `A team’s win probability is 0.3, 0.4, 0.5 or 0.6 (flat prior). It won ${k} of ${n} games. The bookmaker pays decimal odds of ${o} on its next win.<br>True or false: using the posterior mean, a R$ 1 bet on its next win has a positive expected profit.`, tf: val,
      h: 'A bet has positive expected profit when your win probability beats the implied probability 1 / odds. The posterior mean lies between the prior mean (0.45) and the observed share.',
      e: `<b>${val ? 'True' : 'False'}.</b> 1 / ${o} = ${fr(1 / o, 3)}. The prior mean 0.45 and the observed share ${k}/${n} = ${fr(k / n, 2)} are both ${val ? 'above' : 'below'} it, so the posterior mean (${fr(m, 3)}) is too: expected profit = ${fr(m, 3)} × ${o} − 1 = ${f2(m * o - 1)}.` }); } },
  cq(1, 'A team wins its first 3 games. Compared with a flat prior, a prior peaked at 0.5 (from preseason ratings) gives a posterior peak that is…', 'Closer to 0.5',
    ['Closer to 1', 'Exactly at 3/3 = 1', 'Exactly at 0.5'],
    'The posterior is a compromise between prior and likelihood.', 'With a flat prior the peak is at 1. The informative prior pulls it toward 0.5; with more games the data dominate.'),
], [
  { d: 2, f: () => { const pr = [.2, .5, .3], k = rint(1, 4), j = rint(1, 3), ps = [.3, .5, .7], u = ps.map((p, i) => pr[i] * Math.pow(p, k) * Math.pow(1 - p, 5 - k)), a = u[j - 1] / sum(u);
    return NUM({ q: 'Preseason ratings give the prior. What does the last line print? Round to 2 decimals.', v: code('p <- c(0.3, 0.5, 0.7)              # win probability', 'prior <- c(0.2, 0.5, 0.3)', `post <- prior * dbinom(${k}, 5, p)    # ${k} wins in 5 games`, `round(post[${j}] / sum(post), 2)`), ans: +a.toFixed(2), tol: .006, fa: f2(a),
      h: 'The binomial coefficient cancels when you normalize.', s: [`Unnormalized: ${u.map(v => fr(v, 5)).join(', ')}.`], e: `<b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const k = rint(2, 4), o = pick([1.8, 2.2, 3.0]), ps = [.3, .4, .5, .6], u = ps.map(p => Math.pow(p, k) * Math.pow(1 - p, 5 - k)), s = u.map(v => v / sum(u)), a = sum(s.filter((_, i) => ps[i] > 1 / o));
    return NUM({ q: 'What does the last line print? Round to 2 decimals.', v: code('p <- c(0.3, 0.4, 0.5, 0.6)', `post <- dbinom(${k}, 5, p); post <- post / sum(post)`, `sum(post[p > 1 / ${o}])`), ans: a, tol: .006, fa: f2(a),
      h: `1 / ${o} = ${fr(1 / o, 3)}.`, s: [`post = ${s.map(v => fr(v, 3)).join(', ')}.`], e: `<b>${f2(a)}</b>: the posterior probability that the true win probability beats the price.` }); } },
]);

addCtx(CH2_BELTS, 'brown', [
  cq(1, 'You have 10,000 MCMC draws of a team’s win probability. How do you estimate Pr(p > 0.5)?', 'The share of draws above 0.5',
    ['The mean of the draws, minus 0.5', 'The largest draw, divided by 2', 'The number of draws above 0.5'],
    'Samples turn integrals into counting.', 'Count the draws above 0.5 and divide by 10,000. A count alone is not a probability.'),
  { d: 2, f: () => { const c = pick(X2BIN), n = pick([25, 100, 400]), k = Math.round(n * pick([.2, .3, .4, .6])), ph = k / n, sd = Math.sqrt(ph * (1 - ph) / n), g = x => String(+x.toPrecision(2));
    return MC({ q: `${c.t(k, n)} With a flat prior, the quadratic approximation is Normal(p̂, sd) with sd = √(p̂(1 − p̂)/n), where p̂ = k / n and n = number of trials. The sd is closest to…`,
      a: g(sd), x: [g(sd * 10), g(sd / 10), g(ph * (1 - ph) / n)],
      h: `Estimate before computing: p̂(1 − p̂) is between 0.16 and 0.25 here, so the sd is between 0.4/√n and 0.5/√n.`, s: [`√${n} = ${Math.sqrt(n)}.`],
      e: `<b>${g(sd)}</b>. p̂ = ${fr(ph, 2)} and √(${fr(ph, 2)} × ${fr(1 - ph, 2)} / ${n}) = ${fx(sd, 3)}, about ${fr(Math.sqrt(ph * (1 - ph)), 2)} / ${Math.sqrt(n)}. Forgetting the square root gives the variance, ${g(ph * (1 - ph) / n)}.` }); } },
  { d: 2, f: () => { const a = pick([12, 20, 30]), b = pick([10, 18, 30]), W = rint(3, 8), L = rint(2, 6), m = (a + W) / (a + b + W + L);
    return NUM({ q: `Last season you summarized a team’s win probability as Beta(${a}, ${b}). This season it went ${W}–${L}. With a binomial likelihood, the posterior is Beta(a + W, b + L). What is its mean? Round to 3 decimals.`, ans: m, tol: .0006, fa: f3(m),
      h: 'Mean of Beta(α, β) = α / (α + β). a, b = prior shape parameters; W, L = wins and losses.', s: [`Posterior Beta(${a + W}, ${b + L}).`, `${a + W} / ${a + b + W + L}.`], e: `<b>${f3(m)}</b>, between last season’s ${f3(a / (a + b))} and this season’s ${f3(W / (W + L))}.` }); } },
  cq(1, 'With a Beta(a, b) prior and binomial data (W successes, L failures), the posterior is…', 'Beta(a + W, b + L)',
    ['Beta(a × W, b × L)', 'Binomial(W + L, a / (a + b))', 'Normal(W / (W + L), a + b)'],
    'A conjugate prior keeps its family after updating.', 'Beta is conjugate to the binomial: add successes to a and failures to b. No grid or MCMC is needed.'),
  cq(3, 'A premium price sold to 1 of 25 visitors. Why is the quadratic approximation of this posterior poor?', 'The posterior is skewed and piled up near 0',
    ['The sample is too large for this approximation', 'The grid is too coarse at this price', 'The likelihood is not binomial here'],
    'Look at where p̂ = 0.04 sits.', 'Near a boundary the posterior is asymmetric; a Gaussian would even put mass below 0. Use a grid, the exact Beta posterior or MCMC.'),
], [
  { d: 1, f: () => { const v = Array.from({ length: 10 }, () => rint(35, 70) / 100), o = pick([2.0, 2.2, 2.5]), a = v.filter(x => x > 1 / o).length / 10;
    return NUM({ q: 'Ten posterior draws of a team’s win probability. What does the last line print?', v: code(`draws <- c(${v.join(', ')})`, `mean(draws > 1 / ${o})       # 1 / ${o} = ${fr(1 / o, 3)}`), ans: a, tol: .001, fa: fr(a, 1),
      h: 'Share of draws above the implied probability.', s: [`${a * 10} of 10.`], e: `<b>${fr(a, 1)}</b>.` }); } },
  { d: 2, f: () => { const n = pick([25, 50, 100]), k = Math.round(n * pick([.2, .4, .6])), sd = Math.sqrt((k / n) * (1 - k / n) / n);
    return NUM({ q: 'What does the last line print? Round to 3 decimals.', v: code(`n <- ${n}; k <- ${k}          # visitors and purchases`, 'p_hat <- k / n', 'sqrt(p_hat * (1 - p_hat) / n)'), ans: sd, tol: .0006, fa: f3(sd),
      h: `p_hat = ${fr(k / n, 2)}.`, s: [`√(${fr(k / n, 2)} × ${fr(1 - k / n, 2)} / ${n}).`], e: `<b>${f3(sd)}</b>: the sd of the quadratic approximation.` }); } },
  { d: 2, f: () => { const a = pick([10, 15, 20]), b = pick([10, 15, 20]), W = rint(4, 9), L = rint(2, 7), m = (a + W) / (a + b + W + L);
    return NUM({ q: 'What does the last line print? Round to 3 decimals.', v: code(`a <- ${a}; b <- ${b}          # Beta prior from last season`, `W <- ${W}; L <- ${L}            # wins and losses this season`, 'round((a + W) / (a + b + W + L), 3)'), ans: +m.toFixed(3), tol: .0006, fa: f3(m),
      h: 'The posterior mean of a Beta-Binomial model.', s: [`${a + W} / ${a + b + W + L}.`], e: `<b>${f3(m)}</b>.` }); } },
]);

// ===== Module 2 =====
addCtx(CH2_BELTS, 'white', [
  { d: 1, f: () => { const c = pick(Y2SEQ), s = x2seq(3), w = s.filter(v => v).length, l = 3 - w, k = rint(1, 3), a = x2ways(k, w, l);
    return NUM({ q: `Model ${c.what} with five conjectures: 0, 1/4, 2/4, 3/4 or 1 (a bag of 4 outcomes, k of them a ${c.sN}).<br>${c.obs}: <b>${x2show(c, s)}</b>. In how many ways can <b>${k}/4</b> produce this sequence?`, ans: a,
      h: `k ways per ${c.sN}, 4 − k per ${c.fN}; multiply.`, s: [`${k}<sup>${w}</sup> × ${4 - k}<sup>${l}</sup>.`], e: `<b>${a}</b> ways.` }); } },
  { d: 3, f: () => { const c = pick(Y2SEQ), w = rint(1, 3), l = 4 - w, r = x2ways(1, w, l) / x2ways(2, w, l);
    return NUM({ q: `Model ${c.what} with conjectures 0, 1/4, 2/4, 3/4, 1. Out of 4 observations you saw ${w} ${c.sN}${w > 1 ? 's' : ''}. How many times as many ways does <b>1/4</b> have as <b>2/4</b>? Round to 2 decimals.`, ans: r, tol: .006, fa: f2(r),
      h: 'Ways = k<sup>successes</sup> × (4 − k)<sup>failures</sup>.', s: [`1/4: 1 × 3<sup>${l}</sup> = ${x2ways(1, w, l)}.`, '2/4: 2<sup>4</sup> = 16.'], e: `${x2ways(1, w, l)} / 16 = <b>${f2(r)}</b>.` }); } },
], [
  { d: 2, f: () => { const w = rint(1, 3), l = rint(1, 2), j = rint(2, 4), a = x2ways(j - 1, w, l);
    return NUM({ q: 'Quotes sent at a new price: 1 = accepted, 0 = rejected. What does the last line print?', v: code('k <- 0:4                       # conjectures: k acceptances in 4', `acc <- ${w}; rej <- ${l}`, 'ways <- k^acc * (4 - k)^rej', `ways[${j}]`), ans: a,
      h: `ways[${j}] means k = ${j - 1}.`, s: [`${j - 1}<sup>${w}</sup> × ${5 - j}<sup>${l}</sup>.`], e: `<b>${a}</b>.` }); } },
  { d: 1, f: () => RMC({ q: 'Weeks vs forecast interval: hit, hit, miss. Which line counts the ways for each conjecture <code>k &lt;- 0:4</code>?', a: 'k^2 * (4 - k)', x: ['k * 2 + (4 - k)', '(k / 4)^3', 'k^3 * (4 - k)^3'],
      h: 'k ways for each hit, 4 − k for each miss.', e: 'Two hits and one miss: k × k × (4 − k).' }) },
]);
addCtx(CH2_BELTS, 'yellow', [
  { d: 2, f: () => { const pl = [rint(1, 5), rint(2, 6), rint(1, 5)], tot = sum(pl), a = (pl[1] + pl[2]) / tot;
    return NUM({ q: `A product’s price elasticity is −0.5, −1.5 or −2.5, with counts ${pl.join(', ')} from past price tests. A price cut raises revenue only if demand is elastic (ε < −1). What is the plausibility of that? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Add the counts of the elastic conjectures, divide by the total.', s: [`(${pl[1]} + ${pl[2]}) / ${tot}.`], e: `<b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const sets = [[.5, .3, .2], [.7, .2, .1], [.4, .4, .2], [.3, .5, .2], [.6, .2, .2], [.8, .1, .1], [.5, .4, .1]]; let s, cut, a; do { s = pick(sets); cut = Math.random() < .5; a = sum(s.map((v, i) => v * y2rev(Y2EPS[i], cut ? -10 : 10))); } while (Math.abs(a) < .9);
    const dp = cut ? -10 : 10;
    return MC({ q: `Elasticity conjectures −0.5, −1.5, −2.5 with plausibilities ${s.join(', ')}. Revenue change ≈ (1 + ε) × %ΔP, where ε = elasticity and %ΔP = price change in %.<br>True or false: averaged over the conjectures, a 10% price <b>${cut ? 'cut' : 'increase'}</b> raises revenue.`, tf: a > 0,
      h: `Revenue change under each conjecture: (1 + ε) × ${cut ? '(−10)' : '10'}. Weight each by its plausibility; only the sign of the total matters.`,
      e: `<b>${a > 0 ? 'True' : 'False'}.</b> Changes under the three conjectures: ${Y2EPS.map(e => fr(y2rev(e, dp), 1)).join(', ')}%. Weighted: ${s.map((v, i) => `${v} × (${fr(y2rev(Y2EPS[i], dp), 1)})`).join(' + ')} = ${f1e(a)}%. ${a > 0 ? 'On average it pays off, but not under every conjecture.' : 'On average it loses revenue.'}` }); } },
], [
  { d: 1, f: () => { const pl = [rint(1, 4), rint(1, 4), rint(1, 4)].map(v => v / 10), s = pl.map(v => v / sum(pl)), a = s[1] + s[2];
    return NUM({ q: 'What does the last line print? Round to 2 decimals.', v: code('eps  <- c(-0.5, -1.5, -2.5)          # elasticity conjectures', `post <- c(${pl.join(', ')}); post <- post / sum(post)`, 'sum(post[eps < -1])'), ans: a, tol: .006, fa: f2(a),
      h: 'Normalize, then keep the elastic conjectures.', s: [`post = ${s.map(v => fr(v, 3)).join(', ')}.`], e: `<b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const pl = [rint(1, 4), rint(1, 4), rint(1, 4)].map(v => v / 10), s = pl.map(v => v / sum(pl)), a = sum(s.map((v, i) => v * (1 + Y2EPS[i]) * 10));
    return NUM({ q: 'Expected revenue change (%) of a 10% price <b>increase</b>. What does the last line print? Round to 1 decimal.', v: code('eps  <- c(-0.5, -1.5, -2.5)', `post <- c(${pl.join(', ')}); post <- post / sum(post)`, 'sum(post * (1 + eps) * 10)'), ans: a, tol: .06, fa: f1e(a),
      h: '(1 + ε) × 10 per conjecture, weighted.', s: [`post = ${s.map(v => fr(v, 3)).join(', ')}; changes 5, −5, −15.`], e: `<b>${f1e(a)}</b>%.` }); } },
]);
addCtx(CH2_BELTS, 'orange', [
  { d: 1, f: () => { const c = pick(Y2BIN), n = pick([20, 25, 40]), k = rint(4, n - 4);
    return NUM({ q: `${c.t(k, n)} With a flat prior, where is the posterior peak for ${c.p}? Round to 2 decimals.`, ans: k / n, tol: .006, fa: f2(k / n),
      h: 'With a flat prior, the peak is the observed proportion.', s: [`${k} / ${n}.`], e: `<b>${f2(k / n)}</b>.` }); } },
  cq(2, 'A price test runs for two weeks. Analyst A updates the conversion posterior daily; analyst B pools all days at the end. Same prior. Their final posteriors are…', 'Identical, whatever the order of updating',
    ['Different: daily updates weight recent days more', 'Different: pooling ignores the order of the days', 'Identical only if every day had the same traffic'],
    'Posterior = prior × product of the likelihoods.', 'The product does not depend on order. (If conversion drifts over time, both are wrong in the same way: the model assumes one constant rate.)'),
], [
  { d: 2, f: () => { const k = rint(3, 17);
    return NUM({ q: `${k} of 20 lapsed customers bought again after a discount. What does the last line print?`, v: code('p <- seq(0, 1, by = 0.05)', `post <- dbinom(${k}, 20, p)            # flat prior`, 'p[which.max(post)]'), ans: k / 20, tol: .001, fa: fr(k / 20, 2),
      h: 'Flat prior: peak at k / n.', s: [`${k} / 20.`], e: `<b>${fr(k / 20, 2)}</b>.` }); } },
  { d: 3, f: () => { const k1 = rint(1, 9), k2 = rint(1, 9);
    return NUM({ q: 'Two days of a price test, 10 visitors each. What does the last line print?', v: code('p <- seq(0, 1, by = 0.05)', 'post <- rep(1, length(p))', `post <- post * dbinom(${k1}, 10, p)      # day 1`, `post <- post * dbinom(${k2}, 10, p)      # day 2`, 'p[which.max(post)]'), ans: (k1 + k2) / 20, tol: .001, fa: fr((k1 + k2) / 20, 2),
      h: 'Two binomials multiply into one with the totals.', s: [`(${k1} + ${k2}) / 20.`], e: `<b>${fr((k1 + k2) / 20, 2)}</b>: the same as pooling both days.` }); } },
]);
addCtx(CH2_BELTS, 'green', [
  cq(1, 'A price test assumes every visitor has the same purchase probability, but traffic mixes loyal customers and first-time visitors. What is the risk?', 'One rate hides two groups with different responses',
    ['The prior becomes too narrow for the data', 'Visitors stop being classifiable as buyers or non-buyers', 'The likelihood no longer needs the price'],
    'Is p really one number here?', 'Loyal customers may barely react to price while new visitors react a lot. A single p mixes them; the answer depends on the traffic mix.'),
  cq(2, 'After each promotion, sales dip below normal for two weeks. A model treats weekly sales as independent draws. What does the dip reveal?', 'Customers pull purchases into the promo weeks',
    ['The promotions had no effect on sales at all', 'The prior on weekly sales was far too wide', 'Weekly sales should be modeled as continuous'],
    'Does one week’s outcome depend on the previous ones?', 'Stockpiling during the promo lowers demand afterward. Independence fails, and the promo’s net lift is smaller than its in-week lift.'),
], [
  { d: 1, f: () => { const n = pick([500, 800, 1200]), p = pick([.02, .03, .05]);
    return NUM({ q: 'Simulating weekly purchases from a posterior-mean conversion rate. About what does the last line print? Round to 1 decimal.', v: code(`sim <- rbinom(1e5, ${n}, ${p})       # ${n} visitors per week`, 'mean(sim)'), ans: n * p, tol: .3, fa: f1e(n * p),
      h: 'Binomial mean = n × p.', s: [`${n} × ${p}.`], e: `About <b>${f1e(n * p)}</b> purchases a week.` }); } },
  { d: 3, f: () => { const pv = pick([.002, .01]);
    return MC({ q: 'What does this posterior predictive check say?', v: code('# sim_dip: simulated drop in sales the week after a promo, 10,000 draws', 'mean(sim_dip >= observed_dip)', `#> ${pv}`),
      a: 'The model rarely produces dips as large as observed', x: ['The observed dip has a probability of 0.2% each week', 'The promotion should be repeated every week', 'The model’s conversion rate is far too high'],
      h: 'Share of simulated dips at least as large as the real one.', e: 'The model almost never reproduces the real post-promo dip: it misses pull-forward demand.' }); } },
]);
const Y2COMP = [['ε, the product’s price elasticity', 'Parameter'], ['Weekly units sold at each price', 'Data'],
  ['Belief that ε lies between −3 and 0, before the test', 'Prior'], ['Pr(units | price, ε): probability of the sales for a given ε', 'Likelihood'], ['Plausibility of each ε after the test', 'Posterior']];
addCtx(CH2_BELTS, 'blue', [
  { d: 1, f: () => { const [t, a] = pick(Y2COMP);
    return MC({ q: `In a Bayesian demand model, what is this?<br><b>“${t}”</b>`, a, x: shuffle(COMP_CATS.filter(c => c !== a)).slice(0, 3),
      h: 'Observed → data; unobserved → parameter; beliefs about it → prior/posterior; probability of the data → likelihood.', e: `<b>${a}.</b>` }); } },
  { d: 2, f: () => { const n = 20, k = pick([1, 2, 4, 5]), r = dbin(k, n, .1) / dbin(k, n, .2), a = r > 1 ? 'The 10% rate' : 'The 20% rate';
    return MC({ q: `At a new price, ${k} of ${n} visitors bought. Which conversion rate do these data favor, 10% or 20%?`, a, x: [r > 1 ? 'The 20% rate' : 'The 10% rate', 'Both equally', 'Cannot tell from 20 visitors'],
      h: 'The likelihood is highest at the observed share k / n and falls away from it. Which candidate rate does the share point to?', s: [`Observed share: ${k}/${n} = ${pc(k / n)}.`],
      e: `<b>${a}</b>. The observed share ${pc(k / n)} ${k === 2 ? 'matches the 10% rate' : k === 4 ? 'matches the 20% rate' : k === 1 ? 'is below both rates' : 'is above both rates'}, so the likelihood is higher at ${r > 1 ? '10%' : '20%'}: Pr(data | 10%) / Pr(data | 20%) = ${fx(r, 2)}. Twenty visitors already carry evidence; they just do not settle the question.` }); } },
], [
  { d: 1, f: () => { const n = pick([5, 6, 8]), k = rint(1, 3), p = pick([.2, .3]), a = dbin(k, n, p);
    return NUM({ q: 'What does the last line print? Round to 3 decimals.', v: code(`n <- ${n}; k <- ${k}              # quotes sent and accepted`, `round(dbinom(k, n, ${p}), 3)`), ans: +a.toFixed(3), tol: .0006, fa: f3(a),
      h: 'C(n, k) p<sup>k</sup> (1 − p)<sup>n − k</sup>.', s: [`C(${n}, ${k}) = ${choose(n, k)}.`], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { const k = rint(1, 5), r = dbin(k, 20, .1) / dbin(k, 20, .2);
    return NUM({ q: 'What does the last line print? Round to 2 decimals.', v: code(`k <- ${k}                       # purchases in 20 visits`, 'dbinom(k, 20, 0.1) / dbinom(k, 20, 0.2)'), ans: r, tol: .006, fa: f2(r),
      h: 'Coefficients cancel.', s: [`0.5<sup>${k}</sup> × 1.125<sup>${20 - k}</sup>.`], e: `<b>${f2(r)}</b>.` }); } },
]);
addCtx(CH2_BELTS, 'purple', [
  { d: 2, f: () => { const pr = [.3, .4, .3], lik = [rint(1, 3), rint(3, 6), rint(2, 6)].map(v => v / 10), u = pr.map((v, i) => v * lik[i]), s = u.map(v => v / sum(u)), j = rint(0, 2);
    return NUM({ q: `Elasticity is −0.5, −1.5 or −2.5 with prior 0.3, 0.4, 0.3. A price test gives likelihoods ${lik.join(', ')} for the three. Posterior probability of <b>${Y2EPS[j]}</b>? Round to 2 decimals.`, ans: s[j], tol: .006, fa: f2(s[j]),
      h: 'Posterior = prior × likelihood / sum.', s: [`Products: ${u.map(v => fr(v, 3)).join(', ')}.`], e: `<b>${f2(s[j])}</b>.` }); } },
  { d: 3, f: () => { const pr = [.3, .4, .3]; let lik; do { lik = [rint(1, 6), rint(1, 6), rint(1, 6)].map(v => v / 10); } while (!(lik[0] < lik[1] && lik[1] < lik[2]) && !(lik[0] > lik[1] && lik[1] > lik[2]));
    const u = pr.map((v, i) => v * lik[i]), s = u.map(v => v / sum(u)), ev2 = sum(s.map((v, i) => v * y2rev(Y2EPS[i], -10))), up = lik[2] > lik[0], a = up ? 'Above +5%' : 'Below +5%';
    return MC({ q: `Elasticity ε is −0.5, −1.5 or −2.5 with prior 0.3, 0.4, 0.3. Under this prior the expected revenue change of a 10% price cut is +5% (revenue change ≈ (1 + ε) × %ΔP). A price test gives likelihoods ${lik.join(', ')} for the three. After the test, the expected revenue change of the cut is…`,
      a, x: [up ? 'Below +5%' : 'Above +5%', 'Still exactly +5%', 'Exactly +15%'],
      h: 'The test moves plausibility toward the conjectures with the higher likelihood. Is that the elastic end (−2.5) or the inelastic end (−0.5)?', s: ['Revenue change of the cut: −5% at −0.5, +5% at −1.5, +15% at −2.5.'],
      e: `<b>${a}</b>. The likelihoods ${up ? 'rise' : 'fall'} toward the elastic end, so the posterior (${s.map(v => fr(v, 3)).join(', ')}) shifts ${up ? 'toward' : 'away from'} −2.5, where the cut pays most: ${f1e(ev2)}%.` }); } },
], [
  { d: 2, f: () => { const pr = [.3, .4, .3], k = rint(2, 6), ps = [.1, .2, .3], u = ps.map((p, i) => pr[i] * dbin(k, 20, p)), s = u.map(v => v / sum(u)), j = rint(1, 3);
    return NUM({ q: 'Conversion at a new price; prior from past tests. What does the last line print? Round to 2 decimals.', v: code('p <- c(0.1, 0.2, 0.3)', 'prior <- c(0.3, 0.4, 0.3)', `post <- prior * dbinom(${k}, 20, p)     # ${k} purchases in 20 visits`, `round(post[${j}] / sum(post), 2)`), ans: +s[j - 1].toFixed(2), tol: .006, fa: f2(s[j - 1]),
      h: 'Coefficients cancel in the normalization.', s: [`Normalized: ${s.map(v => fr(v, 3)).join(', ')}.`], e: `<b>${f2(s[j - 1])}</b>.` }); } },
  { d: 3, f: () => { const pr = [.3, .4, .3], k = rint(2, 6), ps = [.1, .2, .3], u = ps.map((p, i) => pr[i] * dbin(k, 20, p)), s = u.map(v => v / sum(u)), price = pick([50, 80, 120]), a = price * sum(s.map((v, i) => v * ps[i]));
    return NUM({ q: 'Expected revenue per visitor at the new price. What does the last line print? Round to 1 decimal.', v: code('p <- c(0.1, 0.2, 0.3)', 'prior <- c(0.3, 0.4, 0.3)', `post <- prior * dbinom(${k}, 20, p); post <- post / sum(post)`, `${price} * sum(post * p)                 # price × posterior mean conversion`), ans: a, tol: .06, fa: f1e(a),
      h: 'Posterior mean of conversion, times price.', s: [`post = ${s.map(v => fr(v, 3)).join(', ')}.`, `Mean conversion = ${fr(a / price, 4)}.`], e: `<b>R$ ${f1e(a)}</b> per visitor.` }); } },
]);
addCtx(CH2_BELTS, 'brown', [
  { d: 2, f: () => { const a0 = pick([2, 3, 5]), b0 = pick([40, 60, 80]), n = pick([20, 30, 200, 300]), k = Math.round(n * pick([.15, .2])), w = a0 + b0, dataSide = n > w;
    return MC({ q: `Past tests summarize conversion as Beta(${a0}, ${b0}), worth ${w} visitors of evidence. At a new price, ${k} of ${n} visitors bought. Where does the posterior mean, (a + k) / (a + b + n), land?`,
      a: dataSide ? 'Between the two, closer to the new data' : 'Between the two, closer to the prior mean', x: [dataSide ? 'Between the two, closer to the prior mean' : 'Between the two, closer to the new data', 'Exactly halfway between the two values', 'Above both the prior mean and the data'],
      h: 'The posterior mean is a weighted average: the prior weighs a + b visitors, the data weigh n.', s: [`Prior weight ${w} vs data weight ${n}.`],
      e: `<b>Closer to ${dataSide ? 'the new data' : 'the prior mean'}.</b> Prior mean ${fx(a0 / w, 3)}, data ${fx(k / n, 3)}, posterior ${fx((a0 + k) / (w + n), 3)}: ${dataSide ? `${n} visitors outweigh the prior’s ${w}` : `the prior’s ${w} visitors outweigh the ${n} new ones`}.` }); } },
  cq(3, 'You have 10,000 posterior draws of a product’s elasticity. How do you estimate the probability that a price cut raises revenue?', 'The share of draws below −1',
    ['The mean of the draws, compared with −1', 'The share of draws above −1', 'The most frequent draw, compared with 0'],
    'Revenue rises after a cut when demand is elastic.', 'A cut raises revenue when ε < −1. Counting draws below −1 turns that integral into a proportion.'),
], [
  { d: 1, f: () => { const v = Array.from({ length: 10 }, () => -rint(5, 25) / 10), a = v.filter(x => x < -1).length / 10;
    return NUM({ q: 'Ten posterior draws of a price elasticity. What does the last line print?', v: code(`eps <- c(${v.join(', ')})`, 'mean(eps < -1)'), ans: a, tol: .001, fa: fr(a, 1),
      h: 'Count the draws below −1.', s: [`${a * 10} of 10.`], e: `<b>${fr(a, 1)}</b>: the probability a price cut raises revenue.` }); } },
  { d: 2, f: () => { const da = Array.from({ length: 8 }, () => rint(35, 65) / 1000), db = Array.from({ length: 8 }, () => rint(35, 65) / 1000), w = da.filter((x, i) => db[i] > x).length;
    return NUM({ q: 'Eight paired posterior draws of conversion at prices A and B. What does the last line print?', v: code(`conv_a <- c(${da.join(', ')})`, `conv_b <- c(${db.join(', ')})`, 'mean(conv_b > conv_a)'), ans: w / 8, tol: .001, fa: fr(w / 8, 3),
      h: 'Compare draw by draw.', s: [`${w} of 8 pairs have B > A.`], e: `<b>${fr(w / 8, 3)}</b> ≈ Pr(B converts better than A).` }); } },
]);

// ================= Module 2 · R track rebuilt: complete, write, debug, read (no copy-paste answers) =================
const z2v = v => `c(${v.join(', ')})`;
const z2ways = (b, w, n = 4) => Array.from({ length: n + 1 }, (_, k) => k ** b * (n - k) ** w);
const z2seq = (b, w) => shuffle([...Array(b).fill('B'), ...Array(w).fill('W')]);
const z2words = s => s.map(c => c === 'B' ? 'blue' : 'white').join(', ');
const z2pbinom = (k, n, p) => { let s = 0; for (let i = 0; i <= k; i++) s += dbin(i, n, p); return s; };
// P(p > x) for p ~ Beta(a, b), integer a and b
const z2betaUpper = (x, a, b) => { const m = a + b - 1; let s = 0; for (let j = a; j <= m; j++) s += choose(m, j) * x ** j * (1 - x) ** (m - j); return 1 - s; };
const z2pnorm = (x, m, s) => pnorm5((x - m) / s);
const z2out = x => String(+x.toPrecision(4));
const z2ord = j => `${j}${['st', 'nd', 'rd'][j - 1] || 'th'}`;
const z2norm = v => { const s = sum(v); return v.map(x => x / s); };

// ---------- White · counting ways ----------
const z2rWhite = [
  { d: 1, f: () => { const b = rint(1, 3), w = rint(1, 2), s = z2seq(b, w), j = rint(2, 4), v = z2ways(b, w);
    return NUM({ q: `Bag of 4 marbles; conjectures k = 0, 1, 2, 3, 4 blue. Draws: <b>${z2words(s)}</b>. Complete the code. What does the last line print?`,
      v: code('k <- 0:4', '# TODO: ways <- number of ways each conjecture produces the draws', `ways[${j}]`), ans: v[j - 1],
      h: 'A blue draw can come from k marbles, a white draw from 4 − k. One factor per draw, multiplied.', s: [`ways <- k^____ * (4 - k)^____`, SOL('k <- 0:4', `ways <- k^${b} * (4 - k)^${w}`, `ways[${j}]`)],
      e: `ways = ${z2v(v)}; position ${j} is k = ${j - 1}: <b>${v[j - 1]}</b>.` }); } },
  { d: 1, f: () => { const b = rint(1, 3), w = rint(1, 3), s = z2seq(b, w), j = rint(2, 4), v = z2ways(b, w);
    return NUM({ q: `Draws from a bag of 4: <b>${z2words(s)}</b>. Fill the blank. What does the last line print?`,
      v: code('ways <- sapply(0:4, function(k) ____ )', `ways[${j}]`), ans: v[j - 1],
      h: `Count the blue and white draws first: ${b} and ${w}.`, s: [`The body is k^${b} times something.`, SOL(`ways <- sapply(0:4, function(k) k^${b} * (4 - k)^${w})`, `ways[${j}]`)],
      e: `ways = ${z2v(v)}: <b>${v[j - 1]}</b>.` }); } },
  { d: 1, f: () => { const b = rint(1, 3), w = rint(1, 2), v = z2ways(b, w);
    return NUM({ q: `Write it yourself: bag of 4, conjectures 0:4 blue, data <b>${b} blue and ${w} white</b> draws. Build the vector of ways and print its <b>sum</b>.`, ans: sum(v),
      h: 'Vector of ways first, then sum().', s: ['ways <- (0:4)^b * (4 - 0:4)^w', SOL(`ways <- (0:4)^${b} * (4 - 0:4)^${w}`, 'sum(ways)')], e: `ways = ${z2v(v)}; sum = <b>${sum(v)}</b>.` }); } },
  { d: 2, f: () => { let n, b, w, v, j; do { n = rint(5, 6); b = rint(1, 4); w = rint(1, 3); v = z2ways(b, w, n); j = argmaxUnique(v); } while (j < 0);
    return NUM({ q: `Bag of <b>${n}</b> marbles. Draws: ${b} blue, ${w} white. Complete both lines. The last line prints the number of blue marbles in the best conjecture. What is it?`,
      v: code(`n <- ${n}`, '# TODO: k <- all conjectures', '# TODO: ways <- ways for each conjecture', 'k[which.max(ways)]'), ans: j,
      h: `A bag of ${n} has ${n + 1} conjectures: 0 to ${n} blue.`, s: ['k <- 0:n', SOL(`n <- ${n}`, 'k <- 0:n', `ways <- k^${b} * (n - k)^${w}`, 'k[which.max(ways)]')],
      e: `ways = ${z2v(v)}; the maximum is at k = <b>${j}</b>.` }); } },
  { d: 2, f: () => { const b = rint(0, 2), w = rint(0, 2) || (b ? 0 : 1), v = z2ways(b, w), z = v.filter(x => x === 0).length;
    return NUM({ q: `Write it yourself: bag of 4, conjectures 0:4, data ${b} blue and ${w} white draws. How many conjectures have <b>zero</b> ways?`, ans: z,
      h: 'A conjecture is impossible if it has no marble of a color that was drawn.', s: ['sum(ways == 0)', SOL(`ways <- (0:4)^${b} * (4 - 0:4)^${w}`, 'sum(ways == 0)')], e: `ways = ${z2v(v)}: <b>${z}</b> zero${z === 1 ? '' : 's'}.` }); } },
  { d: 2, f: () => { const n = 6, b = rint(1, 3), w = rint(1, 3), v = z2ways(b, w, n), j = rint(2, 6);
    return NUM({ q: `Bag of <b>6</b> marbles, data ${b} blue and ${w} white. What is the number of ways for the conjecture with <b>${j - 1}</b> blue marbles?`,
      v: code('k <- 0:6', '# TODO: ways'), ans: v[j - 1],
      h: 'Same formula, with 6 instead of 4.', s: ['ways <- k^b * (6 - k)^w', SOL('k <- 0:6', `ways <- k^${b} * (6 - k)^${w}`, `ways[k == ${j - 1}]`)], e: `${j - 1}^${b} × ${7 - j}^${w} = <b>${v[j - 1]}</b>.` }); } },
  { d: 3, f: () => { const b = rint(1, 3), w = rint(1, 2), v = z2ways(b, w), wrong = [1, 2, 3, 4].map(k => k ** b * (4 - k) ** w)[2];
    return NUM({ q: '<code>ways[3]</code> should be the ways for the conjecture with <b>2</b> blue marbles, but the code below prints something else. What should it print?',
      v: code(`ways <- sapply(1:4, function(k) k^${b} * (4 - k)^${w})`, 'ways[3]', `#> [1] ${wrong}`), ans: v[2],
      h: 'Which conjecture does position 3 correspond to when the sequence starts at 1?', s: ['The conjectures start at 0 blue.', SOL(`ways <- sapply(0:4, function(k) k^${b} * (4 - k)^${w})`, 'ways[3]')], e: `With 0:4, position 3 is k = 2: 2^${b} × 2^${w} = <b>${v[2]}</b>.` }); } },
  { d: 3, f: () => { let b, w; do { b = rint(1, 3); w = rint(1, 3); } while (b === w); const k = 1, wrong = k ** w * (4 - k) ** b, right = k ** b * (4 - k) ** w;
    return NUM({ q: `Data: ${b} blue and ${w} white draws. The code should give the ways for the conjecture with 1 blue marble. It has a bug. What is the correct value?`,
      v: code('k <- 1', `k^${w} * (4 - k)^${b}`, `#> [1] ${wrong}`), ans: right,
      h: 'Which exponent goes with the blue count?', s: ['Blue draws power k; white draws power 4 − k.', SOL('k <- 1', `k^${b} * (4 - k)^${w}`)], e: `1^${b} × 3^${w} = <b>${right}</b>.` }); } },
  { d: 3, f: () => { const b = rint(1, 3), w = rint(1, 3), v = z2ways(b, w);
    return NUM({ q: 'Someone printed the ways for conjectures 0:4 (bag of 4) but forgot to say what was drawn. How many <b>white</b> draws were there?',
      v: code('ways', `#> [1] ${v.join(' ')}`), ans: w,
      h: 'Look at the conjecture with 1 blue marble: its ways are 1^b × 3^w.', s: [`ways[2] = ${v[1]} = 3^w.`, SOL(`log(${v[1]}, base = 3)`)], e: `${v[1]} = 3^${w}, so <b>${w}</b> white draws (and ${b} blue).` }); } },
  { d: 2, f: () => RMC({ q: '<code>n</code> is the bag size, <code>k</code> the conjectures and <code>x</code> a character vector of draws ("B" or "W"). Which line counts the ways?',
      a: 'k^sum(x == "B") * (n - k)^sum(x == "W")', x: ['k^sum(x == "W") * (n - k)^sum(x == "B")', 'k^length(x) * (n - k)^sum(x == "W")', 'sum(x == "B") * k + sum(x == "W") * (n - k)'],
      h: 'Count each color, then use the counts as exponents.', e: 'Blue counts are the exponent of k, white counts the exponent of n − k. Adding instead of multiplying breaks the counting of paths.' }) },
];

// ---------- Yellow · combining information and plausibility ----------
const z2rYellow = [
  { d: 1, f: () => { const pr = [0, rint(1, 4), rint(1, 4), rint(1, 4), 0], wv = [0, rint(1, 9), rint(1, 9), rint(1, 9), 0], j = rint(2, 4);
    return NUM({ q: 'Prior counts and new ways for conjectures 0:4. Complete the code. What does the last line print?', v: code(`prior <- ${z2v(pr)}`, `ways  <- ${z2v(wv)}`, '# TODO: new <- combined counts', `new[${j}]`), ans: pr[j - 1] * wv[j - 1],
      h: 'Independent sources of information multiply.', s: ['new <- prior ____ ways', SOL(`prior <- ${z2v(pr)}`, `ways  <- ${z2v(wv)}`, 'new <- prior * ways', `new[${j}]`)], e: `${pr[j - 1]} × ${wv[j - 1]} = <b>${pr[j - 1] * wv[j - 1]}</b>.` }); } },
  { d: 1, f: () => { const v = [0, rint(1, 6), rint(2, 9), rint(1, 9), 0], j = rint(2, 4), a = v[j - 1] / sum(v);
    return NUM({ q: 'Complete the code. What does the last line print? Round to 2 decimals.', v: code(`ways <- ${z2v(v)}`, '# TODO: plaus <- plausibility of each conjecture', `round(plaus[${j}], 2)`), ans: a, tol: .006, fa: f2(a),
      h: 'Plausibilities must add up to 1.', s: ['plaus <- ways / ____', SOL(`ways <- ${z2v(v)}`, 'plaus <- ways / sum(ways)', `round(plaus[${j}], 2)`)], e: `${v[j - 1]} / ${sum(v)} = <b>${f2(a)}</b>.` }); } },
  { d: 1, f: () => { const v = [0, rint(1, 6), rint(2, 9), rint(1, 9), 0], j = rint(2, 4), a = v[j - 1] / sum(v);
    return NUM({ q: `Write it yourself: the ways for conjectures 0:4 are ${v.join(', ')}. What is the plausibility of the conjecture with <b>${j - 1}</b> blue? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Normalize the whole vector.', s: ['ways / sum(ways)', SOL(`ways <- ${z2v(v)}`, `round((ways / sum(ways))[${j}], 2)`)], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const F = [0, rint(1, 4), rint(1, 4), rint(1, 4), 0], b = rint(1, 2), w = rint(1, 2), v = z2ways(b, w), x = F.map((f, i) => f * v[i]), j = rint(2, 4), a = x[j - 1] / sum(x);
    return NUM({ q: `Factory counts are the prior. Draws: ${b} blue, ${w} white. Complete both lines. Round to 2 decimals.`, v: code(`prior <- ${z2v(F)}`, `ways  <- (0:4)^${b} * (4 - 0:4)^${w}`, '# TODO: combine', '# TODO: normalize into post', `round(post[${j}], 2)`), ans: a, tol: .006, fa: f2(a),
      h: 'Multiply first, normalize second.', s: ['post <- prior * ways; post <- post / sum(post)', SOL(`prior <- ${z2v(F)}`, `ways  <- (0:4)^${b} * (4 - 0:4)^${w}`, 'post <- prior * ways', 'post <- post / sum(post)', `round(post[${j}], 2)`)],
      e: `prior × ways = ${z2v(x)}; ${x[j - 1]} / ${sum(x)} = <b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const r = [3, 2, 1], s = z2seq(2, 1), v = z2ways(2, 1), x = [0, r[0] * v[1], r[1] * v[2], r[2] * v[3], 0], a = x[2] / sum(x);
    return NUM({ q: `Write it yourself: a factory makes bags with 1, 2 and 3 blue marbles (of 4) in the ratio 3 : 2 : 1, and never bags with 0 or 4. You draw <b>${z2words(s)}</b>. What is the plausibility that your bag has 2 blue? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Prior counts c(0, 3, 2, 1, 0) times the ways for the draws.', s: ['prior <- c(0, 3, 2, 1, 0); ways <- (0:4)^2 * (4 - 0:4)', SOL('prior <- c(0, 3, 2, 1, 0)', 'ways <- (0:4)^2 * (4 - 0:4)', 'post <- prior * ways', 'round(post[3] / sum(post), 2)')], e: `prior × ways = ${z2v(x)}: <b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const b1 = rint(1, 2), w1 = rint(1, 2), b2 = rint(0, 2), w2 = rint(0, 1) || (b2 ? 0 : 1), x = z2ways(b1 + b2, w1 + w2), j = rint(2, 4), a = x[j - 1] / sum(x);
    return NUM({ q: `Write it yourself: first batch of draws: ${b1} blue, ${w1} white. Second batch: ${b2} blue, ${w2} white. Using both batches, what is the plausibility of the conjecture with ${j - 1} blue (bag of 4)? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'The ways after batch 1 are the prior counts for batch 2, so the exponents add up.', s: [`ways <- (0:4)^${b1 + b2} * (4 - 0:4)^${w1 + w2}`, SOL(`w1 <- (0:4)^${b1} * (4 - 0:4)^${w1}`, `w2 <- (0:4)^${b2} * (4 - 0:4)^${w2}`, 'post <- w1 * w2', `round(post[${j}] / sum(post), 2)`)], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const s = z2seq(rint(1, 3), rint(1, 2)), b = s.filter(c => c === 'B').length, w = s.length - b, v = z2ways(b, w), j = rint(2, 4), a = v[j - 1] / sum(v);
    return NUM({ q: 'Complete the code. Round to 2 decimals.', v: code(`x <- ${z2v(s.map(c => `"${c}"`))}`, 'k <- 0:4', '# TODO: ways, using sum(x == "B") and sum(x == "W")', '# TODO: plaus', `round(plaus[${j}], 2)`), ans: a, tol: .006, fa: f2(a),
      h: 'Turn the draws into two counts, then the usual formula.', s: ['ways <- k^sum(x == "B") * (4 - k)^sum(x == "W")', SOL(`x <- ${z2v(s.map(c => `"${c}"`))}`, 'k <- 0:4', 'ways <- k^sum(x == "B") * (4 - k)^sum(x == "W")', 'plaus <- ways / sum(ways)', `round(plaus[${j}], 2)`)], e: `<b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const F = [0, rint(1, 4), rint(1, 4), rint(1, 4), 0], v = [0, rint(1, 6), rint(2, 9), rint(1, 9), 0], j = rint(2, 4), pl = v.map(x => x / sum(v)), wrong = F[j - 1] * pl[j - 1], x = F.map((f, i) => f * v[i]), a = x[j - 1] / sum(x);
    if (Math.abs(wrong - a) < .01) return z2rYellow[0].f();
    return NUM({ q: 'This code should give the posterior plausibility of a conjecture after combining the prior counts with the ways. What should it print? Round to 2 decimals.', v: code(`prior <- ${z2v(F)}`, `ways  <- ${z2v(v)}`, 'plaus <- ways / sum(ways)', 'post  <- prior * plaus', `round(post[${j}], 2)`, `#> [1] ${z2out(+wrong.toFixed(2))}`), ans: a, tol: .006, fa: f2(a),
      h: 'Does post add up to 1?', s: ['Normalize after multiplying by the prior.', SOL(`prior <- ${z2v(F)}`, `ways  <- ${z2v(v)}`, 'post <- prior * ways', 'post <- post / sum(post)', `round(post[${j}], 2)`)], e: `prior × ways = ${z2v(x)}; ${x[j - 1]} / ${sum(x)} = <b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const F = [0, rint(1, 4), rint(1, 4), rint(1, 4), 0], v = [0, rint(1, 6), rint(2, 9), rint(1, 9), 0], j = rint(2, 4), add = F.map((f, i) => f + v[i]), wrong = add[j - 1] / sum(add), x = F.map((f, i) => f * v[i]), a = x[j - 1] / sum(x);
    if (Math.abs(wrong - a) < .01) return z2rYellow[1].f();
    return NUM({ q: 'The prior counts and the new ways should be combined. This code runs, but the logic is wrong. What is the correct plausibility? Round to 2 decimals.', v: code(`prior <- ${z2v(F)}`, `ways  <- ${z2v(v)}`, 'post <- prior + ways', `round(post[${j}] / sum(post), 2)`, `#> [1] ${z2out(+wrong.toFixed(2))}`), ans: a, tol: .006, fa: f2(a),
      h: 'Counts of paths from independent sources…', s: ['…multiply, they do not add.', SOL(`prior <- ${z2v(F)}`, `ways  <- ${z2v(v)}`, 'post <- prior * ways', `round(post[${j}] / sum(post), 2)`)], e: `<b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const v = [0, rint(1, 6), rint(2, 9), rint(1, 9), 0], p = v.map(x => x / sum(v)).map(x => +x.toFixed(2)), u = p.map((x, i) => x * i), a = u[3] / sum(u);
    return NUM({ q: 'Plausibilities for conjectures 0:4 are printed below. Then one more <b>blue</b> marble is drawn. What is the new plausibility of the conjecture with 3 blue? Round to 2 decimals.', v: code('round(plaus, 2)', `#> [1] ${p.map(x => x.toFixed(2)).join(' ')}`), ans: a, tol: .006, fa: f2(a),
      h: 'The old plausibilities act as the prior; a blue draw has k ways.', s: ['new <- plaus * 0:4, then normalize', SOL(`plaus <- ${z2v(p)}`, 'new <- plaus * 0:4', 'round(new[4] / sum(new), 2)')], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const pl = [rint(1, 5), rint(1, 5), rint(1, 5)], s = pl.map(x => x / sum(pl)), a = s[1] + s[2];
    return NUM({ q: 'A product’s price elasticity is −0.5, −1.5 or −2.5. Complete the code. The last line is the plausibility that demand is elastic. Round to 2 decimals.', v: code('eps  <- c(-0.5, -1.5, -2.5)', `counts <- ${z2v(pl)}            # from past price tests`, '# TODO: post <- plausibilities', '# TODO: print the plausibility that eps < -1'), ans: a, tol: .006, fa: f2(a),
      h: 'Normalize, then add the plausibilities that satisfy the condition.', s: ['sum(post[eps < -1])', SOL('eps  <- c(-0.5, -1.5, -2.5)', `counts <- ${z2v(pl)}`, 'post <- counts / sum(counts)', 'round(sum(post[eps < -1]), 2)')], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const pl = [rint(1, 4), rint(2, 6), rint(2, 6)], o = pick([2.2, 2.5, 3.0, 3.5]), ps = [.25, .5, .75], a = sum(pl.filter((_, i) => ps[i] > 1 / o)) / sum(pl);
    return NUM({ q: `Write it yourself: a team’s win probability is 0.25, 0.5 or 0.75 with counts ${pl.join(', ')}. The bookmaker offers decimal odds of ${o}. What is the plausibility that the win probability is above the implied probability 1/odds? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Implied probability = 1 / odds. Keep the conjectures above it.', s: [`1 / ${o} = ${fr(1 / o, 3)}`, SOL('p <- c(0.25, 0.5, 0.75)', `post <- ${z2v(pl)}; post <- post / sum(post)`, `round(sum(post[p > 1 / ${o}]), 2)`)], e: `<b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const pl = [rint(1, 4), rint(1, 4), rint(1, 4)], s = pl.map(x => x / sum(pl)), eps = [-.5, -1.5, -2.5], a = sum(s.map((v, i) => v * (1 + eps[i]) * -10));
    return NUM({ q: `Write it yourself: elasticity −0.5, −1.5 or −2.5 with counts ${pl.join(', ')}. Revenue change ≈ (1 + ε) × %ΔP. What is the expected revenue change (in %) of a 10% price <b>cut</b>? Round to 1 decimal.`, ans: a, tol: .06, fa: f1e(a),
      h: 'Plausibilities first, then a weighted average of (1 + ε) × (−10). ε = elasticity, %ΔP = −10.', s: ['sum(post * (1 + eps) * -10)', SOL('eps <- c(-0.5, -1.5, -2.5)', `post <- ${z2v(pl)}; post <- post / sum(post)`, 'round(sum(post * (1 + eps) * -10), 1)')], e: `<b>${f1e(a)}%</b>.` }); } },
  { d: 1, f: () => { const pr = [0, 3, 2, 1, 0], j = rint(2, 4), v = z2ways(1, 0), a = pr[j - 1] * v[j - 1];
    return NUM({ q: `Prior counts c(0, 3, 2, 1, 0). One <b>blue</b> marble is drawn. Write the update yourself: what is the new count for the conjecture with ${j - 1} blue?`, ans: a,
      h: 'A blue draw has k ways under conjecture k.', s: ['prior * 0:4', SOL('prior <- c(0, 3, 2, 1, 0)', `(prior * 0:4)[${j}]`)], e: `${pr[j - 1]} × ${j - 1} = <b>${a}</b>.` }); } },
  { d: 2, f: () => RMC({ q: '<code>prior</code> holds 5 counts and <code>ways</code> the ways for new data. Which pair of lines gives normalized plausibilities?',
      a: 'w <- prior * ways; w / sum(w)', x: ['w <- prior * ways; w / sum(ways)', 'w <- prior + ways; w / sum(w)', 'w <- prior * ways; w / sum(prior)'],
      h: 'Combine first; normalize by the total of what you combined.', e: 'Multiply the counts, then divide by the sum of the products. Dividing by sum(ways) or sum(prior) does not give a vector that adds to 1.' }) },
];

// ---------- Orange · Bayesian updating ----------
const z2rOrange = [
  { d: 1, f: () => { const j = rint(1, 3), a = G3[j - 1] / 1.5;
    return NUM({ q: 'One toss, it is <b>W</b>. Complete the update. What does the last line print? Round to 2 decimals.', v: code('p_grid <- c(0.25, 0.5, 0.75)', 'prior <- c(1, 1, 1)                # flat prior', '# TODO: post <- prior updated for one W', 'post <- post / sum(post)', `round(post[${j}], 2)`), ans: a, tol: .006, fa: f2(a),
      h: 'The likelihood of W at each p is p itself.', s: ['post <- prior * ____', SOL('p_grid <- c(0.25, 0.5, 0.75)', 'prior <- c(1, 1, 1)', 'post <- prior * p_grid', 'post <- post / sum(post)', `round(post[${j}], 2)`)], e: `${G3[j - 1]} / 1.5 = <b>${f2(a)}</b>.` }); } },
  { d: 1, f: () => { const j = rint(1, 3), u = G3.map(p => p * (1 - p)), a = u[j - 1] / sum(u);
    return NUM({ q: 'After one W, the next toss is <b>L</b>. Complete the update. Round to 2 decimals.', v: code('p_grid <- c(0.25, 0.5, 0.75)', 'post <- p_grid                     # after one W (unnormalized)', '# TODO: update post for one L', 'post <- post / sum(post)', `round(post[${j}], 2)`), ans: a, tol: .006, fa: f2(a),
      h: 'The likelihood of L is 1 − p.', s: ['post <- post * (____)', SOL('p_grid <- c(0.25, 0.5, 0.75)', 'post <- p_grid', 'post <- post * (1 - p_grid)', 'post <- post / sum(post)', `round(post[${j}], 2)`)], e: `p(1 − p) = ${z2v(u.map(v => fr(v, 4)))}; <b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const x = randTosses(rint(3, 5)), j = rint(1, 3), u = G3.map(p => x.reduce((m, t) => m * (t === 'W' ? p : 1 - p), 1)), a = u[j - 1] / sum(u);
    return NUM({ q: 'Complete the loop body. Round to 2 decimals.', v: code(`x <- ${z2v(x.map(c => `"${c}"`))}`, 'p_grid <- c(0.25, 0.5, 0.75)', 'post <- rep(1, 3)', 'for (toss in x) {', '  # TODO: update post for this toss', '}', 'post <- post / sum(post)', `round(post[${j}], 2)`), ans: a, tol: .006, fa: f2(a),
      h: 'Multiply by p for W and by 1 − p for L. Careful: ifelse() with a single TRUE/FALSE returns a single number.', s: ['post <- post * (if (toss == "W") ____ else ____)', SOL(`x <- ${z2v(x.map(c => `"${c}"`))}`, 'p_grid <- c(0.25, 0.5, 0.75)', 'post <- rep(1, 3)', 'for (toss in x) post <- post * (if (toss == "W") p_grid else 1 - p_grid)', 'post <- post / sum(post)', `round(post[${j}], 2)`)], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const x = randTosses(10), w = nW(x);
    return NUM({ q: `Write it yourself: grid p = 0, 0.1, …, 1, flat prior, tosses <b>${x.join(' ')}</b>. Which grid value has the highest posterior?`, ans: w / 10, tol: .001, fa: fr(w / 10, 1),
      h: 'Build the grid, the likelihood with dbinom, then which.max.', s: ['p <- seq(0, 1, by = 0.1); post <- dbinom(W, 10, p)', SOL('p <- seq(0, 1, by = 0.1)', `post <- dbinom(${w}, 10, p)`, 'p[which.max(post)]')], e: `${w} W in 10: the peak is at <b>${fr(w / 10, 1)}</b>.` }); } },
  { d: 2, f: () => { const k1 = rint(1, 9), k2 = rint(1, 9);
    return NUM({ q: `Write it yourself: a price test runs two days with 10 visitors each. Day 1: ${k1} purchases. Day 2: ${k2}. Update a flat prior on the grid seq(0, 1, by = 0.05) day by day. Where is the posterior peak?`, ans: (k1 + k2) / 20, tol: .001, fa: fr((k1 + k2) / 20, 2),
      h: 'Multiply the two daily likelihoods.', s: ['post <- dbinom(k1, 10, p) * dbinom(k2, 10, p)', SOL('p <- seq(0, 1, by = 0.05)', `post <- dbinom(${k1}, 10, p) * dbinom(${k2}, 10, p)`, 'p[which.max(post)]')], e: `Same as pooling: (${k1} + ${k2}) / 20 = <b>${fr((k1 + k2) / 20, 2)}</b>.` }); } },
  { d: 3, f: () => { const x = randTosses(4), j = rint(1, 3), last = x[3], wr = G3.map(p => last === 'W' ? p : 1 - p), wrong = wr[j - 1] / sum(wr), u = G3.map(p => x.reduce((m, t) => m * (t === 'W' ? p : 1 - p), 1)), a = u[j - 1] / sum(u);
    if (Math.abs(wrong - a) < .01) return z2rOrange[2].f();
    return NUM({ q: 'This loop should update the posterior toss by toss, but the result only reflects the last toss. What should the last line print? Round to 2 decimals.', v: code(`x <- ${z2v(x.map(c => `"${c}"`))}`, 'p_grid <- c(0.25, 0.5, 0.75)', 'post <- rep(1, 3)', 'for (toss in x) post <- if (toss == "W") p_grid else 1 - p_grid', 'post <- post / sum(post)', `round(post[${j}], 2)`, `#> [1] ${wrong.toFixed(2)}`), ans: a, tol: .006, fa: f2(a),
      h: 'Each step must keep what the previous steps learned.', s: ['post <- post * (if (...) ... else ...)', SOL(`x <- ${z2v(x.map(c => `"${c}"`))}`, 'p_grid <- c(0.25, 0.5, 0.75)', 'post <- rep(1, 3)', 'for (toss in x) post <- post * (if (toss == "W") p_grid else 1 - p_grid)', 'post <- post / sum(post)', `round(post[${j}], 2)`)], e: `<b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const W = rint(1, 3), L = rint(1, 3), u = G3.map(p => p ** W * (1 - p) ** L), j = rint(1, 3), wrong = u[j - 1] / Math.max(...u), a = u[j - 1] / sum(u);
    if (Math.abs(wrong - a) < .01) return z2rOrange[0].f();
    return NUM({ q: `After ${W} W and ${L} L, this code should give a posterior probability on the grid. What should it print? Round to 2 decimals.`, v: code('p_grid <- c(0.25, 0.5, 0.75)', `post <- p_grid^${W} * (1 - p_grid)^${L}`, 'post <- post / max(post)', `round(post[${j}], 2)`, `#> [1] ${wrong.toFixed(2)}`), ans: a, tol: .006, fa: f2(a),
      h: 'A probability distribution must add up to 1.', s: ['Divide by sum(post).', SOL('p_grid <- c(0.25, 0.5, 0.75)', `post <- p_grid^${W} * (1 - p_grid)^${L}`, 'post <- post / sum(post)', `round(post[${j}], 2)`)], e: `<b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const pr = z2norm([rint(1, 5), rint(1, 5), rint(1, 5)]).map(x => +x.toFixed(2)), u = pr.map((v, i) => v * G3[i]), a = u[2] / sum(u);
    return NUM({ q: 'The current posterior on the grid c(0.25, 0.5, 0.75) is printed below. The next toss is <b>W</b>. What is the new posterior probability of p = 0.75? Round to 2 decimals.', v: code('round(post, 2)', `#> [1] ${pr.map(x => x.toFixed(2)).join(' ')}`), ans: a, tol: .006, fa: f2(a),
      h: 'Today’s posterior is tomorrow’s prior.', s: ['post * p_grid, then normalize', SOL(`post <- ${z2v(pr)}`, 'p_grid <- c(0.25, 0.5, 0.75)', 'new <- post * p_grid', 'round(new[3] / sum(new), 2)')], e: `<b>${f2(a)}</b>.` }); } },
];

// ---------- Green · evaluating the model (data checks and simulation) ----------
const z2rGreen = [
  { d: 1, f: () => { const x = randTosses(rint(6, 10)), a = nW(x) / x.length;
    return NUM({ q: 'Complete the code: the last line prints the observed share of W. Round to 2 decimals.', v: code(`x <- ${z2v(x.map(c => `"${c}"`))}`, '# TODO: share of W, rounded to 2 decimals'), ans: a, tol: .006, fa: f2(a),
      h: 'A TRUE/FALSE vector averages to the share of TRUEs.', s: ['mean(x == ____)', SOL(`x <- ${z2v(x.map(c => `"${c}"`))}`, 'round(mean(x == "W"), 2)')], e: `${nW(x)} / ${x.length} = <b>${f2(a)}</b>.` }); } },
  { d: 1, f: () => { const ppl = ['Ana', 'Bruno', 'Carla', 'Diego'], ws = ppl.map(() => rint(14, 19)), odd = rint(0, 3); ws[odd] = rint(5, 9); const j = rint(0, 3);
    return NUM({ q: `Each person tossed 25 times. From the output below, what is ${ppl[j]}’s share of W? Round to 2 decimals.`, v: code('tapply(d$result == "W", d$person, sum)', `#> ${ppl.join('  ')}`, `#> ${ws.map((v, i) => String(v).padStart(ppl[i].length)).join('  ')}`), ans: ws[j] / 25, tol: .006, fa: f2(ws[j] / 25),
      h: 'Divide the count by 25.', s: [`${ws[j]} / 25.`], e: `<b>${f2(ws[j] / 25)}</b>. ${ppl[odd]} stands out: check how the data were collected before trusting one common p.` }); } },
  { d: 2, f: () => { const n = 6, a1 = Array.from({ length: n }, () => rint(0, 1)), b1 = Array.from({ length: n }, () => rint(0, 1)), kb = b1.filter(x => x).length;
    const res = [...a1, ...b1].map(v => v ? '"W"' : '"L"');
    return NUM({ q: 'Complete the code: the last line prints how many W Bruno recorded.', v: code(`d <- data.frame(person = rep(c("Ana", "Bruno"), each = ${n}),`, `                result = c(${res.join(', ')}))`, '# TODO: counts <- number of W per person', 'counts["Bruno"]'), ans: kb,
      h: 'Split a TRUE/FALSE vector by person and add up each piece.', s: ['counts <- tapply(d$result == "W", d$person, ____)', SOL(`d <- data.frame(person = rep(c("Ana", "Bruno"), each = ${n}),`, `                result = c(${res.join(', ')}))`, 'counts <- tapply(d$result == "W", d$person, sum)', 'counts["Bruno"]')], e: `Bruno’s six tosses contain <b>${kb}</b> W.` }); } },
  { d: 2, f: () => { const n = pick([38, 82, 162]), p = pick([.45, .5, .55, .6]);
    return NUM({ q: `Write it yourself: simulate 100,000 seasons of ${n} games for a team that wins each game with probability ${p}, and print the mean number of wins. Round to 1 decimal.`, ans: n * p, tol: .3, fa: f1e(n * p),
      h: 'One binomial draw per season.', s: ['rbinom(number of seasons, games per season, p)', SOL(`sim <- rbinom(1e5, ${n}, ${p})`, 'round(mean(sim), 1)')], e: `About n × p = <b>${f1e(n * p)}</b>.` }); } },
  { d: 2, f: () => { const k = rint(6, 8), a = 1 - z2pbinom(k - 1, 9, .5);
    return NUM({ q: `Write it yourself: with p = 0.5, what share of simulated experiments of 9 tosses have <b>at least ${k}</b> W? Use 100,000 simulations. Round to 2 decimals.`, ans: a, tol: .01, fa: f2(a),
      h: 'Simulate counts with rbinom, then the share satisfying the condition.', s: [`mean(sim >= ${k})`, SOL('sim <- rbinom(1e5, 9, 0.5)', `round(mean(sim >= ${k}), 2)`)], e: `Exact value 1 − pbinom(${k - 1}, 9, 0.5) = <b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const k = rint(6, 8), wrong = 1 - z2pbinom(k, 9, .5), a = 1 - z2pbinom(k - 1, 9, .5);
    return NUM({ q: `The goal is the share of experiments with <b>at least ${k}</b> W. The code has a bug. What should it print? Round to 2 decimals.`, v: code('sim <- rbinom(1e5, 9, 0.5)', `round(mean(sim > ${k}), 2)`, `#> [1] ${wrong.toFixed(2)}`), ans: a, tol: .01, fa: f2(a),
      h: '“At least” includes the boundary.', s: [`mean(sim >= ${k})`, SOL('sim <- rbinom(1e5, 9, 0.5)', `round(mean(sim >= ${k}), 2)`)], e: `≈ <b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const pv = pick([.002, .004, .01]);
    return MC({ q: 'You simulated 10,000 seasons from the fitted model and recorded the longest losing streak in each. The real team had a 9-game streak. What does the output say?', v: code('mean(sim_streak >= 9)', `#> [1] ${pv}`),
      a: 'The model rarely reproduces a streak that long', x: ['The team loses 9 in a row in 0.4% of its games', 'The model’s win probability is far too high', 'The simulation needs many more seasons'],
      h: 'It is the share of simulated seasons with a streak at least that long.', e: 'Real data show a feature the model almost never produces. Games are probably not independent (form, injuries): a posterior predictive check failing.' }); } },
  { d: 2, f: () => { const n = pick([20, 40]), p = pick([.1, .15, .2]), k = Math.round(n * p) + rint(1, 3), a = 1 - z2pbinom(k - 1, n, p);
    return NUM({ q: `A product page gets ${n} visitors a week and converts at ${p}. Complete the code. Round to 2 decimals.`, v: code(`sim <- rbinom(1e5, ${n}, ${p})       # weekly purchases`, `# TODO: probability of at least ${k} purchases in a week, rounded to 2 decimals`), ans: a, tol: .01, fa: f2(a),
      h: 'Share of simulated weeks meeting the condition.', s: [`mean(sim >= ${k})`, SOL(`sim <- rbinom(1e5, ${n}, ${p})`, `round(mean(sim >= ${k}), 2)`)], e: `≈ <b>${f2(a)}</b>.` }); } },
  { d: 1, f: () => RMC({ q: 'One person’s share of W is far below the others. Before fitting any model, which line is the best large-world check of the raw data?',
      a: 'table(d$person, d$result)', x: ['tapply(d$result, d$person, length)', 'mean(d$result == "W")', 'seq(0, 1, length.out = 100)'],
      h: 'You want the raw data split by who collected it.', e: 'A person × result table shows how each person recorded the tosses. Counting rows per person or pooling the share assumes the data are fine.' }) },
  { d: 2, f: () => RMC({ q: '<code>samples</code> holds 10,000 posterior draws of p. Which line simulates posterior predictive counts of W in 9 tosses?',
      a: 'rbinom(1e4, size = 9, prob = samples)', x: ['rbinom(1e4, size = 9, prob = mean(samples))', 'rbinom(9, size = 1e4, prob = samples)', 'dbinom(1e4, size = 9, prob = samples)'],
      h: 'Each simulated count should use its own draw of p.', e: 'Passing the whole vector of draws mixes parameter uncertainty into the predictions. Using mean(samples) ignores that uncertainty and gives intervals that are too narrow.' }) },
  { d: 3, f: () => { const k = rint(4, 7), a = z2pbinom(k, 20, .5);
    return NUM({ q: `Write it yourself: Ana got 14 W and Bruno ${k} W in 20 tosses each. If both share one p = 0.5, what is the probability that a person gets ${k} or fewer W in 20 tosses? Round to 3 decimals.`, ans: a, tol: .0015, fa: f3(a),
      h: 'Cumulative binomial probability.', s: [`pbinom(${k}, 20, 0.5)`, SOL(`round(pbinom(${k}, 20, 0.5), 3)`)], e: `<b>${f3(a)}</b>. ${a < .05 ? 'Unlikely under one common p: check Bruno’s data.' : 'Not unusual under one common p.'}` }); } },
];

// ---------- Blue · likelihood ----------
const z2rBlue = [
  { d: 1, f: () => { let N, W, p, a; do { N = rint(3, 8); W = rint(0, N); p = pick([.3, .4, .5, .6, .7]); a = dbin(W, N, p); } while (a < .02);
    return NUM({ q: 'Complete the code. Round to 3 decimals.', v: code(`W <- ${W}; N <- ${N}; p <- ${p}`, '# TODO: probability of exactly W waters in N tosses, rounded to 3 decimals'), ans: a, tol: .0015, fa: f3(a),
      h: 'd = density = exact probability of a count.', s: ['dbinom(____, size = ____, prob = ____)', SOL(`W <- ${W}; N <- ${N}; p <- ${p}`, 'round(dbinom(W, size = N, prob = p), 3)')], e: `<b>${f3(a)}</b>.` }); } },
  { d: 1, f: () => { let n, k, p, a; do { n = rint(5, 12); k = rint(0, 4); p = pick([.1, .2, .3]); a = dbin(k, n, p); } while (a < .02);
    return NUM({ q: `Write it yourself: ${n} visitors see a new price and each buys with probability ${p}. What is the probability that exactly ${k} buy? Round to 3 decimals.`, ans: a, tol: .0015, fa: f3(a),
      h: 'Visitors are the trials; purchases are the successes.', s: ['dbinom(k, n, p)', SOL(`round(dbinom(${k}, ${n}, ${p}), 3)`)], e: `<b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => { const W = rint(1, 9);
    return NUM({ q: `${W} W in 10 tosses. Complete the code. The last line prints the grid value with the highest likelihood.`, v: code('p_grid <- seq(0, 1, by = 0.1)', `# TODO: lik <- likelihood of ${W} W in 10 tosses at each p`, 'p_grid[which.max(lik)]'), ans: W / 10, tol: .001, fa: fr(W / 10, 1),
      h: 'dbinom accepts a vector of probabilities.', s: [`lik <- dbinom(${W}, size = 10, prob = ____)`, SOL('p_grid <- seq(0, 1, by = 0.1)', `lik <- dbinom(${W}, size = 10, prob = p_grid)`, 'p_grid[which.max(lik)]')], e: `The likelihood peaks at W/N = <b>${fr(W / 10, 1)}</b>.` }); } },
  { d: 2, f: () => { const k = rint(6, 9), r = dbin(k, 10, .7) / dbin(k, 10, .5);
    return NUM({ q: `Write it yourself: a striker scored ${k} of 10 penalties. How many times more likely are these data if his conversion rate is 0.7 rather than 0.5? Round to 2 decimals.`, ans: r, tol: .006, fa: f2(r),
      h: 'Ratio of two likelihoods.', s: [`dbinom(${k}, 10, 0.7) / dbinom(${k}, 10, 0.5)`, SOL(`round(dbinom(${k}, 10, 0.7) / dbinom(${k}, 10, 0.5), 2)`)], e: `<b>${f2(r)}</b>.` }); } },
  { d: 2, f: () => { const N = rint(5, 10), W = rint(2, N - 2);
    return NUM({ q: `Complete the code: the last line prints the number of different orders in which ${W} W can appear in ${N} tosses.`, v: code(`N <- ${N}; W <- ${W}`, '# TODO: number of orders'), ans: choose(N, W),
      h: 'It is the binomial coefficient.', s: ['choose(____, ____)', SOL(`N <- ${N}; W <- ${W}`, 'choose(N, W)')], e: `C(${N}, ${W}) = <b>${choose(N, W)}</b>.` }); } },
  { d: 3, f: () => { let N, W, p, a, wrong; do { N = rint(5, 9); W = rint(1, N - 1); p = pick([.4, .5, .6]); a = dbin(W, N, p); wrong = z2pbinom(W, N, p); } while (a < .03);
    return NUM({ q: `The goal: the probability of <b>exactly</b> ${W} W in ${N} tosses with p = ${p}. The code runs but answers a different question. What should it print? Round to 3 decimals.`, v: code(`round(pbinom(${W}, size = ${N}, prob = ${p}), 3)`, `#> [1] ${wrong.toFixed(3)}`), ans: a, tol: .0015, fa: f3(a),
      h: 'p-functions are cumulative: P(X ≤ x).', s: ['Use the density function instead.', SOL(`round(dbinom(${W}, size = ${N}, prob = ${p}), 3)`)], e: `<b>${f3(a)}</b>, while pbinom gave P(W ≤ ${W}).` }); } },
  { d: 3, f: () => { let N, W, p, a; do { N = rint(5, 9); W = rint(1, N - 1); p = pick([.3, .5, .7]); a = dbin(W, N, p); } while (a < .03);
    return NUM({ q: `The goal: the probability of ${W} W in ${N} tosses with p = ${p}. The code prints 0. What should it print? Round to 3 decimals.`, v: code(`W <- ${W}; N <- ${N}`, `round(dbinom(N, size = W, prob = ${p}), 3)`, '#> [1] 0'), ans: a, tol: .0015, fa: f3(a),
      h: 'Which argument is the count and which is the number of trials?', s: ['dbinom(x = count, size = trials, prob)', SOL(`W <- ${W}; N <- ${N}`, `round(dbinom(W, size = N, prob = ${p}), 3)`)], e: `<b>${f3(a)}</b>. Asking for ${N} successes in ${W} trials is impossible, hence 0.` }); } },
  { d: 3, f: () => { const N = rint(8, 12), k = rint(Math.ceil(N / 2), N - 1), p = pick([.5, .6, .7]), a = 1 - z2pbinom(k - 1, N, p);
    return NUM({ q: `Write it yourself: a team wins each game with probability ${p}. What is the probability it wins <b>at least ${k}</b> of its next ${N} games? Round to 3 decimals.`, ans: a, tol: .0015, fa: f3(a),
      h: 'Add the probabilities of every count from k to N.', s: [`sum(dbinom(${k}:${N}, ${N}, ${p}))`, SOL(`round(sum(dbinom(${k}:${N}, ${N}, ${p})), 3)`)], e: `<b>${f3(a)}</b>.` }); } },
  { d: 1, f: () => RMC({ q: 'Which call gives the probability of 6 W in 9 tosses when p = 0.5?', a: 'dbinom(6, size = 9, prob = 0.5)', x: ['pbinom(6, size = 9, prob = 0.5)', 'dbinom(9, size = 6, prob = 0.5)', 'rbinom(6, size = 9, prob = 0.5)'],
      h: 'd = exact probability, p = cumulative, r = random draws.', e: '<code>dbinom(x, size, prob)</code>; <code>pbinom</code> gives P(W ≤ 6); swapping 6 and 9 asks for 9 successes in 6 trials.' }) },
  { d: 2, f: () => { const p = pick([.6, .7, .8, .9]), v = [0, 1, 2, 3, 4].map(w => dbin(w, 4, p));
    return NUM({ q: 'This output came from <code>dbinom(0:4, size = 4, prob = p)</code>, but p was not recorded. What is p?', v: code('round(dbinom(0:4, size = 4, prob = p), 4)', `#> [1] ${v.map(x => x.toFixed(4)).join(' ')}`), ans: p, tol: .006, fa: fr(p, 2),
      h: 'Look at the last element: the probability of 4 W in 4 tosses.', s: [`P(4 of 4) = p^4 = ${v[4].toFixed(4)}.`, SOL(`round(${v[4].toFixed(4)}^(1/4), 2)`)], e: `p = ${v[4].toFixed(4)}^(1/4) = <b>${fr(p, 2)}</b>.` }); } },
];

// ---------- Purple · prior × likelihood on a grid ----------
const z2rPurple = [
  { d: 1, f: () => { const n = pick([5, 11, 21, 101]);
    return NUM({ q: `Fill the blank so that the step between grid points is ${fr(1 / (n - 1), 4)}. What number goes in the blank?`, v: code('p_grid <- seq(0, 1, length.out = ____)'), ans: n,
      h: 'n points from 0 to 1 make n − 1 steps.', s: [`1 / (n − 1) = ${fr(1 / (n - 1), 4)}`, SOL(`p_grid <- seq(0, 1, length.out = ${n})`, 'length(p_grid)')], e: `<b>${n}</b> points.` }); } },
  { d: 1, f: () => { const N = rint(2, 4), W = rint(0, N), j = rint(1, 3), k = G3.map(p => dbin(W, N, p)), a = k[j - 1] / sum(k);
    return NUM({ q: 'Flat prior. Complete the code. Round to 2 decimals.', v: code('p_grid <- c(0.25, 0.5, 0.75)', `lik <- dbinom(${W}, size = ${N}, prob = p_grid)`, '# TODO: post <- posterior on the grid', `round(post[${j}], 2)`), ans: a, tol: .006, fa: f2(a),
      h: 'With a flat prior the posterior is the normalized likelihood.', s: ['post <- lik / ____', SOL('p_grid <- c(0.25, 0.5, 0.75)', `lik <- dbinom(${W}, size = ${N}, prob = p_grid)`, 'post <- lik / sum(lik)', `round(post[${j}], 2)`)], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const N = rint(3, 5), W = rint(1, N), G = [.2, .4, .6, .8], pr = G.map(p => p < .5 ? 0 : 1), u = G.map((p, i) => pr[i] * dbin(W, N, p)), j = rint(3, 4), a = u[j - 1] / sum(u);
    return NUM({ q: 'Complete the step prior: 0 below p = 0.5, 1 from 0.5 up. Round to 2 decimals.', v: code('p_grid <- c(0.2, 0.4, 0.6, 0.8)', '# TODO: prior <- step prior', `post <- prior * dbinom(${W}, ${N}, p_grid)`, 'post <- post / sum(post)', `round(post[${j}], 2)`), ans: a, tol: .006, fa: f2(a),
      h: 'ifelse(test, value if TRUE, value if FALSE).', s: ['prior <- ifelse(p_grid < 0.5, ____, ____)', SOL('p_grid <- c(0.2, 0.4, 0.6, 0.8)', 'prior <- ifelse(p_grid < 0.5, 0, 1)', `post <- prior * dbinom(${W}, ${N}, p_grid)`, 'post <- post / sum(post)', `round(post[${j}], 2)`)], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const pr = [rint(1, 3), rint(2, 4), rint(1, 3)], W = rint(0, 4), u = G3.map((p, i) => pr[i] * dbin(W, 4, p)), j = rint(1, 3), a = u[j - 1] / sum(u);
    return NUM({ q: `Complete both lines (${W} W in 4 tosses). Round to 2 decimals.`, v: code('p_grid <- c(0.25, 0.5, 0.75)', `prior <- ${z2v(pr)}`, '# TODO: unstd <- likelihood × prior', '# TODO: post <- normalized', `round(post[${j}], 2)`), ans: a, tol: .006, fa: f2(a),
      h: 'Likelihood with dbinom, times the prior, then normalize.', s: [`unstd <- dbinom(${W}, 4, p_grid) * prior`, SOL('p_grid <- c(0.25, 0.5, 0.75)', `prior <- ${z2v(pr)}`, `unstd <- dbinom(${W}, 4, p_grid) * prior`, 'post <- unstd / sum(unstd)', `round(post[${j}], 2)`)], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const N = rint(3, 6), W = rint(1, N), G = [0, .25, .5, .75, 1], pr = G.map(p => p >= .5 ? 1 : 0), u = G.map((p, i) => pr[i] * dbin(W, N, p)), a = u[3] / sum(u);
    return NUM({ q: `Write it yourself: grid 0, 0.25, 0.5, 0.75, 1; prior 1 for p ≥ 0.5 and 0 otherwise; data ${W} W in ${N} tosses. What is the posterior probability of p = 0.75? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Grid, prior with ifelse, likelihood with dbinom, normalize.', s: ['prior <- ifelse(p >= 0.5, 1, 0)', SOL('p <- seq(0, 1, by = 0.25)', 'prior <- ifelse(p >= 0.5, 1, 0)', `post <- prior * dbinom(${W}, ${N}, p)`, 'round(post[4] / sum(post), 2)')], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const N = rint(6, 12), W = rint(2, N - 2), G = Array.from({ length: 101 }, (_, i) => i / 100), u = G.map(p => kern(W, N, p)), a = sum(u.filter((_, i) => G[i] < .5)) / sum(u);
    return NUM({ q: `Write it yourself: grid of 101 points from 0 to 1, flat prior, ${W} W in ${N} tosses. What is the posterior probability that p < 0.5? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Normalize the grid posterior, then add the points below 0.5.', s: ['sum(post[p_grid < 0.5])', SOL('p_grid <- seq(0, 1, length.out = 101)', `post <- dbinom(${W}, ${N}, p_grid)`, 'post <- post / sum(post)', 'round(sum(post[p_grid < 0.5]), 2)')], e: `<b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const W = rint(3, 8), G = Array.from({ length: 21 }, (_, i) => i / 20), u = G.map(p => dbin(W, 9, p)), j = rint(9, 17), wrong = u[j - 1], a = u[j - 1] / sum(u);
    return NUM({ q: `This should print the posterior probability of p = ${G[j - 1]}. The posterior does not add up to 1. What should it print? Round to 3 decimals.`, v: code('p_grid <- seq(0, 1, by = 0.05)', 'prior <- rep(1, 21)', `posterior <- dbinom(${W}, 9, p_grid) * prior`, `round(posterior[${j}], 3)`, `#> [1] ${wrong.toFixed(3)}`), ans: a, tol: .0015, fa: f3(a),
      h: 'Prior × likelihood is only proportional to the posterior.', s: ['posterior <- posterior / sum(posterior)', SOL('p_grid <- seq(0, 1, by = 0.05)', 'prior <- rep(1, 21)', `posterior <- dbinom(${W}, 9, p_grid) * prior`, 'posterior <- posterior / sum(posterior)', `round(posterior[${j}], 3)`)], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { const pr = [1, 2, 1], W = rint(1, 3), L = rint(1, 3), lik = G3.map(p => p ** W * (1 - p) ** L), nl = lik.map(x => x / sum(lik)), wr = nl.map((x, i) => x * pr[i]), j = rint(1, 3), a = (lik[j - 1] * pr[j - 1]) / sum(lik.map((x, i) => x * pr[i]));
    if (Math.abs(wr[j - 1] - a) < .01) return z2rPurple[1].f();
    return NUM({ q: `${W} W and ${L} L, prior c(1, 2, 1). The code multiplies by the prior at the wrong moment. What is the correct posterior probability at position ${j}? Round to 2 decimals.`, v: code('p_grid <- c(0.25, 0.5, 0.75)', 'prior <- c(1, 2, 1)', `lik <- p_grid^${W} * (1 - p_grid)^${L}`, 'post <- lik / sum(lik)', 'post <- post * prior', `round(post[${j}], 2)`, `#> [1] ${wr[j - 1].toFixed(2)}`), ans: a, tol: .006, fa: f2(a),
      h: 'Normalize last.', s: ['post <- lik * prior; post <- post / sum(post)', SOL('p_grid <- c(0.25, 0.5, 0.75)', 'prior <- c(1, 2, 1)', `lik <- p_grid^${W} * (1 - p_grid)^${L}`, 'post <- lik * prior', 'post <- post / sum(post)', `round(post[${j}], 2)`)], e: `<b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const G = [0, .25, .5, .75, 1], pst = z2norm([0, rint(1, 4), rint(2, 6), rint(2, 6), rint(0, 2)]).map(x => +x.toFixed(2)), m = sum(pst.map((v, i) => v * G[i]));
    return NUM({ q: 'The posterior on the grid 0, 0.25, 0.5, 0.75, 1 is printed below. What is the posterior mean of p? Round to 3 decimals.', v: code('round(post, 2)', `#> [1] ${pst.map(x => x.toFixed(2)).join(' ')}`), ans: m, tol: .0015, fa: f3(m),
      h: 'Weight each grid value by its posterior probability.', s: ['sum(p_grid * post)', SOL('p_grid <- seq(0, 1, by = 0.25)', `post <- ${z2v(pst)}`, 'round(sum(p_grid * post), 3)')], e: `<b>${f3(m)}</b>.` }); } },
  { d: 1, f: () => RMC({ q: 'Complete the grid approximation.', v: code('likelihood <- dbinom(6, size = 9, prob = p_grid)', 'unstd <- likelihood * prior', 'posterior <- ____'), a: 'unstd / sum(unstd)', x: ['unstd / max(unstd)', 'likelihood / sum(likelihood)', 'unstd / length(unstd)'],
      h: 'The posterior must add up to 1 and must keep the prior.', e: 'Normalize the product by its sum. Dividing the likelihood alone drops the prior; max or length do not make it add to 1.' }) },
  { d: 2, f: () => { const pr = [.3, .4, .3], k = rint(2, 6), ps = [.1, .2, .3], u = ps.map((p, i) => pr[i] * dbin(k, 20, p)), s = z2norm(u), price = pick([50, 80, 120]), a = price * sum(s.map((v, i) => v * ps[i]));
    return NUM({ q: `Write it yourself: conversion at a new price is 0.1, 0.2 or 0.3 with prior 0.3, 0.4, 0.3. Then ${k} of 20 visitors buy. Price = R$ ${price}. What is the expected revenue per visitor (price × posterior mean conversion)? Round to 1 decimal.`, ans: a, tol: .06, fa: f1e(a),
      h: 'Posterior first; then its mean; then times the price.', s: ['post <- prior * dbinom(k, 20, p); post <- post / sum(post)', SOL('p <- c(0.1, 0.2, 0.3)', 'prior <- c(0.3, 0.4, 0.3)', `post <- prior * dbinom(${k}, 20, p)`, 'post <- post / sum(post)', `round(${price} * sum(post * p), 1)`)], e: `R$ <b>${f1e(a)}</b>.` }); } },
];

// ---------- Brown · grid, quadratic approximation, MCMC, conjugacy ----------
const z2rBrown = [
  { d: 1, f: () => { const N = rint(9, 60), W = rint(Math.round(.3 * N), Math.round(.8 * N));
    return NUM({ q: 'Flat prior. Complete the code: print the posterior mode (MAP). Round to 2 decimals.', v: code(`W <- ${W}; N <- ${N}`, '# TODO: MAP, rounded to 2 decimals'), ans: W / N, tol: .006, fa: f2(W / N),
      h: 'With a flat prior the posterior has the shape of the likelihood.', s: ['The likelihood peaks at the observed proportion.', SOL(`W <- ${W}; N <- ${N}`, 'round(W / N, 2)')], e: `<b>${f2(W / N)}</b>.` }); } },
  { d: 1, f: () => { const N = rint(5, 30), W = rint(1, N - 1), a = (W + 1) / (N + 2);
    return NUM({ q: 'Flat prior: the posterior is Beta(W + 1, N − W + 1). Complete the code: print the posterior mean. Round to 3 decimals.', v: code(`W <- ${W}; N <- ${N}`, '# TODO: posterior mean, rounded to 3 decimals'), ans: a, tol: .0015, fa: f3(a),
      h: 'Mean of Beta(α, β) = α / (α + β).', s: ['(W + 1) / (____)', SOL(`W <- ${W}; N <- ${N}`, 'round((W + 1) / (N + 2), 3)')], e: `<b>${f3(a)}</b>, a bit closer to 0.5 than the MAP ${f3(W / N)}.` }); } },
  { d: 2, f: () => { const N = pick([16, 25, 36, 100]), W = rint(Math.round(.3 * N), Math.round(.8 * N)), p = W / N, a = Math.sqrt(p * (1 - p) / N);
    return NUM({ q: 'Complete the code: print the standard deviation of the quadratic approximation. Round to 3 decimals.', v: code(`W <- ${W}; N <- ${N}`, 'p <- W / N', '# TODO: sd, rounded to 3 decimals'), ans: a, tol: .0015, fa: f3(a),
      h: 'For a binomial with a flat prior: sd = √(p(1 − p)/N), with p = MAP and N = tosses.', s: ['sqrt(p * (1 - p) / ____)', SOL(`W <- ${W}; N <- ${N}`, 'p <- W / N', 'round(sqrt(p * (1 - p) / N), 3)')], e: `<b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => { const N = rint(8, 20), W = rint(Math.ceil(N / 2), N - 1), a = z2betaUpper(.5, W + 1, N - W + 1);
    return NUM({ q: `Write it yourself: flat prior, ${W} W in ${N} tosses. Using the exact posterior Beta(W + 1, N − W + 1), what is Pr(p > 0.5)? Round to 3 decimals.`, ans: a, tol: .0015, fa: f3(a),
      h: 'pbeta gives the cumulative probability below a value.', s: ['1 - pbeta(0.5, ____, ____)', SOL(`round(1 - pbeta(0.5, ${W + 1}, ${N - W + 1}), 3)`)], e: `<b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => { const N = pick([16, 25, 36]), W = rint(Math.ceil(N / 2), N - 2), p = W / N, s = Math.sqrt(p * (1 - p) / N), a = 1 - z2pnorm(.5, p, s);
    return NUM({ q: `Write it yourself: ${W} W in ${N} tosses, flat prior. Using the quadratic approximation Normal(p̂, √(p̂(1 − p̂)/N)), what is Pr(p > 0.5)? Round to 3 decimals.`, ans: a, tol: .002, fa: f3(a),
      h: 'p̂ = W/N; then the Normal upper tail.', s: ['1 - pnorm(0.5, mean = p_hat, sd = sd_hat)', SOL(`p_hat <- ${W} / ${N}`, `sd_hat <- sqrt(p_hat * (1 - p_hat) / ${N})`, 'round(1 - pnorm(0.5, p_hat, sd_hat), 3)')], e: `<b>${f3(a)}</b>; compare with the exact Beta answer to see how good the approximation is.` }); } },
  { d: 2, f: () => { const a0 = pick([10, 15, 20]), b0 = pick([10, 15, 20]), W = rint(4, 9), L = rint(2, 7), m = (a0 + W) / (a0 + b0 + W + L);
    return NUM({ q: 'Last season’s win probability is summarized as a Beta prior. Complete the code: print the posterior mean. Round to 3 decimals.', v: code(`a <- ${a0}; b <- ${b0}             # Beta prior`, `W <- ${W}; L <- ${L}               # wins and losses this season`, '# TODO: posterior mean, rounded to 3 decimals'), ans: m, tol: .0015, fa: f3(m),
      h: 'Beta prior + binomial data → Beta(a + W, b + L).', s: ['(a + W) / (____)', SOL(`a <- ${a0}; b <- ${b0}`, `W <- ${W}; L <- ${L}`, 'round((a + W) / (a + b + W + L), 3)')], e: `<b>${f3(m)}</b>.` }); } },
  { d: 3, f: () => { const N = rint(8, 15), W = rint(Math.round(.5 * N), N - 1), cur = .5, prop = pick([.4, .6, .7]), r = Math.min(1, kern(W, N, prop) / kern(W, N, cur));
    return NUM({ q: `Write it yourself: Metropolis step for p with a flat prior and data ${W} W in ${N} tosses. The chain is at p = ${cur}; the proposal is p = ${prop}. What is the acceptance probability? Round to 3 decimals.`, ans: r, tol: .0015, fa: f3(r),
      h: 'Accept with probability min(1, posterior(proposal) / posterior(current)).', s: [`min(1, dbinom(${W}, ${N}, ${prop}) / dbinom(${W}, ${N}, ${cur}))`, SOL(`round(min(1, dbinom(${W}, ${N}, ${prop}) / dbinom(${W}, ${N}, ${cur})), 3)`)], e: `<b>${f3(r)}</b>.` }); } },
  { d: 3, f: () => { let N, W, cur, prop, r, wrong; do { N = rint(8, 15); W = rint(Math.round(.6 * N), N - 1); cur = pick([.7, .8]); prop = pick([.5, .6]); r = Math.min(1, kern(W, N, prop) / kern(W, N, cur)); wrong = Math.min(1, kern(W, N, cur) / kern(W, N, prop)); } while (Math.abs(r - wrong) < .01 || r > .995);
    return NUM({ q: `Metropolis step, flat prior, ${W} W in ${N} tosses, current p = ${cur}, proposal p = ${prop}. The code computes the acceptance probability with a bug. What should it print? Round to 3 decimals.`, v: code(`ratio <- dbinom(${W}, ${N}, ${cur}) / dbinom(${W}, ${N}, ${prop})`, 'round(min(1, ratio), 3)', `#> [1] ${wrong.toFixed(3)}`), ans: r, tol: .0015, fa: f3(r),
      h: 'Which density goes on top?', s: ['proposal / current', SOL(`ratio <- dbinom(${W}, ${N}, ${prop}) / dbinom(${W}, ${N}, ${cur})`, 'round(min(1, ratio), 3)')], e: `<b>${f3(r)}</b>: moving away from the peak is accepted only sometimes.` }); } },
  { d: 3, f: () => { const m = rint(55, 80) / 100, s = rint(8, 16) / 100, a = 1 - z2pnorm(.5, m, s);
    return NUM({ q: 'Quadratic approximation output for p is below. What is Pr(p > 0.5) under this Gaussian approximation? Round to 3 decimals.', v: code('precis(fit)', '#>   mean   sd', `#> p ${m.toFixed(2)} ${s.toFixed(2)}`), ans: a, tol: .002, fa: f3(a),
      h: 'Upper tail of a Normal with that mean and sd.', s: [`1 - pnorm(0.5, ${m.toFixed(2)}, ${s.toFixed(2)})`, SOL(`round(1 - pnorm(0.5, ${m.toFixed(2)}, ${s.toFixed(2)}), 3)`)], e: `<b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => { const mm = pick([10, 20, 50]), k = rint(2, 3);
    return NUM({ q: `Write it yourself: a grid approximation uses ${mm} points for each of ${k} parameters. How many rows does the full grid have?`, ans: mm ** k,
      h: 'Every combination of values.', s: ['nrow(expand.grid(...))', SOL(`g <- expand.grid(${Array.from({ length: k }, (_, i) => `p${i + 1} = seq(0, 1, length.out = ${mm})`).join(', ')})`, 'nrow(g)')], e: `${mm}^${k} = <b>${(mm ** k).toLocaleString('en-US')}</b>. Grids explode with the number of parameters.` }); } },
  { d: 1, f: () => RMC({ q: 'Which model list goes into <code>quap()</code> for the globe with a flat prior?', a: 'alist(W ~ dbinom(W + L, p), p ~ dunif(0, 1))', x: ['alist(p ~ dbinom(W + L, W), W ~ dunif(0, 1))', 'alist(W ~ dunif(0, 1), p ~ dbinom(W + L, p))', 'alist(W ~ dbinom(W + L, p), p ~ dbinom(0, 1))'],
      h: 'Likelihood first (data ~ distribution), then the prior for the parameter.', e: 'W follows a binomial with W + L tosses and probability p; p gets a uniform prior on 0–1.' }) },
  { d: 2, f: () => RMC({ q: 'Flat prior, W waters in N tosses. Which line gives the <b>exact</b> posterior density on the grid?', a: 'dbeta(p_grid, W + 1, N - W + 1)', x: ['dbeta(p_grid, N - W + 1, W + 1)', 'dbeta(p_grid, W + 1, N + 1)', 'dnorm(p_grid, W / N, sqrt(W) / N)'],
      h: 'With a uniform prior the posterior is a Beta distribution: successes + 1, failures + 1.', e: 'Beta(W + 1, N − W + 1). Swapping the parameters mirrors the curve; N + 1 counts the tosses twice; the Normal is only an approximation.' }) },
];

const Z2R = { white: z2rWhite, yellow: z2rYellow, orange: z2rOrange, green: z2rGreen, blue: z2rBlue, purple: z2rPurple, brown: z2rBrown };
CH2_BELTS.forEach(b => { if (Z2R[b.id]) b.rgens = Z2R[b.id]; });

// ================= Module 2 · rebalance: grid → purple belt; brown belt = quadratic approximation + MCMC =================
const qm2Belt = id => CH2_BELTS.find(b => b.id === id);
const qm2Phi = { 1: .841, 1.5: .933, 2: .977 };
const qm2PhiTxt = 'Φ(1) = 0.841, Φ(1.5) = 0.933, Φ(2) = 0.977 (Φ = standard Normal cumulative probability).';
const qm2Dn = (x, m, s) => Math.exp(-(((x - m) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI));
// exact flat-prior posterior (solid) vs its quadratic approximation (dashed), both as densities on PGRID
function qm2Overlay(W, N, o = {}) {
  const k = PGRID.map(p => kern(W, N, p)), t = sum(k) * .01, ph = W / N, sd = Math.sqrt(ph * (1 - ph) / N);
  return plot([{ y: k.map(v => v / t), color: 'var(--green-deep)' }, { y: PGRID.map(p => qm2Dn(p, ph, sd)), color: '#3B82F6', dash: true }], { w: o.w || 150, h: o.h || 90 });
}
const qm2Ctx = [
  { what: 'a team’s win probability', sh: 'win probability' },
  { what: 'the renewal probability at a new price', sh: 'renewal probability' },
  { what: 'a conversion rate at a new price', sh: 'conversion rate' },
];
// a short Metropolis run with given proposals and uniforms (flat prior, binomial data)
function qm2Run(W, N, p0, props, us, flip = false) {
  let p = p0; const rows = [];
  props.forEach((q, i) => { const r = Math.min(1, kern(W, N, q) / kern(W, N, p)), acc = flip ? us[i] > r : us[i] < r; rows.push({ p, q, r, u: us[i], acc }); if (acc) p = q; });
  return { p, rows };
}
function qm2RunPick(flip) {
  for (;;) {
    const N = pick([8, 10, 12]), W = rint(Math.round(.6 * N), N - 1), props = Array.from({ length: 4 }, () => rint(3, 9) / 10), us = Array.from({ length: 4 }, () => rint(5, 95) / 100);
    const ok = qm2Run(W, N, .5, props, us), bad = qm2Run(W, N, .5, props, us, true);
    const partial = ok.rows.filter(x => x.r < 1).length >= 2, rej = ok.rows.some(x => !x.acc), close = ok.rows.some(x => Math.abs(x.u - x.r) < .03);
    if (partial && rej && !close && props.every((q, i) => i === 0 || q !== props[i - 1]) && (!flip || Math.abs(bad.p - ok.p) > .05)) return { N, W, props, us, ok, bad };
  }
}
function qm2Chain() {
  for (;;) { const c = [.5]; let mv = 0;
    for (let i = 0; i < 15; i++) { if (Math.random() < .6) { let v; do v = rint(30, 80) / 100; while (v === c[i]); c.push(v); mv++; } else c.push(c[i]); }
    if (mv >= 5 && mv <= 12) return { c, rate: mv / 15 }; }
}

// ---------- brown, without R ----------
const qm2Quap = [
  cq(1, 'The quadratic approximation centers its Gaussian at…', 'The posterior mode (MAP)', ['The mean of the prior', 'The median of the samples', 'The point where the likelihood is 0.5'],
    'It climbs to the top of the posterior first.', 'Quap finds the peak of the posterior (the MAP) with an optimizer and puts the Gaussian’s mean there.'),
  tq(1, 'True or false: quadratic approximation needs the posterior evaluated at every point of a fine grid.', false,
    'What two things does it measure?', '<b>False.</b> It needs only the peak and the curvature at the peak. That is why it scales to models with many parameters, where a grid cannot.'),
  { d: 2, f: () => { const c = pick([...qm2Ctx, { what: 'a price elasticity', el: true }]), h = c.el ? pick([4, 16, 25, 100]) : pick([100, 400, 625, 2500]), sd = 1 / Math.sqrt(h);
    return NUM({ q: `At the peak of the log-posterior of ${c.what}, the second derivative is −${h}. Under the quadratic approximation, what is the posterior sd? Round to 3 decimals.`, ans: sd, tol: .0006,
      h: 'A Gaussian’s log-density is a parabola with second derivative −1/sd². So sd = 1/√curvature, where curvature = minus the second derivative at the peak.', s: [`1/sd² = ${h}.`, `sd = 1/√${h}.`],
      e: `<b>${f3(sd)}</b>. A sharper peak (bigger curvature) means a smaller sd: more certainty.` }); } },
  { d: 2, f: () => { const c = pick(['conv', 'win', 'el']), [m, s] = c === 'conv' ? [pick([.042, .055, .08]), pick([.006, .008, .01])] : c === 'win' ? [pick([.58, .62, .66]), pick([.05, .06, .08])] : [pick([-1.8, -2.2, -1.4]), pick([.2, .25, .3])];
    const nm = { conv: 'a conversion rate', win: 'a team’s win probability', el: 'a price elasticity' }[c], d = c === 'conv' ? 3 : 2, iv = k => `[${fx(m - k * s, d)}, ${fx(m + k * s, d)}]`;
    return MC({ q: `The quadratic approximation of ${nm} is Normal(${m}, ${s}). Which interval holds about 95% of it?`, a: iv(2), x: [iv(1), iv(3), iv(.5)],
      h: 'About 95% of a Normal lies within mean ± 2 sd (1.96 sd, to be exact).', s: [`2 × ${s} = ${fr(2 * s, 4)}.`],
      e: `<b>${iv(2)}</b>: ${m} ± 2 × ${s}. Mean ± 1 sd holds about 68%, mean ± 3 sd about 99.7%.` }); } },
  { d: 2, f: () => { const n = pick([100, 200, 250]), s = pick([.04, .06, .08]), k = pick([2, 3]), a = s / k;
    return NUM({ q: `With ${n} visitors, the quadratic approximation of a conversion rate has sd ${s}. You rerun the test with ${(k * k * n).toLocaleString('en-US')} visitors and observe the same conversion. What is the new sd? Round to 3 decimals.`, ans: a, tol: .0006,
      h: 'sd = √(p̂(1 − p̂)/N): with p̂ fixed, sd shrinks with 1/√N.', s: [`N grows ${k * k}×, so sd shrinks √${k * k} = ${k}×.`, `${s} / ${k}.`], e: `<b>${f3(a)}</b>. To halve the uncertainty you need four times the data.` }); } },
  { d: 2, f: () => { const ph = pick([.8, .2, .6]), Ns = [5, 20, 80], labs = shuffle(['A', 'B', 'C']), j = 0;
    const rows = Ns.map((N, i) => [labs[i], qm2Overlay(Math.round(ph * N), N)]).sort((x, y) => x[0] < y[0] ? -1 : 1);
    return lettered(MC({ q: `Solid curve = exact posterior; dashed = its quadratic approximation. All three panels have the same observed proportion (${ph}) but different numbers of trials. Which panel has the <b>fewest</b> trials?`, v: panels(rows),
      a: labs[j], x: labs.filter((_, i) => i !== j), h: 'Few data → wide, skewed posterior, which a symmetric Gaussian fits badly.',
      e: `Panel ${labs[j]} (${Ns[j]} trials): the widest posterior and the worst fit. With ${Ns[2]} trials the two curves almost coincide.` })); } },
  { d: 3, f: () => { const c = pick(qm2Ctx.slice(0, 2)); let A, B, mA, mB; do { A = [pick([1, 1.5, 2]), pick([.04, .05, .06])]; B = [pick([1, 1.5, 2]), pick([.04, .05, .06, .08])]; mA = +(.5 + A[0] * A[1]).toFixed(3); mB = +(.5 + B[0] * B[1]).toFixed(3); } while (A[0] === B[0] || ((mA - mB) * (A[0] - B[0]) > 0 && Math.random() < .7));
    const ans = A[0] > B[0] ? 'A' : 'B', [zw, zl, mw, ml] = ans === 'A' ? [A[0], B[0], mA, mB] : [B[0], A[0], mB, mA];
    return MC({ q: `Two quadratic approximations of ${c.what}: A = Normal(${mA}, ${A[1]}) and B = Normal(${mB}, ${B[1]}). Which one puts more probability on p > 0.5?`,
      a: ans, x: [ans === 'A' ? 'B' : 'A', 'Both the same', 'Cannot tell without a table'],
      h: 'What matters is how many sds the mean sits above 0.5: z = (mean − 0.5) / sd.', s: [`A: (${mA} − 0.5) / ${A[1]} = ${A[0]}.`, `B: (${mB} − 0.5) / ${B[1]} = ${B[0]}.`],
      e: `<b>${ans}</b>. Its mean sits ${zw} sd above 0.5, against ${zl} sd for the other${ml >= mw ? `, even though the other mean is ${ml > mw ? 'higher' : 'the same'}` : ''}. A larger z leaves a smaller tail below 0.5, so more probability above it.` }); } },
  { d: 3, f: () => { const z = pick([1, 2, 3]), s = pick([.02, .03, .04]), m = +(z * s).toFixed(3), big = z === 1;
    return MC({ q: `A premium price converted very few visitors. The quadratic approximation of its conversion rate is Normal(${m}, ${s}).<br>True or false: it puts more than 10% of its probability on impossible values below 0.`, tf: big,
      h: 'Count how many sds 0 sits below the mean, then use the 68–95–99.7 rule for one tail.',
      e: `<b>${big ? 'True' : 'False'}.</b> 0 is ${z} sd below the mean (${m} / ${s} = ${z}), and one tail beyond ${z} sd holds about ${['16%', '2.5%', '0.15%'][z - 1]}. ${big ? 'A Gaussian this close to the boundary is a poor approximation: use the exact posterior, a grid or MCMC.' : 'The spill is small here, but near a boundary the true posterior is still skewed.'}` }); } },
  { d: 3, f: () => { const below = Math.random() < .5, m = below ? pick([-1.2, -1.4, -1.6]) : pick([-.6, -.8]), s1 = pick([.4, .5]), shrink = Math.random() < .5, [sa, sb] = shrink ? [s1, s1 / 2] : [s1 / 2, s1], rises = below === shrink, a = rises ? 'Higher' : 'Lower', z = sd => (-1 - m) / sd;
    return MC({ q: `The quadratic approximation of a SKU’s price elasticity is Normal(${m}, ${sa}). A price cut raises revenue when ε < −1. A second analyst, with ${shrink ? 'more' : 'less'} data, gets Normal(${m}, ${sb}): same mean, ${shrink ? 'half' : 'twice'} the sd. Compared with the first, her Pr(ε < −1) is…`,
      a, x: [rises ? 'Lower' : 'Higher', 'The same', 'Exactly 0.5'],
      h: 'Is the mean below or above −1? A narrower Gaussian piles more mass on the side where its mean is.', s: ['z = (−1 − mean) / sd tells how far −1 sits from the mean in sds.'],
      e: `<b>${a}</b>. The mean ${m} is ${below ? 'below' : 'above'} −1, so ${below ? 'most' : 'less than half'} of the mass is on the revenue-raising side. ${shrink ? 'Halving' : 'Doubling'} the sd moves z = (−1 − mean) / sd from ${fr(z(sa), 2)} to ${fr(z(sb), 2)}, so Pr(ε < −1) moves ${rises ? 'up' : 'down'}.` }); } },
];
const qm2Mcmc = [
  { d: 1, f: () => { const hc = pick([.24, .18, .3]), f = pick([.25, .5, .75, 1.5]), hp = +(hc * f).toFixed(3), r = Math.min(1, hp / hc);
    return NUM({ q: `A Metropolis chain sits at a value whose unnormalized posterior (likelihood × prior) is ${hc}. The proposal’s is ${hp}. What is the probability of accepting the proposal? Round to 2 decimals.`, ans: r, tol: .006,
      h: 'Acceptance probability = min(1, proposal ÷ current).', s: [`${hp} / ${hc} = ${fr(hp / hc, 3)}.`], e: `<b>${f2(r)}</b>. ${r === 1 ? 'Uphill moves are always taken.' : 'Downhill moves are taken only sometimes, in proportion to the drop.'}` }); } },
  cq(1, 'A Metropolis proposal has a higher posterior than the current value. The chain…', 'Moves to the proposal for sure', ['Moves to it about half the time', 'Moves with probability = its height', 'Stays to avoid passing the peak'],
    'min(1, ratio) with ratio > 1.', 'The ratio is above 1, so the acceptance probability is 1. Only downhill moves can be rejected.'),
  tq(1, 'True or false: when Metropolis rejects a proposal, the current value is recorded again as the next draw.', true,
    'What goes into the sample at every iteration?', '<b>True.</b> The repeats are what give high-posterior values more weight in the sample.'),
  { d: 2, f: () => { let N, W, cur, prop, h; do { N = pick([8, 10, 12]); W = rint(Math.round(.5 * N), N - 1); cur = pick([.6, .7]); prop = pick([.5, .8]); h = W / N; } while (h > Math.min(cur, prop) && h < Math.max(cur, prop));
    const r = Math.min(1, kern(W, N, prop) / kern(W, N, cur)), sure = r >= 1, a = sure ? 'Moves there for sure' : 'Moves there sometimes';
    return MC({ q: `A team won ${W} of ${N} games. Flat prior on its win probability p. A Metropolis chain is at p = ${cur} and proposes p = ${prop}. What does the chain do?`,
      a, x: [sure ? 'Moves there sometimes' : 'Moves there for sure', 'Never moves there', 'Moves there half the time'],
      h: 'Acceptance probability = min(1, posterior(proposal) / posterior(current)). With a flat prior the posterior peaks at W / N: is the proposal uphill or downhill?', s: [`W / N = ${W}/${N} = ${fr(h, 3)}.`],
      e: `<b>${a}</b>. The posterior peaks at ${fr(h, 3)}, so p = ${prop} is ${sure ? 'uphill' : 'downhill'} from ${cur}: the acceptance probability is ${fr(r, 3)}.${sure ? '' : ' A uniform draw below it moves the chain; otherwise the chain stays and repeats its value.'}` }); } },
  cq(2, 'Why can Metropolis work with likelihood × prior, without the average probability of the data?', 'It cancels in the acceptance ratio', ['It equals 1 when the prior is flat', 'MCMC estimates it during warmup', 'It only matters for the mean'],
    'Look at posterior(p′) / posterior(p).', 'Both posteriors share the same denominator Pr(data), so it cancels in the ratio. That is what makes MCMC practical: the denominator is the hard integral.'),
  { d: 2, f: () => { const cur = pick([.55, .6, .65]), prop = pick([.45, .5, .7, .75].filter(v => v !== cur)), r = pick([.35, .5, .62, .8]), u = pick([.12, .28, .44, .71, .9].filter(v => Math.abs(v - r) > .05)), nx = u < r ? prop : cur;
    return NUM({ q: `The chain is at p = ${cur}. The proposal is p = ${prop} with acceptance probability ${r}. The uniform draw is u = ${u}; the rule is “accept if u < acceptance probability”. What is the next value of the chain? Round to 2 decimals.`, ans: nx, tol: .001,
      h: 'Compare u with the acceptance probability.', s: [`${u} ${u < r ? '<' : '≥'} ${r}.`], e: `<b>${f2(nx)}</b>. ${u < r ? 'Accepted: the chain moves.' : 'Rejected: the current value is recorded again.'}` }); } },
  { d: 2, f: () => { const c = pick([.6, .7, .8]), dev = Array.from({ length: 5 }, () => rint(1, 12) / 100), v = shuffle([...dev.map(d => +(c + d).toFixed(2)), ...dev.map(d => +(c - d).toFixed(2))]), off = pick([[-.2, -.1, .1], [-.1, .1, .2]]);
    return MC({ q: `Ten MCMC draws of a subscriber’s renewal probability: ${v.join(', ')}. The estimate of the posterior mean is closest to…`, a: fx(c, 2), x: off.map(o => fx(c + o, 2)),
      h: 'A posterior summary from draws is the same summary of the draws. Where do these draws balance?', s: ['Pair each draw above a candidate value with one below it and compare the gaps.'],
      e: `<b>${fx(c, 2)}</b>. The draws sit symmetrically around ${fx(c, 2)}: their mean is ${fx(sum(v) / 10, 3)}. With 10,000 draws it works the same way: the mean of the samples estimates the posterior mean.` }); } },
  { d: 2, f: () => { const v = Array.from({ length: 10 }, () => -rint(5, 25) / 10), a = v.filter(x => x < -1).length / 10;
    return NUM({ q: `Ten MCMC draws of a SKU’s price elasticity: ${v.join(', ')}. A price cut raises revenue when ε < −1. What is the estimated probability that a cut raises revenue? Round to 2 decimals.`, ans: a, tol: .006,
      h: 'Count the draws that satisfy the condition.', s: [`${Math.round(a * 10)} of 10 draws are below −1.`], e: `<b>${f2(a)}</b>.` }); } },
  cq(3, 'The prior on p is Uniform(0, 1). A Metropolis step proposes p′ = 1.03. Its posterior height is…', 'Zero, so it gets rejected', ['Equal to the height at p = 1', 'A bit above the height at p = 1', 'Undefined, so the chain stops'],
    'Prior × likelihood outside the prior’s support.', 'The prior is 0 above 1, so the posterior is 0 and the ratio is 0. The book’s code instead reflects such proposals back inside (1.03 → 0.97); both keep the chain in [0, 1].'),
  cq(3, 'Proposals take tiny steps (sd 0.001) and the chain accepts 99% of them. What is the problem?', 'It explores the posterior very slowly', ['It accepts too much, so it is biased', 'Nothing: a high acceptance is ideal', 'It skips the tails, so it is too wide'],
    'How far does the chain get in 1,000 steps?', 'Each move is tiny, so consecutive draws are almost identical and the chain needs a huge number of steps to cover the posterior. Very high acceptance is a symptom of too-small steps.'),
  { d: 3, f: () => { const o = qm2RunPick(false), key = v => +v.toFixed(2), rest = shuffle([...new Set([.5, ...o.props, o.ok.p + .1, o.ok.p - .1].map(key))].filter(v => v !== key(o.ok.p) && v !== key(o.bad.p) && v > 0 && v < 1));
    const x = (key(o.bad.p) !== key(o.ok.p) ? [key(o.bad.p)] : []).concat(rest).slice(0, 3).map(String);
    return MC({ q: `A team won ${o.W} of ${o.N} games; flat prior. A Metropolis chain starts at p = 0.5. The table gives each proposal, its acceptance probability min(1, posterior(proposal) / posterior(current)) and the uniform draw u. Accept when u < acceptance probability. Where is the chain after the 4th step?`,
      v: tbl(['Step', 'Proposal', 'Acceptance probability', 'u'], o.ok.rows.map((r, i) => [i + 1, r.q, fx(r.r, 2), r.u])), a: String(key(o.ok.p)), x,
      h: 'Walk the steps in order. The chain moves to the proposal only when u is below the acceptance probability; otherwise it stays where it is.', s: ['Keep track of the current value after each step.'],
      e: `<b>${key(o.ok.p)}</b>. ${o.ok.rows.map((r, i) => `Step ${i + 1}: u = ${r.u} ${r.acc ? '<' : '≥'} ${fx(r.r, 2)} → ${r.acc ? `move to ${r.q}` : `stay at ${r.p}`}`).join('; ')}.` }); } },
];

// ---------- brown, with R ----------
const qm2RQuap = [
  { d: 1, f: () => { let N, W; do { N = rint(20, 80); W = rint(Math.round(.2 * N), Math.round(.7 * N)); } while (Math.abs((W / N * 100) % 1 - .5) < .1);
    return NUM({ q: `${W} of ${N} visitors bought at a new price; flat prior. Complete the code: find the MAP with <code>optimize()</code>. Round to 2 decimals.`, v: code(`W <- ${W}; N <- ${N}`, 'post <- function(p) dbinom(W, N, p)   # flat prior: posterior ∝ likelihood', '# TODO: MAP on (0, 1) with optimize(), rounded to 2 decimals'), ans: W / N, tol: .006,
      h: 'optimize() minimizes by default; ask it to maximize.', s: ['round(optimize(post, c(0, 1), maximum = ____)$maximum, 2)', SOL(`W <- ${W}; N <- ${N}`, 'post <- function(p) dbinom(W, N, p)', 'round(optimize(post, c(0, 1), maximum = TRUE)$maximum, 2)')],
      e: `<b>${f2(W / N)}</b>: the center of the quadratic approximation.` }); } },
  { d: 2, f: () => { const N = pick([20, 30, 40, 60]), W = rint(Math.round(.3 * N), Math.round(.7 * N)), p = W / N, a = Math.sqrt(p * (1 - p) / N);
    return NUM({ q: 'The code measures the curvature of the log-posterior at its peak. Complete it: the sd of the quadratic approximation. Round to 3 decimals.',
      v: code(`W <- ${W}; N <- ${N}`, 'lp <- function(p) dbinom(W, N, p, log = TRUE)   # log-posterior, flat prior', 'p_hat <- W / N', 'h <- 1e-4', 'curv <- -(lp(p_hat + h) - 2 * lp(p_hat) + lp(p_hat - h)) / h^2', '# TODO: sd from curv, rounded to 3 decimals'), ans: a, tol: .0006,
      h: 'For a Gaussian, curvature = 1/sd².', s: ['round(1 / sqrt(____), 3)', SOL(`W <- ${W}; N <- ${N}`, 'lp <- function(p) dbinom(W, N, p, log = TRUE)', 'p_hat <- W / N', 'h <- 1e-4', 'curv <- -(lp(p_hat + h) - 2 * lp(p_hat) + lp(p_hat - h)) / h^2', 'round(1 / sqrt(curv), 3)')],
      e: `<b>${f3(a)}</b>, the same as √(p̂(1 − p̂)/N): that formula is just the curvature of the binomial log-likelihood.` }); } },
  { d: 2, f: () => { const m = pick([.048, .052, .056]), s = pick([.006, .008, .009]), t = pick([.055, .06]), a = 1 - z2pnorm(t, m, s);
    return NUM({ q: `Quadratic approximation of a conversion rate (you do not have the data). The price pays off only if conversion exceeds ${t}. Using this Gaussian, what is Pr(conversion > ${t})? Round to 3 decimals.`, v: code('precis(fit)', '#>       mean    sd', `#> conv ${m.toFixed(3)} ${s.toFixed(3)}`), ans: a, tol: .002,
      h: 'Upper tail of a Normal with the printed mean and sd.', s: [`1 - pnorm(${t}, mean = ____, sd = ____)`, SOL(`round(1 - pnorm(${t}, ${m.toFixed(3)}, ${s.toFixed(3)}), 3)`)], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { let N, W, p, a, wrong; do { N = pick([25, 40, 50]); W = rint(Math.round(.3 * N), Math.round(.7 * N)); p = W / N; a = Math.sqrt(p * (1 - p) / N); wrong = Math.sqrt(p * (1 - p) * N); } while (Math.abs((a * 1000) % 1 - .5) < .1);
    return NUM({ q: `${W} of ${N} subscribers renewed; flat prior. This should print the sd of the quadratic approximation, but the value is far too large. What should it print? Round to 3 decimals.`, v: code(`W <- ${W}; N <- ${N}`, 'p_hat <- W / N', 'round(sqrt(p_hat * (1 - p_hat) * N), 3)', `#> [1] ${wrong.toFixed(3)}`), ans: a, tol: .0006,
      h: 'More data should make the sd smaller, not larger.', s: ['The trial count belongs in the denominator.', SOL(`W <- ${W}; N <- ${N}`, 'p_hat <- W / N', 'round(sqrt(p_hat * (1 - p_hat) / N), 3)')], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { const m = pick([-1.3, -1.5, -1.7]), s = pick([.25, .35, .45]), a = z2pnorm(-1, m, s);
    return NUM({ q: `Write it yourself: the quadratic approximation of a SKU’s price elasticity is Normal(${m}, ${s}). A price cut raises revenue when ε < −1. What is Pr(ε < −1)? Round to 3 decimals.`, ans: a, tol: .002,
      h: 'Lower tail of the Normal at −1.', s: ['pnorm(-1, mean = ____, sd = ____)', SOL(`round(pnorm(-1, ${m}, ${s}), 3)`)], e: `<b>${f3(a)}</b>.` }); } },
];
const qm2RMcmc = [
  { d: 1, f: () => { const N = pick([9, 10, 12]), W = rint(Math.round(.5 * N), N - 2), cur = pick([.6, .7]), prop = pick([.5, .8]), r = Math.min(1, kern(W, N, prop) / kern(W, N, cur));
    return NUM({ q: 'One Metropolis step with a flat prior. Complete the code: the acceptance probability. Round to 3 decimals.', v: code(`W <- ${W}; N <- ${N}`, 'post <- function(p) dbinom(W, N, p)   # flat prior', `p_cur <- ${cur}; p_new <- ${prop}`, '# TODO: acceptance probability, rounded to 3 decimals'), ans: r, tol: .0006,
      h: 'min(1, posterior at the proposal / posterior at the current value).', s: ['round(min(1, post(____) / post(____)), 3)', SOL(`W <- ${W}; N <- ${N}`, 'post <- function(p) dbinom(W, N, p)', `p_cur <- ${cur}; p_new <- ${prop}`, 'round(min(1, post(p_new) / post(p_cur)), 3)')], e: `<b>${f3(r)}</b>.` }); } },
  { d: 1, f: () => RMC({ q: 'Inside a Metropolis loop, <code>r</code> is the acceptance probability. Which line performs the accept/reject step?', a: 'if (runif(1) < r) p <- p_new', x: ['if (runif(1) > r) p <- p_new', 'if (r > 0.5) p <- p_new', 'p <- r * p_new + (1 - r) * p'],
      h: 'Move with probability r.', e: '<code>runif(1) &lt; r</code> happens with probability r. Flipping the sign moves with probability 1 − r; a fixed 0.5 cutoff ignores how much lower the proposal is; averaging p and p_new is not a draw at all.' }) },
  { d: 2, f: () => { const o = qm2RunPick(false);
    return NUM({ q: 'The proposals and uniform draws are fixed in advance. Complete the loop body. What does the last line print? Round to 2 decimals.',
      v: code(`W <- ${o.W}; N <- ${o.N}`, `prop <- c(${o.props.join(', ')})`, `u    <- c(${o.us.join(', ')})`, 'p <- 0.5', 'for (i in 1:4) {', '  r <- min(1, dbinom(W, N, prop[i]) / dbinom(W, N, p))', '  # TODO: move to prop[i] when u[i] is below r', '}', 'p'), ans: o.ok.p, tol: .001,
      h: 'One line: accept when u[i] < r.', s: ['if (u[i] < r) p <- ____', SOL(`W <- ${o.W}; N <- ${o.N}`, `prop <- c(${o.props.join(', ')})`, `u <- c(${o.us.join(', ')})`, 'p <- 0.5', 'for (i in 1:4) {', '  r <- min(1, dbinom(W, N, prop[i]) / dbinom(W, N, p))', '  if (u[i] < r) p <- prop[i]', '}', 'p')],
      e: `<b>${f2(o.ok.p)}</b>. ${o.ok.rows.map((x, i) => `Step ${i + 1}: ${x.acc ? 'accept' : 'reject'}`).join('; ')}.` }); } },
  { d: 2, f: () => { const o = qm2Chain();
    return NUM({ q: 'Write it yourself: 16 iterations of a Metropolis chain are below. What is its acceptance rate (the share of the 15 steps where the chain moved)? Round to 2 decimals.', v: code(`chain <- c(${o.c.join(', ')})`), ans: o.rate, tol: .006,
      h: 'A rejected step repeats the previous value. diff() compares neighbors.', s: ['mean(diff(chain) != ____)', SOL(`chain <- c(${o.c.join(', ')})`, 'round(mean(diff(chain) != 0), 2)')], e: `<b>${f2(o.rate)}</b>.` }); } },
  { d: 2, f: () => { const v = Array.from({ length: 12 }, () => -rint(5, 25) / 10), a = v.filter(x => x < -1).length / 12;
    return NUM({ q: 'Write it yourself: MCMC draws of a SKU’s price elasticity are below. A price cut raises revenue when ε < −1. What is the posterior probability of that? Round to 3 decimals.', v: code(`eps <- c(${v.join(', ')})`), ans: a, tol: .0006,
      h: 'The share of draws that satisfy the condition.', s: ['mean(eps ____ -1)', SOL(`eps <- c(${v.join(', ')})`, 'round(mean(eps < -1), 3)')], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { const o = qm2RunPick(true);
    return NUM({ q: 'This Metropolis loop runs, but its accept/reject rule is wrong. What should it print? Round to 2 decimals.',
      v: code(`W <- ${o.W}; N <- ${o.N}`, `prop <- c(${o.props.join(', ')})`, `u    <- c(${o.us.join(', ')})`, 'p <- 0.5', 'for (i in 1:4) {', '  r <- min(1, dbinom(W, N, prop[i]) / dbinom(W, N, p))', '  if (u[i] > r) p <- prop[i]', '}', 'p', `#> [1] ${o.bad.p}`), ans: o.ok.p, tol: .001,
      h: 'With which probability should the chain move?', s: ['The comparison is reversed: it moves with probability 1 − r.', SOL(`W <- ${o.W}; N <- ${o.N}`, `prop <- c(${o.props.join(', ')})`, `u <- c(${o.us.join(', ')})`, 'p <- 0.5', 'for (i in 1:4) {', '  r <- min(1, dbinom(W, N, prop[i]) / dbinom(W, N, p))', '  if (u[i] < r) p <- prop[i]', '}', 'p')],
      e: `<b>${f2(o.ok.p)}</b>.` }); } },
];

// ---------- new brown stripe challenge ----------
const qm2Boss = () => { const N = pick([20, 25, 40]), W = Math.round(N * pick([.6, .65, .7])), ph = W / N, sd = Math.sqrt(ph * (1 - ph) / N), off = +(Math.round((ph + .1) * 100) / 100).toFixed(2), toPeak = Math.random() < .5, cur = toPeak ? off : +fr(ph, 3), prop = toPeak ? +fr(ph, 3) : off, r = Math.min(1, kern(W, N, prop) / kern(W, N, cur)), rA = r >= 1 ? 'Exactly 1' : 'Between 0 and 1';
  const st = `After a 10% price increase, ${W} of ${N} subscribers renewed. Flat prior on the renewal probability p.`;
  return { ref: 'Section 2.4: quadratic approximation and MCMC', parts: [
    MC({ q: `${st}<br><br>(a) Where is the Gaussian of the quadratic approximation centered?`, a: fx(ph, 3), x: [fx((W + 1) / (N + 2), 3), '0.500', fx(1 - ph, 3)], h: '', s: [],
      e: `<b>${fx(ph, 3)}</b>: the posterior mode (MAP), which with a flat prior is W / N = ${W}/${N}. (W + 1) / (N + 2) = ${fr((W + 1) / (N + 2), 3)} is the mean of the exact Beta posterior, not its peak.` }),
    MC({ q: `${st}<br><br>(b) Suppose ${4 * N} subscribers had been tested with the same renewal share. Compared with the ${N}-subscriber result, the 95% interval of the quadratic approximation would be…`, a: 'Half as wide', x: ['A quarter as wide', 'The same width', 'Twice as wide'], h: '', s: [],
      e: `<b>Half as wide.</b> sd = √(p̂(1 − p̂)/N): four times N divides the sd by √4 = 2, from ${f3(sd)} to ${f3(sd / 2)}, and the interval mean ± 1.96 sd shrinks with it.` }),
    MC({ q: `${st}<br><br>(c) A Metropolis chain sits at p = ${cur} and proposes p = ${prop}. The acceptance probability is…`, a: rA, x: [r >= 1 ? 'Between 0 and 1' : 'Exactly 1', 'Exactly 0', 'It depends on the draw u'], h: '', s: [],
      e: `<b>${rA}</b>. ${toPeak ? `The proposal is the peak itself (p̂ = ${fr(ph, 3)}), so the move is uphill and always accepted.` : `The chain sits at the peak (p̂ = ${fr(ph, 3)}), so any move is downhill and the ratio is below 1 (${f3(r)}).`} The uniform draw u decides what happens next; it does not change the acceptance probability.` })] }; };

// ---------- re-wire the belts ----------
{
  const P = qm2Belt('purple'), B = qm2Belt('brown'), O = qm2Belt('orange');
  const g = B.gens, r = B.rgens;
  // indices checked against the live lists (brown: 20 base, 12 R)
  if (g.length !== 20 || r.length !== 12) throw new Error('module 2 brown lists changed');
  const at = (arr, ix) => ix.map(i => arr[i]);
  const gGrid = at(g, [0, 3, 5, 8, 10, 12]), gBeta = at(g, [15, 16, 18]);
  const rGrid = at(r, [1, 9, 11]), rBeta = at(r, [5]), rDrop = at(r, [0]);
  P.skill = 'Bayes’ theorem and grid approximation'; P.blurb = 'Prior × likelihood, computed on a grid.';
  P.gens = P.gens.concat(gGrid); P.rgens = P.rgens.concat(rGrid);
  O.gens = O.gens.concat(gBeta); O.rgens = O.rgens.concat(rBeta);
  const coinBoss = BOSS.purple, gridBoss = BOSS.brown;
  P.boss = () => (Math.random() < .5 ? coinBoss : gridBoss)();
  B.section = '2.4 Computing the posterior'; B.skill = 'Quadratic approximation and MCMC'; B.blurb = 'A Gaussian at the peak, and a chain of draws.';
  B.gens = g.filter(x => !gGrid.includes(x) && !gBeta.includes(x)).concat(qm2Quap, qm2Mcmc);
  B.rgens = r.filter(x => !rGrid.includes(x) && !rBeta.includes(x) && !rDrop.includes(x)).concat(qm2RQuap, qm2RMcmc);
  B.boss = qm2Boss;
  P.rnote = R_NOTES.rethink2[5].concat(['g <- expand.grid(a = seq(0, 1, length.out = 100), b = seq(0, 1, length.out = 100))', 'nrow(g)   # 10,000: grids explode with parameters']);
  B.rnote = ['m <- quap(alist(W ~ dbinom(W + L, p), p ~ dunif(0, 1)), data = list(W = 6, L = 3))', 'precis(m)   # mean = MAP, sd from the curvature',
    'p <- rep(NA, 1000); p[1] <- 0.5', 'for (i in 2:1000) {', '  p_new <- rnorm(1, p[i - 1], 0.1)', '  if (p_new < 0) p_new <- abs(p_new); if (p_new > 1) p_new <- 2 - p_new   # reflect', '  r <- dbinom(6, 9, p_new) / dbinom(6, 9, p[i - 1])', '  p[i] <- ifelse(runif(1) < r, p_new, p[i - 1])', '}'];
}
CH2_LESSONS.purple += `
<h4>Grid approximation</h4>
${kt([['Grid', 'A list of candidate values of p', 'seq(0, 1, length.out = 20)'], ['Unstandardized posterior', 'Prior × likelihood at each grid point', 'prior * dbinom(W, N, p_grid)'], ['Posterior', 'Rescaled to sum to 1', 'divide by the sum']])}
<p style="margin-top:10px">Exact up to the grid spacing, but a model with k parameters and m points each needs m<sup>k</sup> evaluations: 100 points × 3 parameters = 1,000,000. That is why the next belt needs other engines.</p>`;
CH2_LESSONS.brown = `
${kt([['Quadratic approximation', 'A Gaussian at the posterior peak', 'mean = MAP (optimizer); sd = 1/√curvature'], ['Curvature', 'How sharply the log-posterior bends at the peak', 'minus the second derivative of log posterior'], ['MCMC (Metropolis)', 'A chain of draws that visits values in proportion to the posterior', 'propose → accept with min(1, ratio) → repeat']])}
<h4>Quadratic approximation</h4>
<div class="eq">sd = 1 / √curvature &nbsp;·&nbsp; binomial, flat prior: sd = √(p̂(1 − p̂) / N)</div>
<p class="terms">p̂ = W / N, the MAP · N = trials · curvature = −(second derivative of log posterior at p̂)</p>
${panels([['6 W in 9', qm2Overlay(6, 9, { w: 140, h: 80 })], ['24 W in 36', qm2Overlay(24, 36, { w: 140, h: 80 })]])}
<p class="terms">Solid = exact posterior · dashed = quadratic approximation. For 6 W in 9 the Gaussian’s sd is 0.157 vs the exact 0.139; with 4× the data they almost coincide. Near 0 or 1 with few data, the Gaussian spills outside [0, 1].</p>
<h4>Metropolis, one step</h4>
<ol><li>From the current p, propose a nearby p′.</li><li>Compute r = min(1, posterior(p′) / posterior(p)). Pr(data) cancels, so likelihood × prior is enough.</li><li>Draw u ~ Uniform(0, 1). If u &lt; r, move to p′; otherwise record p again.</li><li>Repeat. The histogram of the draws approximates the posterior; any summary (mean, Pr(p &gt; 0.5)) is the same summary of the draws.</li></ol>
<p>Steps too small: the chain accepts almost everything but crawls. Steps too large: it rejects almost everything and gets stuck.</p>`;



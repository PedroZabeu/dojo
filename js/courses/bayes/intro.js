// ================= Course: Bayesian Reasoning Basics =================
const f2 = x => fx(x, 2), f3 = x => fx(x, 3);
const pc = x => `${+(x * 100).toFixed(1)}%`;

// Venn diagram with counts in each region
function venn(la, lb, a, ab, b, none) {
  return `<svg class="venn" viewBox="0 0 320 180" role="img" aria-label="Venn diagram: ${la} only ${a}, both ${ab}, ${lb} only ${b}, neither ${none}">
    <rect x="4" y="4" width="312" height="172" rx="12" fill="var(--surface)" stroke="#C9CDCB" stroke-width="1.4"/>
    <circle cx="125" cy="92" r="62" fill="#3B82F6" fill-opacity=".14" stroke="#3B82F6" stroke-width="1.6"/>
    <circle cx="195" cy="92" r="62" fill="#E5A23A" fill-opacity=".16" stroke="#C98516" stroke-width="1.6"/>
    <text x="95" y="30" class="vl2" text-anchor="middle">${la}</text><text x="226" y="30" class="vl2" text-anchor="middle">${lb}</text>
    <text x="100" y="98" class="vn" text-anchor="middle">${a}</text><text x="160" y="98" class="vn" text-anchor="middle">${ab}</text><text x="220" y="98" class="vn" text-anchor="middle">${b}</text>
    <text x="290" y="164" class="vn" text-anchor="middle">${none}</text><text x="290" y="146" class="vs" text-anchor="middle">neither</text>
  </svg>`;
}
// 2x2 table: rows A / not A, columns B / not B, with totals
function table2(la, lb, c, opt = {}) {
  const [ab, anb, nab, nanb] = c, fmt = opt.fmt || (v => v), q = opt.q;
  const cell = (i, v) => q === i ? '<b class="qm">?</b>' : v === null ? '' : fmt(v);
  const tot = (u, v) => u === null || v === null ? '' : fmt(u + v);
  return tbl(['', lb, `not ${lb}`, 'Total'], [
    [`<b>${la}</b>`, cell(0, ab), cell(1, anb), q === 4 ? '<b class="qm">?</b>' : tot(ab, anb)],
    [`<b>not ${la}</b>`, cell(2, nab), cell(3, nanb), q === 5 ? '<b class="qm">?</b>' : tot(nab, nanb)],
    ['<b>Total</b>', q === 6 ? '<b class="qm">?</b>' : tot(ab, nab), q === 7 ? '<b class="qm">?</b>' : tot(anb, nanb), opt.total !== undefined ? fmt(opt.total) : tot(ab + anb, nab + nanb)],
  ]);
}
// two-level probability tree
function tree(la, lb, pA, pBgA, pBgN, ask) {
  const L = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#AEB4B0" stroke-width="1.6"/>`;
  const T = (x, y, s, cls = 'tl', a = 'start') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${a}">${s}</text>`;
  const v = (p, k) => ask === k ? '?' : fr(p, 3);
  return `<svg class="tree" viewBox="0 0 340 200" role="img" aria-label="Probability tree">
    ${L(16, 100, 130, 50)}${L(16, 100, 130, 150)}${L(130, 50, 240, 22)}${L(130, 50, 240, 78)}${L(130, 150, 240, 122)}${L(130, 150, 240, 178)}
    <circle cx="16" cy="100" r="4" fill="#5F646D"/><circle cx="130" cy="50" r="3" fill="#5F646D"/><circle cx="130" cy="150" r="3" fill="#5F646D"/>
    ${T(130, 38, la, 'tn', 'middle')}${T(130, 172, 'not ' + la, 'tn', 'middle')}
    ${T(62, 66, v(pA, 'a'), 'tl', 'end')}${T(62, 144, v(1 - pA, 'na'), 'tl', 'end')}
    ${T(246, 26, lb, 'tn')}${T(246, 82, 'not ' + lb, 'tn')}${T(246, 126, lb, 'tn')}${T(246, 182, 'not ' + lb, 'tn')}
    ${T(185, 28, v(pBgA, 'ba'), 'tl', 'middle')}${T(185, 78, v(1 - pBgA, 'nba'), 'tl', 'middle')}${T(185, 128, v(pBgN, 'bn'), 'tl', 'middle')}${T(185, 178, v(1 - pBgN, 'nbn'), 'tl', 'middle')}
  </svg>`;
}
const doors = (n, open, pick) => `<span class="doors">${Array.from({ length: n }, (_, i) => `<span class="door${open.includes(i) ? ' open' : ''}${i === pick ? ' pick' : ''}">${open.includes(i) ? 'goat' : i + 1}</span>`).join('')}</span>`;
const tenths = [.1, .2, .3, .4, .5, .6, .7, .8, .9];

// ---------- WHITE: probability basics ----------
const iWhite = [
  { d: 1, f: () => { const r = rint(2, 9), b = rint(2, 9), a = r / (r + b);
    return NUM({ q: `A bag has <b>${r}</b> red and <b>${b}</b> blue marbles. You draw one at random. What is P(red)? Round to 2 decimals.`, ans: a, tol: .006,
      h: 'P(event) = favorable outcomes ÷ all equally likely outcomes.', s: [`Favorable: ${r} red. All outcomes: ${r} + ${b} = ${r + b}.`, `P(red) = ${r} / ${r + b}.`], e: `P(red) = ${r} / ${r + b} = <b>${f2(a)}</b>.` }); } },
  { d: 1, f: () => { const p = pick([.15, .2, .25, .3, .35, .4, .45, .6, .7, .85]), ev = pick(['it rains tomorrow', 'a client renews', 'a model passes validation', 'a shipment arrives late']);
    return NUM({ q: `P(${ev}) = ${p}. What is the probability that this does <b>not</b> happen?`, ans: 1 - p, tol: .006,
      h: 'An event and its complement cover every possibility, so P(A) + P(not A) = 1.', s: [`P(not A) = 1 − P(A) = 1 − ${p}.`], e: `P(not A) = 1 − ${p} = <b>${fr(1 - p, 2)}</b>.` }); } },
  cq(1, 'A probability is always…', 'A number from 0 to 1', ['A number from −1 to 1', 'A whole number from 0 to 1', 'Any number above 0'],
    'Think of “impossible” and “certain”.', '0 means impossible, 1 means certain. Every probability lies in between.'),
  { d: 2, f: () => { const N = rint(20, 40), z = rint(3, 8), x = rint(z + 3, 15), y = rint(z + 2, 12), a = (x + y - z) / N;
    return NUM({ q: `A team has ${N} analysts. ${x} know Python, ${y} know R, and ${z} know both. You pick one at random. What is P(knows Python <b>or</b> R)? Round to 2 decimals.`,
      v: venn('Python', 'R', x - z, z, y - z, N - x - y + z), ans: a, tol: .006,
      h: 'P(A or B) = P(A) + P(B) − P(A and B). Subtract the overlap, or you count it twice.', s: [`P(Python) + P(R) − P(both) = ${x}/${N} + ${y}/${N} − ${z}/${N}.`, `= ${x + y - z} / ${N}.`],
      e: `(${x} + ${y} − ${z}) / ${N} = ${x + y - z} / ${N} = <b>${f2(a)}</b>. The ${z} who know both were counted in both groups.` }); } },
  { d: 2, f: () => { const k = rint(2, 4), A = [2, 4, 6], B = [1, 2, 3, 4, 5, 6].filter(v => v > k), U = [...new Set([...A, ...B])], a = U.length / 6;
    return NUM({ q: `Roll a fair die. Event A: the result is even. Event B: the result is greater than ${k}. What is P(A or B)? Round to 2 decimals.`, ans: a, tol: .006,
      h: 'List the faces in A, the faces in B, and count the faces that are in at least one of them.', s: [`A = {2, 4, 6}. B = {${B.join(', ')}}.`, `A or B = {${U.sort().join(', ')}}: ${U.length} of 6 faces.`],
      e: `A or B = {${U.sort().join(', ')}}, so P = ${U.length}/6 = <b>${f2(a)}</b>.` }); } },
  { d: 3, f: () => { const s = rint(3, 11), n = Array.from({ length: 6 }, (_, i) => i + 1).filter(i => s - i >= 1 && s - i <= 6).length, a = n / 36;
    return NUM({ q: `You roll two fair dice. What is the probability that they sum to <b>${s}</b>? Round to 3 decimals.`, ans: a, tol: .0015,
      h: 'There are 6 × 6 = 36 equally likely pairs. Count the pairs that sum to the target.', s: [`Pairs: ${Array.from({ length: 6 }, (_, i) => i + 1).filter(i => s - i >= 1 && s - i <= 6).map(i => `(${i}, ${s - i})`).join(', ')}.`, `That is ${n} of 36.`],
      e: `${n} pairs out of 36: P = ${n}/36 = <b>${f3(a)}</b>.` }); } },
  cq(3, 'Events A and B are mutually exclusive (they cannot both happen) and each has probability above 0. Are they independent?', 'No: A happening rules out B',
    ['Yes: they never occur together', 'Yes, whenever P(A) equals P(B)', 'Only when P(A) + P(B) equals 1'],
    'Independent means knowing A does not change the chance of B.', 'If A happens, B is impossible, so P(B | A) = 0 ≠ P(B). Mutually exclusive events with positive probability are dependent.'),
];

// ---------- YELLOW: Venn diagrams and probability matrices ----------
function randCounts() { for (;;) { const c = [rint(5, 30), rint(5, 30), rint(5, 30), rint(5, 40)]; if (sum(c) >= 50) return c; } }
const iYellow = [
  { d: 1, f: () => { const [ab, anb, nab, nn] = randCounts(), N = ab + anb + nab + nn, a = (ab + anb) / N;
    return NUM({ q: `The Venn diagram shows ${N} customers by product bought. What is P(bought A)? Round to 2 decimals.`, v: venn('A', 'B', anb, ab, nab, nn), ans: a, tol: .006,
      h: 'Everything inside circle A counts, including the overlap.', s: [`Inside A: ${anb} (A only) + ${ab} (both) = ${ab + anb}.`, `Divide by the total, ${N}.`], e: `(${anb} + ${ab}) / ${N} = <b>${f2(a)}</b>.` }); } },
  { d: 1, f: () => { const A = rint(20, 50), both = rint(5, A - 5);
    return NUM({ q: `${A} employees use Excel and ${both} of them also use Python. How many use Excel but <b>not</b> Python?`, ans: A - both,
      h: 'Circle “Excel” is split into “Excel only” and the overlap.', s: [`Excel only = Excel total − both = ${A} − ${both}.`], e: `${A} − ${both} = <b>${A - both}</b>.` }); } },
  { d: 2, f: () => { const c = randCounts(), q = rint(0, 3), N = sum(c), rows = [c[0] + c[1], c[2] + c[3]], cols = [c[0] + c[2], c[1] + c[3]];
    const shown = c.map((v, i) => i === q ? null : v), same = q < 2 ? [rows[0], c[1 - q]] : [rows[1], c[5 - q]];
    return NUM({ q: 'Fill the missing cell of the count matrix (rows: churned or not; columns: used discount or not).',
      v: tbl(['', 'Discount', 'No discount', 'Total'], [['<b>Churned</b>', shown[0] ?? '<b class="qm">?</b>', shown[1] ?? '<b class="qm">?</b>', rows[0]], ['<b>Stayed</b>', shown[2] ?? '<b class="qm">?</b>', shown[3] ?? '<b class="qm">?</b>', rows[1]], ['<b>Total</b>', cols[0], cols[1], N]]),
      ans: c[q], h: 'Each row adds up to its row total.', s: [`Row total = ${same[0]}; the other cell in that row is ${same[1]}.`, `Missing = ${same[0]} − ${same[1]}.`], e: `${same[0]} − ${same[1]} = <b>${c[q]}</b>.` }); } },
  { d: 2, f: () => { let pa, pb, pab; do { pa = pick(tenths); pb = pick(tenths); pab = pick([.05, .1, .15, .2, .25, .3]); } while (pab > Math.min(pa, pb) || pa + pb - pab > 1);
    return NUM({ q: `P(A) = ${pa}, P(B) = ${pb}, P(A and B) = ${pab}. What is P(A or B)?`, ans: pa + pb - pab, tol: .006,
      h: 'Addition rule: P(A or B) = P(A) + P(B) − P(A and B).', s: [`${pa} + ${pb} − ${pab}.`], e: `${pa} + ${pb} − ${pab} = <b>${fr(pa + pb - pab, 2)}</b>.` }); } },
  { d: 2, f: () => { let pa, pb, pab; do { pa = pick(tenths); pb = pick(tenths); pab = pick([.05, .1, .15, .2, .25, .3]); } while (pab > Math.min(pa, pb) || pa + pb - pab > 1);
    const a = 1 - (pa + pb - pab);
    return NUM({ q: `P(A) = ${pa}, P(B) = ${pb}, P(A and B) = ${pab}. What is the probability of <b>neither</b> A nor B?`, ans: a, tol: .006,
      h: '“Neither” is everything outside both circles: 1 − P(A or B).', s: [`P(A or B) = ${pa} + ${pb} − ${pab} = ${fr(pa + pb - pab, 2)}.`, `Neither = 1 − ${fr(pa + pb - pab, 2)}.`],
      e: `1 − ${fr(pa + pb - pab, 2)} = <b>${fr(a, 2)}</b>.` }); } },
  { d: 3, f: () => { let pa, pb, pab; do { pa = pick(tenths); pb = pick(tenths); pab = pick([.05, .1, .15, .2, .25, .3]); } while (pab > Math.min(pa, pb) || pa + pb - pab > 1);
    const cells = [pab, pa - pab, pb - pab, 1 - pa - pb + pab], q = rint(1, 3), names = ['A and B', 'A and not B', 'not A and B', 'not A and not B'];
    const steps = [[], [`Row A must add to P(A) = ${pa}.`, `A and not B = ${pa} − ${pab}.`], [`Column B must add to P(B) = ${pb}.`, `not A and B = ${pb} − ${pab}.`], [`A and not B = ${fr(pa - pab, 2)}, not A and B = ${fr(pb - pab, 2)}.`, `The four cells sum to 1: 1 − ${pab} − ${fr(pa - pab, 2)} − ${fr(pb - pab, 2)}.`]][q];
    return NUM({ q: `Build the probability matrix. P(A) = ${pa}, P(B) = ${pb}, P(A and B) = ${pab}. What goes in the cell <b>${names[q]}</b>?`,
      v: tbl(['', 'B', 'not B', 'Total'], [['<b>A</b>', pab, q === 1 ? '<b class="qm">?</b>' : '', pa], ['<b>not A</b>', q === 2 ? '<b class="qm">?</b>' : '', q === 3 ? '<b class="qm">?</b>' : '', ''], ['<b>Total</b>', pb, '', 1]]),
      ans: cells[q], tol: .006, h: 'Rows add to the row totals, columns add to the column totals, and all four cells add to 1.', s: steps, e: `${names[q]} = <b>${fr(cells[q], 2)}</b>. Full matrix: ${cells.map((v, i) => `${names[i]} ${fr(v, 2)}`).join(', ')}.` }); } },
  cq(3, 'In a 2×2 probability matrix with rows A / not A and columns B / not B, which cell is the region <b>outside both circles</b> of the Venn diagram?', 'not A and not B', ['A and B', 'A and not B', 'not A and B'],
    'Outside both circles means neither event happens.', 'Each Venn region is one cell: the overlap is A and B, the two crescents are A only and B only, and the outside is not A and not B.'),
];

// ---------- ORANGE: conditional probability ----------
const iOrange = [
  { d: 1, f: () => { const c = randCounts(), N = sum(c), a = c[0] / (c[0] + c[2]);
    return NUM({ q: `Among ${N} leads, the matrix shows who got a call and who converted. What is P(converted | called)? Round to 2 decimals.`, v: table2('Converted', 'Called', c), ans: a, tol: .006,
      h: '“Given called” means you only look at the Called column.', s: [`Called column total: ${c[0]} + ${c[2]} = ${c[0] + c[2]}.`, `Converted inside that column: ${c[0]}. Divide.`], e: `${c[0]} / ${c[0] + c[2]} = <b>${f2(a)}</b>.` }); } },
  cq(1, 'P(A | B) reads as…', 'The probability of A, given that B happened', ['The probability that both A and B happened', 'The probability of B, given that A happened', 'The probability of A, divided by that of B'],
    'The bar means “given”.', 'P(A | B) restricts attention to the cases where B happened and asks how often A happens there.'),
  { d: 2, f: () => { const c = randCounts(), a = c[0] / (c[0] + c[1]);
    return NUM({ q: 'Using the same kind of matrix: what is P(called | converted)? Round to 2 decimals.', v: table2('Converted', 'Called', c), ans: a, tol: .006,
      h: 'Now the condition is “converted”: look only at the Converted row.', s: [`Converted row total: ${c[0]} + ${c[1]} = ${c[0] + c[1]}.`, `Called inside that row: ${c[0]}. Divide.`], e: `${c[0]} / ${c[0] + c[1]} = <b>${f2(a)}</b>. Compare with P(converted | called) = ${c[0]} / ${c[0] + c[2]} = ${f2(c[0] / (c[0] + c[2]))}: the two are different.` }); } },
  { d: 2, f: () => { const pb = pick([.2, .25, .4, .5, .6, .8]), pab = pick([.05, .1, .15, .2].filter(v => v < pb)), a = pab / pb;
    return NUM({ q: `P(A and B) = ${pab} and P(B) = ${pb}. What is P(A | B)? Round to 2 decimals.`, ans: a, tol: .006,
      h: 'P(A | B) = P(A and B) / P(B), where P(A and B) is the joint probability and P(B) the probability of the condition.', s: [`${pab} / ${pb}.`], e: `${pab} / ${pb} = <b>${f2(a)}</b>.` }); } },
  cq(2, 'A test detects 95% of sick people: P(positive | sick) = 0.95. Does that mean P(sick | positive) = 0.95?', 'No: it also depends on the base rate',
    ['Yes: the two conditionals are equal', 'Yes, as long as the test is accurate', 'No: P(sick | positive) is always higher'],
    'Swap what you know and what you ask.', 'Confusing P(A | B) with P(B | A) is the classic “inverse fallacy”. P(sick | positive) also depends on how rare the disease is.'),
  { d: 3, f: () => { const pa = pick([.2, .3, .4, .5, .6]), pb = pick([.2, .3, .4, .5]), N = 100, indep = Math.random() < .5;
    let c = [pa * pb * N, pa * (1 - pb) * N, (1 - pa) * pb * N, (1 - pa) * (1 - pb) * N].map(Math.round); if (!indep) c = [c[0] + 6, c[1] - 6, c[2] - 6, c[3] + 6];
    const pA = (c[0] + c[1]) / N, pAgB = c[0] / (c[0] + c[2]);
    return MC({ q: 'Are A and B independent in this matrix of 100 cases?', v: table2('A', 'B', c), a: indep ? 'Yes: P(A | B) is equal to P(A)' : 'No: P(A | B) differs from P(A)', x: [indep ? 'No: P(A | B) differs from P(A)' : 'Yes: P(A | B) is equal to P(A)', 'Cannot tell without more data'],
      h: 'Independent means knowing B does not change the chance of A: compare P(A | B) with P(A).', s: [`P(A) = ${c[0] + c[1]}/100 = ${f2(pA)}.`, `P(A | B) = ${c[0]}/${c[0] + c[2]} = ${f2(pAgB)}.`],
      e: `P(A) = ${f2(pA)} and P(A | B) = ${f2(pAgB)}. ${indep ? 'Equal, so A and B are independent.' : 'Different, so knowing B changes the chance of A: dependent.'}` }); } },
  { d: 3, f: () => { const [cond, ev, a, hint] = pick([['the card is a heart', 'it is an ace', 1 / 13, '13 hearts, 1 of them an ace'], ['the card is red', 'it is a heart', 1 / 2, '26 red cards, 13 of them hearts'], ['the card is a face card (J, Q, K)', 'it is a king', 1 / 3, '12 face cards, 4 of them kings'], ['the card is a king', 'it is a face card', 1, '4 kings, all of them face cards'], ['the card is black', 'it is a black ace', 1 / 13, '26 black cards, 2 of them aces']]);
    return NUM({ q: `You draw one card from a standard 52-card deck. You learn that ${cond}. What is the probability that ${ev}? Round to 3 decimals.`, ans: a, tol: .0015,
      h: 'Shrink the deck to the cards that satisfy the condition, then count.', s: [`The condition leaves ${hint}.`], e: `${hint}: <b>${f3(a)}</b>.` }); } },
];

// ---------- GREEN: multiplication rule and total probability ----------
const iGreen = [
  { d: 1, f: () => { const p = pick([.4, .5, .6, .7, .8]), q = pick([.1, .15, .2, .25, .3]);
    return NUM({ q: `${pc(p)} of clients are retail. Among retail clients, ${pc(q)} churn. What is P(retail <b>and</b> churn)? Round to 3 decimals.`, ans: p * q, tol: .0015,
      h: 'Multiplication rule: P(A and B) = P(A) × P(B | A), where P(B | A) is the chance of B among cases with A.', s: [`${p} × ${q}.`], e: `${p} × ${q} = <b>${f3(p * q)}</b>.` }); } },
  { d: 1, f: () => { const p = pick([.5, .6, .8, .9]), q = pick([.3, .5, .7]);
    return NUM({ q: `Two independent servers are up with probabilities ${p} and ${q}. What is the probability that <b>both</b> are up? Round to 2 decimals.`, ans: p * q, tol: .006,
      h: 'For independent events, P(A and B) = P(A) × P(B).', s: [`${p} × ${q}.`], e: `${p} × ${q} = <b>${fr(p * q, 3)}</b>.` }); } },
  { d: 2, f: () => { const r = rint(3, 7), b = rint(3, 7), n = r + b, a = r / n * (r - 1) / (n - 1);
    return NUM({ q: `A bag has ${r} red and ${b} blue marbles. You draw two <b>without replacement</b>. What is P(both red)? Round to 3 decimals.`, ans: a, tol: .0015,
      h: 'P(red, then red) = P(first red) × P(second red | first red). After the first draw, one red is gone.', s: [`First red: ${r}/${n}.`, `Second red given first red: ${r - 1}/${n - 1}.`, `Multiply: ${r}/${n} × ${r - 1}/${n - 1}.`],
      e: `${r}/${n} × ${r - 1}/${n - 1} = <b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => { const a = pick([.3, .4, .6, .7]), da = pick([.01, .02, .03, .05]), db = pick([.02, .04, .06, .08]), ans = a * da + (1 - a) * db;
    return NUM({ q: `Machine A makes ${pc(a)} of the parts with a ${pc(da)} defect rate. Machine B makes the rest with a ${pc(db)} defect rate. What is P(a random part is defective)? Round to 3 decimals.`,
      v: tree('Machine A', 'Defect', a, da, db), ans, tol: .0015,
      h: 'Law of total probability: P(D) = P(D | A) P(A) + P(D | B) P(B). Follow every branch that ends in “defect” and add.', s: [`Via A: ${a} × ${da} = ${fr(a * da, 4)}.`, `Via B: ${fr(1 - a, 2)} × ${db} = ${fr((1 - a) * db, 4)}.`, 'Add the two paths.'],
      e: `${fr(a * da, 4)} + ${fr((1 - a) * db, 4)} = <b>${f3(ans)}</b>.` }); } },
  cq(2, 'In a probability tree, how do you get the probability of one complete path?', 'Multiply the branches along the path', ['Add the branches along the path', 'Average the branches along the path', 'Multiply the first and last branch only'],
    'Each step is “and then”.', 'A path is a chain of “and” events: P(A) × P(B | A). Then you add across paths that lead to the same outcome.'),
  { d: 3, f: () => { const sh = pick([[.5, .3, .2], [.4, .4, .2], [.6, .25, .15], [.2, .3, .5]]), dr = [pick([.01, .02]), pick([.03, .04]), pick([.05, .06, .08])], ans = sum(sh.map((s, i) => s * dr[i]));
    return NUM({ q: `Three suppliers deliver ${sh.map(pc).join(', ')} of the stock, with defect rates ${dr.map(pc).join(', ')}. What is P(defective)? Round to 3 decimals.`, ans, tol: .0015,
      h: 'P(D) = Σ P(D | supplier i) × P(supplier i). One term per supplier.', s: [`Terms: ${sh.map((s, i) => `${s} × ${dr[i]} = ${fr(s * dr[i], 4)}`).join('; ')}.`, 'Add them.'],
      e: `${sh.map((s, i) => fr(s * dr[i], 4)).join(' + ')} = <b>${f3(ans)}</b>.` }); } },
  cq(3, 'The branches coming out of one node of a probability tree must…', 'Add up to 1', ['Be equal', 'Multiply to 1', 'Add up to the parent’s probability'],
    'They list every possible next outcome.', 'From any node, the branches are all the possibilities for the next step, so they sum to 1.'),
];

// ---------- BLUE: Bayes' theorem ----------
function testProblem() { const p = pick([.001, .005, .01, .02, .05, .1]), s = pick([.9, .95, .99]), f = pick([.01, .02, .05, .1]); return { p, s, f, post: s * p / (s * p + f * (1 - p)), ev: s * p + f * (1 - p) }; }
const iBlue = [
  { d: 1, f: () => { let la, pa, pb; do { la = pick([.6, .7, .8, .9]); pa = pick([.1, .2, .3]); pb = pick([.2, .3, .4, .5]); } while (la * pa / pb >= 1);
    const a = la * pa / pb;
    return NUM({ q: `P(B | A) = ${la}, P(A) = ${pa}, P(B) = ${pb}. What is P(A | B)? Round to 2 decimals.`, ans: a, tol: .006,
      h: 'Bayes: P(A | B) = P(B | A) × P(A) / P(B).', s: [`Numerator: ${la} × ${pa} = ${fr(la * pa, 3)}.`, `Divide by ${pb}.`], e: `${fr(la * pa, 3)} / ${pb} = <b>${f2(a)}</b>.` }); } },
  cq(1, 'Which is Bayes’ theorem?', 'P(A | B) = P(B | A) × P(A) / P(B)', ['P(A | B) = P(B | A) × P(B) / P(A)', 'P(A | B) = P(B | A) × P(A) × P(B)', 'P(A | B) = P(A and B) / P(A)'],
    'It turns P(B | A) into P(A | B).', 'Bayes’ theorem flips a conditional: multiply by the prior P(A) and divide by P(B).'),
  { d: 2, f: () => { let t; do t = testProblem(); while (t.post > .6 || t.post < .1 || Math.abs(t.post - .5) < .08);
    const { p, s, f, post } = t, N = 100000, tp = Math.round(N * p * s), fp = Math.round(N * (1 - p) * f), rp = x => `${Math.round(x * 100)}%`;
    return MC({ q: `A disease affects ${pc(p)} of people. The test catches ${pc(s)} of sick people and gives a false positive for ${pc(f)} of healthy people. You test positive. P(sick | positive) is closest to…`,
      v: tree('Sick', 'Positive', p, s, f), a: `About ${rp(post)}`, x: [`About ${rp(s)}`, `About ${pc(p)}`, 'About 50%'],
      h: 'Picture 100,000 people. Count the sick who test positive and the healthy who test positive, then take the sick share of all positives.', s: [`Sick and positive: ${(N * p).toLocaleString('en-US')} × ${s} ≈ ${tp.toLocaleString('en-US')}. Healthy and positive: ${(N * (1 - p)).toLocaleString('en-US')} × ${f} ≈ ${fp.toLocaleString('en-US')}.`],
      e: `<b>About ${rp(post)}</b>. Of 100,000 people, about ${tp.toLocaleString('en-US')} sick and ${fp.toLocaleString('en-US')} healthy people test positive, so P(sick | +) = ${f2(post)}. ${pc(s)} is P(positive | sick), the swapped conditional; ${pc(p)} ignores the test. When the disease is rare, most positives are false.` }); } },
  { d: 2, f: () => { let a, da, db, va, vb; do { a = pick([.3, .4, .6, .7]); da = pick([.01, .02, .03]); db = pick([.04, .05, .06]); va = a * da; vb = (1 - a) * db; } while (Math.max(va, vb) < 1.25 * Math.min(va, vb));
    const ans = va > vb ? 'Machine A' : 'Machine B', big = a > .5 ? 'Machine A' : 'Machine B';
    return MC({ q: `Machine A makes ${pc(a)} of the parts (defect rate ${pc(da)}); machine B makes the rest (defect rate ${pc(db)}). A part is defective. Which machine did it more likely come from?`,
      v: tree('Machine A', 'Defect', a, da, db), a: ans, x: [ans === 'Machine A' ? 'Machine B' : 'Machine A', 'Both equally likely', 'Not enough information'],
      h: 'P(machine | defect) ∝ P(machine) × P(defect | machine). Compare the two paths of the tree that end in “defect”.', s: [`Via A: ${a} × ${da} = ${fr(va, 4)}.`, `Via B: ${fr(1 - a, 2)} × ${db} = ${fr(vb, 4)}.`],
      e: `<b>${ans}</b>. Its path carries ${fr(Math.max(va, vb), 4)} against ${fr(Math.min(va, vb), 4)}, and both are divided by the same P(defect), so P(${ans === 'Machine A' ? 'A' : 'B'} | defect) = ${f2(Math.max(va, vb) / (va + vb))}. ${ans === big ? 'It makes more of the parts and enough defects to stay ahead.' : 'It makes fewer parts, but its higher defect rate outweighs that.'}` }); } },
  cq(2, 'A test is 99% accurate both ways and the disease affects 1 in 1,000 people. After a positive test, the chance of being sick is closest to…', '9%', ['99%', '50%', '1%'],
    'Out of 100,000 people, count the sick who test positive and the healthy who test positive.', 'About 99 true positives against 999 false positives: 99 / 1,098 ≈ 9%. Ignoring the base rate is the most common Bayes mistake.'),
  { d: 3, f: () => { const N = 10000, p = pick([.01, .02, .05]), s = pick([.9, .8]), f = pick([.05, .1]), tp = Math.round(N * p * s), fp = Math.round(N * (1 - p) * f);
    return NUM({ q: `Natural frequencies. Out of ${N.toLocaleString('en-US')} people, ${pc(p)} have the condition. The test flags ${pc(s)} of them and ${pc(f)} of the rest. How many people test positive in total?`, ans: tp + fp,
      h: 'Count true positives (sick and flagged) and false positives (healthy and flagged), then add.', s: [`Sick: ${Math.round(N * p)}. Flagged among them: ${Math.round(N * p)} × ${s} = ${tp}.`, `Healthy: ${Math.round(N * (1 - p))}. Flagged among them: ${Math.round(N * (1 - p))} × ${f} = ${fp}.`, `Add ${tp} + ${fp}.`],
      e: `${tp} + ${fp} = <b>${tp + fp}</b>. Only ${tp} of them are sick, so P(sick | +) = ${tp}/${tp + fp} = ${f2(tp / (tp + fp))}.` }); } },
  { d: 3, f: () => { let sh, dr, parts, j; do { sh = pick([[.5, .3, .2], [.4, .4, .2], [.6, .25, .15]]); dr = [pick([.01, .02]), pick([.03, .04]), pick([.05, .08])]; parts = sh.map((v, i) => v * dr[i]); j = parts.indexOf(Math.max(...parts)); } while (parts.some((v, i) => i !== j && parts[j] < 1.15 * v));
    const labs = ['Supplier 1', 'Supplier 2', 'Supplier 3'];
    return MC({ q: `Suppliers 1, 2, 3 deliver ${sh.map(pc).join(', ')} of the stock with defect rates ${dr.map(pc).join(', ')}. A part is defective. Which supplier did it most likely come from?`,
      a: labs[j], x: labs.filter((_, i) => i !== j).concat(['All three equally']),
      h: 'P(supplier | defect) ∝ P(supplier) × P(defect | supplier). The common divisor P(defect) does not change the ranking.', s: [`Paths: ${parts.map((v, i) => `${sh[i]} × ${dr[i]} = ${fr(v, 4)}`).join('; ')}.`],
      e: `<b>${labs[j]}</b>: its share × defect rate, ${fr(parts[j], 4)}, is the largest of ${parts.map(v => fr(v, 4)).join(', ')}. ${j === 0 ? 'The biggest supplier wins here.' : 'It is not the biggest supplier: its higher defect rate outweighs its smaller share.'}` }); } },
];

// ---------- PURPLE: prior, likelihood, posterior ----------
const ROLES = [['prior', 'P(sick)'], ['likelihood', 'P(positive | sick)'], ['evidence', 'P(positive)'], ['posterior', 'P(sick | positive)']];
const iPurple = [
  { d: 1, f: () => { const [r, a] = pick(ROLES);
    return MC({ q: `In the medical test problem, which quantity is the <b>${r}</b>?`, a, x: ROLES.filter(z => z[0] !== r).map(z => z[1]),
      h: 'Prior: before the data. Likelihood: data given the hypothesis. Evidence: data overall. Posterior: hypothesis given the data.',
      e: `The ${r} is ${a}. In Bayes’ terms: posterior = likelihood × prior / evidence.` }); } },
  cq(1, 'The prior represents…', 'Your belief about a hypothesis before the data', ['Your belief about a hypothesis after the data', 'The probability of the data under a hypothesis', 'The average probability of the data overall'],
    '“Prior” as in “before”.', 'The prior is your plausibility for the hypothesis before the new evidence arrives.'),
  { d: 2, f: () => { let t; do t = testProblem(); while (Math.abs(1 - t.s - t.f) < 1e-9);
    const { p, s, f, post } = t, q = f3(post), q1 = f3(1 - post), post2 = s * post / (s * post + f * (1 - post));
    return MC({ q: `After one positive test your probability of being sick is ${q}. You take a second, independent test with the same accuracy (catches ${pc(s)}, false positive rate ${pc(f)}) and it is also positive. Which calculation gives your new probability of being sick?`,
      a: `${s} × ${q} / (${s} × ${q} + ${f} × ${q1})`, x: [`${s} × ${p} / (${s} × ${p} + ${f} × ${fr(1 - p, 3)})`, `${s} × ${q} / (${s} × ${q} + ${f} × ${q})`, `${s} × ${q} / (${s} × ${q} + ${fr(1 - s, 2)} × ${q1})`],
      h: 'Yesterday’s posterior is today’s prior. Run Bayes again with the prior set to the first posterior.', s: [`Prior now: ${q} sick, ${q1} healthy.`, `True positive path: ${s} × ${q}. False positive path: ${f} × ${q1}.`],
      e: `<b>${s} × ${q} / (${s} × ${q} + ${f} × ${q1})</b> = ${f2(post2)}. The first posterior (${q}) replaces the base rate (${p}); the false-positive path uses the false positive rate ${f} and P(healthy) = ${q1}.` }); } },
  { d: 2, f: () => { const q = pick([.1, .2, .3, .5]), h = pick([.7, .8, .9]), num = q * h, den = num + (1 - q) * .5, ans = num / den;
    return NUM({ q: `A coin is either fair or biased. The biased coin lands heads ${pc(h)} of the time. Your prior P(biased) = ${q}. You flip once and get heads. What is P(biased | heads)? Round to 2 decimals.`, ans, tol: .006,
      h: 'Posterior ∝ likelihood × prior, with likelihood P(heads | coin type).', s: [`Biased: ${h} × ${q} = ${fr(num, 3)}.`, `Fair: 0.5 × ${fr(1 - q, 2)} = ${fr((1 - q) * .5, 3)}.`, `Normalize: ${fr(num, 3)} / ${fr(den, 3)}.`],
      e: `${fr(num, 3)} / ${fr(den, 3)} = <b>${f2(ans)}</b>.` }); } },
  tq(2, 'True or false: the likelihood P(data | hypothesis) is the probability that the hypothesis is true.', false,
    'Look at what sits on the left of the bar.', '<b>False.</b> The likelihood is a probability of the data. The probability of the hypothesis given the data is the posterior.'),
  { d: 3, f: () => { const q = pick([.1, .2, .3]), h = pick([.7, .8]), k = rint(2, 4), num = q * h ** k, den = num + (1 - q) * .5 ** k, ans = num / den;
    return MC({ q: `Same setup: prior P(biased) = ${q}, the biased coin lands heads ${pc(h)} of the time. You flip <b>${k} heads in a row</b>. In odds form, the posterior odds for “biased” equal the prior odds times…`,
      a: `(${h} / 0.5)<sup>${k}</sup>`, x: [`(0.5 / ${h})<sup>${k}</sup>`, `(${h} × 0.5)<sup>${k}</sup>`, `${k} × (${h} / 0.5)`],
      h: 'Each head is independent evidence: it multiplies the odds by one likelihood ratio, P(heads | biased) / P(heads | fair).', s: [`One head: ${h} / 0.5 = ${fr(h / .5, 2)}.`, `${k} heads: apply that factor ${k} times.`],
      e: `<b>(${h} / 0.5)<sup>${k}</sup></b>. Likelihoods of independent flips multiply, so the likelihood ratio of ${k} heads is the one-flip ratio ${fr(h / .5, 2)} to the power ${k}. Starting from prior odds ${q} : ${fr(1 - q, 1)}, that gives P(biased | data) ≈ ${f2(ans)}.` }); } },
  { d: 3, f: () => { const po = pick([[1, 9], [1, 4], [1, 3], [2, 3]]), lr = pick([2, 3, 4, 6]), on = po[0] * lr, ans = on / (on + po[1]);
    return NUM({ q: `Odds form of Bayes. Prior odds for hypothesis H are ${po[0]} : ${po[1]}. The evidence is ${lr} times more likely if H is true than if it is false (likelihood ratio = ${lr}). What is P(H | evidence)? Round to 2 decimals.`, ans, tol: .006,
      h: 'Posterior odds = prior odds × likelihood ratio. Then probability = odds for ÷ (odds for + odds against).', s: [`Posterior odds: ${po[0]} × ${lr} : ${po[1]} = ${on} : ${po[1]}.`, `Probability = ${on} / (${on} + ${po[1]}).`],
      e: `${on} / ${on + po[1]} = <b>${f2(ans)}</b>.` }); } },
  cq(3, 'Your prior for a hypothesis is exactly 0. You then see evidence that strongly supports it. Your posterior is…', 'Still 0', ['Close to 1', 'Equal to the likelihood', '0.5'],
    'Posterior ∝ likelihood × prior.', 'Anything times 0 is 0. A prior of exactly 0 can never be updated, which is why priors should leave room for surprises.'),
];

// ---------- BROWN: Monty Hall and other puzzles ----------
const iBrown = [
  cq(1, 'Monty Hall: 3 doors, one car. You pick door 1. The host, who knows where the car is, opens door 3 and shows a goat. What is your chance of winning if you <b>switch</b> to door 2?', '2/3', ['1/3', '1/2', '1'],
    'Your first pick wins 1/3 of the time, and the host never changes that.', 'Your door keeps its 1/3. The host’s informed reveal pushes the remaining 2/3 onto the other closed door. Switch.'),
  { d: 1, f: () => MC({ q: 'Monty Hall in Bayes’ terms. You pick door 1; the host opens door 3. If the car is behind door 2, what is the probability that the host opens door 3?', v: vis([['Doors', doors(3, [2], 0)]]),
      a: '1', x: ['1/2', '1/3', '0'], h: 'The host can open neither your door nor the car door.', e: 'With the car behind door 2, door 3 is the only door the host can open: likelihood = 1. If the car were behind door 1, he would pick door 2 or 3 at random (likelihood 1/2). That 1 vs 1/2 is what favors switching.' }) },
  { d: 2, f: () => { const n = rint(4, 10), k = rint(1, n - 2), a = (n - 1) / (n * (n - k - 1));
    return NUM({ q: `Monty Hall with <b>${n} doors</b>. You pick one. The host, who knows where the car is, opens ${k} other door${k > 1 ? 's' : ''} with goats. You switch to one of the remaining closed doors at random. What is P(win)? Round to 3 decimals.`, ans: a, tol: .0015,
      h: `Your first door holds the car with probability 1/${n}. The other ${n - 1}/${n} is spread over the ${n - k - 1} closed doors you can switch to.`, s: [`P(car not behind your door) = ${n - 1}/${n}.`, `Closed doors to switch to: ${n} − 1 − ${k} = ${n - k - 1}.`, `P(win) = (${n - 1}/${n}) / ${n - k - 1}.`],
      e: `(${n - 1}/${n}) / ${n - k - 1} = <b>${f3(a)}</b>, versus 1/${n} = ${f3(1 / n)} for staying.` }); } },
  { d: 2, f: () => { const g = rint(1, 3), mx = rint(1, 3), sv = rint(1, 3), a = 2 * g / (2 * g + mx);
    return NUM({ q: `There are ${g} box${g > 1 ? 'es' : ''} with two gold coins, ${mx} with one gold and one silver, and ${sv} with two silver. You pick a box at random and draw one coin: it is gold. What is the probability that the other coin in that box is gold? Round to 2 decimals.`, ans: a, tol: .006,
      h: 'Count gold coins, not boxes: each gold coin is an equally likely way to see gold.', s: [`Gold coins in gold-gold boxes: 2 × ${g} = ${2 * g}. Gold coins in mixed boxes: ${mx}.`, `Only the gold-gold boxes have another gold coin: ${2 * g} / (${2 * g} + ${mx}).`],
      e: `${2 * g} / ${2 * g + mx} = <b>${f2(a)}</b>. Silver-silver boxes can never show gold, so they drop out.` }); } },
  { d: 3, f: () => { const n = rint(3, 8), k = rint(1, n - 2), a = 1 / (n - k);
    return NUM({ q: `Ignorant host. ${n} doors, one car. You pick a door. The host does <b>not</b> know where the car is: he opens ${k} other door${k > 1 ? 's' : ''} at random, and by luck they all show goats. You switch to one of the other closed doors. What is P(win)? Round to 3 decimals.`, ans: a, tol: .0015,
      h: 'A random reveal carries no information about which closed door hides the car. All closed doors stay equally likely.', s: [`Closed doors left, including yours: ${n} − ${k} = ${n - k}.`, `Each one has the same chance, 1/${n - k}.`],
      e: `<b>${f3(a)}</b>, the same as staying. Only a host who knows and must avoid the car makes switching better.` }); } },
  { d: 3, f: () => { let pb, r; do { pb = pick([.1, .15, .2, .3]); r = pick([.7, .8, .9]); } while (Math.abs(pb * r - (1 - pb) * (1 - r)) < .03);
    const tb = pb * r, tg = (1 - pb) * (1 - r), up = tb > tg;
    return MC({ q: `${pc(1 - pb)} of a city’s cabs are green and ${pc(pb)} are blue. A witness says the cab in an accident was blue. Tests show the witness names the right color ${pc(r)} of the time.<br>True or false: P(the cab was blue | witness says blue) is above 0.5.`, tf: up,
      h: 'Two ways to hear “blue”: a blue cab named correctly, or a green cab named wrongly. The posterior is above 0.5 only if the first way is the more common one: compare P(blue) × P(right) with P(green) × P(wrong).',
      e: `<b>${up ? 'True' : 'False'}.</b> Blue and called blue: ${pb} × ${r} = ${fr(tb, 3)}. Green and called blue: ${fr(1 - pb, 2)} × ${fr(1 - r, 2)} = ${fr(tg, 3)}. ${up ? 'The correct-call path is larger' : 'The wrong-call path is larger'}, so P(blue | says blue) = ${f2(tb / (tb + tg))}. ${up ? 'The witness is reliable enough to beat the base rate here.' : `A ${pc(r)} reliable witness still loses to the base rate because blue cabs are rare.`}` }); } },
  cq(3, 'In Monty Hall, why does switching win 2/3 of the time?', 'The host’s reveal depends on the car', ['Two doors remain, so each has a 1/2 chance', 'Your first pick drops to 0 after the reveal', 'The car is moved after the host opens a door'],
    'Compare with the ignorant host, where switching gives 1/2.', 'The host must avoid the car. That constraint makes the likelihood of his action differ between hypotheses, and Bayes turns that difference into 2/3 for switching.'),
];

const INTRO_BELTS = [
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#C9CDCB', skill: 'Probability basics', blurb: 'Events, complements, the addition rule.', gens: iWhite },
  { id: 'yellow', name: 'Yellow', color: '#F5C842', edge: '#C99A12', skill: 'Venn diagrams and probability matrices', blurb: 'Draw the events, fill the 2×2.', gens: iYellow },
  { id: 'orange', name: 'Orange', color: '#F28C38', edge: '#C2620F', skill: 'Conditional probability', blurb: 'P(A | B) and independence.', gens: iOrange },
  { id: 'green', name: 'Green', color: '#2E9E61', edge: '#1F7A4D', skill: 'Trees and total probability', blurb: 'Multiply along paths, add across them.', gens: iGreen },
  { id: 'blue', name: 'Blue', color: '#3B82F6', edge: '#2563C9', skill: 'Bayes’ theorem', blurb: 'Flip a conditional; respect the base rate.', gens: iBlue },
  { id: 'purple', name: 'Purple', color: '#8B5CF6', edge: '#6B3FD6', skill: 'Prior, likelihood, posterior', blurb: 'Name the parts and update twice.', gens: iPurple },
  { id: 'brown', name: 'Brown', color: '#8A5A34', edge: '#64401F', skill: 'Monty Hall and other puzzles', blurb: 'Where intuition fails and Bayes does not.', gens: iBrown },
  { id: 'black', name: 'Black', color: '#1C1F24', edge: '#000000', skill: 'Grading', blurb: '10 mixed questions. Pass with 8.', gens: [], exam: true },
];

const INTRO_LESSONS = {
white: `
<div class="eq">P(A) = favorable outcomes / all equally likely outcomes</div>
<p class="terms">A = an event, a set of outcomes · P(A) = its probability, between 0 and 1</p>
<ul><li><b>Complement</b>: P(not A) = 1 − P(A). Rain 0.3 → no rain 0.7.</li>
<li><b>Addition rule</b>: P(A or B) = P(A) + P(B) − P(A and B). Subtract the overlap so you don’t count it twice.</li></ul>
<div class="eq">30 analysts: 18 Python, 12 R, 6 both → P(Python or R) = (18 + 12 − 6) / 30 = <b>0.80</b></div>`,
yellow: `
<p>The same information, drawn two ways. Each Venn region is one cell of the matrix.</p>
${venn('A', 'B', 20, 10, 15, 55)}
${table2('A', 'B', [10, 20, 15, 55])}
<ul style="margin-top:10px"><li>Rows add to the row totals, columns to the column totals.</li><li>Divide every count by the grand total (100) to get the <b>probability matrix</b>; its four cells add to 1.</li></ul>`,
orange: `
<div class="eq">P(A | B) = P(A and B) / P(B)</div>
<p class="terms">P(A | B) = probability of A given B happened · P(A and B) = joint probability · P(B) = probability of the condition</p>
<p>In a matrix, “given B” means: keep only the B column. With the table from the yellow belt, P(A | B) = 10 / 25 = 0.40, but P(B | A) = 10 / 30 = 0.33.</p>
<ul><li>P(A | B) and P(B | A) are different numbers.</li><li><b>Independent</b>: P(A | B) = P(A). Knowing B tells you nothing about A.</li></ul>`,
green: `
<div class="eq">P(A and B) = P(A) × P(B | A)</div>
<div class="eq">P(B) = P(B | A) P(A) + P(B | not A) P(not A)</div>
<p class="terms">P(B | A) = chance of B among cases with A · the second line is the law of total probability</p>
${tree('Machine A', 'Defect', .6, .02, .05)}
<p>P(defect) = 0.6 × 0.02 + 0.4 × 0.05 = 0.012 + 0.020 = <b>0.032</b>. Multiply along a path, add across paths.</p>`,
blue: `
<div class="eq">P(A | B) = P(B | A) × P(A) / P(B)</div>
<p class="terms">P(A | B) = what you want · P(B | A) = the conditional you know · P(A) = base rate · P(B) = total probability of B</p>
<p>Disease in 1% of people; test catches 90%; false positives 5%.</p>
<div class="eq">P(sick | +) = 0.9 × 0.01 / (0.9 × 0.01 + 0.05 × 0.99) = 0.009 / 0.0585 = <b>0.15</b></div>
<p>Natural frequencies make it obvious: of 10,000 people, 90 sick test positive and 495 healthy test positive. Only 90 / 585 are sick.</p>`,
purple: `
<div class="eq">posterior = likelihood × prior / evidence</div>
<p class="terms">prior = P(H), belief before the data · likelihood = P(data | H) · evidence = P(data) · posterior = P(H | data), belief after</p>
<ul><li>Posterior ∝ likelihood × prior. The evidence only rescales.</li>
<li>Updating twice: the first posterior becomes the next prior. With the test above, a second positive moves 0.15 to 0.76.</li>
<li><b>Odds form</b>: posterior odds = prior odds × likelihood ratio. Prior 1 : 9 with LR 6 → 6 : 9 → P = 0.40.</li>
<li>A prior of exactly 0 stays 0 forever.</li></ul>`,
brown: `
<p><b>Monty Hall.</b> You pick door 1; the host, who knows where the car is, opens door 3 (goat).</p>
${tbl(['Car behind', 'Prior', 'P(host opens 3)', 'Prior × likelihood', 'Posterior'], [['Door 1', '1/3', '1/2', '1/6', '1/3'], ['Door 2', '1/3', '1', '1/3', '<b>2/3</b>'], ['Door 3', '1/3', '0', '0', '0']], 1)}
<p style="margin-top:10px">The host’s constraint is the evidence. If he opened a door at random (ignorant host), the likelihoods would be equal and switching would give 1/2.</p>
<p>Same logic for the boxes of coins and the witness of the blue cab: list the hypotheses, multiply prior × likelihood, normalize.</p>
<p>Next step: the Bayesian statistics unit, where the hypotheses become a whole grid of values.</p>`,
black: `
<p>The grading mixes every belt, from Venn diagrams to Monty Hall.</p>
<ul><li>10 questions at Level 2 and 3.</li><li>No hints.</li><li>8 correct earns the black belt, and every belt you have not earned yet.</li></ul>`
};

const irWhite = [
  { d: 1, f: () => { const x = Array.from({ length: rint(8, 12) }, () => pick(['red', 'blue'])), r = x.filter(c => c === 'red').length, a = r / x.length, xl = `x <- ${rvec(x.map(c => `"${c}"`))}`;
    return NUM({ q: 'Complete the code. What does <code>share</code> hold? Round to 2 decimals.', v: code(xl, rTD('share of draws that are "red"'), 'share'), ans: a, tol: .006, fa: f2(a),
      h: 'A comparison gives TRUE/FALSE; the mean of TRUE/FALSE is a share.', s: [`Fill the blank: ${ic('share <- mean(x == ____)')}`, SOL(xl, 'share <- mean(x == "red")', 'share')], e: `<b>${f2(a)}</b>: ${r} reds out of ${x.length}.` }); } },
  { d: 1, f: () => { const k = pick([2, 3, 4]), c = [1, 2, 3, 4, 5, 6].filter(v => v % k !== 0).length, a = c / 6;
    return NUM({ q: `A fair die. Complete the code: what is P(the roll is <b>not</b> a multiple of ${k})? Round to 2 decimals.`, v: code('die <- 1:6', rTD(`P(roll is not a multiple of ${k})`), 'p_not'), ans: a, tol: .006, fa: f2(a),
      h: 'Find the multiples first, then use the complement rule.', s: [`Fill the blank: ${ic(`p_not <- 1 - mean(die %% ${k} == ____)`)}`, SOL('die <- 1:6', `p_not <- 1 - mean(die %% ${k} == 0)`, 'p_not')], e: `<b>${f2(a)}</b> = ${c}/6.` }); } },
  { d: 2, f: () => { const s = rint(4, 10); let n = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === s || i === j) n++; const a = n / 36;
    return NUM({ q: `Two fair dice. Write the code yourself (hint: <code>outer()</code>): what is P(the sum is ${s} <b>or</b> both dice show the same number)? Round to 3 decimals.`, ans: a, tol: .0015, fa: f3(a),
      h: 'Build the 6 × 6 table of all outcomes; each event is a TRUE/FALSE table; “or” is |.', s: [`Skeleton: ${ic('sums <- outer(1:6, 1:6, "+"); same <- outer(1:6, 1:6, ____); mean(____)')}`, SOL('sums <- outer(1:6, 1:6, "+")', 'same <- outer(1:6, 1:6, "==")', `mean(sums == ${s} | same)`)], e: `<b>${f3(a)}</b> = ${n}/36. A double that also sums to ${s} is counted once.` }); } },
  { d: 2, f: () => { const n = 200, e = rint(50, 80), p = rint(40, 70), b = rint(10, 30), a = (e + p - b) / n;
    return NUM({ q: 'Complete the code. What is P(email <b>or</b> push opened)? Round to 3 decimals.', v: code(`n <- ${n}         # customers`, `email <- ${e}; push <- ${p}; both <- ${b}`, rTD('P(email or push), without double counting'), 'p_or'), ans: a, tol: .0015, fa: f3(a),
      h: 'Addition rule: P(A or B) = P(A) + P(B) − P(A and B).', s: [`Fill the blank: ${ic('p_or <- (email + push - ____) / n')}`, SOL(`n <- ${n}`, `email <- ${e}; push <- ${p}; both <- ${b}`, 'p_or <- (email + push - both) / n', 'p_or')], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { const k = rint(2, 4), die = [1, 2, 3, 4, 5, 6], wrong = die.filter(v => v % 2 === 0 && v > k).length / 6, a = die.filter(v => v % 2 === 0 || v > k).length / 6;
    return NUM({ q: `The goal is P(the roll is even <b>or</b> greater than ${k}). The code runs but the result is wrong. What is the correct value? Round to 2 decimals.`, v: code('die <- 1:6', `p <- mean(die %% 2 == 0 & die > ${k})`, 'p', `#> [1] ${fr(wrong, 7)}`), ans: a, tol: .006, fa: f2(a),
      h: 'Read the logical operator: does it say “and” or “or”?', s: [`Replace ${ic('&')} with ${ic('|')}.`, SOL('die <- 1:6', `p <- mean(die %% 2 == 0 | die > ${k})`, 'p')], e: `<b>${f2(a)}</b>. ${ic('&')} computes the intersection, ${f2(wrong)}.` }); } },
  { d: 2, f: () => { const o = [pick([1.8, 1.85, 1.9]), pick([1.9, 1.95, 2.0])], m = 1 / o[0] + 1 / o[1] - 1;
    return NUM({ q: 'Decimal odds for the two players of a tennis match. Complete the code: what is the bookmaker’s margin (how much the implied probabilities exceed 1)? Round to 3 decimals.', v: code(`odds <- c(${o.join(', ')})`, rTD('implied probabilities, then the margin'), 'margin'), ans: m, tol: .0006, fa: f3(m),
      h: 'Implied probability = 1 / decimal odds. A fair book would add to exactly 1.', s: [`Fill the blank: ${ic('margin <- sum(____) - 1')}`, SOL(`odds <- c(${o.join(', ')})`, 'margin <- sum(1 / odds) - 1', 'margin')], e: `<b>${f3(m)}</b>.` }); } },
  { d: 3, f: () => { const ch = [pick([.02, .03, .04]), pick([.03, .05]), pick([.04, .06])], wrong = 1 - sum(ch), a = ch.reduce((m, c) => m * (1 - c), 1);
    return NUM({ q: 'Monthly churn probabilities for the next 3 months (independent). The goal is P(a customer stays all 3 months). The code runs but is wrong. What is the correct value? Round to 3 decimals.', v: code(`churn <- c(${ch.join(', ')})`, 'p_stay <- 1 - sum(churn)', 'p_stay', `#> [1] ${fr(wrong, 6)}`), ans: a, tol: .0006, fa: f3(a),
      h: 'Staying all 3 months means staying in month 1 AND month 2 AND month 3.', s: [`Each month P(stay) = 1 − churn; combine with the multiplication rule: ${ic('prod(____)')}.`, SOL(`churn <- c(${ch.join(', ')})`, 'p_stay <- prod(1 - churn)', 'p_stay')], e: `<b>${f3(a)}</b>. Subtracting the sum ignores that a customer can only churn once.` }); } },
];
const irYellow = [
  { d: 1, f: () => { const c = [rint(40, 90), rint(20, 60), rint(30, 80), rint(150, 300)], a = c[0] + c[2], ml = `m <- matrix(c(${c.join(', ')}), nrow = 2, byrow = TRUE, dimnames = list(c("promo", "no_promo"), c("buy", "no_buy")))`;
    return NUM({ q: 'Counts are listed row by row (promo / no promo × buy / no buy). Complete the code: how many customers bought?', v: code(ml, rTD('total of the "buy" column'), 'buyers'), ans: a,
      h: 'A column is selected with m[, "name"]: the row index stays empty.', s: [`Fill the blank: ${ic('buyers <- sum(m[____, "buy"])')}`, SOL(ml, 'buyers <- sum(m[, "buy"])', 'buyers')], e: `<b>${a}</b> = ${c[0]} + ${c[2]}.` }); } },
  { d: 2, f: () => { const c = [rint(40, 90), rint(20, 60), rint(30, 80), rint(150, 300)], i = rint(1, 2), j = rint(1, 2), a = c[(i - 1) * 2 + j - 1] / sum(c), rn = ['promo', 'no_promo'][i - 1], cn = ['buy', 'no_buy'][j - 1], ml = `m <- matrix(c(${c.join(', ')}), nrow = 2, byrow = TRUE, dimnames = list(c("promo", "no_promo"), c("buy", "no_buy")))`;
    return NUM({ q: `Complete the code. What is <code>pm["${rn}", "${cn}"]</code>? Round to 3 decimals.`, v: code(ml, rTD('pm: joint probability matrix (all four cells sum to 1)'), `pm["${rn}", "${cn}"]`), ans: a, tol: .0006, fa: f3(a),
      h: 'Divide every cell by the same number.', s: [`Fill the blank: ${ic('pm <- m / ____')}`, SOL(ml, 'pm <- m / sum(m)', `pm["${rn}", "${cn}"]`)], e: `<b>${f3(a)}</b> = ${c[(i - 1) * 2 + j - 1]} / ${sum(c)}.` }); } },
  { d: 2, f: () => { const U = Array.from({ length: 15 }, (_, i) => 101 + i), A = shuffle(U).slice(0, rint(5, 8)).sort((x, y) => x - y), B = shuffle(U).slice(0, rint(5, 8)).sort((x, y) => x - y), both = A.filter(v => B.includes(v)).length, a = A.length + B.length - 2 * both;
    return NUM({ q: 'Customer ids that bought shoes (A) and bags (B). Write the code yourself: how many customers bought <b>exactly one</b> of the two?', v: code(`A <- c(${A.join(', ')})`, `B <- c(${B.join(', ')})`), ans: a,
      h: 'Exactly one = in the union but not in the intersection.', s: [`Skeleton: ${ic('length(union(A, B)) - length(____(A, B))')}`, SOL(`A <- c(${A.join(', ')})`, `B <- c(${B.join(', ')})`, 'length(union(A, B)) - length(intersect(A, B))')], e: `<b>${a}</b> = ${A.length} + ${B.length} − 2 × ${both}.` }); } },
  { d: 3, f: () => { let c; do { c = [rint(40, 90), rint(20, 60), rint(30, 80), rint(150, 300)]; } while (c[1] === c[2]); const N = sum(c), wrong = c[2] / N, a = c[1] / N;
    return NUM({ q: 'Counts are listed row by row: promo & buy, promo & no buy, no promo & buy, no promo & no buy. The goal is P(promo and no buy). The code runs but is wrong. What is the correct value? Round to 3 decimals.', v: code(`m <- matrix(c(${c.join(', ')}), nrow = 2)`, 'm[1, 2] / sum(m)', `#> [1] ${fr(wrong, 7)}`), ans: a, tol: .0006, fa: f3(a),
      h: 'How does matrix() fill the cells by default: by row or by column?', s: [`By default R fills column by column, so m[1, 2] is the third number. Add ${ic('byrow = TRUE')}.`, SOL(`m <- matrix(c(${c.join(', ')}), nrow = 2, byrow = TRUE)`, 'm[1, 2] / sum(m)')], e: `<b>${f3(a)}</b> = ${c[1]} / ${N}.` }); } },
  { d: 2, f: () => { const c = [rint(40, 90), rint(20, 60), rint(30, 80), rint(150, 300)], N = sum(c), pm = c.map(v => +(v / N).toFixed(3)), a = 1 - pm[3];
    return NUM({ q: 'A colleague ran this on 2023 data you don’t have. Rows: saw the promo; columns: bought. From the output, what is P(saw promo <b>or</b> bought)? Round to 3 decimals.', v: code('prop.table(table(df$promo, df$bought))', '#>        bought', '#> promo     yes    no', `#>   yes   ${fx(pm[0], 3)}  ${fx(pm[1], 3)}`, `#>   no    ${fx(pm[2], 3)}  ${fx(pm[3], 3)}`), ans: a, tol: .0015, fa: f3(a),
      h: '“Or” covers every cell except one.', s: ['Which cell is neither promo nor bought?', SOL(`pm <- matrix(c(${pm.map(v => fx(v, 3)).join(', ')}), nrow = 2, byrow = TRUE)`, '1 - pm[2, 2]')], e: `<b>${f3(a)}</b> = 1 − ${fx(pm[3], 3)}.` }); } },
  { d: 2, f: () => { const m = [rint(20, 30), rint(8, 14), rint(8, 14), rint(12, 20)], N = sum(m), a = m[0] / N, tl = `tab <- matrix(c(${m.join(', ')}), nrow = 2, byrow = TRUE, dimnames = list(c("home", "away"), c("win", "loss")))`;
    return NUM({ q: 'A team’s season: home / away × win / loss, listed row by row. Complete the code: what share of <b>all games</b> were home wins? Round to 3 decimals.', v: code(tl, rTD('share of all games that were home wins'), 'share'), ans: a, tol: .0006, fa: f3(a),
      h: 'A joint share: one cell over the grand total, not over its row.', s: [`Fill the blank: ${ic('share <- tab["home", "win"] / ____')}`, SOL(tl, 'share <- tab["home", "win"] / sum(tab)', 'share')], e: `<b>${f3(a)}</b> = ${m[0]} / ${N}. Dividing by the home row would give P(win | home) instead.` }); } },
];
const irOrange = [
  { d: 1, f: () => { const c = randCounts(), a = c[0] / (c[0] + c[2]);
    return NUM({ q: 'Rows: A, not A. Columns: B, not B (listed row by row). Complete the code: what is P(A | B)? Round to 3 decimals.', v: code(`m <- matrix(${rvec(c)}, nrow = 2, byrow = TRUE)`, rTD('P(A | B): restrict to the B column'), 'p_A_given_B'), ans: a, tol: .0006, fa: f3(a),
      h: '“Given B” means only the first column counts.', s: [`Fill the blank: ${ic('p_A_given_B <- m[1, 1] / sum(m[____])')}`, SOL(`m <- matrix(${rvec(c)}, nrow = 2, byrow = TRUE)`, 'p_A_given_B <- m[1, 1] / sum(m[, 1])', 'p_A_given_B')], e: `<b>${f3(a)}</b> = ${c[0]} / ${c[0] + c[2]}.` }); } },
  { d: 2, f: () => { const c = randCounts(), a = c[2] / (c[0] + c[2]);
    return NUM({ q: 'Rows: A, not A. Columns: B, not B. Complete the code so that each <b>column</b> sums to 1. What is <code>cond[2, 1]</code>? Round to 3 decimals.', v: code(`m <- matrix(${rvec(c)}, nrow = 2, byrow = TRUE)`, rTD('cond: conditional table, P(row | column)'), 'cond[2, 1]'), ans: a, tol: .0006, fa: f3(a),
      h: 'prop.table(x, margin): margin 1 = rows, margin 2 = columns.', s: [`Fill the blank: ${ic('cond <- prop.table(m, ____)')}`, SOL(`m <- matrix(${rvec(c)}, nrow = 2, byrow = TRUE)`, 'cond <- prop.table(m, 2)', 'cond[2, 1]')], e: `<b>${f3(a)}</b> = P(not A | B) = ${c[2]} / ${c[0] + c[2]}.` }); } },
  { d: 2, f: () => { let b, c; do { b = Array.from({ length: 10 }, () => rint(0, 1)); c = Array.from({ length: 10 }, () => rint(0, 1)); } while (!b.some(v => v)); const kb = b.filter(v => v).length, kbc = b.filter((v, i) => v && c[i]).length, a = kbc / kb;
    return NUM({ q: 'Ten customers. Write the code yourself: what is P(used a coupon | bought)? Round to 2 decimals.', v: code(`bought <- c(${b.join(', ')})`, `coupon <- c(${c.join(', ')})`), ans: a, tol: .006, fa: f2(a),
      h: 'Condition on buying: keep only the buyers, then average the coupon indicator.', s: [`Skeleton: ${ic('mean(coupon[____ == 1])')}`, SOL(`bought <- c(${b.join(', ')})`, `coupon <- c(${c.join(', ')})`, 'mean(coupon[bought == 1])')], e: `<b>${f2(a)}</b>: ${kbc} of ${kb} buyers used a coupon. Mind the direction: this is not P(bought | coupon).` }); } },
  { d: 3, f: () => { let c; do { c = randCounts(); } while (Math.abs(c[0] / (c[0] + c[1]) - c[0] / (c[0] + c[2])) < .01); const wrong = c[0] / (c[0] + c[1]), a = c[0] / (c[0] + c[2]);
    return NUM({ q: 'Rows: A, not A. Columns: B, not B. The goal is P(A | B). The code runs but is wrong. What is the correct value? Round to 3 decimals.', v: code(`m <- matrix(${rvec(c)}, nrow = 2, byrow = TRUE)`, 'm[1, 1] / sum(m[1, ])', `#> [1] ${fr(wrong, 7)}`), ans: a, tol: .0006, fa: f3(a),
      h: 'What does sum(m[1, ]) add up: the A row or the B column?', s: [`The code divides by the A row, so it computes P(B | A). Divide by the B column, ${ic('sum(m[, 1])')}.`, SOL(`m <- matrix(${rvec(c)}, nrow = 2, byrow = TRUE)`, 'm[1, 1] / sum(m[, 1])')], e: `<b>${f3(a)}</b>. The printed ${f3(wrong)} is P(B | A).` }); } },
  { d: 2, f: () => { const c = randCounts(), N = sum(c), a = (c[0] / (c[0] + c[2])) / ((c[0] + c[1]) / N);
    return NUM({ q: 'Rows: A, not A. Columns: B, not B. Write the code yourself: what is the ratio P(A | B) / P(A)? (1 would mean independence.) Round to 2 decimals.', v: code(`m <- matrix(${rvec(c)}, nrow = 2, byrow = TRUE)`), ans: a, tol: .006, fa: f2(a),
      h: 'Two pieces: P(A | B) from the B column, P(A) from the A row over the total.', s: [`Skeleton: ${ic('(m[1, 1] / sum(m[, 1])) / (sum(m[1, ]) / ____)')}`, SOL(`m <- matrix(${rvec(c)}, nrow = 2, byrow = TRUE)`, '(m[1, 1] / sum(m[, 1])) / (sum(m[1, ]) / sum(m))')], e: `<b>${f2(a)}</b>. ${a > 1 ? 'Learning B makes A more likely.' : 'Learning B makes A less likely.'}` }); } },
  { d: 3, f: () => { const pd = pick([.2, .25, .3, .4]), rd = pick([.12, .15, .18]), rn = pick([.05, .06, .08]), a = rd * pd / (rd * pd + rn * (1 - pd));
    return NUM({ q: 'A colleague ran this on order data you don’t have. From the output, what is P(discount | returned)? Round to 3 decimals.', v: code('prop.table(table(orders$returned, orders$discount), 2)   # each column sums to 1', '#>          discount', '#> returned    no   yes', `#>      no  ${fx(1 - rn, 2)}  ${fx(1 - rd, 2)}`, `#>      yes ${fx(rn, 2)}  ${fx(rd, 2)}`, 'mean(orders$discount == "yes")', `#> [1] ${pd}`), ans: a, tol: .0006, fa: f3(a),
      h: 'The table gives P(returned | discount). Flip it with Bayes’ rule.', s: [`P(returned) = ${rd} × ${pd} + ${rn} × ${fr(1 - pd, 2)}.`, SOL(`p_d <- ${pd}`, `lik <- c(yes = ${rd}, no = ${rn})   # P(returned | discount)`, 'lik["yes"] * p_d / (lik["yes"] * p_d + lik["no"] * (1 - p_d))')], e: `<b>${f3(a)}</b>.` }); } },
];
const irGreen = [
  { d: 1, f: () => { const sh = pick([[.5, .3, .2], [.4, .4, .2], [.6, .25, .15]]), dr = [pick([.01, .02]), pick([.03, .04]), pick([.05, .08])], a = sum(sh.map((s, i) => s * dr[i]));
    return NUM({ q: 'Three suppliers. Complete the code: what is the overall defect rate? Round to 4 decimals.', v: code(`share  <- ${rvec(sh)}   # P(supplier)`, `defect <- ${rvec(dr)}   # P(defect | supplier)`, rTD('P(defect) by the law of total probability'), 'p_defect'), ans: a, tol: .00006, fa: fx(a, 4),
      h: 'One path per supplier: multiply along the path, add across paths.', s: [`Fill the blank: ${ic('p_defect <- sum(____ * defect)')}`, SOL(`share <- ${rvec(sh)}`, `defect <- ${rvec(dr)}`, 'p_defect <- sum(share * defect)', 'p_defect')], e: `<b>${fx(a, 4)}</b>.` }); } },
  { d: 2, f: () => { const r = rint(3, 7), b = rint(3, 7), a = r / (r + b) * (r - 1) / (r + b - 1);
    return NUM({ q: `${r} red and ${b} blue marbles; two are drawn <b>without</b> replacement. Complete the code: what is P(both red)? Round to 3 decimals.`, v: code(`r <- ${r}; b <- ${b}`, rTD('P(first red) × P(second red | first red)'), 'p_both'), ans: a, tol: .0006, fa: f3(a),
      h: 'After the first red is drawn, one red and one marble are gone.', s: [`Fill the blanks: ${ic('p_both <- r / (r + b) * (____) / (____)')}`, SOL(`r <- ${r}; b <- ${b}`, 'p_both <- r / (r + b) * (r - 1) / (r + b - 1)', 'p_both')], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { const sh = pick([[.5, .5], [.6, .4], [.7, .3]]), dr = [pick([.01, .02]), pick([.05, .08])], p = sh[0] * dr[0] + sh[1] * dr[1], n = pick([3, 5]), a = 1 - (1 - p) ** n;
    return NUM({ q: `Items come from supplier A (share ${sh[0]}, defect rate ${dr[0]}) or B (share ${sh[1]}, defect rate ${dr[1]}). You inspect ${n} items, independently. Write the code yourself: what is P(at least one defect)? Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'Two steps: the overall defect rate, then “at least one” = 1 − P(none).', s: [`Step 1: ${ic('p <- sum(c(...) * c(...))')}. Step 2: ${ic(`1 - (1 - p)^____`)}.`, SOL(`p <- sum(c(${sh.join(', ')}) * c(${dr.join(', ')}))`, `1 - (1 - p)^${n}`)], e: `<b>${f3(a)}</b>, with p = ${fx(p, 4)}.` }); } },
  { d: 3, f: () => { const sh = pick([[.5, .3, .2], [.4, .4, .2], [.6, .25, .15]]), dr = [pick([.01, .02]), pick([.03, .04]), pick([.05, .08])], a = sum(sh.map((s, i) => s * dr[i])), wrong = a / 3;
    return NUM({ q: 'The goal is the overall defect rate. The code runs but is wrong. What is the correct value? Round to 4 decimals.', v: code(`share  <- ${rvec(sh)}`, `defect <- ${rvec(dr)}`, 'mean(share * defect)', `#> [1] ${fr(wrong, 7)}`), ans: a, tol: .00006, fa: fx(a, 4),
      h: 'The shares already weight the suppliers. Should you divide by 3 again?', s: [`Use ${ic('sum')} instead of ${ic('mean')}: the paths add up, they are not averaged.`, SOL(`share <- ${rvec(sh)}`, `defect <- ${rvec(dr)}`, 'sum(share * defect)')], e: `<b>${fx(a, 4)}</b>. The mean divides by 3 a second time.` }); } },
  { d: 2, f: () => { const ph = pick([.5, .55]), wh = pick([.6, .65, .7]), wa = pick([.35, .4, .45]), a = ph * wh + (1 - ph) * wa;
    return NUM({ q: `A team plays ${pc(ph)} of its games at home. Complete the code: what is its overall win probability? Round to 4 decimals.`, v: code(`p_home <- ${ph}`, `win <- c(home = ${wh}, away = ${wa})   # P(win | venue)`, rTD('P(win) over both venues'), 'p_win'), ans: a, tol: .00006, fa: fx(a, 4),
      h: 'Weight each venue’s win rate by how often the team plays there.', s: [`Fill the blank: ${ic('p_win <- p_home * win["home"] + ____ * win["away"]')}`, SOL(`p_home <- ${ph}`, `win <- c(home = ${wh}, away = ${wa})`, 'p_win <- p_home * win["home"] + (1 - p_home) * win["away"]', 'p_win')], e: `<b>${fx(a, 4)}</b>.` }); } },
  { d: 3, f: () => { const pf = pick([.6, .7]), hf = pick([.85, .9]), hs = pick([.6, .7]), a = pf * hf / (pf * hf + (1 - pf) * hs);
    return NUM({ q: `${pc(pf)} of SKUs are fast movers; their weekly forecast lands within ±10% ${pc(hf)} of the time, versus ${pc(hs)} for slow movers. A forecast landed within ±10%. Write the code yourself: what is P(fast mover | hit)? Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'Build the tree (total probability of a hit), then take the fast-mover path’s share.', s: [`Skeleton: ${ic('p_hit <- ...; p_fast * hit_fast / p_hit')}`, SOL(`p_fast <- ${pf}; hit_fast <- ${hf}; hit_slow <- ${hs}`, 'p_hit <- p_fast * hit_fast + (1 - p_fast) * hit_slow', 'p_fast * hit_fast / p_hit')], e: `<b>${f3(a)}</b>.` }); } },
];
const irBlue = [
  { d: 1, f: () => { const { p, s, f, post } = testProblem();
    return NUM({ q: 'Complete the code. What is the posterior probability of being sick after a positive test? Round to 3 decimals.', v: code(`prior <- c(sick = ${p}, healthy = ${fr(1 - p, 4)})`, `lik   <- c(sick = ${s}, healthy = ${f})   # P(positive | state)`, rTD('post: prior × likelihood, normalized'), 'post["sick"]'), ans: post, tol: .0006, fa: f3(post),
      h: 'Multiply, then divide by the total probability of a positive test.', s: [`Fill the blank: ${ic('post <- prior * lik / ____')}`, SOL(`prior <- c(sick = ${p}, healthy = ${fr(1 - p, 4)})`, `lik <- c(sick = ${s}, healthy = ${f})`, 'post <- prior * lik / sum(prior * lik)', 'post["sick"]')], e: `<b>${f3(post)}</b>.` }); } },
  { d: 2, f: () => { const sh = pick([[.5, .3, .2], [.4, .4, .2], [.6, .25, .15]]), dr = [pick([.01, .02]), pick([.03, .04]), pick([.05, .08])], k = rint(1, 3), x = sh.map((v, i) => v * dr[i]), a = x[k - 1] / sum(x);
    return NUM({ q: `A defective item was found. Write the code yourself: what is the probability it came from supplier ${k}? Round to 3 decimals.`, v: code(`share  <- ${rvec(sh)}   # P(supplier)`, `defect <- ${rvec(dr)}   # P(defect | supplier)`), ans: a, tol: .0006, fa: f3(a),
      h: 'Prior = share, likelihood = defect rate. Normalize.', s: [`Skeleton: ${ic('post <- share * defect / sum(____); post[k]')}`, SOL(`share <- ${rvec(sh)}`, `defect <- ${rvec(dr)}`, 'post <- share * defect / sum(share * defect)', `post[${k}]`)], e: `<b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => { const p = pick([.01, .02, .05]), s = pick([.9, .8]), f = pick([.05, .1]), tp = 10000 * p * s, fp = 10000 * (1 - p) * f, a = fp / (tp + fp);
    return NUM({ q: 'Natural frequencies for 10,000 people. Complete the two TODO lines: what share of the positive tests are <b>false</b> alarms? Round to 3 decimals.', v: code(`N <- 10000; p <- ${p}; sens <- ${s}; fpr <- ${f}`, rTD('tp: sick people who test positive'), rTD('fp: healthy people who test positive'), 'fp / (tp + fp)'), ans: a, tol: .0006, fa: f3(a),
      h: 'Split N into sick and healthy first, then apply each test rate.', s: [`${ic('tp <- N * p * sens')}; false positives use the healthy group and the false positive rate.`, SOL(`N <- 10000; p <- ${p}; sens <- ${s}; fpr <- ${f}`, 'tp <- N * p * sens', 'fp <- N * (1 - p) * fpr', 'fp / (tp + fp)')], e: `<b>${f3(a)}</b>: ${Math.round(fp)} false alarms against ${Math.round(tp)} true positives.` }); } },
  { d: 3, f: () => { const { p, s, f, post } = testProblem(), wrong = p * s / (s + f);
    return NUM({ q: 'The goal is P(sick | positive). The code runs but is wrong. What is the correct value? Round to 3 decimals.', v: code(`prior <- c(${p}, ${fr(1 - p, 4)})`, `lik   <- c(${s}, ${f})`, 'post  <- prior * lik / sum(lik)', 'post[1]', `#> [1] ${fr(wrong, 7)}`), ans: post, tol: .0006, fa: f3(post),
      h: 'What should the denominator add up: the likelihoods, or the paths to a positive test?', s: [`Divide by ${ic('sum(prior * lik)')}; then the posterior adds to 1.`, SOL(`prior <- c(${p}, ${fr(1 - p, 4)})`, `lik <- c(${s}, ${f})`, 'post <- prior * lik / sum(prior * lik)', 'post[1]')], e: `<b>${f3(post)}</b>. Check: the buggy posterior does not sum to 1.` }); } },
  { d: 2, f: () => { const tf = rint(40, 90), ff = rint(300, 600), tn = rint(5, 20), fn = 10000 - tf - ff - tn, a = tf / (tf + ff);
    return NUM({ q: 'An audit rule flags sales reps’ price overrides. A colleague ran this on data you don’t have. What is P(unauthorized | flagged)? Round to 3 decimals.', v: code('table(audit$flag, audit$unauthorized)', '#>        unauthorized', '#> flag    FALSE  TRUE', `#>   FALSE  ${fn}   ${tn}`, `#>   TRUE    ${ff}    ${tf}`), ans: a, tol: .0006, fa: f3(a),
      h: 'Condition on the flag: use the TRUE row only.', s: [`${tf} / (${ff} + ${tf}).`, SOL(`flagged <- c(ok = ${ff}, unauthorized = ${tf})`, 'flagged["unauthorized"] / sum(flagged)')], e: `<b>${f3(a)}</b>: most flags are false alarms, because unauthorized overrides are rare.` }); } },
  { d: 3, f: () => { const pw = pick([.5, .55, .6]), l2w = pick([.6, .65, .7]), l2l = pick([.2, .25, .3]), s1w = pick([.6, .7]), s1l = pick([.3, .4]), post1 = l2w * pw / (l2w * pw + l2l * (1 - pw)), a = s1w * post1 / (s1w * post1 + s1l * (1 - post1));
    return NUM({ q: `A hockey team wins ${pc(pw)} of its games. It leads after two periods in ${pc(l2w)} of its wins and ${pc(l2l)} of its losses. It outshoots the opponent in ${pc(s1w)} of wins and ${pc(s1l)} of losses (the two signals are independent given the result). Tonight it leads <b>and</b> outshoots. Write the code yourself: P(win)? Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'Update twice: the posterior after the first signal is the prior for the second.', s: [`Skeleton: ${ic('post1 <- ... ; post2 <- s_w * post1 / (s_w * post1 + s_l * (1 - post1))')}`, SOL(`pw <- ${pw}`, `post1 <- ${l2w} * pw / (${l2w} * pw + ${l2l} * (1 - pw))`, `post2 <- ${s1w} * post1 / (${s1w} * post1 + ${s1l} * (1 - post1))`, 'post2')], e: `<b>${f3(a)}</b> (after the lead alone: ${f3(post1)}).` }); } },
];
const irPurple = [
  { d: 1, f: () => { const { s, f, post } = testProblem(), p1 = +post.toFixed(6), p2 = s * p1 / (s * p1 + f * (1 - p1));
    return NUM({ q: 'A second, independent positive test. Complete the code: what is P(sick) now? Round to 3 decimals.', v: code(`post1 <- ${p1}   # P(sick) after the first positive`, `s <- ${s}; f <- ${f}      # P(positive | sick), P(positive | healthy)`, rTD('post2: posterior after the second positive, with post1 as the prior'), 'post2'), ans: p2, tol: .0006, fa: f3(p2),
      h: 'Same Bayes’ rule; only the prior changed.', s: [`Fill the blank: ${ic('post2 <- s * post1 / (s * post1 + f * ____)')}`, SOL(`post1 <- ${p1}`, `s <- ${s}; f <- ${f}`, 'post2 <- s * post1 / (s * post1 + f * (1 - post1))', 'post2')], e: `<b>${f3(p2)}</b>.` }); } },
  { d: 2, f: () => { const q = pick([.1, .2, .3]), h = pick([.7, .8]), k = rint(2, 5); let post = q; for (let i = 0; i < k; i++) post = post * h / (post * h + (1 - post) * .5);
    return NUM({ q: `A coin is either fair or biased (heads with probability ${h}); prior P(biased) = ${q}. It lands heads ${k} times. Complete the loop: what is P(biased) at the end? Round to 3 decimals.`, v: code(`post <- ${q}; h <- ${h}`, `for (i in 1:${k}) {`, '  ' + rTD('update P(biased) after one more head'), '}', 'post'), ans: post, tol: .0006, fa: f3(post),
      h: 'Inside the loop the current post is the prior; the likelihoods are h (biased) and 0.5 (fair).', s: [`Fill the blank: ${ic('post <- post * h / (post * h + ____)')}`, SOL(`post <- ${q}; h <- ${h}`, `for (i in 1:${k}) post <- post * h / (post * h + (1 - post) * 0.5)`, 'post')], e: `<b>${f3(post)}</b>.` }); } },
  { d: 2, f: () => { const ps = [.4, .5, .6], pr = [.3, .4, .3], n = pick([3, 4]), w = rint(0, n), j = rint(1, 3), u = ps.map((p, i) => pr[i] * dbin(w, n, p)), a = u[j - 1] / sum(u);
    return NUM({ q: `A team’s win probability is 0.4, 0.5 or 0.6 with the prior below. It wins ${w} of its next ${n} games. Write the code yourself: what is the posterior probability of p = ${ps[j - 1]}? Round to 3 decimals.`, v: code('p     <- c(0.4, 0.5, 0.6)', 'prior <- c(0.3, 0.4, 0.3)'), ans: a, tol: .0006, fa: f3(a),
      h: 'Likelihood of the games at each p: dbinom(wins, games, p).', s: [`Skeleton: ${ic(`post <- prior * dbinom(${w}, ${n}, p); post <- post / ____`)}`, SOL('p <- c(0.4, 0.5, 0.6)', 'prior <- c(0.3, 0.4, 0.3)', `post <- prior * dbinom(${w}, ${n}, p)`, 'post <- post / sum(post)', `post[${j}]`)], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { const q = pick([.2, .3, .5]), h = pick([.7, .8]), fl = shuffle(['H', 'H', 'T', pick(['H', 'T'])]); let wr = q, ok = q; fl.forEach(x => { wr = wr * h / (wr * h + (1 - wr) * .5); const lb = x === 'H' ? h : 1 - h; ok = ok * lb / (ok * lb + (1 - ok) * .5); }); const fv = `flips <- c(${fl.map(x => `"${x}"`).join(', ')})`;
    return NUM({ q: `Prior P(biased) = ${q}; a biased coin lands heads with probability ${h}, a fair one 0.5. The goal is P(biased) after the flips below. The code runs but is wrong. What is the correct value? Round to 3 decimals.`, v: code(fv, `post <- ${q}; h <- ${h}`, 'for (x in flips) post <- post * h / (post * h + (1 - post) * 0.5)', 'post', `#> [1] ${fr(wr, 7)}`), ans: ok, tol: .0006, fa: f3(ok),
      h: 'What is the likelihood of a TAIL under each hypothesis?', s: [`For a tail use ${ic('1 - h')} (biased) and 0.5 (fair): ${ic('lik <- ifelse(x == "H", h, 1 - h)')}.`, SOL(fv, `post <- ${q}; h <- ${h}`, 'for (x in flips) {', '  lik <- ifelse(x == "H", h, 1 - h)', '  post <- post * lik / (post * lik + (1 - post) * 0.5)', '}', 'post')], e: `<b>${f3(ok)}</b>. The bug treats every flip as a head.` }); } },
  { d: 2, f: () => { const po = pick([[1, 9], [1, 4], [1, 3], [2, 3]]), lr = pick([2, 3, 6]), o = po[0] / po[1] * lr, a = o / (1 + o);
    return NUM({ q: 'Bayes’ rule in odds form. Complete the code: what is the posterior <b>probability</b>? Round to 3 decimals.', v: code(`prior_odds <- ${po[0]} / ${po[1]}`, `LR <- ${lr}                 # likelihood ratio of the evidence`, rTD('post_odds'), rTD('p_post: convert the odds to a probability'), 'p_post'), ans: a, tol: .0006, fa: f3(a),
      h: 'Posterior odds = prior odds × likelihood ratio. Probability = odds / (1 + odds).', s: [`${ic('post_odds <- prior_odds * LR')}; then ${ic('p_post <- post_odds / (____)')}.`, SOL(`prior_odds <- ${po[0]} / ${po[1]}`, `LR <- ${lr}`, 'post_odds <- prior_odds * LR', 'p_post <- post_odds / (1 + post_odds)', 'p_post')], e: `<b>${f3(a)}</b>.` }); } },
  { d: 2, f: () => { const ph = pick([.3, .4, .5]), lh = pick([.6, .7]), ll = pick([.1, .2]), u = [lh * ph, ll * (1 - ph)], pp = u.map(v => v / sum(u)), a = pp[0] * lh + pp[1] * ll, pl = `prior <- c(high = ${ph}, low = ${fr(1 - ph, 2)})`, ll2 = `lik   <- c(high = ${lh}, low = ${ll})   # P(above plan | demand)`;
    return NUM({ q: 'Demand for a new SKU is high or low. Week 1 sold above plan. Complete the two TODO lines: what is the probability that week 2 is also above plan? Round to 3 decimals.', v: code(pl, ll2, rTD('post: P(demand state | week 1 above plan)'), rTD('pred: P(week 2 above plan), averaging over post'), 'pred'), ans: a, tol: .0006, fa: f3(a),
      h: 'First update on week 1; then average the likelihood over the posterior.', s: [`${ic('post <- prior * lik / sum(prior * lik)')}; then ${ic('pred <- sum(____ * lik)')}.`, SOL(pl, ll2, 'post <- prior * lik / sum(prior * lik)', 'pred <- sum(post * lik)', 'pred')], e: `<b>${f3(a)}</b>: a posterior predictive probability, higher than the prior predictive ${f3(ph * lh + (1 - ph) * ll)}.` }); } },
  { d: 3, f: () => { const pr = [.3, .4, .3], lik = [rint(1, 3), rint(3, 6), rint(4, 8)].map(v => v / 10), u = pr.map((v, i) => v * lik[i]), s = u.map(v => v / sum(u)), a = s[1] + s[2];
    return NUM({ q: `A product’s price elasticity is −0.5, −1.5 or −2.5, with prior 0.3, 0.4, 0.3. After a price test, the likelihoods of the observed sales jump are ${lik.join(', ')}. Write the code yourself: what is the posterior probability that demand is elastic (ε < −1)? Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'Posterior over the three elasticities, then add the elastic ones.', s: [`Skeleton: ${ic('eps <- c(-0.5, -1.5, -2.5); post <- ...; sum(post[eps < -1])')}`, SOL('eps <- c(-0.5, -1.5, -2.5)', 'prior <- c(0.3, 0.4, 0.3)', `lik <- c(${lik.join(', ')})`, 'post <- prior * lik / sum(prior * lik)', 'sum(post[eps < -1])')], e: `<b>${f3(a)}</b>.` }); } },
];
const irBrown = [
  { d: 1, f: () => NUM({ q: 'Monty Hall, 100,000 simulated games. You always pick door 1 and then switch. Complete the code: about what share of games do you win? Round to 2 decimals.', v: code('car  <- sample(1:3, 1e5, replace = TRUE)', 'pick <- 1', rTD('win_switch: share of games where switching wins'), 'win_switch'), ans: 2 / 3, tol: .012, fa: '0.67',
      h: 'If your first pick was right, switching loses. If it was wrong, the host leaves only the car to switch to.', s: [`Fill the blank: ${ic('win_switch <- mean(car ____ pick)')}`, SOL('car <- sample(1:3, 1e5, replace = TRUE)', 'pick <- 1', 'win_switch <- mean(car != pick)', 'win_switch')], e: 'About <b>0.67</b>: switching wins whenever the first pick was wrong, 2 times in 3.' }) },
  { d: 2, f: () => { const n = rint(4, 8), k = rint(1, n - 2), a = (n - 1) / (n * (n - k - 1));
    return NUM({ q: `Monty Hall with ${n} doors: you pick one, the host opens ${k} empty door${k > 1 ? 's' : ''} you did not pick, and you switch to one of the other closed doors at random. Write the code yourself (formula or simulation): P(win)? Round to 3 decimals.`, ans: a, tol: .003, fa: f3(a),
      h: 'Switching can only win if the first pick was wrong; then the car is behind one of the n − k − 1 doors you can switch to.', s: [`P(first pick wrong) × 1 / (doors you can switch to): ${ic('(n - 1) / n * 1 / (____)')}.`, SOL(`n <- ${n}; k <- ${k}`, '(n - 1) / n * 1 / (n - k - 1)')], e: `<b>${f3(a)}</b>, versus 1/${n} = ${f3(1 / n)} for staying.` }); } },
  { d: 2, f: () => { const g = rint(1, 4), m = rint(1, 4), s = rint(1, 3), a = 2 * g / (2 * g + m);
    return NUM({ q: `Boxes: ${g} gold–gold, ${m} gold–silver, ${s} silver–silver. You pick a box at random and draw a coin: it is gold. Complete the code: P(the other coin is gold)? Round to 3 decimals.`, v: code(`gg <- ${g}; gs <- ${m}; ss <- ${s}`, rTD('gold_coins: how many gold coins you could have drawn'), rTD('p_other_gold'), 'p_other_gold'), ans: a, tol: .0006, fa: f3(a),
      h: 'Count gold coins, not boxes. Each gold–gold box holds two of them.', s: [`${ic('gold_coins <- 2 * gg + gs')}; the good cases are the gold coins inside gold–gold boxes.`, SOL(`gg <- ${g}; gs <- ${m}; ss <- ${s}`, 'gold_coins <- 2 * gg + gs', 'p_other_gold <- 2 * gg / gold_coins', 'p_other_gold')], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { const v = [pick([800, 900]), pick([100, 200])], c = [pick([.02, .03]), pick([.1, .12])], wrong = (c[0] + c[1]) / 2, a = (v[0] * c[0] + v[1] * c[1]) / (v[0] + v[1]);
    return NUM({ q: 'The goal is the overall conversion rate at price A across both channels. The code runs but is wrong. What is the correct value? Round to 4 decimals.', v: code(`visitors <- c(web = ${v[0]}, app = ${v[1]})`, `conv     <- c(web = ${c[0]}, app = ${c[1]})`, 'mean(conv)', `#> [1] ${fr(wrong, 7)}`), ans: a, tol: .00006, fa: fx(a, 4),
      h: 'Does each channel contribute equally to the overall rate?', s: [`Weight by traffic: ${ic('sum(visitors * conv) / sum(visitors)')}.`, SOL(`visitors <- c(web = ${v[0]}, app = ${v[1]})`, `conv <- c(web = ${c[0]}, app = ${c[1]})`, 'sum(visitors * conv) / sum(visitors)')], e: `<b>${fx(a, 4)}</b>. Unweighted averages of rates are how Simpson’s paradox sneaks in.` }); } },
  { d: 2, f: () => { const pb = pick([.1, .15, .2]), r = pick([.7, .8]), a = pb * r / (pb * r + (1 - pb) * (1 - r)), pl = `prior <- c(blue = ${pb}, green = ${fr(1 - pb, 2)})`;
    return NUM({ q: `${pc(pb)} of the city’s cabs are blue, the rest green. A witness identifies colors correctly ${pc(r)} of the time and says the cab was blue. Complete the code: P(blue)? Round to 3 decimals.`, v: code(pl, rTD('lik: P(witness says "blue" | true color), for blue and green'), 'post <- prior * lik / sum(prior * lik)', 'post["blue"]'), ans: a, tol: .0006, fa: f3(a),
      h: 'A green cab is called “blue” only when the witness errs.', s: [`Fill the blank: ${ic(`lik <- c(blue = ${r}, green = ____)`)}`, SOL(pl, `lik <- c(blue = ${r}, green = ${fr(1 - r, 2)})`, 'post <- prior * lik / sum(prior * lik)', 'post["blue"]')], e: `<b>${f3(a)}</b>, well below the witness’s ${pc(r)} accuracy.` }); } },
  { d: 3, f: () => { const o = pick([[1.85, 1.95], [1.8, 2.0], [1.7, 2.15], [1.6, 2.3]]), s = 1 / o[0] + 1 / o[1], a = (1 / o[1]) / s;
    return NUM({ q: 'Decimal odds for both sides of a match. Complete the code to remove the bookmaker’s margin: what is the fair probability of the <b>second</b> side? Round to 3 decimals.', v: code(`odds <- c(${o.join(', ')})`, 'imp  <- 1 / odds                 # implied, includes the margin', rTD('fair: rescale imp so it sums to 1'), 'fair[2]'), ans: a, tol: .0006, fa: f3(a),
      h: 'The implied probabilities add to more than 1; divide each by their total.', s: [`Fill the blank: ${ic('fair <- imp / ____')}`, SOL(`odds <- c(${o.join(', ')})`, 'imp <- 1 / odds', 'fair <- imp / sum(imp)', 'fair[2]')], e: `<b>${f3(a)}</b>, versus the implied ${f3(1 / o[1])}.` }); } },
  { d: 3, f: () => { const n = rint(4, 10), wrong = 1 / n, a = (n - 1) / n;
    return NUM({ q: `Monty Hall with ${n} doors: after your pick, the host opens all the other doors except one, never revealing the car. The comment says the code estimates P(win by switching), but it is wrong. What is the correct value? Round to 2 decimals.`, v: code(`car  <- sample(1:${n}, 1e5, replace = TRUE)`, 'pick <- 1', 'mean(car == pick)    # P(win by switching)?', `#> [1] ${fx(wrong, 4)}  (approximately)`), ans: a, tol: .012, fa: f2(a),
      h: 'When does switching win now that only one other door stays closed?', s: [`Switching wins whenever the first pick was wrong: ${ic('mean(car != pick)')}.`, SOL(`car <- sample(1:${n}, 1e5, replace = TRUE)`, 'pick <- 1', 'mean(car != pick)')], e: `<b>${f2(a)}</b>. The code measures staying, 1/${n}.` }); } },
];

INTRO_BELTS.forEach((b, i) => { b.rgens = [irWhite, irYellow, irOrange, irGreen, irBlue, irPurple, irBrown][i] || []; });
INTRO_BELTS.forEach((b, i) => { if (R_NOTES.intro[i]) b.rnote = R_NOTES.intro[i]; });

// ---------- Bayesian Reasoning Basics · context exercises (sports betting, business, pricing) ----------
addCtx(INTRO_BELTS, 'white', [
  { d: 1, f: () => { const o = pick([1.5, 1.8, 2.0, 2.5, 4.0, 5.0]), a = 1 / o;
    return NUM({ q: `A bookmaker offers decimal odds of ${o} on a team to win. What is the implied probability of a win (1 / odds)? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Decimal odds pay odds × stake. Break-even probability = 1 / odds.', s: [`1 / ${o}.`], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const h = pick([.42, .45, .48, .5]), d = pick([.25, .27, .3]), a = 1 - h - d;
    return NUM({ q: `In a football match, P(home win) = ${h} and P(draw) = ${d}. What is P(away win)? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'The three outcomes are mutually exclusive and cover every possibility.', s: [`1 − ${h} − ${d}.`], e: `<b>${f2(a)}</b>.` }); } },
], []);
addCtx(INTRO_BELTS, 'yellow', [
  { d: 1, f: () => { const n = 200, a = rint(50, 80), b = rint(40, 70), ab = rint(15, 35), o = a + b - ab;
    return NUM({ q: `Of ${n} customers, ${a} bought during the discount week, ${b} bought the premium version and ${ab} did both. What is P(discount week or premium)? Round to 2 decimals.`, ans: o / n, tol: .006, fa: f2(o / n),
      h: 'Addition rule: P(A or B) = P(A) + P(B) − P(A and B).', s: [`(${a} + ${b} − ${ab}) / ${n}.`], e: `<b>${f2(o / n)}</b>.` }); } },
  { d: 2, f: () => { const hw = rint(20, 30), ha = rint(8, 14), dw = rint(8, 14), da = rint(12, 20), n = hw + ha + dw + da, a = (hw + dw) / n;
    return NUM({ q: `A team’s last ${n} games in a 2×2 table: home wins ${hw}, home losses ${ha}, away wins ${dw}, away losses ${da}. What is P(win)? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Add the wins across the home and away rows.', s: [`(${hw} + ${dw}) / ${n}.`], e: `<b>${f2(a)}</b>.` }); } },
], []);
addCtx(INTRO_BELTS, 'orange', [
  { d: 1, f: () => { const pr = rint(30, 60), pw = rint(15, Math.min(45, pr - 5)), a = pw / pr;
    return NUM({ q: `A team scored first in ${pr} games and won ${pw} of those. What is P(win | scored first)? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Conditioning shrinks the world to the games where it scored first.', s: [`${pw} / ${pr}.`], e: `<b>${f2(a)}</b>.` }); } },
  cq(2, 'Conversion is 8% overall and also 8% among visitors who saw the new price banner. What does this say?', 'Seeing the banner and converting look independent',
    ['The banner caused 8% of the purchases', 'Visitors who saw the banner were never going to convert', 'The banner doubled the conversion rate'],
    'Compare P(buy | banner) with P(buy).', 'P(buy | banner) = P(buy) is the definition of independence: the banner carries no information about buying.'),
], []);
addCtx(INTRO_BELTS, 'green', [
  { d: 2, f: () => { const ph = .5, wh = pick([.6, .65, .7]), wa = pick([.35, .4, .45]), a = ph * wh + (1 - ph) * wa;
    return NUM({ q: `Half of a team’s games are at home. It wins ${pc(wh)} at home and ${pc(wa)} away. What is its overall win probability? Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'Total probability: P(W) = P(W | home) P(home) + P(W | away) P(away).', s: [`0.5 × ${wh} + 0.5 × ${wa}.`], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { const pa = pick([.6, .7]), ca = pick([.04, .05, .06]), cb = pick([.08, .1, .12]), a = pa * ca + (1 - pa) * cb;
    return NUM({ q: `${pc(pa)} of visitors see price A and the rest see price B. Conversion is ${pc(ca)} at A and ${pc(cb)} at B. What is the overall conversion rate? Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'Weight each branch of the tree by its probability.', s: [`${pa} × ${ca} + ${fr(1 - pa, 2)} × ${cb}.`], e: `<b>${f3(a)}</b>.` }); } },
], []);
addCtx(INTRO_BELTS, 'blue', [
  { d: 2, f: () => { const pw = pick([.5, .55, .6]), lw = pick([.6, .65, .7]), ll = pick([.2, .25, .3]), pl = lw * pw + ll * (1 - pw), a = lw * pw / pl;
    return MC({ q: `A hockey team wins ${pc(pw)} of its games. It leads after two periods in ${pc(lw)} of its wins and ${pc(ll)} of its losses. It leads tonight. A colleague says: “P(win | lead) = ${lw} × ${pw} = ${fr(lw * pw, 4)}.” What went wrong?`,
      a: 'He forgot to divide by P(lead)', x: [`He should have used ${ll} instead of ${lw}`, 'He should have added instead of multiplied', 'He used the prior instead of the likelihood'],
      h: 'Bayes: P(win | lead) = P(lead | win) P(win) / P(lead). Which piece is missing from his calculation?', s: [`P(lead) = ${lw} × ${pw} + ${ll} × ${fr(1 - pw, 2)} = ${fr(pl, 4)}.`],
      e: `<b>He forgot to divide by P(lead).</b> ${lw} × ${pw} is P(win and lead), a joint probability. Dividing by P(lead) = ${fr(pl, 4)} gives P(win | lead) ≈ ${f2(a)}, above the usual ${pc(pw)}.` }); } },
  { d: 3, f: () => { const pc0 = pick([.05, .1]), cl = pick([.6, .7]), nl = pick([.15, .2]), tc = cl * pc0, ts = nl * (1 - pc0), a = tc / (tc + ts);
    return MC({ q: `${pc(pc0)} of subscribers churn each month. Of those who churn, ${pc(cl)} visited the cancellation page; of those who stay, ${pc(nl)} did. A subscriber visited it. Where does P(churn | visited) lie?`,
      a: `Between ${pc(pc0)} and 50%`, x: [`Between 0% and ${pc(pc0)}`, `Between 50% and ${pc(cl)}`, `Between ${pc(cl)} and 90%`],
      h: 'Two checks. Is the visit more common among churners than among stayers? Then compare the churners who visit with the stayers who visit.', s: [`Churn and visit: ${pc0} × ${cl} = ${fr(tc, 3)}. Stay and visit: ${fr(1 - pc0, 2)} × ${nl} = ${fr(ts, 3)}.`],
      e: `<b>Between ${pc(pc0)} and 50%</b>. The visit is ${fr(cl / nl, 2)} times more common among churners, so the risk rises above the ${pc(pc0)} base rate. But stayers who visit (${fr(ts, 3)}) outnumber churners who visit (${fr(tc, 3)}), so it stays below 50%: P(churn | visited) = ${f2(a)}.` }); } },
], []);
addCtx(INTRO_BELTS, 'purple', [
  cq(1, 'Before a match you believe P(home win) = 0.5. The home team’s star is ruled out, and teams win 30% less often without their star. In Bayesian terms, the injury news is…', 'Evidence that updates the prior',
    ['A new prior that fully replaces the old one', 'The likelihood of the prior itself', 'Irrelevant once the odds are posted'],
    'What do you know before, and what arrives later?', 'The 0.5 is the prior. The news is evidence; combined through the likelihood it gives a lower posterior.'),
  { d: 2, f: () => { const pr = [.3, .4, .3], ps = [.4, .5, .6], w = rint(0, 2), lik = ps.map(p => p ** w * (1 - p) ** (2 - w)), hi = w === 0 ? 0 : w === 1 ? 1 : 2, lo = w === 0 ? 2 : w === 1 ? pick([0, 2]) : 0, j = pick([hi, lo]), up = j === hi;
    const u = ps.map((p, i) => pr[i] * lik[i]), post = u[j] / sum(u), a = up ? 'Goes up' : 'Goes down';
    return MC({ q: `A team’s win probability is 0.4, 0.5 or 0.6, with prior 0.3, 0.4, 0.3. It wins ${w} of its next 2 games. Compared with its prior ${pr[j]}, the posterior probability of <b>${ps[j]}</b>…`,
      a, x: [up ? 'Goes down' : 'Goes up', 'Stays the same', 'Drops to 0'],
      h: 'A value gains plausibility when the data are more likely under it than on average. Compare p<sup>wins</sup>(1 − p)<sup>losses</sup> across 0.4, 0.5 and 0.6.', s: [`Likelihoods for 0.4, 0.5, 0.6: ${lik.map(v => fr(v, 2)).join(', ')}.`],
      e: `<b>${a}</b>. ${ps[j]} has the ${up ? 'highest' : 'lowest'} likelihood of the three (${lik.map(v => fr(v, 2)).join(', ')}), so multiplying by it and renormalizing ${up ? 'raises' : 'lowers'} its share: ${pr[j]} → ${f3(post)}.` }); } },
], []);
addCtx(INTRO_BELTS, 'brown', [
  { d: 2, f: () => { const o = pick([[1.85, 1.95], [1.8, 2.0], [1.7, 2.2], [1.6, 2.4]]), od = Math.random() < .5 ? o : [o[1], o[0]], s = 1 / o[0] + 1 / o[1], a = (1 / o[0]) / s;
    return MC({ q: `A tennis match has odds ${od[0]} and ${od[1]}. The implied probabilities 1/odds add up to more than 1. You remove the margin by dividing each by their sum. The fair probability of the player at odds ${o[0]} is…`,
      a: `A bit below 1/${o[0]}`, x: [`A bit above 1/${o[0]}`, `Exactly 1/${o[0]}`, 'Slightly below 0.5'],
      h: 'The sum of the implied probabilities is above 1. What does dividing by a number above 1 do to each of them?', s: [`Sum: 1/${o[0]} + 1/${o[1]} ≈ ${fr(s, 3)}.`],
      e: `<b>A bit below 1/${o[0]}</b>. Dividing by ${fr(s, 3)}, a number just above 1, shrinks every implied probability a little: 1/${o[0]} ≈ ${f3(1 / o[0])} becomes ${f3(a)}. It stays above 0.5 because this player is the favorite.` }); } },
  cq(3, 'A tipster sends “sure wins” to 1,000 people: half get team A, half get team B. After 5 rounds, about 31 people saw 5 straight wins. What explains their experience?', 'They are the survivors of a random split',
    ['The tipster has a true edge over the market', 'Five straight wins prove skill at 1% significance', 'The bookmaker’s margin favored the tips'],
    'Halve 1,000 five times.', '1,000 / 2⁵ ≈ 31. Conditioning on having seen only wins hides the 969 who saw a loss, a classic base-rate puzzle.'),
], []);

// ===== Intro =====
addCtx(INTRO_BELTS, 'white', [
  { d: 1, f: () => { const c = pick([.03, .05, .08, .12]);
    return NUM({ q: `Monthly churn is ${pc(c)}. What is the probability that a subscriber renews this month? Round to 2 decimals.`, ans: 1 - c, tol: .006, fa: f2(1 - c),
      h: 'Renewing is the complement of churning.', s: [`1 − ${c}.`], e: `<b>${f2(1 - c)}</b>.` }); } },
  { d: 2, f: () => { const e = pick([.2, .25, .3]), p = pick([.15, .2]), b = pick([.05, .08]), a = e + p - b;
    return NUM({ q: `${pc(e)} of customers open the price-change email, ${pc(p)} open the push notification and ${pc(b)} open both. What share opens at least one? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'P(A or B) = P(A) + P(B) − P(A and B).', s: [`${e} + ${p} − ${b}.`], e: `<b>${f2(a)}</b>.` }); } },
], []);
addCtx(INTRO_BELTS, 'yellow', [
  { d: 1, f: () => { const pb = rint(60, 90), pn = rint(20, 50), nb = rint(40, 80), nn = rint(200, 300), n = pb + pn + nb + nn, a = pb / (pb + pn);
    return NUM({ q: `${n} visitors: saw the promo and bought ${pb}, saw the promo and did not buy ${pn}, no promo and bought ${nb}, no promo and did not buy ${nn}. What is P(buy | saw promo)? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Restrict the table to the promo row.', s: [`${pb} / (${pb} + ${pn}).`], e: `<b>${f2(a)}</b>.` }); } },
  { d: 2, f: () => { const pb = rint(60, 90), pn = rint(20, 50), nb = rint(40, 80), nn = rint(200, 300), n = pb + pn + nb + nn, a = (pb + nb) / n;
    return NUM({ q: `Same kind of table: promo & bought ${pb}, promo & no purchase ${pn}, no promo & bought ${nb}, no promo & no purchase ${nn}. What is the overall conversion rate? Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'Add the "bought" column, divide by the total.', s: [`(${pb} + ${nb}) / ${n}.`], e: `<b>${f3(a)}</b>.` }); } },
], []);
addCtx(INTRO_BELTS, 'orange', [
  { d: 1, f: () => { const d = rint(200, 400), r = rint(20, 60), a = r / d;
    return NUM({ q: `${d} orders used a discount code and ${r} of those were returned. What is P(return | discount)? Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'Divide within the discounted orders only.', s: [`${r} / ${d}.`], e: `<b>${f3(a)}</b>.` }); } },
  cq(2, 'Customers who received a coupon buy 12% of the time; customers who did not buy 12% of the time too. What does this suggest?', 'Receiving the coupon and buying look independent',
    ['The coupon raised purchases by 12 points', 'Customers who got the coupon were never going to buy', 'The coupon doubled the purchase rate'],
    'Compare P(buy | coupon) with P(buy | no coupon).', 'Equal conditional probabilities mean independence: the coupon carries no information about purchase.'),
], []);
addCtx(INTRO_BELTS, 'green', [
  { d: 2, f: () => { const pa = pick([.6, .7]), ha = pick([.85, .9]), hb = pick([.6, .7]), a = pa * ha + (1 - pa) * hb;
    return NUM({ q: `${pc(pa)} of SKUs are fast movers, whose weekly forecast lands within ±10% ${pc(ha)} of the time; for slow movers it is ${pc(hb)}. What share of all SKU-weeks land within ±10%? Round to 3 decimals.`, ans: a, tol: .0006, fa: f3(a),
      h: 'Total probability: weight each branch.', s: [`${pa} × ${ha} + ${fr(1 - pa, 2)} × ${hb}.`], e: `<b>${f3(a)}</b>.` }); } },
  { d: 3, f: () => { const ps = pick([.3, .4]), cs = pick([.5, .6]), cn = pick([.1, .15]), a = ps * cs / (ps * cs + (1 - ps) * cn);
    return MC({ q: `${pc(ps)} of weeks have a promotion. Sales beat forecast in ${pc(cs)} of promo weeks and ${pc(cn)} of other weeks. Sales beat forecast this week. An analyst says: “P(promo week) = ${pc(cs)}, the beat rate in promo weeks.” What is wrong?`,
      a: 'He swapped P(beat | promo) and P(promo | beat)', x: [`He should have used ${pc(cn)} instead of ${pc(cs)}`, `He should have multiplied ${pc(cs)} by ${pc(ps)} and stopped`, 'Nothing, since the two conditionals are equal'],
      h: 'Which probability does the question ask for, and which one did he quote?', s: ['Wanted: P(promo | beat). Quoted: P(beat | promo).', `Bayes: ${ps} × ${cs} / (${ps} × ${cs} + ${fr(1 - ps, 2)} × ${cn}).`],
      e: `<b>He swapped P(beat | promo) and P(promo | beat).</b> Flipping the conditional needs the ${pc(ps)} base rate and the ${pc(cn)} beat rate in other weeks: P(promo | beat) = ${f2(a)}.` }); } },
], []);
addCtx(INTRO_BELTS, 'blue', [
  { d: 2, f: () => { const pe = pick([.3, .4, .5]), ue = pick([.7, .8]), ui = pick([.3, .4]), a = ue * pe / (ue * pe + ui * (1 - pe));
    return NUM({ q: `In a category, ${pc(pe)} of products are price-elastic (|ε| > 1). After a 10% price cut, unit sales rise more than 10% for ${pc(ue)} of elastic products and ${pc(ui)} of inelastic ones (noise and promotions). A product’s units rose more than 10%. P(elastic)? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'P(elastic | big rise) = P(big rise | elastic) P(elastic) / P(big rise).', s: [`${ue} × ${pe} = ${fr(ue * pe, 4)}.`, `P(big rise) = ${fr(ue * pe + ui * (1 - pe), 4)}.`], e: `<b>${f2(a)}</b>. One observation moves the belief, but does not settle it.` }); } },
  { d: 3, f: () => { const pf = pick([.01, .02]), tf = pick([.9, .95]), fp = pick([.05, .1]), post = (t, f) => t * pf / (t * pf + f * (1 - pf));
    return MC({ q: `${pc(pf)} of price overrides by sales reps are unauthorized. An audit rule flags ${pc(tf)} of unauthorized overrides and ${pc(fp)} of legitimate ones, so most flags are false alarms. Which change raises P(unauthorized | flagged) the most?`,
      a: `Cut the false-flag rate from ${pc(fp)} to ${pc(fp / 5)}`, x: [`Raise the catch rate from ${pc(tf)} to 99%`, 'Audit twice as many overrides each month', 'Review only half of the flagged overrides'],
      h: 'Most flags come from the large legitimate group. Which change shrinks that false-alarm path?', s: [`Now: true flags ${tf} × ${pf} = ${fr(tf * pf, 4)}; false flags ${fp} × ${fr(1 - pf, 2)} = ${fr(fp * (1 - pf), 4)}.`],
      e: `<b>Cut the false-flag rate from ${pc(fp)} to ${pc(fp / 5)}</b>. False alarms dominate, so cutting them five times multiplies the odds of a true flag by 5: P(unauthorized | flagged) goes from ${f2(post(tf, fp))} to ${f2(post(tf, fp / 5))}. A 99% catch rate only gives ${f2(post(.99, fp))}; auditing more or fewer overrides changes the counts, not the rates.` }); } },
], []);
addCtx(INTRO_BELTS, 'purple', [
  cq(1, 'Before launch you believe a new SKU’s demand is “high” with probability 0.4. The first week sells far above plan. In Bayesian terms, the first week is…', 'Evidence that updates the prior',
    ['A new prior that replaces the old one', 'The prior probability of high demand', 'Irrelevant until a full month is in'],
    'What do you know before, and what arrives after?', 'The 0.4 is the prior; the first week is data. Through the likelihood it gives a posterior above 0.4.'),
  { d: 2, f: () => { const ph = pick([.3, .4, .5]), lh = pick([.6, .7]), ll = pick([.1, .2]), a = lh * ph / (lh * ph + ll * (1 - ph));
    return NUM({ q: `Prior P(high demand) = ${ph}. A first week above plan happens with probability ${lh} if demand is high and ${ll} if it is low. The first week was above plan. Posterior P(high demand)? Round to 2 decimals.`, ans: a, tol: .006, fa: f2(a),
      h: 'Posterior ∝ likelihood × prior.', s: [`High: ${lh} × ${ph} = ${fr(lh * ph, 3)}. Low: ${ll} × ${fr(1 - ph, 2)} = ${fr(ll * (1 - ph), 3)}.`], e: `<b>${f2(a)}</b>.` }); } },
], []);
addCtx(INTRO_BELTS, 'brown', [
  cq(2, 'Conversion is higher at price A than at price B in both the app and the website, yet lower for A overall. What explains it?', 'A was shown mostly on the channel that converts less',
    ['A rounding error in the overall conversion rate', 'Price A must simply be the cheaper of the two prices tested', 'The two channels have the same traffic mix'],
    'Simpson’s paradox: look at how traffic is split.', 'When one price gets most of its traffic from the weaker channel, the pooled rate flips. Compare within channels or weight them equally.'),
  { d: 3, f: () => { const ta = [pick([800, 900]), pick([100, 200])], tb = [pick([100, 200]), pick([800, 900])], ca = [.02, .1], cb = [.015, .08], oa = (ta[0] * ca[0] + ta[1] * ca[1]) / (ta[0] + ta[1]);
    return NUM({ q: `Price A: ${ta[0]} web visitors (2% convert) and ${ta[1]} app visitors (10%). Price B converts 1.5% on web and 8% in app. What is A’s overall conversion rate? Round to 3 decimals.`, ans: oa, tol: .0006, fa: f3(oa),
      h: 'Weight each channel’s rate by its traffic.', s: [`(${ta[0]} × 0.02 + ${ta[1]} × 0.10) / ${ta[0] + ta[1]}.`], e: `<b>${f3(oa)}</b>. If B’s traffic were mostly app, B would look better overall despite losing in both channels.` }); } },
], []);


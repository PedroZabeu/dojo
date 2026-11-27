// ================= Pricing · Module 1 · Pricing and Revenue Optimization Fundamentals =================
// Source: R. L. Phillips, Pricing and Revenue Optimization (2nd ed.), ch. 1 (Background) and ch. 2 (Introduction).
// Concepts only: no R track. Running contexts: B2B distribution, retail, airlines and hotels, stadium tickets, sportsbooks.
const p1pct = x => `${+x.toFixed(1)}%`;

// ---------- White · 1 Origins of analytical pricing ----------
const p1White = [
  cq(1, 'Which US event, in 1978, set off the use of analytical pricing in airlines?', 'Airline deregulation', ['The first jet airliner service', 'The oil price shock', 'Online ticket sales'],
    'Before it, a federal board set fares and routes.', 'Deregulation let airlines set their own fares. Low-cost entrants followed, and incumbents needed a way to match low fares on some seats without giving them away on all seats.'),
  cq(1, 'Revenue management (yield management) first spread from airlines to which industries?', 'Hotels and car rental', ['Grocery and apparel retail', 'Steel and chemicals', 'Banking and insurance'],
    'Look for fixed capacity that perishes on a given date.', 'Hotel rooms and rental cars share the airline problem: fixed capacity, a date after which an unsold unit is worthless, and customers who book in advance with different willingness to pay.'),
  tq(1, 'An airline seat that is still empty when the plane departs can be sold later at a discount.', false,
    'Think about what the seat is worth once the door closes.', '<b>False.</b> The seat is perishable: its value drops to zero at departure. Perishability is one of the conditions that make revenue management pay.'),
  cq(1, 'Why did e-commerce make frequent price changes practical?', 'Changing a price became nearly free', ['Online customers ignore the prices', 'Competitors stopped watching prices', 'Regulators began setting the prices'],
    'Think about the cost of reprinting a catalog or relabeling a shelf.', 'The cost of changing a price (the <b>menu cost</b>) fell close to zero online, so prices could change daily or hourly, and every change generated data on how customers responded.'),
  cq(1, 'A football club sells the same stadium seat for a derby and for a midweek cup match. Which feature makes analytical pricing pay here?', 'Fixed capacity that expires at kickoff', ['A seat that costs more to serve at a derby', 'Fans who all value the match the same way', 'Ticket prices set by the league for clubs'],
    'Compare the club’s situation with an airline’s.', 'Same seats, a hard expiry date and demand that varies by match: the airline conditions. Clubs now vary prices by fixture and by days before the match.'),
  cq(2, 'Which set of conditions most favors revenue management?', 'Perishable capacity and varied willingness to pay', ['Unlimited stock and customers who value it alike', 'High marginal cost and a single price for every buyer', 'Made-to-order goods with steady, known demand'],
    'Ask when holding seats back for later, higher-paying customers makes sense.', 'Fixed, perishable capacity plus customers who differ in what they will pay (and in when they book) is the classic setting. Low marginal cost and variable demand help further.'),
  cq(2, 'Low-cost entrants in the 1980s offered very cheap fares on every seat. What was the incumbents’ analytical answer?', 'Matching low fares only on seats likely to fly empty', ['Matching the low fare on every seat of every flight', 'Leaving the routes where entrants offered low fares', 'Cutting service so that costs fell to entrant levels'],
    'The incumbent had business travelers who would still pay full fare.', 'Capacity-controlled discount fares: offer the low fare on a limited number of seats that would otherwise be empty, and keep the rest for late, high-paying demand. The entrant could not segment its customers this way.'),
  tq(2, 'Pricing and revenue optimization is mainly a tactical function: it decides how prices should change, often and quickly, within a strategy set elsewhere.', true,
    'Compare “what kind of brand are we” with “what should the price be next Tuesday”.', '<b>True.</b> Positioning and brand are strategic. PRO handles the many frequent decisions: which price, for which customer, through which channel, at which time.'),
  cq(2, 'A sportsbook moves its odds on a match many times before kickoff. In pricing terms the odds are…', 'A price that changes over time', ['A fixed cost of running the book', 'A quantity discount on the stake', 'A tax charged to every bettor'],
    'The bettor pays a stake and gets a promised payout: what sets the payout per unit staked?', 'Odds are the price of a bet. The book updates them as money arrives and information changes, which is dynamic pricing of a perishable product (the bet closes at kickoff).'),
  cq(3, 'Why did analytical pricing appear in airlines decades before it reached most retailers?', 'Airlines had booking data and perishable seats', ['Retailers had no competitors that changed prices', 'Airline customers were all business travelers', 'Retail prices were set by the manufacturers'],
    'Think about what an airline reservation system records for every seat.', 'Reservation systems recorded every booking by fare and date, and the seats perished. Retail lacked item-level transaction data and cheap price changes until scanners and e-commerce.'),
  cq(3, 'A distributor of auto parts changes prices twice a year, by hand, in a spreadsheet. Which change most increases the value of a pricing system?', 'Moving to frequent, data-driven price updates', ['Adding more columns to the price spreadsheet', 'Printing the price list in a larger catalog', 'Letting each salesperson set a price alone'],
    'The value of analytics grows with the number and frequency of decisions.', 'Two manual updates a year leave little to optimize. A system pays when decisions are many, frequent and fed by data on how customers respond.'),
  cq(3, 'Which claim about the history of pricing analytics is <b>INCORRECT</b>?', 'It began in retail and later reached airlines', ['Airline deregulation in 1978 helped set it off', 'Hotels and car rental firms adopted it early on', 'E-commerce cut the cost of changing a price'],
    'Order the industries by when they had the data and the perishable capacity.', 'The order was the reverse: airlines first, then hotels and car rental, and retail later with scanner data and e-commerce.'),
  cq(3, 'A concert promoter, a hotel and a betting exchange all price analytically. What do they share?', 'Prices that can respond to demand quickly', ['A cost that rises with every unit sold', 'Customers who all book on the same day', 'A regulator who approves each price'],
    'Look for the common lever, not the common product.', 'In all three, prices can be updated fast and demand data arrive continuously, so the price can follow demand. Costs per extra unit are small in all three.'),
];

// ---------- Yellow · 2 The profit leverage of price ----------
const P1M = [[10, 10], [5, 20], [20, 5], [8, 12.5], [4, 25]];   // operating margin %, profit change % from +1% price
const p1Yellow = [
  cq(1, 'Volume holds and the price rises 1%. Where does the extra revenue go?', 'Straight to operating profit', ['Mostly to the variable costs', 'Mostly to covering fixed costs', 'Split between cost and profit'],
    'Costs do not change when only the price changes.', 'With volume constant, cost is unchanged, so every extra real of revenue is extra profit. This is why small price moves have large profit effects.'),
  { d: 1, f: () => { const [m, r] = pick(P1M);
    return NUM({ q: `A company has an operating margin of ${m}% of revenue. It raises prices 1% and sells the same volume. By what % does operating profit rise?`, ans: r, tol: .05,
      h: 'Use revenue = 100. Profit is the margin; the price rise adds 1.', s: [`Profit goes from ${m} to ${m} + 1.`],
      e: `<b>${p1pct(r)}</b>: 1 / ${m} of the old profit. The thinner the margin, the larger the leverage of price.` }); } },
  { d: 1, f: () => { const [p, c, q] = pick([[100, 60, 10], [50, 30, 20], [20, 12, 50]]), prof = (p - c) * q;
    return NUM({ q: `A product sells for R$ ${p}, has variable cost R$ ${c} per unit, and sells ${q} units a week. What is its weekly contribution, in R$?`, ans: prof,
      h: 'Contribution = (price − variable cost) × units.', s: [`(${p} − ${c}) × ${q}.`], e: `<b>R$ ${prof}</b>. Fixed costs are not part of contribution.` }); } },
  tq(1, 'At the same operating margin, a 1% price increase raises profit by more than a 1% volume increase.', true,
    'A price rise adds revenue with no extra cost. Extra volume brings extra variable cost.', '<b>True.</b> The extra unit of volume carries its own variable cost; the extra 1% of price carries none.'),
  { d: 2, f: () => { const [vc, fc] = pick([[60, 30], [70, 20], [50, 40]]), op = 100 - vc - fc, pr = 1 / op * 100, vol = (100 - vc) / 100 / op * 100, cst = vc / 100 / op * 100;
    const L = ['Raise price 1%', 'Raise volume 1%', 'Cut variable cost 1%', 'Cut fixed cost 1%'];
    return MC({ q: `Per R$ 100 of revenue: variable cost ${vc}, fixed cost ${fc}, operating profit ${op}. Which single 1% improvement raises profit the most?`, a: L[0], x: L.slice(1),
      h: 'Compute the R$ gain of each move, on R$ 100 of revenue.', s: [`Price +1%: +1. Volume +1%: +${fr((100 - vc) / 100, 2)}. Variable cost −1%: +${fr(vc / 100, 2)}. Fixed cost −1%: +${fr(fc / 100, 2)}.`],
      e: `<b>Raise price 1%</b>: +${fr(pr, 1)}% profit, against +${fr(vol, 1)}% for volume and +${fr(cst, 1)}% for variable cost.` }); } },
  { d: 2, f: () => { const [m, r] = pick(P1M);
    return NUM({ q: `A retailer with an operating margin of ${m}% grants an extra 1% discount across the board and sells the same volume. By what % does operating profit change?`, ans: -r, tol: .05,
      h: 'The lever works in both directions.', s: [`Revenue 100 → 99; profit ${m} → ${m} − 1.`], e: `<b>−${p1pct(r)}</b>. Small, uncontrolled discounts are expensive for the same reason small price rises are valuable.` }); } },
  cq(2, 'A ticketing manager says: “A 2% average price rise is too small to matter.” The club’s operating margin is 5%. What is the best reply?', 'It would raise profit by about 40%', ['It matters only if attendance rises', 'It raises profit by about 2% too', 'Changes under 5% cannot be measured'],
    'Use revenue = 100 and attendance unchanged.', 'Profit goes from 5 to 7: +40%. Thin margins make small price changes large in profit terms.'),
  cq(2, 'The profit effect of a 1% price rise, with volume unchanged, equals 1% divided by…', 'The operating margin', ['The contribution margin', 'The share of fixed costs', 'The price elasticity'],
    'The gain is 1% of revenue. Compare it with profit.', 'Gain = 1% × revenue; profit = margin × revenue; ratio = 1% / margin. At a 10% margin the gain is 10% of profit.'),
  { d: 3, f: () => { const [m, dp, dq] = pick([[10, 2, 1], [10, 3, 2], [20, 2, 1], [10, 2, 6], [20, 2, 5]]), c = 100 - m - 30, contrib = (100 - c) / 100, newProf = (1 - dq / 100) * (100 + dp - c) - 30, ok = newProf > m;
    const A = ok ? 'Profit rises' : 'Profit falls', X = [ok ? 'Profit falls' : 'Profit rises', 'Profit holds'];
    return MC({ q: `Per R$ 100 of revenue: variable cost ${c}, fixed cost 30, profit ${m}. Prices rise ${dp}% and volume falls ${dq}%. What happens to operating profit?`, a: A, x: X,
      h: 'The price gain is about the % price change; the volume loss costs about that % of contribution.', s: [`Gain ≈ +${dp}. Loss ≈ ${dq}% of contribution ${100 - c} ≈ −${fr(dq * contrib, 1)}.`],
      e: `<b>${A}</b>: about ${fr(newProf - m, 1)} on R$ 100 of revenue. A volume loss costs only the lost contribution, so price can rise even when some volume is lost.` }); } },
  cq(3, 'A sportsbook takes R$ 10 million in stakes a month and keeps 4% of stakes as its margin. A model lifts the margin to 4.2% without losing stakes. By how much does the gross win rise?', 'About 5%', ['About 0.2%', 'About 20%', 'About 50%'],
    '0.2 points on top of 4 points.', 'The gross win goes from R$ 400 thousand to R$ 420 thousand: +5%. On thin margins, small price changes are large.'),
  cq(3, 'Two firms both raise prices 1% with no volume loss. Firm A has a 20% operating margin, firm B a 4% margin. Which statement is right?', 'B’s profit rises five times as much as A’s, in %', ['A’s profit rises five times as much as B’s, in %', 'Both profits rise by the same 1% of profit', 'Both profits rise by the same amount in R$'],
    '1% divided by each margin.', 'A gains 1/20 = 5% of profit; B gains 1/4 = 25%. In R$, the gains depend on revenue, not on margin.'),
  tq(3, 'Because price has the largest profit leverage, the best pricing policy is to raise prices as much as possible.', false,
    'The leverage figures assume volume holds.', '<b>False.</b> The leverage holds only if volume does not respond. The point of PRO is to find the price where the gain on margin and the loss on volume balance, which needs a model of price response.'),
];

// ---------- Orange · 3 Cost-plus, market-based and value-based pricing ----------
const p1Orange = [
  { d: 1, f: () => { const [c, mk] = pick([[40, 50], [60, 25], [80, 25], [20, 100]]), p = c * (1 + mk / 100);
    return NUM({ q: `Cost-plus pricing: unit cost R$ ${c}, markup ${mk}% on cost. What price does the rule give, in R$?`, ans: p,
      h: 'Price = unit cost × (1 + markup).', s: [`${c} × ${1 + mk / 100}.`], e: `<b>R$ ${p}</b>. The rule never asks what customers will pay.` }); } },
  cq(1, 'What does cost-plus pricing leave out?', 'How customers respond to the price', ['The unit cost of making the product', 'The markup the firm wants to earn', 'The number of units held in stock'],
    'Look at what goes into the formula.', 'Cost-plus uses only cost and a markup. Customer willingness to pay and competitors’ prices do not enter.'),
  cq(1, 'Market-based pricing sets prices mainly from…', 'Competitors’ prices', ['Unit costs plus a markup', 'Customer survey answers', 'Last year’s budget'],
    'The name says where the reference comes from.', 'The firm prices at, above or below the market reference. It is common in commodities and in markets where customers compare prices easily.'),
  cq(1, 'Value-based pricing sets prices from…', 'What the product is worth to customers', ['The full cost of making the product', 'The prices that rival firms post this week', 'The sales target set for the quarter'],
    'Whose value?', 'The price is set from the customer’s perceived value, often the price of the best alternative plus the value of what is different.'),
  { d: 2, f: () => { const [fc, vc, q1, q2, mk] = pick([[1000, 10, 100, 50, 50], [2000, 20, 200, 100, 50], [600, 4, 100, 50, 100]]), u1 = fc / q1 + vc, u2 = fc / q2 + vc, p2 = u2 * (1 + mk / 100);
    return NUM({ q: `Cost-plus with full cost: fixed cost R$ ${fc} a month, variable cost R$ ${vc} a unit, markup ${mk}%. Last month ${q1} units sold. This month demand weakens to ${q2} units. What price does the rule now give, in R$?`, ans: p2,
      h: 'Full unit cost = fixed cost / units + variable cost.', s: [`Unit cost: ${fc} / ${q2} + ${vc} = ${u2}.`, `× ${1 + mk / 100}.`],
      e: `<b>R$ ${p2}</b>, up from ${u1 * (1 + mk / 100)}. The rule raises the price when demand weakens, which pushes volume down further: the cost-plus spiral.` }); } },
  cq(2, 'Why is full-cost-plus pricing circular?', 'Unit cost needs volume, and volume needs price', ['The markup is chosen only after the price is set', 'Variable cost depends on which markup is chosen', 'Competitors copy whatever price the firm posts'],
    'Fixed cost is spread over the units sold.', 'Unit cost needs a volume; volume depends on the price; the price comes from the unit cost. Cost-plus cuts the loop by assuming a volume.'),
  cq(2, 'Three bookmakers post odds of 2.10 on a team. A fourth posts 2.10 because the others do. Which pricing approach is this?', 'Market-based', ['Cost-plus', 'Value-based', 'Customized'],
    'The reference is the other firms’ prices.', 'Copying the market reference. It ignores the book’s own exposure and its own view of the probability.'),
  cq(2, 'A sensor saves a plant R$ 30,000 a year more than the standard sensor, which costs R$ 50,000. What price ceiling does value-based reasoning suggest?', 'About R$ 80,000', ['About R$ 50,000', 'About R$ 30,000', 'About R$ 20,000'],
    'Price of the best alternative plus the value of the difference.', 'Economic value to the customer = 50,000 (reference) + 30,000 (differentiation value) = 80,000. The price is set below that ceiling to leave the customer a reason to buy.'),
  cq(3, 'Which is the main weakness of value-based pricing as a day-to-day tool?', 'Value differs by customer and is hard to measure', ['It ignores customers and looks only at cost', 'It always gives prices below the unit cost', 'It copies the prices of the market leader'],
    'Whose value, and how do you know it?', 'Customers value the same product differently, so a single “value” price leaves money with some and loses others. PRO replaces it with a price-response curve across customers.'),
  cq(3, 'A distributor matches the market leader’s price on every item. Its products ship faster than the leader’s. What does market-based pricing miss?', 'The premium its faster delivery could earn', ['The cost of the faster delivery service', 'The leader’s cost of making the products', 'The share of customers who buy online'],
    'What is different about this firm?', 'Matching ignores the firm’s own differentiation. Customers who value fast delivery would pay more.'),
  cq(3, 'In the PRO view, what do cost-plus, market-based and value-based pricing have in common?', 'None models how demand responds to price', ['All three use competitors’ prices as input', 'All three set the price from the unit cost', 'All three need a regression to be applied'],
    'What is the one curve PRO needs that none of the three uses?', 'Each uses one anchor (cost, competitors, value). None estimates how many customers buy at each price, which is what an optimal price needs.'),
  tq(3, 'Unit cost is irrelevant to setting a price.', false,
    'Cost-plus is a bad rule, but cost still enters the optimal price.', '<b>False.</b> Variable (incremental) cost enters the contribution, (p − c) × d(p). Cost-plus misuses cost by ignoring demand, not by using cost.'),
];

// ---------- Green · 4 Relevant costs and contribution ----------
const P1BE = [[40, 10, 33.3], [50, 10, 25], [30, 10, 50], [60, 20, 50], [50, 20, 66.7], [40, 20, 100]];   // margin %, price cut %, volume needed %
const P1UP = [[40, 10, 20], [30, 10, 25], [50, 25, 33.3], [20, 5, 20], [60, 15, 20]];                       // margin %, price rise %, volume that can be lost %
const p1Green = [
  cq(1, 'Which cost is relevant to a price decision?', 'The incremental cost of the units sold', ['The rent already paid on the warehouse', 'The cost of last year’s ad campaign', 'The salary of the finance team'],
    'Which cost changes with the decision?', 'Only costs that change with the price decision matter: the variable (incremental) cost of the extra or lost units. Sunk and fixed costs do not change.'),
  tq(1, 'A cost that has already been paid and cannot be recovered should not affect today’s price.', true,
    'Can any price change it?', '<b>True.</b> A sunk cost is the same whatever price you choose, so it cannot change which price is best.'),
  { d: 1, f: () => { const [p, c] = pick([[50, 30], [80, 60], [40, 10], [120, 90]]), m = (p - c) / p * 100;
    return NUM({ q: `Price R$ ${p}, variable cost R$ ${c}. What is the contribution margin, in % of price?`, ans: m, tol: .05,
      h: 'Contribution margin = (price − variable cost) / price.', s: [`(${p} − ${c}) / ${p}.`], e: `<b>${p1pct(m)}</b>.` }); } },
  cq(1, 'A stadium has empty seats for a midweek match. What is the incremental cost of selling one more seat?', 'The small cost of serving one more fan', ['Its share of the stadium mortgage', 'The average cost per seat over the season', 'Player wages divided by attendance'],
    'What extra cost does the club incur if one more fan comes?', 'Cleaning and a little service: close to zero. The mortgage and wages are paid either way. Any price above that small cost adds contribution, if it does not undercut fans who would pay more.'),
  { d: 2, f: () => { const [m, cut, need] = pick(P1BE);
    return NUM({ q: `Contribution margin ${m}%. You cut the price ${cut}%. By how much must unit sales rise to keep total contribution the same? Answer in % (1 decimal).`, ans: need, tol: .06,
      h: 'Use price = 100. Old contribution per unit = margin; new = margin − cut.', s: [`Units must rise by ${m} / (${m} − ${cut}) − 1 = ${cut} / (${m} − ${cut}).`],
      e: `<b>${p1pct(need)}</b>. Price cuts on low-margin products need very large volume gains.` }); } },
  { d: 2, f: () => { const [m, up, loss] = pick(P1UP);
    return NUM({ q: `Contribution margin ${m}%. You raise the price ${up}%. How much unit volume can you lose and still keep total contribution the same? Answer in % (1 decimal).`, ans: loss, tol: .06,
      h: 'Use price = 100. New contribution per unit = margin + rise.', s: [`Loss allowed = ${up} / (${m} + ${up}).`],
      e: `<b>${p1pct(loss)}</b>. If fewer customers than that leave, the increase pays.` }); } },
  cq(2, 'A product has a 30% contribution margin. Sales wants a 10% price cut “to grow volume”. Which test should the cut pass?', 'Volume must rise by more than 50%', ['Volume must rise by more than 10%', 'Volume must rise by more than 30%', 'Volume must rise by more than 3%'],
    'Price = 100: contribution per unit falls from 30 to 20.', '30 / 20 = 1.5: units must rise 50% just to break even on contribution.'),
  cq(2, 'Fixed costs rise because a new warehouse opens. How does the price that maximizes contribution change, if variable cost and demand do not?', 'It stays exactly where it was', ['It rises with the fixed cost', 'It falls to sell more units', 'It rises by the cost per unit'],
    'Does the warehouse rent depend on the price you set?', 'Contribution, (p − c) × d(p), does not contain fixed cost, so its maximizing price stays put. Fixed cost decides whether to stay in business, not which price to charge.'),
  cq(3, 'A hotel is sold out every Saturday. What is the relevant cost of giving one Saturday room to a discount group?', 'The full-rate guest it displaces', ['Only the cleaning and laundry cost', 'The room’s share of the building cost', 'Nothing, since the room already exists'],
    'When capacity binds, selling one unit to one customer means not selling it to another.', 'With binding capacity, the relevant cost includes the <b>opportunity cost</b>: the contribution of the full-rate guest who would have taken the room. Without binding capacity it is only the variable cost.'),
  cq(3, 'A sportsbook keeps 5% of stakes on a market: it pays back R$ 0.95 per R$ 1 staked, in expectation. It boosts every payout by 10%. What is its expected margin now?', 'About −4.5% of stakes', ['About +4.5% of stakes', 'About +0.5% of stakes', 'Still 5% of stakes'],
    'Payout per R$ 1 staked becomes 0.95 × 1.1.', 'Expected payout is 1.045 per R$ 1 staked, so the book loses about 4.5% of stakes. More volume only adds losses; the boost pays only through other effects (new customers, later bets at the normal margin).'),
  { d: 3, f: () => { const [m, cut, need] = pick(P1BE.slice(0, 4)), seen = need + pick([-10, 10]), A = seen > need ? 'Contribution rose' : 'Contribution fell';
    return MC({ q: `Contribution margin ${m}%. After a ${cut}% price cut, unit sales rose ${fr(seen, 1)}%. What happened to total contribution?`, a: A, x: [seen > need ? 'Contribution fell' : 'Contribution rose', 'Contribution held'],
      h: `Break-even volume gain for this cut is ${cut} / (${m} − ${cut}).`, s: [`Break-even gain: ${p1pct(need)}.`], e: `<b>${A}</b>: the volume gain is ${seen > need ? 'above' : 'below'} the ${p1pct(need)} break-even.` }); } },
  tq(3, 'Two products have the same price cut and the same volume gain. The one with the higher contribution margin gains more contribution.', true,
    'Break-even volume gain is cut / (margin − cut).', '<b>True.</b> A higher margin means a lower break-even volume gain, so the same observed gain clears it by more.'),
];

// ---------- Blue · 5 Price leakage and the price waterfall ----------
const p1Blue = [
  cq(1, 'In the price waterfall, the <b>pocket price</b> is…', 'What the seller keeps after all discounts', ['The list price printed in the price catalog', 'The invoice price before any rebates are paid', 'The price the main competitor charges'],
    'It is the bottom of the waterfall.', 'List price minus on-invoice discounts gives the invoice price; minus off-invoice items (rebates, payment terms, freight, co-op marketing) gives the pocket price.'),
  { d: 1, f: () => { const [l, on, off] = pick([[100, 8, 7], [200, 20, 10], [50, 5, 3], [120, 10, 12]]), pk = l - on - off;
    return NUM({ q: `List price R$ ${l}. On-invoice discounts R$ ${on}. Off-invoice items (rebate, payment terms, freight) R$ ${off}. What is the pocket price, in R$?`, ans: pk,
      h: 'Subtract every step of the waterfall.', s: [`${l} − ${on} − ${off}.`], e: `<b>R$ ${pk}</b>. Off-invoice items rarely show on the invoice, so they are easy to miss.` }); } },
  cq(1, 'Which item is <b>off-invoice</b>?', 'A year-end volume rebate', ['A discount printed on the invoice', 'The list price of the item', 'The quantity on the order'],
    'Off-invoice items are paid or credited after the invoice.', 'Rebates, extended payment terms, free freight and marketing allowances reduce the pocket price without appearing on the invoice.'),
  tq(1, 'Two customers who pay the same invoice price always leave the seller the same pocket price.', false,
    'What happens after the invoice?', '<b>False.</b> Rebates, payment terms and freight differ by customer, so the same invoice price can hide very different pocket prices.'),
  cq(2, 'The <b>pocket price band</b> of a product is…', 'The spread of pocket prices across customers', ['The gap between the list and the invoice price', 'The range of list prices across competitors', 'The change in the list price over one year'],
    'Same product, many customers.', 'Plotting pocket prices across customers for the same product usually shows a wide band. A wide band that does not track order size is a sign of uncontrolled discounting.'),
  cq(2, 'Pocket prices vary 30% across customers of similar size. What is the most likely cause?', 'Discounts granted case by case without rules', ['Higher freight cost for the larger clients', 'Real differences in cost to serve each one', 'Competitors who match the list price only'],
    'Similar size rules out volume as the reason.', 'Wide, unexplained bands usually come from discretionary discounts granted by sales, accumulated over years. Phillips lists lack of consistent management and discipline as a common pricing problem.'),
  { d: 2, f: () => { const [l, pk] = pick([[100, 80], [200, 150], [50, 45], [80, 60]]), sh = (l - pk) / l * 100;
    return NUM({ q: `List price R$ ${l}, average pocket price R$ ${pk}. What share of the list price leaks away, in %?`, ans: sh, tol: .05,
      h: '(list − pocket) / list.', s: [`(${l} − ${pk}) / ${l}.`], e: `<b>${p1pct(sh)}</b> of list price never reaches the seller.` }); } },
  cq(2, 'A ticketing platform sells a R$ 200 seat. It pays a 10% resale fee to a partner and absorbs R$ 6 of card fees. Which number is the club’s pocket price?', 'R$ 174', ['R$ 200', 'R$ 180', 'R$ 194'],
    'Subtract every deduction from the face value.', '200 − 20 − 6 = 174. Face value is the list price; fees are leakage.'),
  { d: 3, f: () => { const [m, leak] = pick([[10, 2], [10, 1], [20, 2], [5, 1]]), r = leak / m * 100;
    return NUM({ q: `A distributor has an operating margin of ${m}% of revenue. It closes off-invoice leakage worth ${leak}% of revenue without losing volume. By what % does operating profit rise?`, ans: r, tol: .05,
      h: 'Use revenue = 100.', s: [`Profit ${m} → ${m} + ${leak}.`], e: `<b>${p1pct(r)}</b>. Stopping leakage is a price increase on the pocket price, with the same leverage.` }); } },
  cq(3, 'A sales rep’s largest client pays the lowest invoice price but also takes 90-day terms and free freight. What does the waterfall reveal?', 'Its pocket price may be the lowest of all', ['Its pocket price must be the highest of all', 'Its invoice price is what matters for profit', 'Payment terms do not change the pocket price'],
    'Add the off-invoice items to the low invoice price.', 'A low invoice price plus costly off-invoice items can make this client the least profitable per unit. Only the full waterfall shows it.'),
  cq(3, 'Why does a list-price increase often fail to raise the average pocket price?', 'Sales grants larger discounts to offset it', ['Customers do not notice changes to list prices', 'Pocket prices do not move with list prices', 'Invoices are printed before the rise takes effect'],
    'Who controls the gap between list and pocket?', 'If discounting is discretionary, reps restore their customers’ old net price by widening discounts. Discount governance has to come with the list change.'),
  cq(3, 'A bookmaker posts odds of 1.90 on both sides of an even match. Compared with fair odds of 2.00, the difference is…', 'The bookmaker’s built-in margin', ['A discount granted to the bettor', 'A sunk cost of running the book', 'A volume rebate on large stakes'],
    'At 2.00 the book would expect to break even.', 'The gap between fair and posted odds is the book’s margin (overround). Promotions and boosted odds leak it, like discounts on a waterfall.'),
];

// ---------- Purple · 6 Prices across products, segments, channels and time ----------
const p1Purple = [
  { d: 1, f: () => { const [p, s, c] = pick([[20, 3, 4], [50, 2, 3], [10, 5, 2], [30, 4, 5]]), n = p * s * c;
    return NUM({ q: `A distributor sells ${p} products to ${s} customer segments through ${c} channels, with one price per combination. How many prices must it manage?`, ans: n,
      h: 'One price per product × segment × channel.', s: [`${p} × ${s} × ${c}.`], e: `<b>${n}</b> prices, before any change over time. Scale is one reason pricing needs systems.` }); } },
  cq(1, 'In the PRO cube, what are the three dimensions of a pricing decision?', 'Product, segment and channel', ['Price, unit cost and units sold', 'Product, competitor and supplier', 'Segment, salesperson and region'],
    'Each cell of the cube holds one price.', 'Each combination of product, customer segment and channel can carry its own price. Time adds a fourth dimension when prices change.'),
  cq(1, 'B2B quotes in which each request gets its own price are called…', 'Customized pricing', ['Posted pricing', 'Auction pricing', 'Cost-plus pricing'],
    'One price per request.', 'Customized pricing: the seller answers each request (a quote, a loan, a freight lane) with a price for that customer and deal.'),
  cq(1, 'A supermarket shelf tag that every shopper pays is an example of…', 'Posted pricing', ['Customized pricing', 'Auction pricing', 'Negotiated pricing'],
    'The seller sets it; the buyer takes it or leaves it.', 'Posted (list) pricing: one price shown to all buyers who come through that channel.'),
  { d: 2, f: () => { const [m, s, d] = pick([[19, 4, 30], [10, 5, 20], [20, 3, 10]]), n = m * s * d;
    return NUM({ q: `A club prices ${m} home matches, each with ${s} seating sections, and updates every price daily during the ${d} days before each match. How many price decisions is that?`, ans: n,
      h: 'Matches × sections × days.', s: [`${m} × ${s} × ${d}.`], e: `<b>${n}</b> decisions. Nobody sets that many by hand.` }); } },
  cq(2, 'Prices that change over time for the same product, segment and channel are called…', 'Dynamic pricing', ['Customized pricing', 'Cost-plus pricing', 'Bundle pricing'],
    'Which dimension of the cube moves?', 'Dynamic pricing is the time dimension: the posted price moves with demand, inventory and the date.'),
  cq(2, 'Which of these is an auction?', 'Advertisers bidding for a search ad slot', ['A shopper buying at the shelf price', 'A lender quoting a rate to one client', 'A hotel posting tonight’s room rate'],
    'Who names the price?', 'In an auction buyers bid and the rules pick the price. Search ads and spectrum licenses are sold this way.'),
  cq(2, 'A freight company answers each shipper request with a price for that lane and load. Which pricing modality fits?', 'Customized pricing', ['Posted pricing', 'Auction pricing', 'Dynamic pricing'],
    'Is there one price shown to everyone?', 'Each request gets its own price, and the company learns from quotes won and lost. Module 12 covers the bid-response models used here.'),
  cq(3, 'Two channels sell the same product at different prices, and customers can switch freely between them. What is the main risk?', 'Customers move to the cheaper channel', ['Costs rise in the more expensive channel', 'The cube gains another dimension', 'Prices become harder to print'],
    'Different prices work only if segments stay apart.', 'Price differences across cells of the cube hold only if customers cannot (or will not) cross between them. Otherwise the low price leaks to everyone.'),
  cq(3, 'A betting exchange lets users back and lay at prices other users set. Which pricing modality is closest?', 'An auction run among its users', ['Posted pricing by the exchange', 'Cost-plus pricing on stakes', 'Customized quotes per user'],
    'Who sets the odds?', 'Users post and match prices, as in a continuous double auction. The exchange earns a commission instead of setting odds.'),
  cq(3, 'Why does the number of cells in the cube matter for choosing a pricing method?', 'Manual rules cannot keep many prices consistent', ['Each cell needs its own unit cost estimate', 'More cells always mean higher average prices', 'Large cubes make demand models unnecessary'],
    'Think of thousands of prices changed every week.', 'With thousands of cells changing often, manual rules drift into inconsistencies. A model and an optimizer can update them all from the same logic.'),
  tq(3, 'Charging different prices in different cells of the cube is always illegal or unfair.', false,
    'Think of student discounts, early-bird fares and volume prices.', '<b>False.</b> Much price differentiation is legal and accepted. Some is restricted (by law or by customer perceptions of fairness), which Modules 5 and 13 cover.'),
];

// ---------- Brown · 7 The pricing and revenue optimization process ----------
const P1STEPS = ['Set objectives and rules', 'Estimate price response', 'Optimize prices', 'Monitor and update'];
const P1ACT = [
  ['Agree that the goal is contribution, with no weekly change above 5%', 0],
  ['Fit how conversion changes with price for each segment', 1],
  ['Search for the prices that maximize expected contribution', 2],
  ['Compare this month’s results with a holdout of stores', 3],
  ['Re-fit the demand model with last month’s transactions', 3],
  ['Forecast how many seats each fare class would sell', 1],
  ['Require larger packs to cost less per unit', 0],
  ['Choose, for each lane, the quote with the best expected profit', 2],
];
const p1Brown = [
  { d: 1, f: () => { const [t, k] = pick(P1ACT);
    return MC({ q: `Which step of the PRO process is this?<br><b>“${t}”</b>`, a: P1STEPS[k], x: P1STEPS.filter((_, i) => i !== k),
      h: 'Rules come first, then the model, then the optimizer, then the check.', e: `<b>${P1STEPS[k]}.</b> The steps form a loop: monitoring feeds new data back into estimation.` }); } },
  cq(1, 'Why is the PRO process called a closed loop?', 'Results feed back into the next estimate', ['Prices are fixed once and never revisited', 'Only the pricing team sees the results', 'Each step runs once in a fixed order'],
    'Where do the data for the next round come from?', 'Prices go out, customers respond, the responses are measured and used to re-estimate price response and re-optimize.'),
  cq(1, 'In PRO, the usual objective is to maximize…', 'Total contribution', ['Total revenue earned', 'Market share in units', 'Total units sold'],
    'Which one accounts for cost?', 'Contribution, (p − c) × d(p), accounts for both margin and volume. Revenue or share can rise while profit falls.'),
  tq(1, 'Business rules, such as “a larger pack never costs more per unit”, are constraints on the optimizer.', true,
    'Where do they enter the process?', '<b>True.</b> The optimizer searches only over prices that satisfy the rules.'),
  { d: 2, f: () => { const [p, q, c] = pick([[[10, 12, 14], [100, 80, 55], 6], [[20, 25, 30], [60, 50, 30], 10], [[8, 10, 12], [90, 70, 40], 4]]), r = p.map((x, i) => x * q[i]), cm = p.map((x, i) => (x - c) * q[i]), k = cm.indexOf(Math.max(...cm));
    return MC({ q: `Unit cost R$ ${c}. Expected weekly units at each price:${tbl(['Price (R$)', ...p.map(String)], [['Units', ...q.map(String)]])}Which price maximizes contribution?`, a: `R$ ${p[k]}`, x: p.filter((_, i) => i !== k).map(x => `R$ ${x}`),
      h: 'Contribution = (price − cost) × units.', s: [`Contributions: ${cm.join(', ')}.`], e: `<b>R$ ${p[k]}</b>. Revenues are ${r.join(', ')}: the revenue-maximizing price is R$ ${p[r.indexOf(Math.max(...r))]}${r.indexOf(Math.max(...r)) === k ? ', the same here' : ', a different one'}.` }); } },
  cq(2, 'Sales rose 8% the month after new prices went live. Why is that not yet evidence that the prices worked?', 'Season or market moves could explain it', ['Sales should always fall after a change', 'Monthly data cannot be measured at all', 'The prices were set by an optimizer'],
    'What else changed that month?', 'Before-after comparisons mix the price effect with seasonality, promotions and the market. A control group (holdout stores, A/B test) separates them.'),
  cq(2, 'A club tests new ticket prices on half of its home matches. Which comparison measures the effect best?', 'Test matches against similar control matches', ['This season’s matches against last season’s', 'Weekend matches against the weekday matches', 'Sold-out matches against all the other matches'],
    'You need matches alike in everything but the prices.', 'Comparable matches priced the old way act as the control: same season, similar opponents, similar days.'),
  cq(2, 'What does the optimizer need from the price-response step?', 'Expected demand at each candidate price', ['The list of competitors in the market', 'The fixed costs of the whole company', 'Last year’s price list and nothing else'],
    'The optimizer evaluates (p − c) × d(p).', 'It needs d(p): how many units (or what win probability, for quotes) to expect at each price. Without it, it has nothing to trade off.'),
  cq(3, 'A retailer optimizes each item’s price alone, ignoring that items substitute for each other. What is the risk?', 'Gains on one item come from its substitutes', ['The optimizer will refuse to give a price', 'Prices become identical across all items', 'Fixed costs are counted twice in the plan'],
    'Where do the extra units of a discounted item come from?', 'If buyers switch from a substitute, the category gains little. Price response for related items has to be modeled jointly (cross elasticities).'),
  cq(3, 'The optimizer recommends a 25% price rise on one SKU, and the business rule caps weekly changes at 5%. What should happen?', 'Move 5% now and re-optimize next week', ['Apply the full 25% rise right away', 'Ignore the optimizer for this SKU', 'Remove the rule for this one SKU'],
    'Rules are constraints, and the loop runs again next week.', 'The constrained optimum is the 5% move. The next cycle re-estimates with new data, which also guards against a model error.'),
  cq(3, 'A sportsbook’s pricing model keeps underestimating home wins in one league. Which step of the loop should catch this?', 'Monitoring results against predictions', ['Setting the objectives and the rules', 'Choosing the odds for each new event', 'Publishing the odds to all the bettors'],
    'Where are predictions compared with outcomes?', 'Monitoring compares predicted and actual outcomes (calibration). A persistent bias sends the loop back to re-estimate the model.'),
  tq(3, 'Once a price-response model is estimated well, it can be used for years without re-estimation.', false,
    'Do customers, competitors and costs stay the same?', '<b>False.</b> Markets move, so price response drifts. Re-estimation from fresh data is part of the process, not a repair.'),
];

// ---------- stripe challenges ----------
const BOSSP1 = {
  white: () => ({ ref: 'Inspired by sections 1.1–1.3', parts: [
    MC({ q: '(a) Which feature do airline seats, hotel rooms and stadium tickets share?', a: 'Capacity that perishes on a date', x: ['A variable cost that rises by unit', 'Customers who all pay the same', 'Prices set by one regulator'], h: '', e: 'An unsold unit is worthless after the date.' }),
    MC({ q: '(b) Which change made frequent price updates practical in retail?', a: 'Electronic prices and scanner data', x: ['Printed catalogs sent twice a year', 'Longer contracts with suppliers', 'Fixed prices agreed with unions'], h: '', e: 'Low menu costs plus item-level data.' }),
    MC({ q: '(c) Which statement describes PRO’s role?', a: 'Tactical decisions within a strategy', x: ['Choosing the brand and its position', 'Setting the company’s mission', 'Deciding which markets to enter'], h: '', e: 'PRO decides the many frequent price moves; strategy is set elsewhere.' })] }),
  yellow: () => { const [m, r] = pick(P1M);
    return { ref: 'Inspired by section 1.4 (the profit leverage of price)', parts: [
      NUM({ q: `(a) Operating margin ${m}%. Price +1%, volume unchanged. By what % does operating profit rise?`, ans: r, tol: .05, h: '', s: [], e: `<b>${p1pct(r)}</b>.` }),
      NUM({ q: `(b) Same firm, an extra 2% discount, volume unchanged. By what % does operating profit change?`, ans: -2 * r, tol: .05, h: '', s: [], e: `<b>−${p1pct(2 * r)}</b>.` }),
      MC({ q: '(c) Why do these numbers not justify raising prices without limit?', a: 'They assume volume does not respond', x: ['They assume fixed cost is zero', 'They assume margins are negative', 'They assume no competitors exist'], h: '', e: 'Volume does respond; the optimum balances margin and volume.' })] }; },
  orange: () => { const [fc, vc, q] = pick([[1000, 10, 50], [2000, 20, 100]]), u = fc / q + vc;
    return { ref: 'Inspired by section 2.2 (traditional approaches)', parts: [
      NUM({ q: `(a) Fixed cost R$ ${fc}, variable cost R$ ${vc}, ${q} units. What is the full unit cost, in R$?`, ans: u, h: '', s: [], e: `<b>R$ ${u}</b>.` }),
      MC({ q: '(b) Demand weakens. What does full-cost-plus do to the price?', a: 'It raises the price', x: ['It lowers the price', 'It keeps the price', 'It stops setting one'], h: '', e: 'Fewer units carry the fixed cost, so unit cost and price rise.' }),
      MC({ q: '(c) What is missing from all three traditional approaches?', a: 'A model of price response', x: ['A measure of unit cost', 'A list of competitors', 'A target markup rate'], h: '', e: 'None estimates demand at each price.' })] }; },
  green: () => { const [m, cut, need] = pick(P1BE);
    return { ref: 'Inspired by section 2.3 (incremental costs and contribution)', parts: [
      NUM({ q: `(a) Margin ${m}%, price cut ${cut}%. Break-even volume gain, in % (1 decimal)?`, ans: need, tol: .06, h: '', s: [], e: `<b>${p1pct(need)}</b>.` }),
      MC({ q: '(b) The warehouse rent doubles. How does the contribution-maximizing price change?', a: 'It does not change', x: ['It rises with rent', 'It falls with rent', 'It doubles as well'], h: '', e: 'Fixed cost is not in (p − c) × d(p).' }),
      MC({ q: '(c) Capacity binds every Saturday. What is added to the relevant cost of a discounted room?', a: 'The displaced sale’s contribution', x: ['The building’s share per room', 'The average cost of all rooms', 'Nothing beyond the cleaning'], h: '', e: 'Opportunity cost.' })] }; },
  blue: () => { const [l, on, off] = pick([[100, 10, 5], [200, 20, 20]]), pk = l - on - off;
    return { ref: 'Inspired by section 2.1 (pricing challenges)', parts: [
      NUM({ q: `(a) List R$ ${l}, on-invoice R$ ${on}, off-invoice R$ ${off}. Pocket price, in R$?`, ans: pk, h: '', s: [], e: `<b>R$ ${pk}</b>.` }),
      MC({ q: '(b) Pocket prices of similar-size clients differ by 30%. Likely cause?', a: 'Discounts with no consistent rules', x: ['Different costs to serve each one', 'Competitors with lower list prices', 'Errors in the printed price list'], h: '', e: 'Uncontrolled discretion.' }),
      MC({ q: '(c) A list-price rise leaves pocket prices unchanged. Why?', a: 'Discounts widened to offset it', x: ['Customers ignored the new list', 'The rise was too small to count', 'Invoices were printed too late'], h: '', e: 'Discount governance has to come with the list change.' })] }; },
  purple: () => { const [p, s, c, d] = pick([[10, 3, 2, 7], [20, 2, 3, 5]]), n = p * s * c;
    return { ref: 'Inspired by section 2.4 (the PRO cube)', parts: [
      NUM({ q: `(a) ${p} products × ${s} segments × ${c} channels. How many prices?`, ans: n, h: '', s: [], e: `<b>${n}</b>.` }),
      NUM({ q: `(b) Each price is updated once a day for ${d} days. How many price decisions?`, ans: n * d, h: '', s: [], e: `<b>${n * d}</b>.` }),
      MC({ q: '(c) A lender quotes a rate for each loan application. Which modality?', a: 'Customized pricing', x: ['Posted pricing', 'Auction pricing', 'Cost-plus pricing'], h: '', e: 'One price per request.' })] }; },
  brown: () => ({ ref: 'Inspired by section 2.5 (the PRO process)', parts: [
    MC({ q: '(a) Re-fitting the demand model with last month’s data belongs to which step?', a: 'Monitor and update', x: ['Set objectives and rules', 'Optimize prices', 'Publish the prices'], h: '', e: 'The loop closes here.' }),
    MC({ q: '(b) The best evidence that new prices worked comes from…', a: 'A comparison with a control group', x: ['A comparison with last month', 'A survey of the sales team', 'The optimizer’s own forecast'], h: '', e: 'Control groups separate price effects from season and market.' }),
    MC({ q: '(c) The optimizer wants +20%; the rule caps changes at 5%. What now?', a: 'Move 5% and re-optimize later', x: ['Apply the full 20% right away', 'Drop the rule for this item', 'Skip this item until next year'], h: '', e: 'Rules are constraints; the loop runs again.' })] }),
};

// ---------- belts and lessons ----------
const P1_BELTS = [
  { id: 'white', name: 'White', color: '#FFFFFF', edge: '#C9CDCB', section: '1 Background', skill: 'Origins of analytical pricing', blurb: 'From airline revenue management to e-commerce.', gens: p1White, boss: BOSSP1.white },
  { id: 'yellow', name: 'Yellow', color: '#F5C842', edge: '#C99A12', section: '1 Background', skill: 'The profit leverage of price', blurb: 'Why 1% of price beats 1% of volume.', gens: p1Yellow, boss: BOSSP1.yellow },
  { id: 'orange', name: 'Orange', color: '#F28C38', edge: '#C2620F', section: '2 Introduction to PRO', skill: 'Cost-plus, market-based and value-based pricing', blurb: 'Three traditions and what they leave out.', gens: p1Orange, boss: BOSSP1.orange },
  { id: 'green', name: 'Green', color: '#2E9E61', edge: '#1F7A4D', section: '2 Introduction to PRO', skill: 'Relevant costs and contribution', blurb: 'Incremental cost, sunk cost, break-even volume.', gens: p1Green, boss: BOSSP1.green },
  { id: 'blue', name: 'Blue', color: '#3B82F6', edge: '#2563C9', section: '2 Introduction to PRO', skill: 'Price leakage and the price waterfall', blurb: 'From list price to pocket price.', gens: p1Blue, boss: BOSSP1.blue },
  { id: 'purple', name: 'Purple', color: '#8B5CF6', edge: '#6B3FD6', section: '2 Introduction to PRO', skill: 'Products, segments, channels and time', blurb: 'The PRO cube and pricing modalities.', gens: p1Purple, boss: BOSSP1.purple },
  { id: 'brown', name: 'Brown', color: '#8A5A34', edge: '#64401F', section: '2 Introduction to PRO', skill: 'The pricing and revenue optimization process', blurb: 'Rules, model, optimizer, monitoring.', gens: p1Brown, boss: BOSSP1.brown },
  { id: 'black', name: 'Black', color: '#1C1F24', edge: '#000000', section: 'Module exam', skill: 'Grading', blurb: '10 mixed questions. Pass with 8.', gens: [], exam: true },
];
P1_BELTS.forEach(b => { b.rgens = []; });

const P1_LESSONS = {
white: `
<p><b>Pricing and revenue optimization (PRO)</b> manages and updates prices across an organization with mathematical analysis, toward the company’s goals.</p>
<ul><li><b>Airlines, 1978</b>: US deregulation let carriers set fares. Low-cost entrants priced every seat low. Incumbents answered with <b>capacity-controlled discount fares</b>: low fares only on seats likely to fly empty, the rest held for late, high-paying demand. This became <b>revenue management</b> (yield management).</li>
<li><b>Hotels and car rental</b> came next: same fixed, perishable capacity.</li>
<li><b>Retail and e-commerce</b>: scanner data and online prices cut the <b>menu cost</b> of a price change to almost zero.</li>
<li>Now: machine learning and automated pricing across industries.</li></ul>
${tbl(['Condition', 'Why it helps'], [['Fixed, perishable capacity', 'An unsold unit is worthless after the date'], ['Customers differ in willingness to pay', 'Different prices can coexist'], ['Advance booking', 'Early and late buyers can be told apart'], ['Low marginal cost', 'Extra sales add almost pure contribution'], ['Variable demand', 'Prices can follow it']])}
<p style="margin-top:10px">PRO is <b>tactical</b>: many frequent decisions within a strategy (brand, positioning) set elsewhere.</p>`,
yellow: `
<p>With volume unchanged, a price rise has no cost attached, so it goes straight to profit.</p>
<div class="eq">profit change from +1% price = 1% / operating margin</div>
<p class="terms">operating margin = operating profit / revenue</p>
${tbl(['Per R$ 100 of revenue', 'Gain', 'Profit 10 → '], [['Price +1%', '+1.0', '+10%'], ['Variable cost (60) −1%', '+0.6', '+6%'], ['Volume +1% (contribution 40)', '+0.4', '+4%'], ['Fixed cost (30) −1%', '+0.3', '+3%']], 0)}
<p style="margin-top:10px">The same lever cuts the other way: a 1% leak in price costs 10% of profit at a 10% margin. These figures assume volume does not respond; finding the price where it does is the job of PRO.</p>`,
orange: `
${tbl(['Approach', 'Price comes from', 'What it leaves out'], [['<b>Cost-plus</b>', 'Unit cost × (1 + markup)', 'Customers and competitors'], ['<b>Market-based</b>', 'Competitors’ prices', 'Own differentiation and costs'], ['<b>Value-based</b>', 'Value to the customer', 'Value differs by customer; hard to measure']])}
<h4>The cost-plus spiral</h4>
<p>Full unit cost = fixed cost / units + variable cost. When demand weakens, unit cost rises, the rule raises the price, and demand weakens further.</p>
<div class="eq">fixed 1,000 · variable 10 · markup 50% → 100 units: price 30 · 50 units: price 45</div>
<h4>Economic value to the customer</h4>
<p>Price of the best alternative + value of the differences. A ceiling, not a price.</p>
<p>None of the three estimates how demand responds to price. PRO starts from that.</p>`,
green: `
<p>Only costs that change with the decision are relevant. For a price decision, that is the <b>incremental (variable) cost</b> of the units gained or lost.</p>
<div class="eq">contribution = (p − c) × d(p)</div>
<p class="terms">p = price · c = incremental cost per unit · d(p) = units sold at price p</p>
<ul><li><b>Sunk and fixed costs</b> do not change with the price, so they do not change the best price.</li>
<li><b>Opportunity cost</b>: when capacity binds, one unit sold to one customer is a unit not sold to another. Its contribution is part of the relevant cost.</li></ul>
<h4>Break-even volume</h4>
<div class="eq">price cut x: volume must rise x / (m − x) · price rise x: volume may fall x / (m + x)</div>
<p class="terms">m = contribution margin = (p − c) / p · x = price change, as a share of price</p>
${tbl(['Margin m', 'Cut 10%: volume needed', 'Rise 10%: volume that can be lost'], [['20%', '+100%', '−33.3%'], ['30%', '+50%', '−25%'], ['40%', '+33.3%', '−20%'], ['50%', '+25%', '−16.7%']])}`,
blue: `
<p>The <b>price waterfall</b> follows one sale from list price to what the seller keeps.</p>
${tbl(['Step', 'Example (R$)'], [['List price', '100'], ['− On-invoice discounts (order size, dealer, competitive)', '− 8'], ['= Invoice price', '92'], ['− Off-invoice items (rebates, payment terms, freight, co-op marketing)', '− 7'], ['= <b>Pocket price</b>', '<b>85</b>']], 4)}
<ul style="margin-top:10px"><li>Off-invoice items do not show on the invoice, so they are easy to miss.</li>
<li>The <b>pocket price band</b>: the spread of pocket prices for the same product across customers. Wide bands that do not track volume point to uncontrolled discounting.</li>
<li>Closing leakage has the same profit leverage as a price rise.</li></ul>`,
purple: `
<p>The <b>PRO cube</b>: each combination of <b>product × customer segment × channel</b> can carry its own price. <b>Time</b> adds a fourth dimension.</p>
<div class="eq">20 products × 3 segments × 4 channels = 240 prices · updated daily for 30 days = 7,200 decisions</div>
<h4>Pricing modalities</h4>
${tbl(['Modality', 'Who sets the price', 'Examples'], [['Posted (list)', 'Seller, one price for all in a channel', 'Shelf tags, menus, web prices'], ['Dynamic', 'Seller, changing over time', 'Fares, hotel rates, match tickets'], ['Customized', 'Seller, per request', 'B2B quotes, loans, freight lanes'], ['Auction', 'Buyers bid; rules set the price', 'Search ads, spectrum, exchanges']])}
<p style="margin-top:10px">Different prices in different cells hold only if customers cannot freely cross between cells.</p>`,
brown: `
<p>PRO runs as a <b>closed loop</b>:</p>
<ol><li><b>Set objectives and rules</b>: usually maximize contribution, subject to business rules (pack ladders, maximum change per week, price floors).</li>
<li><b>Estimate price response</b>: how demand (or win probability) changes with price, by segment.</li>
<li><b>Optimize prices</b>: search the prices that maximize the objective within the rules.</li>
<li><b>Execute</b>: publish prices or send quotes.</li>
<li><b>Monitor and update</b>: compare results with predictions and with a control group, then re-estimate.</li></ol>
${tbl(['Price', '10', '12', '14'], [['Units', '100', '80', '55'], ['Revenue', '<b>1,000</b>', '960', '770'], ['Contribution (cost 6)', '400', '<b>480</b>', '440']])}
<p style="margin-top:10px">Revenue and contribution peak at different prices. Before-after comparisons mix price effects with season and market; use holdouts or A/B tests.</p>`,
black: `
<p>The grading mixes every belt of this module. All questions are conceptual.</p>
<ul><li>10 questions at Level 2 and 3.</li><li>No hints.</li><li>8 correct earns the black belt, and every belt you have not earned yet.</li></ul>`
};

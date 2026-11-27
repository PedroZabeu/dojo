# Exercise context rules (Dojo)

Reason: exercises felt too tied to the book's examples. Contexts must transfer, with business and pricing weighted most.

## Belt rule
- Belt = **6 correct in a row without R, then 6 in a row with R**. The R tab stays locked until the no-R streak is done.
- Concept-only modules: 6 in a row, conceptual.
- Difficulty follows the streak: streak 0–1 → level 1, 2–3 → level 2, 4–5 → level 3. Every belt needs several generators at each level, including at least one d3.

## Contexts per belt
1. **Business (priority):** price elasticity and forecasting above all. Also: optimal price under uncertainty, A/B price tests, Thompson sampling, willingness to pay / logit demand, cross-elasticity / cannibalization, causal promo lift, newsvendor, intermittent demand, MMM, CLV, churn / survival, NPS, demand censored by stockouts.
2. **Sports / betting:** team win probability, odds → implied probability, removing the margin, value bets / EV, Kelly, point spread, goals models, ticket pricing.
3. Target per belt: ≥ 4 base + 4 R non-book exercises (concept-only modules: ≥ 4 conceptual).
4. Elasticity convention: ε < 0; %ΔQ ≈ ε·%ΔP; log-log: log Q = α + ε log P; revenue change ≈ (1 + ε)·%ΔP; optimal price p* = c·ε/(1 + ε), with c = unit cost.

## Jargon
Use widespread terms, not book-specific names, so the material transfers across authors.

## Implementation
- Bayes modules: extra generators go through `addCtx(CHn_BELTS, beltId, gens, rgens)`.
- Pricing modules: contexts are written directly into each belt's generator list.

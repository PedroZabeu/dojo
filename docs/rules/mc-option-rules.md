# Multiple-choice option rules (Dojo)

Reason: the correct option was the longest in ~50% of MC items, often with an explanation after a colon, so it could be picked without understanding.

1. **Same form:** all formulas, all short phrases, or all full sentences, with the same level of precision and hedging. A bare formula never sits next to a formula plus description.
2. **Length:** the correct option is within ±15% of the mean distractor length. The correct option is the longest in ≤ 25% of a module's items (and not systematically the shortest).
3. **No explanation in the option:** no colon, parenthetical, "e.g." or "because" in the correct option unless every option has the same structure. The "why" goes in the explanation shown after answering.
4. **Hard distractors:** near-miss misconceptions with a concrete mechanism or number, such as a swapped conditional, the right idea in the wrong direction, a neighboring concept, or R code wrong by one detail. No throwaway options.
5. Absolute words ("always", "never", "only") are not exclusive to distractors.
6. The correct option does not echo the stem's wording more than the distractors.
7. Fixed-label picks (Prior / Likelihood / Posterior, Fork / Chain / Collider, distribution names, pricing modalities) are fine even if lengths differ.

**Check before publishing a module:** `python3 tools/audit.py <course id>` (6 draws per item). Flag any item where the correct option is the longest and ≥ 1.15× the mean distractor length, or carries an explanation the distractors lack.

# Numeric answer format rules (Dojo)

Reason: a correct answer typed as 0.26 was marked wrong because the item expected 26 (percent). The learner must never lose a streak over the form of a right answer.

1. **Every numeric item states its format** under the input, built by `ansFmt()` inside `NUM()`:
   - **pct** (percent change, MAPE in %, percent lift): "type 12.5 for 12.5%", with a `%` suffix in the box.
   - **pp** (percentage points): "type 12.5 for a 12.5 pp change", with a `pp` suffix.
   - **prob** (P(·), probability, share, proportion): "decimal from 0 to 1, type 0.42, not 42%".
   - **dec** (proportional change, lift in probability, acceptance rate): "type 0.25 for 25%".
   - **num**: "number, k decimals" or "whole number".
2. **Unit is inferred from the asking sentence** (never from the answer's value). If wording is ambiguous, pass `u: 'pct' | 'pp' | 'prob' | 'dec' | 'num'` to `NUM()` explicitly.
3. **Decimals:** taken from "Round to N decimals" / "(N decimals)" in the question, otherwise from `tol`. A correctly rounded answer must always pass (`tol ≥ 0.5·10⁻ᵏ`).
4. **Equivalent forms are accepted** with a note: 0.26 for 26% (pct/pp), 42 or 42% for 0.42 (prob/dec). Trailing `%`/`pp`, a leading `+` and `−` are parsed.
5. **Same generator, same format line** for every draw: don't vary `tol` by draw.

**Check before publishing a module:** `tools/audit.py` prints each numeric generator's format and flags rounding that would fail the tolerance or formats that change across draws.

# R track rules (Dojo)

Reason: in about 55% of the R exercises, pasting the visible code into RStudio printed the answer. The learner has to think and be challenged.

1. **No copy-paste solutions.** Pasting the visible code into R must not print the answer: it errors, prints something else, or there is no runnable code.
2. **Withhold the step the belt teaches.** d1: complete one line or argument. d2: complete the key 2–3 lines, or write a short snippet from a description. d3: find the bug, read model output, or chain several steps.
3. **Formats**, mixed in every belt:
   - **F1 · Complete the code:** `# TODO: <intent>` or a `____` blank.
   - **F2 · Write it yourself:** the task in words and numbers, no code.
   - **F3 · Find the bug:** the code runs but its wrong output is shown; ask for the wrong line or the correct value.
   - **F4 · Read the output:** printed output from a model fitted on data the learner doesn't have; ask for a derived quantity that needs the concept.
   - **F5 · Pick the line:** at most 1/3 of a belt, and only when the options can't be verified just by running them.
4. **Hints, Khan style:** concept → skeleton or partial line → `SOL(...)` (full runnable solution) → answer.
5. **Automated check:** every item runs in real R (base + MASS + splines, `set.seed(1)`). Targets: pasteSolves = 0, and every `SOL` must print the answer. Items that need packages missing from the checker (dagitty, loo, brms/Stan) are written as F3/F4/F5.

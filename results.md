# Finding a source and answering from it

On a frozen set of 20 questions, the baseline found at least one expected
document in the first five results every time. Its answers earned **11 of 40
correctness points**. A document match tells us where to look. It leaves open
whether the model received the passage it needed and used it correctly.

## Study design

We froze 15 engineering documents, the questions and expected sources before
retrieval. The study compared four retrieval strategies on those same inputs.
The answer evaluation covers the fixed-window baseline only. We narrowed the
scope after seeing that result. The planned four-way answer comparison is
incomplete. This study cannot select a winning answer system.

## Retrieval results

Each configuration completed 20 queries. Hit@5 counts questions with at least
one expected document among the first five chunks. Recall@5 averages the share
of distinct expected documents found per question. MRR averages the reciprocal
rank of the first matching chunk, with zero for a miss.

| ID | Strategy | Hit@5 | Recall@5 | MRR | p50 / p95, ms |
|---|---|---:|---:|---:|---:|
| E0 | Fixed windows, vector | 20/20 | 0.983333 | 0.875000 | 35.795 / 50.117 |
| E1 | Heading-aware, vector | 20/20 | 0.966667 | 0.908333 | 37.481 / 41.396 |
| E2 | Heading-aware, vector and lexical fusion | 20/20 | 0.950000 | 0.866667 | 82.786 / 99.415 |
| E3 | E2 with metadata ranking | 20/20 | 0.950000 | 0.833333 | 97.039 / 121.805 |

E0 covered the most expected documents on average. E1 put a relevant source
earlier more often. Holding the heading-aware split constant, lexical fusion
improved coverage on some questions and lost it on others. Adding metadata
to that hybrid left coverage unchanged on every question and moved the first
relevant result down on two.

| Change | Recall improved / declined / tied | Reciprocal rank improved / declined / tied |
|---|---:|---:|
| E0 → E1 | 0 / 1 / 19 | 4 / 2 / 14 |
| E1 → E2 | 2 / 2 / 16 | 1 / 2 / 17 |
| E2 → E3 | 0 / 0 / 20 | 0 / 2 / 18 |

The aggregate hides a trade-off. On the four conflict questions, recall rose
from 0.916667 with E0 to 1.000000 with E2 and E3. On the two questions with
insufficient evidence it fell from 1.000000 to 0.750000. These tiny groups
are useful for inspecting failures. They cannot establish general superiority
or predict whether a model will recognize a conflict.

## What happened after retrieval

The initial baseline generation attempts A0 and A1 timed out on the same
question. A separately identified follow-up increased the private request
budget from 180 to 720 seconds. It completed all 20 questions without an
operational failure. The previously affected request took 199.374 seconds
and the answer still earned zero correctness points. A longer deadline
allowed that response to arrive. The earlier delays remain unexplained.

The owner reviewed all baseline answers with the answer key and strategy
visible. Each answer received 2 points for full correctness, 1 for partial
coverage without a material error, or 0 otherwise. Citation support was
scored separately against the sections cited for each atomic assertion.

| Measure | Observed | Interpretation |
|---|---:|---|
| Correctness | 11/40 (27.50%) | 3 full, 5 partial, 12 zero |
| Mean citation support | 52.53% | Equal weight for each of 20 question-level ratios, zero for failed or empty answers |
| Pooled citation support | 87/158 (55.06%) | Equal weight for each assertion, so longer answers can count more |
| Conflict handling | 0/4 | Both sides needed support and correct scope |
| Required abstentions | 1/2 | The answer had to explain the evidence boundary |
| False abstentions | 0/18 | No abstention on the other questions |

The review identified three different failures. Sometimes the relevant
document appeared but the necessary section was missing from the prompt.
Sometimes the prompt contained a qualification that the answer ignored.
In other cases the answer was correct but the cited passage did not support
it. A citation identifier can resolve perfectly in all three situations.

E0 fell short of the predeclared requirements of full citation support,
four correct conflict responses and two correct abstentions. Answer quality
for E1, E2 and E3 remains unmeasured. There is no basis for a production
readiness claim or a causal attribution to a single component.

## Cost, timing and reproducibility

Retrieval times are local end-to-end observations for 20 sequential queries
per strategy. E0 ran in an earlier session. The table cannot establish a
controlled speedup. For the completed answer run, whole-question p50 and p95
were 104.925 and 149.897 seconds using nearest rank. Those durations include
runtime work beyond the model request. The run recorded 306,896 input tokens
and 13,103 output tokens. Local embedding and generation incurred USD 0 in
external API charges per query. Hardware cost and energy use were unmeasured.

The corpus, questions and raw runs remain private. Any demonstration on a
separate corpus illustrates the method and must report its own results.

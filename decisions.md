# Two retrieval decisions and what the measurements changed

These records distinguish design choices made before running retrieval from
the conclusions drawn afterwards. The [study results](results.md)
give the denominators, timing conditions and limits of the comparison.

## ADR 1 — Compare fixed windows with structural boundaries

**Status** · Implemented and measured in the private study.

A statement in an engineering document can change meaning when separated
from its scope or the decision it supersedes. A larger chunk can keep that
qualification nearby, but it can also mix several topics. We needed a control
that ignored document structure and an alternative that used it.

We kept the tokenizer and the central target of 500 tokens constant. E0 used
fixed windows with 75 tokens of overlap to reduce losses at arbitrary cuts.
E1 used headings and Markdown blocks with no overlap. It normally aimed for
300–700 tokens, allowing up to 1,000 to preserve coherent units such as a
table or a decision. A single uniform large window would have given up the
ability to isolate shorter sections.

**Consequence.** The first expected source moved up on four questions and
down on two. The share of expected sources found fell on one question and
stayed the same on the other nineteen. A team looking for a single source
may value the earlier first match. A team reconciling multiple decisions
also needs the missing source. We kept both measures. Because overlap and
size rules changed with the boundary strategy, the comparison does not
isolate the effect of headings alone.

## ADR 2 — Combine ranks and retain historical evidence

**Status** · Implemented and measured in the private study.

Vector similarity and lexical relevance have different units. Adding their
raw scores would require a calibration choice. We used reciprocal rank fusion
to make each contribution inspectable. E2 took up to 20 candidates per list.
A chunk at one-based rank r earned 1/(60 + r) from that list, or zero when
absent. The two lists had equal weight. This avoids score calibration but
discards the size of the gap between adjacent scores.

For E3 we added a third contribution over the same candidate union. Authority
and lifecycle suitability determined a dense rank, with ties sharing one rank.
The same reciprocal formula applied. Hard filtering of superseded documents
could remove one side of a conflict. The ranking policy kept them eligible,
although the final five results could still omit them.

**Consequence.** E2 and E3 retrieved all expected sources on the four conflict
questions. E2 had already achieved that result before the extra ranking
channel. E3 changed no question's recall relative to E2 and moved the first
expected source down on two questions. The study offers no measured reason
to prefer the extra ranking step for overall source coverage. Whether any
of these changes would improve the generated answers remains open.

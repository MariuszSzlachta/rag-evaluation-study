# When retrieval succeeds and the answer fails

**A study of retrieval-augmented generation over engineering documents**

A retriever found an expected document among its first five results for every
one of 20 questions. Only three of the baseline answers earned full credit.
Where did the evidence get lost?

[Three recorded cases](walkthrough.md#three-recorded-cases) · [Study results](results.md) · [Run Finch](finch/README.md) · [Local reading edition](talk.html)

## Abstract

We compared four ways of retrieving passages from 15 private engineering
documents. Fixed windows gave the highest average coverage of expected
documents. Splitting at headings put the first relevant source closer to
the top on average. In a separate manual review, the fixed-window baseline
earned **11 of 40 correctness points**. Some answers lacked the passage
they needed. Others ignored a qualification in the available text or cited
a passage that failed to support the claim. After reviewing the baseline,
we narrowed the study. Answer quality remains unknown for the other three
strategies, so we cannot name a winning system.

## Where the measurements belong

### 1. Private study · compare retrieval

```mermaid
flowchart TD
  A["15 documents · 20 questions"] --> B["Four retrieval strategies"]
  B --> C["Check the top five chunks"]
  C --> D["Generate answers for the baseline only"]
  D --> E["Review correctness and citations"]
```

### 2. Finch · inspect a single answer

```mermaid
flowchart TD
  A["6 fictional documents · 3 questions"] --> B["Fixed windows and local embeddings"]
  B --> C["In-memory cosine search · top three"]
  C --> D["Generate and save raw JSON"]
  D --> E["Check structure and citation IDs"]
  E --> F["Seal the event log"]
  F --> G["Review with the scoring key"]
```

The two branches use separate inputs and scoring rules. The
private study reports aggregate measurements. Finch lets you inspect the
mechanism on data you can read in full. Its scores cannot reproduce the
private benchmark.

## Start with the disagreement

The [operations handbook](finch/corpus/operations.md) allows three retries.
The [delivery protocol](finch/corpus/protocol.md) allows five and gives both
documents equal authority. Both passages reached the model. It cited both
numbers and linked the claims as contradictory, then marked the question
as answered. The validator rejected the response because a nonempty list of
conflicts requires the `conflict` status. A client reading only the raw status
would miss the disagreement.

See the [three recorded cases](walkthrough.md#three-recorded-cases) or
follow the [implementation](walkthrough.md) from input hashes to manual
review. The [two design decisions](decisions.md) explain why we compared
chunk boundaries and kept superseded documents eligible for retrieval.

## Reproduce the example

Start with the [local instructions](finch/README.md) inside `finch/`.
You can inspect the code and run the technical checks without a model.
Generation requires local Ollama and the exact models in
[the profile](finch/src/profile.ts). Preserve each attempt in a new directory.
The [release notes](contents.md) explain the files, exclusions and verification.

The project owner set the scope, approved the architecture and evaluated
the answers. AI coding assistants contributed implementation, analysis,
documentation and an independent execution in a fresh directory on the
same machine. This is a small engineering study. It establishes neither
production readiness nor performance on other corpora.

## Reuse

The original TypeScript source and tests under [finch/src](finch/src) are
available under the [MIT License](finch/LICENSE). The study, documentation,
presentation and dataset are outside this grant. See [contents](contents.md).

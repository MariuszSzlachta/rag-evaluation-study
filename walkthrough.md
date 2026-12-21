# From a question to a defensible answer

## Read the evidence at each boundary

A document-level hit can hide a passage-level miss. Imagine a handbook with
a general rule in one section and exceptions in another. A search result
from either section can count as a hit. Only one may answer the question.
That distinction motivates the [study metrics](results.md). The following
walkthrough uses the separate Finch dataset throughout.

### 1. Freeze the inputs

[The reader](finch/src/inputs/public-corpus-reader/public-corpus-reader.ts) checks the manifest hash,
rejects redirected paths and verifies the bytes of each document and the
ordered questions. The scoring criteria have their own digest. The run
does not load the key. A change to a question would change the manifest
and invalidate comparison with this version.

### 2. Keep the passage traceable

[The index](finch/src/retrieval/build-chunks/build-chunks.ts) binds each chunk to its
document and ordinal. Half-open offsets refer to UTF-16 code units in the
original Markdown. The splitter uses 500-token windows with 75-token overlap.
All six documents fit in one chunk each in this example. The example
therefore cannot tell us whether overlap improves retrieval.

### 3. Inspect the ranking

[Local embeddings](finch/src/ollama/local-embeddings/local-embeddings.ts) give documents and queries
different prefixes. Two batches go to Nomic Embed Text v1.5. The
[search implementation](finch/src/retrieval/exact-cosine-search/exact-cosine-search.ts) normalizes
the vectors and takes the dot product of each pair. A higher score ranks
first. Equal scores sort by ascending chunk ID. Exact search keeps this
tiny index inspectable. The private implementation used pgvector. These
runs tell us nothing about the relative speed of the two implementations.

### 4. Separate the raw response from the accepted result

[The generator](finch/src/ollama/local-answer-generator/local-answer-generator.ts) passes the question
and three excerpts with identifiers and section names to Qwen3 8B.
The model sees neither ranking scores nor expected answers.
[The runner](finch/src/application/run-finch.ts) records its response before validating
the structure and checking citations against the supplied IDs. A malformed
answer remains visible. A transport failure interrupts the attempt.

### 5. Review the sealed record

[The store](finch/src/records/public-run-store/public-run-store.ts) refuses to overwrite an attempt.
Compare the seal against a separately retained digest before using
[the worksheet](finch/src/records/public-assessment/public-assessment.ts). It compares the validated
answer with the rubric. A rejected answer has no validated status, even
when its raw status matched. Read the preceding response event to understand
the failure. Then inspect each claim against its own cited passage.

## Three recorded cases

This account uses the first completed run. The table shows
retrieval order from left to right. The owner reviewed these cases with
the scoring criteria visible.

| Case | Retrieved documents | Raw status | Validator | Human review |
|---|---|---|---|---|
| Worker capacity | dispatch, visibility, leases | answered | Accepted | Correct and supported |
| Default retries | protocol, operations, dispatch | answered | Rejected | Both counts supported, conflict unresolved |
| Archive deletion | visibility, archive, leases | not-established | Rejected | Incomplete, no supporting citations |

**Worker capacity.** The model gave the limit of eight active jobs per
worker and cited [dispatch](finch/corpus/dispatch.md). Applying the same
limit to the whole queue would change the scope of the claim.

**Default retries.** The raw answer linked two claims as conflicting but
selected `answered`. The validator requires `conflict` with a nonempty
list of conflicting pairs. A useful answer would say that the
[handbook](finch/corpus/operations.md) specifies three retries and the
[protocol](finch/corpus/protocol.md) specifies five for the same conditions.
Both have equal authority, so the documents establish no single default.
The reviewer supplied this explanation after the run.

**Archive deletion.** The model withheld a number and returned no claims.
The [dashboard](finch/corpus/visibility.md) shows jobs for seven days and
explicitly separates display from deletion. The [archive](finch/corpus/archive.md)
describes retrieval without specifying retention. A supported abstention
should cite those limits. A bare status gave the reader no way to check them.

## What repeated

Before the source refactor, two separate coding sessions ran the same three questions on one Apple
M1 Max with Node 24.16.0 and Ollama 0.30.8. The second started from a
clean directory and installed dependencies offline. Each client made
seven sequential requests, including two metadata reads and three
generations. Elapsed client times were 20.260 s and 20.622 s from the
runner's start to its finished event. Both runs produced identical ranked
hits, raw answer text and validation outcomes. The second execution used
the same machine and local model files. Wording and timings may vary elsewhere.

External API charges were USD 0. Electricity and hardware costs were
unmeasured. Three deliberately chosen cases illustrate behavior. They
provide no estimate of the probability of failure in deployment.

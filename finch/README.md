# Finch | A local test of evidence-grounded answers

Can a queue worker hold another job? What happens when two operating documents
disagree? Does a dashboard retention rule also govern archived data? These three
questions exercise different failure modes in a small fictional system.

This package demonstrates the flow from text to evidence to an answer.
It has its own dataset, ranking depth and prompt. It does not reproduce the
numerical results of the separate private study.

## Reading the code

Start with [the runner](src/application/run-finch.ts). Follow one question across the
following boundaries.

| Responsibility | Entry point |
|---|---|
| Verify inputs without loading the scoring key | [Corpus reader](src/inputs/public-corpus-reader/public-corpus-reader.ts) |
| Build the index and rank evidence | [Search preparation](src/retrieval/prepare-search/prepare-search.ts) and [cosine search](src/retrieval/exact-cosine-search/exact-cosine-search.ts) |
| Limit requests and construct the prompt | [Transport](src/ollama/local-transport/local-transport.ts) and [generation body](src/ollama/generation-body/generation-body.ts) |
| Check citations and answer status | [Validation](src/answers/validate-generation/validate-generation.ts) |
| Preserve attempts and prepare review | [Journal](src/records/run-journal/run-journal.ts) and [worksheet](src/records/public-assessment/public-assessment.ts) |

The [core](src/core) directory contains the reusable chunking, parsing,
validation and embedding components. TypeScript source and tests in
`src/` are covered by [MIT](LICENSE). The dataset and documentation are excluded.

Each runtime module in `src/` has a sibling `*.test.ts` file. The test
inventory checks that the sibling imports its module at runtime. Pure type
declarations have no executable output and are checked by TypeScript. For example, compare
[the journal](src/records/run-journal/run-journal.ts) with its
[failed-write test](src/records/run-journal/run-journal.test.ts).
The tests cover technical behavior with local fixtures and the pinned
public inputs. No server, model files or scoring key are needed.
The CLI test sends a command to a recording function. The orchestration
test replaces HTTP, embedding, generation and event persistence.

### Checking coverage

Run `npm run coverage` from `finch/`. It compiles into a fresh temporary
directory, runs the tests with Node's V8 coverage and removes the directory.
The report measures emitted JavaScript lines, functions and branches.
The command requires full line and function coverage. Branch coverage is
reported separately. Counts may differ between Node and TypeScript versions.

## Inspect without inference

Use Node.js 24.16.0 or later and npm. The minimum supported version is the
one used for offline verification. Verify the source inventory first.
The lockfile pins the
dependencies. Installation needs registry access or a populated local cache.

```sh
shasum -a 256 -c SHA256SUMS
npm ci --ignore-scripts
npm run typecheck
npm test
npm run demo -- check
```

The check reads the pinned manifest, six documents and three questions. It
does not read the scoring key or contact a service. `npm test` also starts
this command in a separate process and checks the output, so a silent exit
fails the test. See [dataset provenance](PROVENANCE.md).

## Run one local observation

Use an isolated, local-only Ollama 0.30.8 on 127.0.0.1:11434 with cloud
features disabled and both models already present. The runner checks the
version and local tag digests against [the pinned profile](src/profile.ts).
It cannot establish server ownership or cloud settings from the HTTP replies.
Do not start a run unless you control the service. No automatic server start,
model downloads, redirects or retries are provided.

Use the 40-character Git revision of your own clean checkout.
If you received an archive, verify both inventories first. Before installing
dependencies, create a local source commit of the extracted files in a new
repository. Keep the commit local and record its ID with the run.
Use that ID as the source revision
and choose a fresh output directory under an existing canonical parent.
The opt-in is a guard against accidental invocation. It does not authenticate
the operator or verify the source revision.

```sh
FINCH_REVISION="REPLACE_WITH_SOURCE_SHA" FINCH_ALLOW_RUN=finch-1 npm run demo -- run --out ./run-01
```

Replace the placeholder before running. The CLI makes two metadata requests,
up to two local embedding requests and at most three generation requests.
Each request has a deadline (5, 120 and 240 seconds respectively).
A timeout ends the run. Client cancellation cannot guarantee immediate
server-side cleanup. Check the service manually after an interruption.

## Trace the evidence

1. Fixed windows use 500 tokens and a 75-token overlap. Each excerpt retains
   its document, section and half-open UTF-16 offsets into the original text.
2. Nomic Embed Text v1.5 embeds passages and queries in separate batches.
   Exact cosine similarity ranks all chunks in memory. Ties use ascending ID.
3. Qwen3 8B receives the question and the top three excerpts. The generation
   prompt contains no answer key. A claim must cite a supplied excerpt.
   A conflict must link two distinct claims. An abstention with evidence
   must explain its limits through a cited claim.
4. Inspect the numbered events in order. The raw response precedes validation.
   A completed run can include invalid answers. An interrupted or unsealed
   directory must be retained separately and cannot be assessed as complete.

## Review a completed run

```sh
npm run demo -- assess --run ./run-01
```

Before opening the scoring key, Finch checks the event hashes against the
seal, the input manifest and profile, the request sequence, a raw response
and result in order for each question, and the final counts. An incomplete
log cannot produce a worksheet. A complete log may contain rejected answers.
Finch writes a separate worksheet next to the run. Preserve the blank worksheet and fill in a copy
with the reviewer, correctness, citation support and reasoning. For each
claim, compare its scope with its own cited passage. Record any missing source
and distinguish missing evidence from evidence that the answer ignored.
An expected status or a valid citation ID cannot establish factual accuracy.

The seal detects changes against a retained checksum. Keep its digest
separately when sharing results. It is not a digital signature. Reproducing
the workflow on another machine may yield different timings and wording.

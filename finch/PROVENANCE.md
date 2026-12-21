# Reproduction dataset

Finch is fictional. All six Markdown documents, three questions and scoring
criteria were written in English for this example. No source was extracted
or redacted from the private study. The manifest binds the exact UTF-8 bytes.
Keep the scoring criteria separate from generation.

| Input | Treatment | Public use |
|---|---|---|
| Finch documents | Original, unchanged | Chunk and retrieve |
| Question texts | Original, fixed order | Embed and ask |
| Scoring criteria | Original, separately checksummed | Evaluate after sealing |
| Private documents, queries, prompts, answers, configuration and logs | Excluded in full | None |

A change to any input requires a new version and manifest. Results belong to
that version alone. This is a demonstration of behavior on a small example.

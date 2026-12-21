# Release contents and verification

This local package contains an engineering study and a standalone fictional
example. The private corpus and answer key stay outside the package.

| Files | Origin and use |
|---|---|
| [Overview](README.md), [results](results.md), [design decisions](decisions.md) | Original analysis. Private observations appear only in aggregate, except for the duration and score of an anonymous timeout case. |
| [Reading edition](talk.html) | Download and open locally. An introduction and five sections, no scripts, external assets or installation. |
| [Walkthrough](walkthrough.md) | Source links, recorded outcomes and human review of three fictional cases. |
| [Finch inputs](finch/PROVENANCE.md) | Original fictional documents, questions and criteria with a separate [manifest](finch/manifest.json). |
| [Finch package](finch/README.md) | TypeScript CLI and technical tests in src. Shared project components in src/core. No installed packages, model weights, raw logs or private project history. |
| SHA256SUMS at both levels | SHA-256 checksums of the listed files relative to the containing directory. The outer list also covers the inner list. |

## Verify before running

From the extracted root, run `shasum -a 256 -c SHA256SUMS`. On Linux,
`sha256sum -c SHA256SUMS` works as well. A match checks consistency with
the supplied list. Authenticity requires a separately trusted digest.
Continue in `finch/` with the [local guide](finch/README.md).

The two recorded runs used the original implementation. This edition
reorganizes the source, narrows the Ollama client to the operations used
by Finch and includes offline checks. The historical timings are not
measurements of this revision. The fictional inputs and profile are unchanged.

## Dependencies and permissions

The application depends on js-tiktoken (MIT) and yaml (ISC).
Development uses TypeScript (Apache-2.0), tsx and the Node type definitions
(both MIT). The [lockfile](finch/package-lock.json) lists resolved packages
and license identifiers. Install them separately. Ollama and both models
have their own terms and are outside the archive.

The [MIT License](finch/LICENSE) covers our TypeScript code and tests in
finch/src only. It excludes the study, presentation, documentation, questions,
rubric and corpus. Dependencies retain their own licenses.

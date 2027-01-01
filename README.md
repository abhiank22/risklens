# RiskLens AI

Help a risk analyst move from a governance question to the relevant Federal Reserve or NIST guidance, with a page link for verification.

[Live demo](https://abhilashankola.com/risklens/) · [Project documentation](https://abhilashankola.com/projects/risklens/) · [Product requirements](web/RiskLens-PRD.md) · [Test results](web/replay.json) · [Changelog](CHANGELOG.md)

## Try RiskLens

[Open the vendor review example](https://abhilashankola.com/risklens/#vendor) and follow the citation to the original Federal Reserve guidance. Use **Continue in chat** to explore a follow-up.

Ask **How should a bank review a vendor model?** Then ask **Turn that into a five-point checklist with citations**. Open the PDF and verify which parts of the checklist are suggested review questions.

## How it works

JavaScript handles [search](web/chat-search.mjs) and [chat](web/risk-chat.mjs) in the browser. The [Python indexing script](build_index.py) uses scikit-learn to prepare topic vectors and word frequencies offline. Node.js runs the tests and build.

```mermaid
flowchart TD
    A[Analyst question] --> B[Scope and safety checks]
    B --> C[Hybrid retrieval across 37 notes]
    C --> D[Source cards and PDF pages]
    C --> E[Private deployment only: Duke draft]
    E --> F[Check source IDs, quotes and numbers]
    B --> G[Approved regulator pages]
    G --> H[Separate live excerpts]
```

By default, chat uses browser-side retrieval. The server checks approved pages by source ID. In the private deployment, an optional Duke session sends the selected question and matching records for a draft. A source ID and exact excerpt establish traceability. A reviewer still needs to evaluate the claim.

## Local search experiment

[Run the Python API and benchmark](lab/README.md) · [Inspect results](lab/results.json) · [Import the n8n workflow](lab/benchmark.n8n.json)

I compared the JavaScript search with two scikit-learn TF-IDF methods using FastAPI and SQLite with sqlite-vec. The existing search and character vectors tied. Word vectors missed citation verification, system retirement and ongoing monitoring. Keep the current search until a broader evaluation shows an improvement. A local Qwen3 trial changed all ten selections when the candidate order was reversed, so the model stays out of the default search path. These results cover a small development set. The experiment runs separately from the live demo.

## Evidence

Prioritize verification guidance for fabricated citations. Preserve the vendor privacy boundary and offer a separate public question. The new 20-case review moved from 18 to 19 passes on replay. The original vendor scenario remains a miss. See the [routing evaluation](web/validation-2026-12-29.json) for both runs. These are developer examples.

Added an evidence download that uses only the cited library notes. A monitoring follow-up now offers the previous source separately. Exact-set results improved from 11/12 to 12/12 on the same development challenge.

[December 28 validation report](docs/validation/README.md) covers new prompts, local Qwen3 trials, errors and limitations.

58 automated tests passed. The current chat implementation passed 12 of 12 targeted regression cases, compared with 8 of 12 in [deployment 11](web/baseline11.json). These are known development cases. They measure which results appeared and how follow-ups were handled. They do not establish live model quality.

## Run locally

Use Node.js 24 from the repository root.

```sh
npm test
npm run build
node scripts/validate-artifact.mjs
npm run dev
```

The offline checks and build require no packages or credentials. The local preview is for browsing and local chat. Authenticated Duke requests require the private hosted environment, its session secret and a permitted user key without a billing fund. No live inference is part of CI. The local kit under web/ is a separate downloadable edition.

## Release history

The public demo linked above is a separate edition. This repository tracks the source for private deployment 16. The hosted app and GitHub have separate histories. The hosting identifier in this copy is a local placeholder. See [development notes](docs/development.md) and [release process](docs/releases.md).

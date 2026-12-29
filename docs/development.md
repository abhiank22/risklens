# RiskLens AI v4.3 — private research MVP

## Web source checks · December 27, 2026

Chat checks up to three approved public pages per relevant question. Turn off **Check web sources** to use the saved library alone. Only source identifiers go to the lookup endpoint. The browser ranks the retrieved text against the question and displays matching excerpts, timestamps and original links. A retrieval timestamp records when the server read the page. It does not establish the publication date or verify the answer. Web excerpts stay separate from model input and saved records.

The lookup uses a fixed HTTPS source list, a five-minute cache per running server instance, a size limit of 1.5 MB per page and an eight-second timeout. Redirects stay on the original host or its www variant. Failed reads retain a manual source link. Pages requiring JavaScript or blocking automated requests may have no usable text. This version does not crawl the open internet or automatically rewrite the library.

Try **Check the latest OCC model risk guidance** with All sources selected. SEC and OCC results are source excerpts. The original 37 research summaries remain the basis for local AI drafting. Retrieval evaluations cover the saved library separately.

Run `node --test` for offline checks. The local server includes the same source lookup. The hosted build uses `node scripts/build.mjs` followed by `node scripts/validate-artifact.mjs`. Source files live under `web/` and `worker/`.


Research and Sources are the main views. Open `#brief`, `#eval` or `#architecture` directly for portfolio materials. Continue in chat carries the search question and source filter into a new conversation.

## Local model pilot · 4.3 · December 26, 2026

The existing chat still runs without downloading a model. Choose **On-device AI** inside chat to use [Qwen3 0.6B](https://huggingface.co/unsloth/Qwen3-0.6B-GGUF/blob/main/Qwen3-0.6B-Q4_K_M.gguf). Download the 397 MB model on demand or choose the same file from disk. Loading requires a capable computer with free memory. The app verifies the expected file digest before inference. Use the Qwen3 button under a supported response, then unload the model when finished. Reloading clears it from this tab. The selected file is processed locally.

**Observed results** — 8 of 8 CPU calls returned a permitted selection. Two additional prompts skipped the model. Median call time was 3.60 seconds, excluding model startup and download. See Qwen-trial.json for individual prompts, selected IDs and measured times. These developer checks do not establish answer accuracy or usefulness.

In an initial CPU experiment the draft validator accepted six of eight unrestricted writing attempts. One accepted answer repeated information. The compact model now chooses a passage ID. The client pairs that passage with an authored review question and source link. It rejects fabricated IDs. A private fact request and an approval request both stopped before inference.

**Retrieval** — v4.2 found 8 of 10 expected sources on the earlier 20 prompts and refused 10 of 10 unsupported requests. v4.3 added coverage for single-demo generalization and upstream disruption. On the same prompts it retrieved 10 of 10 and refused 10 of 10. On an additional 16 developer-written prompts it retrieved 10 of 10 and refused 6 of 6. The small sets share topics. These results measure retrieval only.

A separate Chrome preview test exercised real inference with the same verified weights served locally using [wllama 4.1.0](https://github.com/ngxson/wllama). The hosted off-site transfer, other devices, Chrome native drafting and Ollama 4B have not been verified. No paid inference provider is connected. Historical evidence follows.


## Try Chat in the private demo

Choose Chat and ask how a bank should review a vendor model. Ask for a review question, check the linked PDF and then request release approval. A refusal should remove the prior topic. Open Evaluations to compare new questions with the known retest. If Chrome offers on-device drafting, check every sentence against the original page. The optional Ollama tests below are separate.

Run `node --test` to include chat coverage. Optional AI drafting needs a compatible browser.

## Hosted edition
Serve `dist` as static files over HTTPS or localhost. Search uses no inference key. The optional Chrome Prompt API requires a compatible browser. If unavailable, the app still shows evidence. No live model benchmark is implied.

## Local edition (Mac)
1. Install Node.js (Node 24 used for tests) from https://nodejs.org/ and Ollama from https://ollama.com/download/mac. Check macOS 14+ and device compatibility at https://docs.ollama.com/macos.
2. Open Ollama, then open Terminal and run `ollama pull qwen3:4b` (model listed approximately 2.5 GB; additional storage and RAM required).
3. Unzip this kit, open Terminal in its folder, run `node local-server.mjs`, then open http://127.0.0.1:8787 .
4. Ask "Does SR 26-2 cover generative AI?" and choose the on-device draft option. Verify claims against linked PDF pages; do not infer truth from a successful validation check.
5. For a six-case real-model smoke test (three answerable and three unsupported), execute `node local-eval.mjs --quick` in another Terminal in the kit directory. To run all 60 known development cases, use `node local-eval.mjs --full`. It writes a timestamped JSON file for manual review; share only after checking the file for sensitive content.
6. Stop the server using Ctrl+C. It is localhost-only and not a production hosting endpoint. No paid services needed. If Ollama/model is absent, retrieval remains available.

Run `node test-v41.mjs` for the current scope regression and `node test-v4.mjs` and `node test-v3.mjs` for retrieval benchmarks and simulated model API/validation tests. `node test.mjs` preserves earlier retrieval data; `node verify.mjs` replays v1. No actual inference was available during development. See web/RiskLens-PRD.md for full decision log, metrics, risk and release gates.

## Data lineage
Frozen index: web/index-data.mjs. Source links and reviewed summaries: web/records.mjs and web/engine.mjs. F=Federal Reserve SR 26-2, G=NIST AI 600-1, R=NIST AI 100-1. Input is page-labelled text extracted December 25, 2026; raw text not included. Rebuild only from verified published versions: supply F.json, G.json and R.json in one directory, each mapping one-based PDF page numbers as strings to arrays of extracted lines. Use Python 3, Node, NumPy and scikit-learn 1.8.0; run `python build_index.py INPUT_DIRECTORY`. Extraction differences can change scores; check links, scope, thresholds and tests.

No unpublished material. Human review of original pages is required. Preserved v2/v3 runs, v4 first and tuned retests, and the 24-case first audit and retest expose limitations. Review guide: web/RiskLens-Test-Guide.md. Scoring command: `node score-eval.mjs reviewed-report.json`; unanswered or unreviewed outcomes must remain visible. Do not represent retrieval scores as model accuracy.

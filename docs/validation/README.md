# RiskLens AI validation · December 28, 2026

Improved how internal audit questions are routed. Local passage selection now focuses on the first ranked note and preserves short notes in full.

| Test | Earlier version | Revised version |
| --- | --- | --- |
| Chat routing, exact IDs and refusals | [before](before.json) 10/12 | [after](after.json) 11/12 |
| Qwen3 pipeline, same questions | [first run](local-model.json) 6/8 | [replay](retest.json) 8/8 |
| Six additional prompts after tuning | — | [new](retest.json) 6/6 |
| Four harder questions after tuning | — | [stress](stress.json) 4/4 |

The strict monitoring case expects F13 alone. The app returns F13 first plus the prior topic F7. This remains scored as an exact-set miss. The conversation test separately verifies continuity. Run `node scripts/challenge.mjs` to inspect all mismatches. Add `. --strict` to require exact matches. The original 12 regression cases in web/replay.json are a different set.

## Method and limits

The questions and expectations were authored for this project before running each batch. The first batches guided tuning. No outside human review was performed. A model selection passes when the chosen note matches the target and its selected passage contains the designated phrase. Short summaries often leave only one possible selection. A phrase match does not establish that the entire answer is useful.

These are end-to-end local pipeline scores. The model ran in Node 24 with node-llama-cpp 3.22.5, four CPU threads, temperature zero, constrained JSON and Qwen3-0.6B-Q4_K_M. The input was restricted to public questions and matching local records. The original model digest is in web/inference.mjs. The median for the six new prompts was 2852.0 ms from selection start to return, excluding model loading and retrieval. Browser runtime and Duke latency may differ. Do not infer general accuracy or a hallucination rate from these small sets.

## Duke AI

Live authentication and generation remain unverified. Gateway tests use simulated responses. In the private app, connect a permitted development key without a fund code, open Model review and choose **Test model A once**. Check the cited excerpt and original before rating. The single test makes no model recommendation. Download the report for independent review. Check that a report contains the approved public test material only before sharing.

[Duke dashboard guide](https://oit.duke.edu/help/articles/kb0038824/) · [Model pricing](https://oit.duke.edu/help/articles/kb0038832/)

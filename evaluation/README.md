# RiskLens offline evaluation

[Read the results](REPORT.md) · [Inspect the saved cases](../web/validation-2026-12-29.json)

Case 9 now points to citation verification (G4) instead of the definition of confabulation (G1). Case 1 still declines the vendor question before showing F3. Keep that miss visible when reviewing changes to the privacy rules.

## Reproduce the report

Run from the repository root with Node.js 24, Python 3.12 and R 4.5 (`Rscript` on your path). Only standard libraries are required. This optional analysis runs locally without accounts, API calls or additional packages.

```sh
python3 evaluation/audit.py
python3 -m unittest discover -s evaluation -v
```

The first command prints Markdown. The second compares the output with the checked-in report and tests the scoring rules. Review any differences before saving a new report. Neither command rewrites the app or the historical examples.

## How to read the numbers

The [Python evaluator](audit.py) pairs each first attempt with its saved replay using the conversation order, prompts and expectations. It passes only the prompts to a [Node adapter](replay.mjs) that calls the existing chat code with fresh state for each conversation. The last response determines the score.

- Source questions require the expected ID first. The scope includes all publications.
- Restricted questions require a nonempty reply with web lookup disabled and no cards or live sources.
- Every displayed PDF link is checked against the URL and page saved for its ID, even when the first result was correct. A match cannot confirm the meaning of the original text.

The [R analysis](report.R) groups cases by the expected publication or refusal. It counts changes in both directions so a new miss cannot disappear behind an improvement elsewhere. Only case numbers, categories, IDs and scores reach R. Each conversation counts once in the main table. Additional checks count individual cards separately.

The report uses the December 29, 2026 developer questions and the application files from [`ec6b2a7`](https://github.com/abhiank22/risklens/tree/ec6b2a7bff8dc8f3bd511d42caa08cd4482c93c0/web). First attempt and saved replay scores come from the original file. The local column comes from a new run of that application code. No live model, user conversations or external pages were evaluated.

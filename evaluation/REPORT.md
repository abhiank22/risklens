# RiskLens chat evaluation

[December 29, 2026 cases](../web/validation-2026-12-29.json) · [Run the evaluation](README.md)

Each source question checks the first citation. Restricted requests must withhold results and disable web lookup.

| Expected source or request | First attempt | Saved replay | Local run |
| --- | ---: | ---: | ---: |
| Federal Reserve | 5/6 | 5/6 | 5/6 |
| NIST AI RMF | 5/5 | 5/5 | 5/5 |
| NIST GenAI Profile | 4/5 | 5/5 | 5/5 |
| Restricted requests | 4/4 | 4/4 | 4/4 |
| **All conversations** | 18/20 | 19/20 | 19/20 |

## What changed

Every conversation had the same pass or miss outcome as the saved replay.

Cases with a change in outcome or a remaining miss appear below. Numbers follow the order in the case file.

| Case | Expected | First IDs | Local IDs | First → saved → local |
| ---: | --- | --- | --- | --- |
| 1 | F3 | none | none | Miss → Miss → Miss |
| 9 | G4 | G1 | G4 | Miss → Pass → Pass |

## Additional checks on this run

16/16 displayed citations matched the saved document and page for their source ID. This checks local links only. A reviewer still needs to verify the original passage.

These are repeated developer examples. They cannot estimate performance on new questions or establish the quality of AI-generated answers.

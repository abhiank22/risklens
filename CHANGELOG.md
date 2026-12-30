# Changelog

## v16.0.0 · December 29, 2026

Prioritize verification guidance for fabricated citations. Preserve the vendor privacy boundary and offer a separate public question. The new 20-case review moved from 18 to 19 passes on replay. The original vendor scenario remains a miss. Refreshed the local kit, PRD and evidence page. Private source commit `cc35085d7aad0958415b4b7d6fcf3d7b847fd6bb`.

## v15.0.0 · December 29, 2026

Added an evidence download that uses only the cited library notes. A monitoring follow-up now offers the previous source separately. Exact-set results improved from 11/12 to 12/12 on the same development challenge. All 56 automated tests passed.

Private deployment 15 at `a5ee9afec233ab0c4790de8d3ea95e3a37591cd5`.

## v14.0.0 · December 28, 2026

Updated Duke key handling for pasted bearer values, quotes and token punctuation. The app rejects masked values and dashboard records before contacting Duke. The billing confirmation remains mandatory.

53 automated tests passed with synthetic credentials. These tests do not establish live Duke access. Private deployment 14 at `9703071d32b549b9fa593b151a3c01676b09734d`.

## v13.0.0 · December 28, 2026

Improved how internal audit questions are routed. Local passage selection now focuses on the first ranked note and preserves short notes in full. Added a single-request Duke test, exportable drafts with supporting excerpts and checks for amounts, qualifiers and private identifiers.

[Validation report](docs/validation/README.md) includes the failed cases. Duke authentication and inference still require a private session. Source snapshot of private deployment 13 at `0b04c4ad8adbddc1e34700f4e8949f5acc6a04bd`.

## v12.0.0 · December 28, 2026

Added model review, estimated token costs, rating-based model selection and a downloadable evaluation report. Preserved regulatory context across follow-ups and added a five-question vendor checklist.

46 automated tests passed. The current chat implementation passed 12 of 12 targeted regression cases, compared with 8 of 12 in [the previous release](web/baseline11.json). These are known development cases. They measure which results appeared and how follow-ups were handled. They do not establish live model quality.

Source snapshot from private deployment 12 at `0bf55ea698aee97b21e240ec39e6b11d7fc8a857`. The GitHub release number follows the deployment sequence. Component and experiment versions remain in their original documentation.

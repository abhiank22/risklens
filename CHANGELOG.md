# Changelog

## v13.0.0 · December 28, 2026

Improved how internal audit questions are routed. Local passage selection now focuses on the first ranked note and preserves short notes in full. Added a single-request Duke test, exportable drafts with supporting excerpts and checks for amounts, qualifiers and private identifiers.

[Validation report](docs/validation/README.md) includes the failed cases. Duke authentication and inference still require a private session. Source snapshot of private deployment 13 at `0b04c4ad8adbddc1e34700f4e8949f5acc6a04bd`.

## v12.0.0 · December 28, 2026

Added model review, estimated token costs, rating-based model selection and a downloadable evaluation report. Preserved regulatory context across follow-ups and added a five-question vendor checklist.

46 automated tests passed. The current chat implementation passed 12 of 12 targeted regression cases, compared with 8 of 12 in [the previous release](web/baseline11.json). These are known development cases. They measure which results appeared and how follow-ups were handled. They do not establish live model quality.

Source snapshot from private deployment 12 at `0bf55ea698aee97b21e240ec39e6b11d7fc8a857`. The GitHub release number follows the deployment sequence. Component and experiment versions remain in their original documentation.

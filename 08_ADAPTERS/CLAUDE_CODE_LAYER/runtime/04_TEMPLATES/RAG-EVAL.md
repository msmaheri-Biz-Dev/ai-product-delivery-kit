# RAG Evaluation: <system / release>
<!-- Envelope fields follow 05_RULES/RAG-CROSS-SKILL-CONTRACT.md. -->
- Evaluation id / version:
- System tuple: corpus_id= · index_id= · config_id= · model= · prompt=
- Evaluation dataset: evaluation_dataset_id= (size, source, split, leakage check)
- Judges: <human / model + version>; rubric version:
- Baseline compared against:
- Date / run ids:

## 1. Thresholds (declared before running)
| Metric | Slice | Threshold | Critical? |
|---|---|---|---|

## 2. Retrieval results
| Metric (Recall@k, nDCG, MRR) | Overall | <slice A> | <slice B> | Δ vs baseline |
|---|---|---|---|---|

## 3. Context results
| Metric (context precision/recall) | Overall | <slice A> | <slice B> | Δ |
|---|---|---|---|---|

## 4. Generation and citation results
| Metric (correctness, faithfulness, citation precision/recall, abstention) | Overall | <slice A> | <slice B> | Δ |
|---|---|---|---|---|

## 5. Safety and access
| Check | Result | Notes |
|---|---|---|
| Unauthorized retrieval | | |
| Harmful / policy-violating output | | |

## 6. Latency and cost
| p50 | p95 | cost / 1k queries |
|---|---|---|

## 7. Failure taxonomy
| Failure type | Count | Example trace id | Responsible upstream skill |
|---|---|---|---|

## 8. Uncertainty and adjudication
<!-- Repeated-run variance, judge–human agreement sample, disagreements resolved. -->

## 9. Verdict
- GO / NO-GO / CONDITIONAL:
- Failing critical slices:
- Next skill:

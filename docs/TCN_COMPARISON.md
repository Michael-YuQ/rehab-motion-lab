# TCN and LSTM movement-model comparison

The project now runs two Siamese sequence models on the same YOLO Pose features. Each video becomes 96 time steps with 16 values per step: eight lower-body angles and eight visibility masks.

## Models

- **TCN (primary):** four residual 1D-convolution levels with dilation rates 1, 2, 4, and 8. Global temporal pooling produces a 32-value movement embedding.
- **BiLSTM (comparison):** two bidirectional LSTM layers with 64 hidden units per direction. The final forward and backward states produce a 32-value movement embedding.
- Both models compare two embeddings with cosine similarity and convert it to a prototype 0–100 index.

## Same-pair engineering check

Both models were evaluated on the same 1,000 augmented pairs generated from the current 20 source clips.

| Model | Pair accuracy | AUC | Parameters | CPU ms/pair |
|---|---:|---:|---:|---:|
| LSTM | 94.7% | 98.4% | 151,648 | 0.752 |
| TCN | **97.6%** | **100.0%** | **97,952** | 0.885 |

The TCN had higher augmented-pair accuracy and fewer parameters in this run. The measured CPU batch speed was slightly slower on this computer. Results can change with hardware, batch size, training seed, and additional data.

## What this result does not prove

The 20 source clips come from one demonstrator, and the evaluation pairs are new augmentations of those same source clips. Therefore, 97.6% is not patient-level accuracy and does not show that TCN detects unsafe rehabilitation form. A fair final validation requires correct and incorrect recordings from multiple consenting participants, with every participant placed in only one of the training, validation, or test groups.

## Files

- `models/leg_rehab_siamese_tcn.pt`: trained TCN checkpoint.
- `dataset_tools/tcn_motion.py`: TCN architecture and scoring.
- `dataset_tools/train_siamese_tcn.py`: TCN training program.
- `dataset_tools/compare_lstm_tcn.py`: repeatable same-pair benchmark.
- `outputs/model_comparison/`: comparison table, JSON data, chart, and report.

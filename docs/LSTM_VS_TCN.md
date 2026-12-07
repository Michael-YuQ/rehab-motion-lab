# LSTM vs TCN comparison

Both models were evaluated on the same 1000 augmented pairs made from 20 source clips.
These pairs come from the training source set, so this is not independent participant-level validation.

| Model | Accuracy | AUC | Positive mean | Negative mean | Parameters | CPU ms/pair |
|---|---:|---:|---:|---:|---:|---:|
| LSTM | 94.7% | 98.4% | 0.989 | -0.023 | 151,648 | 0.752 |
| TCN | 97.6% | 100.0% | 0.997 | -0.056 | 97,952 | 0.885 |

On this limited augmented check, **TCN** had the higher pair-classification accuracy.
A participant-separated test set is still required before choosing a model for real form scoring.

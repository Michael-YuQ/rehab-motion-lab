# Local Python AI Engine

This directory consolidates the two working Python pose-scoring pipelines built by the team:

1. **`leg_tcn_lstm/`** — Lower-limb rehabilitation comparison pipeline (`YOLO Pose` 17-pt keypoints → hip/knee/thigh/shin angle extraction → **DTW angle alignment + rep-level depth & knee-valgus error detection + Siamese TCN & Bidirectional LSTM**).
   - Trained prototype checkpoints included: `models/leg_rehab_siamese_lstm.pt` and `models/leg_rehab_siamese_tcn.pt`.
   - Local Flask web UI (`web_app/app.py`, port `5055`).
2. **`fullbody_wrist_mediapipe/`** — Full-body and wrist rehabilitation pipeline (`MediaPipe` 33-pt & hand/wrist landmarks + `YOLO Pose` + LSTM autoencoder/classifier + TCN deviation + Flask web UI `web_app.py`, port `5050`).

> **Note on large weights & datasets:** `yolo26x-pose.pt` (126 MB), `yolo26n-seg.pt`, and raw participant/third-party videos are excluded from Git to keep the repository lightweight and compliant. Ultralytics automatically downloads YOLO pose weights on first local inference, or you can place `yolo26x-pose.pt` inside `leg_tcn_lstm/models/`.

## Running `leg_tcn_lstm` Locally

```bash
cd engine/leg_tcn_lstm
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python web_app/app.py
```

Open `http://127.0.0.1:5055`.

### Running Unit Tests

```bash
python engine/leg_tcn_lstm/dataset_tools/test_error_detection.py
```

*(If `data/processed/keypoints/` is not present locally, CSV-dependent cases skip cleanly while synthetic checks run.)*

## Running `fullbody_wrist_mediapipe` Locally

```bash
cd engine/fullbody_wrist_mediapipe
python -m venv .venv
pip install -r requirements.txt -r requirements-web.txt
python web_app.py
```

Open `http://127.0.0.1:5050`. Note that `analyze_body.py` and `analyze_wrist.py` use a separate MediaPipe environment (`requirements-mediapipe.txt`).

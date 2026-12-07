# Rehab Motion Lab — System Architecture

## 1. Two-App Public Architecture + Local Python Engine

```text
                ┌────────────────────────────────────────────┐
                │            shared/ (Single Source)         │
                │  tokens.css · project-data.js              │
                │  brand/ (logos, visuals)                   │
                │  demos/ (real TCN/LSTM/DTW JSON + charts)  │
                └──────────────┬──────────────┬──────────────┘
                               │              │
              ┌────────────────▼──┐        ┌──▼────────────────┐
              │  Showcase Website │        │  Gamified H5 App  │
              │  /index.html      │◄──────►│  /app/index.html  │
              │  /website/        │        │  MediaPipe WASM   │
              └───────────────────┘        │  Quests + Safety  │
                                           └───────────────────┘

                ┌────────────────────────────────────────────┐
                │        engine/ (Local Offline Engine)      │
                │  1) leg_tcn_lstm/ (Flask :5055, YOLO+TCN)  │
                │  2) fullbody_wrist_mediapipe/ (Flask :5050)│
                └────────────────────────────────────────────┘
```

### Why This Split Works for Conrad Challenge
- **Zero-downtime public review:** Judges opening the public `Website Link` never depend on a remote GPU server. The Showcase Website explains the story, business model, and innovation, while the H5 App (`/app/`) provides immediate hands-on interaction.
- **On-device live AI:** In `/app/#live`, `@mediapipe/tasks-vision` runs Pose Landmarker directly in browser WebAssembly, giving real-time skeleton overlay, 10-joint angle telemetry, repetition counting, and visibility gating with zero video upload.
- **Real pre-computed evidence:** In `/app/#review` and `/#demo`, both apps load real sanitized outputs (`comparison_report.json` + `comparison_graph.png`) produced by the Python engine under `engine/leg_tcn_lstm/`.
- **Offline full-video lab:** When running locally for MP4 uploads or filming demos, `engine/` runs full YOLO Pose + Siamese TCN/LSTM + DTW evaluation.

## 2. Shared Data Contract (`shared/project-data.js`)
All bilingual copy (`EN` / `中文`), exercise definitions (`squat_front`, `sit_to_stand`, `glute_bridge`, `wrist_extension`), demo case pointers, TCN vs. LSTM benchmark numbers, competitor/pricing tables, 5-member team metadata, verified academic citations, and safety notices live in `window.REHAB_LAB_DATA`. Updating one file updates both the Website and the H5 App simultaneously.

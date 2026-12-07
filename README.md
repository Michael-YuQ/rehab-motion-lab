# Rehab Motion Lab

**Move Better. Recover Smarter.** — Conrad Challenge (Health & Nutrition)

Rehab Motion Lab is an AI-assisted home rehabilitation system that turns an ordinary camera into measurable joint-angle feedback, gamified daily adherence quests, and clinician-ready progress summaries.

This unified monorepo integrates:
1. **Showcase Website (`./index.html` + `./website/`)** — Conrad Challenge presentation site covering problem story, 5-minute pitch video slot, architecture, interactive real-output demo viewer, competitor & pricing strategy, 5-member team, and verified academic references.
2. **Gamified H5 App (`./app/`)** — Mobile-first PWA companion featuring daily rehab quests (streaks, XP, badges), pure-browser **MediaPipe Pose Landmarker (WASM)** live joint tracking with rep counting and visibility gating, real pre-computed TCN/LSTM/DTW comparison review, and a Patient / Therapist-Family summary switcher with a one-tap **Pain / Stop** safety escalation flow.
3. **Shared Brand & Data Contract (`./shared/`)** — Single source of truth (`shared/tokens.css`, `shared/project-data.js`, `shared/brand/`, `shared/demos/`) ensuring both the Showcase Website and H5 App share identical branding, translations, pricing, references, and real engine outputs.
4. **Local Python AI Engine (`./engine/`)** — Consolidated offline/local inference pipelines (`leg_tcn_lstm` and `fullbody_wrist_mediapipe`) for full-video YOLO Pose / MediaPipe extraction, Siamese TCN & LSTM scoring, DTW angle alignment, and rep-level error detection.

> **Safety & Non-Diagnostic Notice:** Rehab Motion Lab is an engineering prototype and exercise-adherence aid. It does **not** diagnose injuries, prescribe treatment, or replace physicians or physical therapists. Stop immediately if pain, swelling, or dizziness occurs.

---

## Repository Structure

```text
rehab-motion-lab/
├── index.html                  # Showcase Website entry (served at /)
├── vercel.json                 # Static hosting configuration
├── LICENSE                     # MIT License
├── .gitignore
├── shared/
│   ├── tokens.css              # Unified design tokens
│   ├── project-data.js         # Shared brand, EN/ZH data, pricing, team, references
│   ├── brand/                  # Logos, favicons, hero & story visuals
│   └── demos/                  # Sanitized real JSON reports & comparison graphs
├── website/                    # Showcase Website styles & controller
├── app/                        # Gamified H5 App (PWA + live MediaPipe WASM)
├── engine/
│   ├── README.md               # Local Python engine instructions
│   ├── requirements.txt        # Consolidated core dependencies
│   ├── leg_tcn_lstm/           # Lower-limb YOLO Pose + TCN/LSTM + DTW pipeline
│   └── fullbody_wrist_mediapipe/ # Full-body + Wrist MediaPipe + Flask UI
└── docs/                       # Architecture & technical comparison docs
```

---

## Quick Local Preview (Website + H5 App)

Both the Showcase Website (`/`) and the H5 App (`/app/`) are 100% static and require **no backend server** or build step:

```bash
python -m http.server 8000
```

Then open:
- **Showcase Website:** `http://localhost:8000/`
- **Gamified H5 App:** `http://localhost:8000/app/`

*(Camera access in `app/` requires `localhost` or `https://`.)*

---

## Deploying to GitHub Pages / Vercel

- **GitHub Pages:** Point Pages to the `main` branch root (`/`). Both `/` and `/app/` use relative paths (`./` and `../shared/`), so they work cleanly under either a custom domain or `/<repo>/` subpath.
- **Vercel:** Import the repository with Framework Preset **Other** (static root `.`, no build command needed); `vercel.json` is already included.

---

## Local Python AI Engine (`./engine/`)

See [`engine/README.md`](./engine/README.md) for instructions on running the local Flask video-upload servers (port `5055` for `leg_tcn_lstm`, port `5050` for `fullbody_wrist_mediapipe`). Large YOLO weights (`yolo26x-pose.pt`, `yolo26n-seg.pt`) and raw participant/third-party videos are intentionally excluded from Git; Ultralytics automatically downloads `yolo26x-pose.pt` on first local run.

# Code and output review (read-only review, 11 Oct 2026)

Files read: compare_rehab_videos.py, lstm_motion.py, train_siamese_lstm.py, analyze_leg_angles.py, the lstm_dashboard_moderate report and preview, the other comparison reports, the Excel tracker, the GitHub upload zip and .gitignore. The pipeline was not re-run.

## Demo problem
The sit-to-stand vs wall-squat demo contradicts itself: LSTM 54.2/100 and "outside range" 61% of the time, but angle alignment 94.5/100 with a mean difference of 2.76 degrees, and in the preview frame both people stand almost identically while the deviation curve swings from 0 to 1.4. The report says knee range is "close to the standard" at 8.5 vs 11.6 degrees, but a real sit-to-stand bends the knee about 70-90 degrees. Cause: in a front view the knee bend is nearly invisible in 2D (raw knee angle stays 160-180 degrees all clip). Front-view knee angle cannot support range or similarity claims.

## Bugs and misleading claims (most serious first)
1. 94.2% is a train-set number: evaluate() re-pairs the same 20 clips with new augmentations, and the threshold comes from the same pairs.
2. The LSTM learns "which exercise is this" (positives = same exercise group, negatives = different groups), not "was it done well". 99.5 (bridge/bridge) and 0.0 (bridge/squat) are expected.
3. Window-deviation curve and "within range x% of time" are unvalidated: 24-step windows are stretched to 96 steps, which the model never saw in training, and the curve does not follow visible movement. The green "Within prototype range" reads like "correct form".
4. Mirroring (best of normal/mirrored at scoring, plus mirror augmentation) hides left/right errors such as using the wrong leg.
5. Angles are unsigned (acos), so knee caving cannot be seen; front-view knee angle is nearly flat.
6. The dashboard mixes three alignments: linear time (video, curve), DTW (largest angle differences), and DTW can pair left with right while the LSTM uses all channels.
7. No repetition segmentation; range is a 5-95 percentile over the whole video including idle frames.
8. Rating thresholds disagree: README 80/60/40, code 85/70/50, dashboard colour switch at 70.
9. `shutil.rmtree(output_dir)` in compare_rehab_videos.py deletes whatever --output-dir points to.
10. No check that user and reference camera views match.
11. "Bridge 99.5" is one pair (CUH vs one Pexels clip) and the score is clipped at the calibration mean.
12. Minor: torch.load(weights_only=False) runs pickle code - only load checkpoints you trust.

## Repo safety
- Conrad_GitHub_Upload_Safe.zip is clean: no CUH videos, no /Users/ paths. The Pexels clips are under the Pexels license.
- The project-root .gitignore does NOT exclude data/raw/ (all 20 CUH clips, P001, P002), Conrad_GitHub_Upload_Safe.zip or .artifact-build/. Never `git add .` from the project root; push only from github_upload_safe/, or extend the ignore file.
- The trained .pt was trained on CUH clips; say so in the README.

## Excel tracker
Good scaffold, but all 26 clips are `uncertain` / `needs_review`, every split is `unassigned`, 20 of 26 rows are one demonstrator, and the "Start Here" folder suggestions (data/raw/videos/, data/processed/clips/) do not match the real folders.

## Demo plan
1. Replace the demo pair with clips of the same exercise from the same view: correct, shallow, knees caving (consenting teammates).
2. Make the main dashboard output an error timeline from ERROR_DETECTION.md instead of the deviation curve; drop "% of time within range".
3. Describe the LSTM as exercise match / overall pattern similarity, not form quality.
4. Pre-compute demo outputs and keep a recorded fallback video; do not run YOLO live.
5. Add "cannot assess" gates (view mismatch, hidden joints).

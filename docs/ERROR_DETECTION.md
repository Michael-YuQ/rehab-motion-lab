# Specific error detection (milestone 1)

New, separate from the LSTM score. Files: `dataset_tools/error_detection.py` and `dataset_tools/test_error_detection.py`. No existing file was changed.

It reads the keypoint CSVs that `process_videos.py` already writes (`data/processed/keypoints/`), compares a user with an expert reference, and reports two things:

1. **Insufficient range** - each repetition's range as a percentage of the reference's.
2. **Knee caving inward** - how far each knee sits toward the body midline (relative to the hip-ankle line) at the bottom of each rep, compared with the reference. Front view only.

## Run it

```
python3 dataset_tools/error_detection.py --list-exercises
python3 dataset_tools/error_detection.py \
  --reference data/processed/keypoints/<reference>_keypoints.csv \
  --user      data/processed/keypoints/<user>_keypoints.csv \
  --exercise  squat_front
```

Writes `error_report.json` and `error_report.txt` to `outputs/error_detection/...` (a new folder is created; nothing is deleted).
Test: `python3 dataset_tools/test_error_detection.py` (injects known errors into a real clip and checks they are found).

| Preset | View | Range signal |
|---|---|---|
| `squat_front` | front | hip drop (leg lengths); knee caving checked |
| `sit_to_stand_front` | front | hip rise (leg lengths) |
| `squat_side` | side | knee angle |
| `bridge_side` | side | hip angle |

## Use it inside the main comparison (milestone 2)

Add `--exercise` to the normal comparison and the error checks run automatically:

```
python3 dataset_tools/compare_rehab_videos.py --standard <reference.mp4> --user <user.mp4> --exercise squat_front
```

Extra outputs in the comparison folder:
- `error_review_dashboard.mp4` - side-by-side videos, one bar per rep (range as % of reference, 80% line), "knee inward" tags, and a banner while a flagged rep plays. It **replaces** `lstm_review_dashboard.mp4` in this mode, because the LSTM window-deviation curve is not validated.
- `error_report.txt`, plus an `error_detection` section in `comparison_report.json` and the findings in `comparison_report.txt`.

Without `--exercise` the program behaves exactly as before (checked: identical report and data files). The old "Your knee range of motion is close to the standard" sentence is dropped in this mode because it is misleading in front view.

The LSTM similarity and the error flags can disagree. That is expected: the LSTM says whether the movement pattern matches the exercise, the rules say whether the form differs. The dashboard labels the score "not form quality".

The original script is saved at `outputs/_backups/compare_rehab_videos_before_error_dashboard.py`.

Not done yet: `compare_rehab_videos.command` (the double-click tool) does not ask for an exercise, so use the terminal command above for now.

## How it works

- **Per-leg, signed features.** Nothing is mirrored, so a left/right problem stays visible. (The LSTM score picks the better of normal/mirrored, which hides this.)
- **Repetitions** are found as peaks of the exercise's own signal; each rep is judged separately.
- **Range** = peak minus resting level, as a percentage of the reference's median range.
- **Knee caving** = knee offset at the bottom minus the offset when standing (so each person's natural knee shape cancels), compared with the reference. Reported in fractions of leg length.
- **It can say "cannot_assess"** for a wrong camera view, hidden joints, a movement too small to measure, or a rep too shallow to compare knee paths fairly.

## What was verified (synthetic errors injected into a real front-view squat)

- Same clip vs itself: no flags.
- Depth scaled down: flagged as insufficient range from about 80% of reference depth.
- Knees shifted inward: flagged from about 4-6% of leg length.
- Very shallow reps are not judged for knee caving (shallow reps look "more inward" by themselves). Side-view video for a front-view exercise: cannot_assess.

## Known limits - read before using in a demo

- **All thresholds are guesses** (80% range, 4% of leg length). They were checked only on synthetic changes. Same-expert reps already vary about +/-15%, so an 80% cut-off sits close to normal variation.
- **Not tested on real labelled errors.** One real pair (unsupported squat vs wall-supported squat) flags knee caving on its deepest rep. It is a different exercise with a different stance and nobody has labelled it, so it may be a false alarm. This is exactly what the participant-level data collection must settle.
- **The reference sets the baseline.** A different person's body shape and stance will shift the knee path. Calibrate the margin from many correct performances by many people (for example mean + 2 standard deviations), not from one demonstrator.
- 2D pose only: no depth, no true ankle angle, front-view knee flexion is not measurable.
- Research prototype. Not a diagnosis and not a safety decision.

## Next milestones

2. Run it straight from two videos and draw the flags on the dashboard video as a timeline (replacing the "% within range" line).
3. Record correct / shallow / knee-cave clips from consenting participants, label them with a physiotherapist, set thresholds from the data, split by participant.
4. Add a side-view depth check for the squat and a pelvic-position check.

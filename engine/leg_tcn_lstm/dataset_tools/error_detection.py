#!/usr/bin/env python3
"""Rule-based exercise error detection from YOLO Pose keypoints (milestone 1).

Two detectors, both comparing a user's recording with an expert reference:

1. insufficient_range - each repetition's range of motion as a percentage of the
   reference's, using a per-exercise primary signal.
2. knee_valgus - how far each knee moves toward the body midline (relative to the
   hip-ankle line) at the deepest point of each repetition, compared with the
   reference. Front view only.

Design rules
- Signed, per-leg features. Nothing is mirrored, so left/right errors stay visible.
- Every detector can answer "cannot_assess" (wrong camera view, hidden joints,
  movement too small to measure) instead of guessing.
- All thresholds are UNCALIBRATED starting values. They must be tuned on
  physiotherapist-labelled recordings from several participants before any
  patient-facing use. This is a research prototype, not a diagnosis.

Input is the keypoint CSV that process_videos.py already writes to
data/processed/keypoints/. Nothing here modifies existing project files.
"""

from __future__ import annotations

import argparse
import csv
import json
import math
import warnings
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np


ROOT = Path(__file__).resolve().parent.parent
OUTPUT_ROOT = ROOT / "outputs" / "error_detection"
SIDES = ("left", "right")
POINT_NAMES = ("shoulder", "hip", "knee", "ankle")

# Uncalibrated starting values (see module docstring).
DEFAULT_RANGE_RATIO = 0.80      # flag a rep below 80% of the reference range
DEFAULT_VALGUS_MARGIN = 0.04    # flag a rep when the knee sits this fraction of leg length further inward than the reference does
MIN_SIGNAL_COVERAGE = 0.50
MIN_VALGUS_COVERAGE = 0.60
FRONT_VIEW_HIP_SEPARATION = 0.15   # hip separation / leg length above this means front view
NOISE_FLOOR = {"deg": 8.0, "leg_lengths": 0.05}


@dataclass(frozen=True)
class ExercisePreset:
    view: str            # expected camera view: "front" or "side"
    signal: str          # "hip_height", "knee_angle" or "hip_angle"
    effort: str          # "max" or "min": which end of the signal is the hardest part of a rep
    check_valgus: bool
    description: str


PRESETS: dict[str, ExercisePreset] = {
    "squat_front": ExercisePreset(
        "front", "hip_height", "min", True,
        "Bodyweight squat filmed from the front. Depth = how far the hips drop; knee caving is checked at the bottom."),
    "sit_to_stand_front": ExercisePreset(
        "front", "hip_height", "max", False,
        "Sit-to-stand filmed from the front. Range = how far the hips rise. Knee caving is not checked."),
    "squat_side": ExercisePreset(
        "side", "knee_angle", "min", False,
        "Squat filmed from the side. Range = knee bend."),
    "bridge_side": ExercisePreset(
        "side", "hip_angle", "max", False,
        "Glute bridge filmed from the side. Range = how far the hips extend."),
}


class AnalysisError(RuntimeError):
    pass


# ----------------------------------------------------------------- loading ---

def load_keypoints(path: Path, confidence: float) -> tuple[np.ndarray, dict[str, np.ndarray]]:
    """Return timestamps and an (n, 2) array per keypoint; unconfident points are NaN."""
    with Path(path).open(newline="", encoding="utf-8") as handle:
        rows = list(csv.DictReader(handle))
    if len(rows) < 10:
        raise AnalysisError(f"{Path(path).name}: fewer than 10 frames")
    count = len(rows)
    timestamps = np.array([float(row["timestamp_sec"]) for row in rows], dtype=float)
    points: dict[str, np.ndarray] = {}
    for side in SIDES:
        for name in POINT_NAMES:
            array = np.full((count, 2), np.nan, dtype=float)
            for index, row in enumerate(rows):
                try:
                    if float(row.get(f"{side}_{name}_confidence") or 0.0) >= confidence:
                        array[index] = (float(row[f"{side}_{name}_x"]), float(row[f"{side}_{name}_y"]))
                except (TypeError, ValueError):
                    continue
            points[f"{side}_{name}"] = array
    return timestamps, points


# ------------------------------------------------------------ signal tools ---

def _nanmean_rows(first: np.ndarray, second: np.ndarray) -> np.ndarray:
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", RuntimeWarning)
        return np.nanmean(np.stack([first, second]), axis=0)


def fill_missing(values: np.ndarray) -> np.ndarray | None:
    valid = np.isfinite(values)
    if valid.sum() < 2:
        return None
    index = np.arange(len(values), dtype=float)
    return np.interp(index, index[valid], values[valid])


def smooth(values: np.ndarray, window: int) -> np.ndarray:
    window = int(window) | 1  # force odd so the length is preserved
    if window <= 1 or len(values) < window:
        return values
    padded = np.pad(values, (window // 2, window // 2), mode="edge")
    return np.convolve(padded, np.ones(window) / window, mode="valid")


def angle_deg(first: np.ndarray, center: np.ndarray, last: np.ndarray) -> np.ndarray:
    a, b = first - center, last - center
    denominator = np.linalg.norm(a, axis=1) * np.linalg.norm(b, axis=1)
    with np.errstate(invalid="ignore", divide="ignore"):
        cosine = np.clip((a * b).sum(axis=1) / denominator, -1.0, 1.0)
    return np.degrees(np.arccos(cosine))


def standing_leg_length(points: dict[str, np.ndarray]) -> float | None:
    """Hip-to-ankle distance in pixels. The 90th percentile approximates the standing
    length, because the distance shrinks while squatting."""
    lengths: list[float] = []
    for side in SIDES:
        distance = np.linalg.norm(points[f"{side}_hip"] - points[f"{side}_ankle"], axis=1)
        distance = distance[np.isfinite(distance)]
        if len(distance) >= 5:
            lengths.append(float(np.percentile(distance, 90)))
    if not lengths:
        return None
    value = float(np.mean(lengths))
    return value if value > 20 else None


def estimate_view(points: dict[str, np.ndarray], leg_length: float) -> tuple[str, float | None]:
    separation = np.abs(points["left_hip"][:, 0] - points["right_hip"][:, 0])
    separation = separation[np.isfinite(separation)]
    if len(separation) < 5:
        return "unknown", None
    ratio = float(np.median(separation) / leg_length)
    return ("front" if ratio >= FRONT_VIEW_HIP_SEPARATION else "side"), ratio


def raw_signal(points: dict[str, np.ndarray], leg_length: float, signal: str) -> tuple[np.ndarray | None, str]:
    """Return the unsmoothed primary signal and a note on which side/units it uses."""
    if signal == "hip_height":
        height = (_nanmean_rows(points["left_ankle"][:, 1], points["right_ankle"][:, 1])
                  - _nanmean_rows(points["left_hip"][:, 1], points["right_hip"][:, 1])) / leg_length
        return height, "both legs"
    best: tuple[float, str, np.ndarray] | None = None
    for side in SIDES:
        if signal == "knee_angle":
            angle = angle_deg(points[f"{side}_hip"], points[f"{side}_knee"], points[f"{side}_ankle"])
        else:
            angle = angle_deg(points[f"{side}_shoulder"], points[f"{side}_hip"], points[f"{side}_knee"])
        coverage = float(np.isfinite(angle).mean())
        if best is None or coverage > best[0]:
            best = (coverage, side, angle)
    assert best is not None
    return (best[2] if best[0] >= 0.3 else None), f"{best[1]} leg"


def find_effort_peaks(oriented: np.ndarray, fs: float,
                      prominence_fraction: float = 0.30, min_gap_sec: float = 0.7) -> list[int]:
    """Indices of repetition peaks in a signal where 'higher = harder part of the rep'."""
    spread = float(np.percentile(oriented, 95) - np.percentile(oriented, 5))
    if spread <= 1e-9:
        return []
    candidates = [i for i in range(1, len(oriented) - 1)
                  if oriented[i] >= oriented[i - 1] and oriented[i] > oriented[i + 1]]
    accepted: list[int] = []
    for i in candidates:
        left_min = right_min = oriented[i]
        j = i - 1
        while j >= 0 and oriented[j] <= oriented[i]:
            left_min = min(left_min, oriented[j])
            j -= 1
        j = i + 1
        while j < len(oriented) and oriented[j] <= oriented[i]:
            right_min = min(right_min, oriented[j])
            j += 1
        if oriented[i] - max(left_min, right_min) >= prominence_fraction * spread:
            accepted.append(i)
    min_gap = max(1, int(round(min_gap_sec * fs)))
    chosen: list[int] = []
    for i in sorted(accepted, key=lambda index: oriented[index], reverse=True):
        if all(abs(i - other) >= min_gap for other in chosen):
            chosen.append(i)
    return sorted(chosen)


def knee_medial_offset(points: dict[str, np.ndarray], side: str, leg_length: float) -> np.ndarray:
    """Signed knee offset from the hip-ankle line, in leg lengths.
    Positive = knee displaced toward the body midline (valgus-like). Per-leg and signed,
    so no left/right mirroring is needed."""
    hip, knee, ankle = points[f"{side}_hip"], points[f"{side}_knee"], points[f"{side}_ankle"]
    midline = _nanmean_rows(points["left_hip"][:, 0], points["right_hip"][:, 0])
    medial_direction = np.sign(midline - hip[:, 0])
    vertical = ankle[:, 1] - hip[:, 1]
    with np.errstate(invalid="ignore", divide="ignore"):
        fraction = np.where(np.abs(vertical) > 1e-6, (knee[:, 1] - hip[:, 1]) / vertical, np.nan)
    line_x = hip[:, 0] + fraction * (ankle[:, 0] - hip[:, 0])
    return (knee[:, 0] - line_x) * medial_direction / leg_length


# --------------------------------------------------------------- preparing ---

def prepare(path: Path, preset: ExercisePreset, confidence: float) -> dict[str, Any]:
    timestamps, points = load_keypoints(path, confidence)
    leg_length = standing_leg_length(points)
    if leg_length is None:
        raise AnalysisError(f"{Path(path).name}: hip and ankle points were not detected confidently enough")
    step = float(np.median(np.diff(timestamps))) if len(timestamps) > 2 else 0.0
    fs = 1.0 / step if step > 1e-6 else 25.0
    view, hip_separation = estimate_view(points, leg_length)
    raw, signal_note = raw_signal(points, leg_length, preset.signal)
    coverage = float(np.isfinite(raw).mean()) if raw is not None else 0.0
    prepared: dict[str, Any] = {
        "path": str(path), "timestamps": timestamps, "points": points, "leg_length": leg_length, "fs": fs,
        "view": view, "hip_separation_ratio": hip_separation, "signal_note": signal_note,
        "signal_coverage": coverage, "reps": [], "rest_mask": None, "usable": False, "rep_fallback": False,
    }
    filled = fill_missing(raw) if raw is not None else None
    if filled is None or coverage < MIN_SIGNAL_COVERAGE:
        return prepared
    signal = smooth(filled, max(3, int(round(fs * 0.2))))
    oriented = signal if preset.effort == "max" else -signal
    peaks = find_effort_peaks(oriented, fs)
    if not peaks:
        peaks = [int(np.argmax(oriented))]
        prepared["rep_fallback"] = True
    baseline = float(np.percentile(oriented, 10))
    half = max(1, int(round(fs * 0.1)))
    for number, index in enumerate(peaks, start=1):
        window = oriented[max(0, index - half): index + half + 1]
        prepared["reps"].append({
            "rep": number, "frame": int(index), "time_sec": float(timestamps[index]),
            "range": float(np.median(window) - baseline),
            "signal_value": float(np.median(signal[max(0, index - half): index + half + 1])),
        })
    prepared["rest_mask"] = oriented <= np.percentile(oriented, 20)
    prepared["half_window"] = half
    prepared["usable"] = True
    return prepared


def valgus_per_rep(prepared: dict[str, Any], side: str) -> tuple[list[float] | None, float]:
    """Dynamic valgus per rep = knee offset at the deepest point minus offset when standing."""
    points = prepared["points"]
    needed = [points[f"{side}_{name}"] for name in ("hip", "knee", "ankle")]
    coverage = float(np.mean(np.all(np.isfinite(np.stack(needed)), axis=(0, 2))))
    offset = knee_medial_offset(points, side, prepared["leg_length"])
    filled = fill_missing(offset)
    if filled is None or coverage < MIN_VALGUS_COVERAGE:
        return None, coverage
    filled = smooth(filled, max(3, int(round(prepared["fs"] * 0.2))))
    rest = float(np.median(filled[prepared["rest_mask"]]))
    half = prepared["half_window"]
    values = [float(np.median(filled[max(0, rep["frame"] - half): rep["frame"] + half + 1]) - rest)
              for rep in prepared["reps"]]
    return values, coverage


# --------------------------------------------------------------- detectors ---

def _view_problems(reference: dict[str, Any], user: dict[str, Any], preset: ExercisePreset) -> list[str]:
    problems: list[str] = []
    for role, item in (("reference", reference), ("user", user)):
        if item["view"] != preset.view:
            problems.append(f"The {role} video looks like a {item['view']} view but this exercise needs a {preset.view} view.")
        if not item["usable"]:
            problems.append(f"The {role} video does not show enough confident keypoints to measure this exercise.")
    return problems


def detect_insufficient_range(reference: dict[str, Any], user: dict[str, Any], preset: ExercisePreset,
                              ratio_threshold: float) -> dict[str, Any]:
    problems = _view_problems(reference, user, preset)
    if problems:
        return {"status": "cannot_assess", "reasons": problems, "events": []}
    units = "leg_lengths" if preset.signal == "hip_height" else "deg"
    reference_ranges = [rep["range"] for rep in reference["reps"]]
    reference_median = float(np.median(reference_ranges))
    if reference_median < NOISE_FLOOR[units]:
        return {"status": "cannot_assess", "events": [], "reasons": [
            f"The reference movement is too small to measure in this view ({reference_median:.2f} {units})."]}
    ratios = [rep["range"] / reference_median for rep in user["reps"]]
    events = [{"type": "insufficient_range", "rep": rep["rep"], "time_sec": round(rep["time_sec"], 2),
               "percent_of_reference": round(100 * ratio)}
              for rep, ratio in zip(user["reps"], ratios) if ratio < ratio_threshold]
    median_ratio = float(np.median(ratios))
    if median_ratio < ratio_threshold:
        status = "insufficient_range"
    elif events:
        status = "inconsistent_range"
    else:
        status = "ok"
    return {
        "status": status, "units": units,
        "reference_range_median": round(reference_median, 3),
        "user_range_per_rep": [round(rep["range"], 3) for rep in user["reps"]],
        "percent_of_reference_per_rep": [round(100 * ratio) for ratio in ratios],
        "rep_times_sec": [round(rep["time_sec"], 2) for rep in user["reps"]],
        "median_percent_of_reference": round(100 * median_ratio),
        "threshold_percent": round(100 * ratio_threshold),
        "events": events,
    }


def detect_knee_valgus(reference: dict[str, Any], user: dict[str, Any], preset: ExercisePreset,
                       margin: float, min_depth_ratio: float) -> dict[str, Any]:
    if not preset.check_valgus:
        return {"status": "not_applicable", "events": [], "reasons": ["This exercise preset does not check knee caving."]}
    problems = _view_problems(reference, user, preset)
    if problems:
        return {"status": "cannot_assess", "reasons": problems, "events": []}
    events: list[dict[str, Any]] = []
    sides: dict[str, Any] = {}
    flagged_share = 0.0
    # Knees travel outward less in a shallow rep, so a shallow rep can look "more inward" than the
    # reference without any real error. Only judge reps that reach a comparable depth.
    reference_depth = float(np.median([rep["range"] for rep in reference["reps"]]))
    eligible = [rep["range"] >= min_depth_ratio * reference_depth for rep in user["reps"]]
    skipped = [rep["rep"] for rep, ok in zip(user["reps"], eligible) if not ok]
    for side in SIDES:
        reference_values, reference_coverage = valgus_per_rep(reference, side)
        user_values, user_coverage = valgus_per_rep(user, side)
        if reference_values is None or user_values is None:
            sides[side] = {"status": "cannot_assess",
                           "reasons": [f"{side} hip, knee and ankle were visible in only "
                                       f"{min(reference_coverage, user_coverage):.0%} of frames."]}
            continue
        reference_median = float(np.median(reference_values))
        flagged = []
        if not any(eligible):
            sides[side] = {"status": "cannot_assess", "reasons": [
                "Every rep was too shallow to compare the knee path with the reference."]}
            continue
        for rep, value, judge in zip(user["reps"], user_values, eligible):
            if judge and value - reference_median > margin:
                flagged.append(rep["rep"])
                events.append({"type": "knee_valgus", "leg": side, "rep": rep["rep"],
                               "time_sec": round(rep["time_sec"], 2),
                               "inward_shift_leg_lengths": round(value, 3),
                               "extra_vs_reference_leg_lengths": round(value - reference_median, 3)})
        share = len(flagged) / max(1, sum(eligible))
        flagged_share = max(flagged_share, share)
        sides[side] = {
            "status": "flagged" if flagged else "ok",
            "reference_inward_shift_median": round(reference_median, 3),
            "user_inward_shift_per_rep": [round(v, 3) for v in user_values],
            "flagged_reps": flagged,
            "reps_too_shallow_to_judge": skipped,
        }
    assessed = [s for s in sides.values() if s["status"] != "cannot_assess"]
    if not assessed:
        status = "cannot_assess"
    elif flagged_share >= 0.5:
        status = "knee_valgus_likely"
    elif events:
        status = "knee_valgus_possible"
    else:
        status = "ok"
    return {"status": status, "sides": sides, "events": events,
            "margin_leg_lengths": margin,
            "note": "Compared with the reference knee path. In a normal squat the knees travel slightly outward of the hip-ankle line, so inward shift is judged relative to the reference, not to zero."}


# ----------------------------------------------------------------- driver ---

def _describe_events(result: dict[str, Any]) -> list[str]:
    lines: list[str] = []
    range_result, valgus = result["insufficient_range"], result["knee_valgus"]
    for event in range_result.get("events", []):
        lines.append(f"Rep {event['rep']} (about {event['time_sec']} s): range was {event['percent_of_reference']}% of the reference.")
    for event in valgus.get("events", []):
        lines.append(f"Rep {event['rep']} (about {event['time_sec']} s): {event['leg']} knee moved inward "
                     f"{event['extra_vs_reference_leg_lengths'] * 100:.0f}% of leg length more than the reference at the bottom.")
    return lines


def analyze(reference_csv: Path, user_csv: Path, exercise: str,
            range_ratio: float = DEFAULT_RANGE_RATIO, valgus_margin: float = DEFAULT_VALGUS_MARGIN,
            confidence: float = 0.50) -> dict[str, Any]:
    if exercise not in PRESETS:
        raise AnalysisError(f"Unknown exercise '{exercise}'. Choose from: {', '.join(PRESETS)}")
    preset = PRESETS[exercise]
    reference = prepare(reference_csv, preset, confidence)
    user = prepare(user_csv, preset, confidence)
    notes: list[str] = []
    for role, item in (("reference", reference), ("user", user)):
        if item["usable"] and item["rep_fallback"]:
            notes.append(f"{role}: no clear repetitions found; used the single largest movement.")
    if reference["usable"] and user["usable"] and len(reference["reps"]) != len(user["reps"]):
        notes.append(f"Repetition counts differ (reference {len(reference['reps'])}, user {len(user['reps'])}); "
                     "each user rep is compared with the reference median.")
    result: dict[str, Any] = {
        "exercise": exercise, "description": preset.description, "expected_view": preset.view,
        "reference_file": Path(reference_csv).name, "user_file": Path(user_csv).name,
        "quality": {role: {"detected_view": item["view"],
                           "hip_separation_over_leg_length": None if item["hip_separation_ratio"] is None
                           else round(item["hip_separation_ratio"], 3),
                           "primary_signal": f"{preset.signal} ({item['signal_note']})",
                           "signal_coverage": round(item["signal_coverage"], 3),
                           "repetitions_found": len(item["reps"])}
                    for role, item in (("reference", reference), ("user", user))},
        "notes": notes,
        "insufficient_range": detect_insufficient_range(reference, user, preset, range_ratio),
        "knee_valgus": detect_knee_valgus(reference, user, preset, valgus_margin, range_ratio),
        "thresholds_note": ("Thresholds are uncalibrated starting values. Tune them on physiotherapist-labelled "
                            "recordings from several participants before relying on these flags."),
        "disclaimer": ("Research prototype based on 2D pose. Not a diagnosis and not a safety decision."),
    }
    result["findings"] = _describe_events(result)
    return result


def write_report(result: dict[str, Any], destination: Path) -> None:
    range_result, valgus = result["insufficient_range"], result["knee_valgus"]
    lines = [f"Exercise error check: {result['exercise']}", result["description"], "",
             f"Reference: {result['reference_file']}", f"User: {result['user_file']}", ""]
    lines.append(f"Range of motion: {range_result['status']}")
    if "median_percent_of_reference" in range_result:
        lines.append(f"  median {range_result['median_percent_of_reference']}% of reference "
                     f"(flag below {range_result['threshold_percent']}%); per rep {range_result['percent_of_reference_per_rep']}")
    for reason in range_result.get("reasons", []):
        lines.append(f"  - {reason}")
    lines.append(f"Knee caving inward: {valgus['status']}")
    for side, info in valgus.get("sides", {}).items():
        lines.append(f"  {side}: {info['status']}" + (f" (reps {info['flagged_reps']})" if info.get("flagged_reps") else ""))
        for reason in info.get("reasons", []):
            lines.append(f"    - {reason}")
    for reason in valgus.get("reasons", []):
        lines.append(f"  - {reason}")
    not_assessed = "cannot_assess" in (range_result["status"], valgus["status"])
    empty = ["- Part of this check could not be assessed (see reasons above); nothing else was flagged."
             if not_assessed else "- No errors flagged."]
    lines += ["", "Findings:"] + ([f"- {line}" for line in result["findings"]] or empty)
    if result["notes"]:
        lines += ["", "Notes:"] + [f"- {note}" for note in result["notes"]]
    lines += ["", result["thresholds_note"], result["disclaimer"]]
    destination.write_text("\n".join(lines) + "\n", encoding="utf-8")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--reference", type=Path, help="Reference keypoints CSV from process_videos.py")
    parser.add_argument("--user", type=Path, help="User keypoints CSV from process_videos.py")
    parser.add_argument("--exercise", choices=sorted(PRESETS))
    parser.add_argument("--output-dir", type=Path, help="Folder for results (created; never deleted)")
    parser.add_argument("--range-ratio", type=float, default=DEFAULT_RANGE_RATIO)
    parser.add_argument("--valgus-margin", type=float, default=DEFAULT_VALGUS_MARGIN)
    parser.add_argument("--confidence", type=float, default=0.50)
    parser.add_argument("--list-exercises", action="store_true")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if args.list_exercises:
        for name, preset in PRESETS.items():
            print(f"{name}: {preset.description}")
        return 0
    if not (args.reference and args.user and args.exercise):
        raise SystemExit("--reference, --user and --exercise are required")
    result = analyze(args.reference, args.user, args.exercise, args.range_ratio,
                     args.valgus_margin, args.confidence)
    name = f"{args.exercise}__{args.reference.stem[:40]}__vs__{args.user.stem[:40]}"
    output_dir = (args.output_dir or OUTPUT_ROOT / name).expanduser().resolve()
    output_dir.mkdir(parents=True, exist_ok=True)
    (output_dir / "error_report.json").write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8")
    write_report(result, output_dir / "error_report.txt")
    print((output_dir / "error_report.txt").read_text(encoding="utf-8"))
    print(f"Saved to {output_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

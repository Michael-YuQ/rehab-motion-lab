#!/usr/bin/env python3
"""Checks that error_detection.py fires on injected errors and stays quiet otherwise.

Takes a real front-view squat keypoint CSV and creates variants with a KNOWN
change (shallower depth, knees pulled inward), then asserts the detectors react.
Needs data/processed/keypoints/ locally (that folder is not in the public repo),
so the test is skipped when the file is missing.

Run:  python3 dataset_tools/test_error_detection.py
"""

from __future__ import annotations

import csv
import sys
import tempfile
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import error_detection as ed  # noqa: E402

SOURCE = ed.ROOT / "data" / "processed" / "keypoints" / "cuh01_unsupported_squat_front_f6c6be15_keypoints.csv"
SIDE_SOURCE = ed.ROOT / "data" / "processed" / "keypoints" / "cuh01_double_leg_bridge_side_left_356e1836_keypoints.csv"


def read(path: Path) -> tuple[list[str], list[dict[str, str]]]:
    with path.open(newline="", encoding="utf-8") as handle:
        reader = csv.DictReader(handle)
        return list(reader.fieldnames or []), list(reader)


def write(path: Path, fields: list[str], rows: list[dict[str, str]]) -> None:
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)


def make_variant(destination: Path, depth_scale: float = 1.0, inward_shift: float = 0.0) -> None:
    """depth_scale < 1 makes the squat shallower; inward_shift moves each knee toward the
    midline by that fraction of leg length, growing with depth (a synthetic knee-cave)."""
    fields, rows = read(SOURCE)
    hip_y = np.array([float(r["left_hip_y"] or "nan") for r in rows])
    standing = np.nanpercentile(hip_y, 5)
    deepest = np.nanmax(hip_y) - standing
    _, points = ed.load_keypoints(SOURCE, 0.5)
    leg_length = ed.standing_leg_length(points) or 1.0
    for row in rows:
        try:
            left_y, right_y = float(row["left_hip_y"]), float(row["right_hip_y"])
            left_hx, right_hx = float(row["left_hip_x"]), float(row["right_hip_x"])
        except ValueError:
            continue
        depth_fraction = max(0.0, (np.mean([left_y, right_y]) - standing) / deepest) if deepest > 0 else 0.0
        for side in ed.SIDES:
            for name in ("hip", "shoulder"):
                key = f"{side}_{name}_y"
                if row.get(key):
                    row[key] = str(standing + (float(row[key]) - standing) * depth_scale)
        mid = (left_hx + right_hx) / 2
        for side, hip_x in (("left", left_hx), ("right", right_hx)):
            key = f"{side}_knee_x"
            if row.get(key) and inward_shift:
                direction = np.sign(mid - hip_x)
                row[key] = str(float(row[key]) + direction * inward_shift * leg_length * depth_fraction * depth_scale)
    write(destination, fields, rows)


def check(name: str, condition: bool, detail: str = "") -> bool:
    print(f"{'PASS' if condition else 'FAIL'}  {name}" + (f"  [{detail}]" if detail else ""))
    return condition


def main() -> int:
    if not SOURCE.exists():
        print(f"SKIPPED: {SOURCE.name} not found (data/processed is local-only).")
        return 0
    ok = True
    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        shallow, caving, both = tmp_path / "shallow.csv", tmp_path / "caving.csv", tmp_path / "both.csv"
        make_variant(shallow, depth_scale=0.5)
        make_variant(caving, inward_shift=0.12)
        make_variant(both, depth_scale=0.6, inward_shift=0.12)
        mild = tmp_path / "mild.csv"
        make_variant(mild, depth_scale=0.85, inward_shift=0.12)

        same = ed.analyze(SOURCE, SOURCE, "squat_front")
        ok &= check("same video vs itself: no range flag", same["insufficient_range"]["status"] == "ok",
                    str(same["insufficient_range"]["percent_of_reference_per_rep"]))
        ok &= check("same video vs itself: no knee-cave flag", same["knee_valgus"]["status"] == "ok")

        result = ed.analyze(SOURCE, shallow, "squat_front")
        ok &= check("shallow squat is flagged as insufficient range",
                    result["insufficient_range"]["status"] == "insufficient_range",
                    f"median {result['insufficient_range'].get('median_percent_of_reference')}%")

        result = ed.analyze(SOURCE, caving, "squat_front")
        ok &= check("knees pulled inward are flagged",
                    result["knee_valgus"]["status"] in {"knee_valgus_likely", "knee_valgus_possible"},
                    result["knee_valgus"]["status"])
        ok &= check("knee-cave variant keeps normal range",
                    result["insufficient_range"]["status"] == "ok",
                    str(result["insufficient_range"]["percent_of_reference_per_rep"]))

        result = ed.analyze(SOURCE, both, "squat_front")
        ok &= check("very shallow + caving: range flagged, knee path NOT judged (too shallow to compare)",
                    result["insufficient_range"]["status"] == "insufficient_range"
                    and result["knee_valgus"]["status"] == "cannot_assess",
                    result["knee_valgus"]["status"])

        result = ed.analyze(SOURCE, mild, "squat_front")
        ok &= check("mildly shallow + caving: knee path judged on the deeper reps and flagged",
                    result["knee_valgus"]["status"] in {"knee_valgus_likely", "knee_valgus_possible"},
                    result["knee_valgus"]["status"])
        legs = result["knee_valgus"]["sides"]
        ok &= check("both legs assessed separately (no mirroring)",
                    legs["left"]["status"] != "cannot_assess" and legs["right"]["status"] != "cannot_assess")
        ok &= check("shallow reps are listed as skipped, not flagged",
                    bool(legs["left"]["reps_too_shallow_to_judge"])
                    and not set(legs["left"]["flagged_reps"]) & set(legs["left"]["reps_too_shallow_to_judge"]),
                    str(legs["left"]["reps_too_shallow_to_judge"]))

        if SIDE_SOURCE.exists():
            result = ed.analyze(SOURCE, SIDE_SOURCE, "squat_front")
            ok &= check("side-view video for a front-view exercise: cannot_assess",
                        result["insufficient_range"]["status"] == "cannot_assess"
                        and result["knee_valgus"]["status"] == "cannot_assess")
    print("\nALL CHECKS PASSED" if ok else "\nSOME CHECKS FAILED")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())

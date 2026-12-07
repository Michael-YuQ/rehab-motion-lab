#!/usr/bin/env python3
"""Build a 20-clip knee and leg rehabilitation starter dataset.

The source material is the public Addenbrooke's Hospital (Cambridge
University Hospitals NHS Foundation Trust) early-knee-exercise series.  Each
output contains one short movement or progression so it can be reviewed and
processed independently by the YOLO Pose importer.

These clips are reference material for a prototype.  They are not patient
records or medical ground truth, and source reuse rights must be checked
before redistributing the clips or a model trained from them.
"""

from __future__ import annotations

import argparse
import csv
import subprocess
import sys
from dataclasses import asdict, dataclass
from pathlib import Path

import cv2


ROOT = Path(__file__).resolve().parent.parent
BUILD_DIR = ROOT / ".artifact-build"
OUTPUT_DIR = ROOT / "data" / "inbox" / "leg_rehab_20"
PREVIEW_DIR = ROOT / "data" / "previews" / "leg_rehab_20"
MANIFEST_PATH = OUTPUT_DIR / "LEG_REHAB_20_MANIFEST.csv"
README_PATH = OUTPUT_DIR / "README.md"
SOURCE_PAGE = (
    "https://www.cuh.nhs.uk/our-services/physiotherapy-outpatients/"
    "outpatient-physio-resources/resources/knee/early-knee-exercises/"
)


@dataclass(frozen=True)
class Clip:
    sample_id: str
    phase: int
    youtube_id: str
    exercise: str
    camera_view: str
    start_sec: float
    end_sec: float
    filename: str

    @property
    def source_url(self) -> str:
        return f"https://youtu.be/{self.youtube_id}"


# CUH uses the same demonstrator in these two videos, so the filename ID stays
# CUH01.  This prevents a later train/test split from accidentally treating
# clips of the same person as different participants.
CLIPS = (
    Clip("LR001", 1, "AmpUL3sOz5g", "assisted_knee_flexion", "side_left", 86, 100,
         "CUH01__assisted_knee_flexion__side_left.mp4"),
    Clip("LR002", 1, "AmpUL3sOz5g", "static_quadriceps", "side_left", 122, 136,
         "CUH01__static_quadriceps__side_left.mp4"),
    Clip("LR003", 1, "AmpUL3sOz5g", "inner_range_quadriceps", "side_left", 159, 173,
         "CUH01__inner_range_quadriceps__side_left.mp4"),
    Clip("LR004", 1, "AmpUL3sOz5g", "straight_leg_raise", "side_left", 180, 193,
         "CUH01__straight_leg_raise__side_left.mp4"),
    Clip("LR005", 1, "AmpUL3sOz5g", "seated_knee_extension", "side_left", 202, 214,
         "CUH01__seated_knee_extension__side_left.mp4"),
    Clip("LR006", 2, "rywp-fN_fsQ", "sit_to_stand_standard", "front", 69, 78,
         "CUH01__sit_to_stand_standard__front.mp4"),
    Clip("LR007", 2, "rywp-fN_fsQ", "sit_to_stand_progression_a", "front", 81, 90,
         "CUH01__sit_to_stand_progression_a__front.mp4"),
    Clip("LR008", 2, "rywp-fN_fsQ", "sit_to_stand_progression_b", "front", 91, 100,
         "CUH01__sit_to_stand_progression_b__front.mp4"),
    Clip("LR009", 2, "rywp-fN_fsQ", "wall_supported_squat", "front", 112, 126,
         "CUH01__wall_supported_squat__front.mp4"),
    Clip("LR010", 2, "rywp-fN_fsQ", "unsupported_squat", "front", 136, 149,
         "CUH01__unsupported_squat__front.mp4"),
    Clip("LR011", 2, "rywp-fN_fsQ", "double_leg_heel_raise", "side_left", 159, 168,
         "CUH01__double_leg_heel_raise__side_left.mp4"),
    Clip("LR012", 2, "rywp-fN_fsQ", "single_leg_heel_raise", "side_left", 169, 177,
         "CUH01__single_leg_heel_raise__side_left.mp4"),
    Clip("LR013", 2, "rywp-fN_fsQ", "double_leg_bridge", "side_left", 183, 198,
         "CUH01__double_leg_bridge__side_left.mp4"),
    Clip("LR014", 2, "rywp-fN_fsQ", "single_leg_bridge", "side_left", 204, 211,
         "CUH01__single_leg_bridge__side_left.mp4"),
    Clip("LR015", 2, "rywp-fN_fsQ", "stationary_lunge", "side_left", 219, 235,
         "CUH01__stationary_lunge__side_left.mp4"),
    Clip("LR016", 2, "rywp-fN_fsQ", "stepping_lunge", "side_left", 241, 250,
         "CUH01__stepping_lunge__side_left.mp4"),
    Clip("LR017", 2, "rywp-fN_fsQ", "supported_single_leg_balance", "side_left", 258, 276,
         "CUH01__supported_single_leg_balance__side_left.mp4"),
    Clip("LR018", 2, "rywp-fN_fsQ", "unstable_board_balance", "side_left", 286, 297,
         "CUH01__unstable_board_balance__side_left.mp4"),
    Clip("LR019", 2, "rywp-fN_fsQ", "wobble_cushion_balance", "side_left", 300, 309,
         "CUH01__wobble_cushion_balance__side_left.mp4"),
    Clip("LR020", 2, "rywp-fN_fsQ", "single_leg_dip", "side_left", 317, 332,
         "CUH01__single_leg_dip__side_left.mp4"),
)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--force", action="store_true", help="Replace existing clips and previews.")
    parser.add_argument(
        "--skip-download",
        action="store_true",
        help="Use source videos already present in .artifact-build.",
    )
    return parser.parse_args()


def source_path(phase: int) -> Path:
    return BUILD_DIR / f"cuh_knee_phase{phase}.mp4"


def download_source(phase: int, youtube_id: str) -> Path:
    destination = source_path(phase)
    if destination.exists() and destination.stat().st_size > 100_000:
        return destination
    BUILD_DIR.mkdir(parents=True, exist_ok=True)
    command = [
        sys.executable,
        "-m",
        "yt_dlp",
        "-f",
        "136/best[ext=mp4]",
        "--no-playlist",
        "-o",
        str(BUILD_DIR / f"cuh_knee_phase{phase}.%(ext)s"),
        f"https://youtu.be/{youtube_id}",
    ]
    subprocess.run(command, check=True)
    if not destination.exists():
        raise RuntimeError(f"Download completed but {destination} was not created")
    return destination


def write_clip(source: Path, clip: Clip, destination: Path, preview: Path) -> tuple[int, float]:
    capture = cv2.VideoCapture(str(source))
    if not capture.isOpened():
        raise RuntimeError(f"Cannot open source video: {source}")
    fps = float(capture.get(cv2.CAP_PROP_FPS) or 25.0)
    width = int(capture.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(capture.get(cv2.CAP_PROP_FRAME_HEIGHT))
    start_frame = round(clip.start_sec * fps)
    end_frame = round(clip.end_sec * fps)
    capture.set(cv2.CAP_PROP_POS_FRAMES, start_frame)
    writer = cv2.VideoWriter(
        str(destination), cv2.VideoWriter_fourcc(*"mp4v"), fps, (width, height)
    )
    if not writer.isOpened():
        capture.release()
        raise RuntimeError(f"Cannot create clip: {destination}")

    written = 0
    middle_frame = None
    while start_frame + written < end_frame:
        ok, frame = capture.read()
        if not ok:
            break
        writer.write(frame)
        if written == (end_frame - start_frame) // 2:
            middle_frame = frame.copy()
        written += 1
    writer.release()
    capture.release()
    if written < max(5, int((clip.end_sec - clip.start_sec) * fps * 0.9)):
        destination.unlink(missing_ok=True)
        raise RuntimeError(f"Clip was unexpectedly short: {destination}")
    if middle_frame is not None:
        cv2.imwrite(str(preview), middle_frame)
    return written, fps


def write_manifest(rows: list[dict[str, object]]) -> None:
    fields = [
        "sample_id", "filename", "exercise", "camera_view", "participant_group",
        "media_type", "duration_sec", "frame_count", "fps", "source_page",
        "source_url", "source_phase", "source_start_sec", "source_end_sec",
        "clinical_status", "review_status", "reuse_note",
    ]
    with MANIFEST_PATH.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)


def write_readme() -> None:
    README_PATH.write_text(
        "# Leg rehabilitation starter set (20 clips)\n\n"
        "This folder contains 20 short movement clips taken from the Cambridge "
        "University Hospitals Addenbrooke's early-knee-exercise video series. "
        "The clips are organized as one exercise or progression per file for YOLO "
        "Pose testing.\n\n"
        "All clips show the same demonstrator, recorded by the same source. Keep "
        "them in one participant group (`CUH01`) when making train/validation/test "
        "splits. The set is useful for pipeline testing, but it is not enough to "
        "train a reliable correction model.\n\n"
        "`LEG_REHAB_20_MANIFEST.csv` records the source, timestamps, exercise name, "
        "camera view, and review status for every clip. Preview images are in "
        "`data/previews/leg_rehab_20/`.\n\n"
        "Source: https://www.cuh.nhs.uk/our-services/physiotherapy-outpatients/"
        "outpatient-physio-resources/resources/knee/early-knee-exercises/\n\n"
        "These are demonstrations from a hospital rehabilitation resource, not "
        "verified recordings of injured participants and not labels for medically "
        "correct or incorrect form. Check reuse permission before redistribution "
        "or public model training.\n",
        encoding="utf-8",
    )


def main() -> int:
    args = parse_args()
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    youtube_by_phase = {clip.phase: clip.youtube_id for clip in CLIPS}
    sources: dict[int, Path] = {}
    for phase, youtube_id in youtube_by_phase.items():
        path = source_path(phase)
        if not path.exists() and args.skip_download:
            raise FileNotFoundError(path)
        sources[phase] = path if path.exists() else download_source(phase, youtube_id)

    rows: list[dict[str, object]] = []
    for index, clip in enumerate(CLIPS, start=1):
        destination = OUTPUT_DIR / clip.filename
        preview = PREVIEW_DIR / f"{clip.sample_id}_{clip.exercise}.jpg"
        if args.force or not destination.exists() or destination.stat().st_size < 100_000:
            frame_count, fps = write_clip(sources[clip.phase], clip, destination, preview)
            print(f"[{index:02d}/20] created {destination.name}")
        else:
            capture = cv2.VideoCapture(str(destination))
            fps = float(capture.get(cv2.CAP_PROP_FPS) or 0.0)
            frame_count = int(capture.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
            capture.release()
            print(f"[{index:02d}/20] kept    {destination.name}")
        row = asdict(clip)
        rows.append({
            "sample_id": row["sample_id"],
            "filename": row["filename"],
            "exercise": row["exercise"],
            "camera_view": row["camera_view"],
            "participant_group": "CUH01",
            "media_type": "video/mp4",
            "duration_sec": round(frame_count / fps, 3) if fps else 0,
            "frame_count": frame_count,
            "fps": round(fps, 3),
            "source_page": SOURCE_PAGE,
            "source_url": clip.source_url,
            "source_phase": clip.phase,
            "source_start_sec": clip.start_sec,
            "source_end_sec": clip.end_sec,
            "clinical_status": "rehabilitation demonstration; injury not visually verified",
            "review_status": "needs_review",
            "reuse_note": "Check source reuse rights before redistribution or public training.",
        })

    write_manifest(rows)
    write_readme()
    print(f"\nReady: {len(rows)} clips in {OUTPUT_DIR}")
    print(f"Manifest: {MANIFEST_PATH}")
    print(f"Previews: {PREVIEW_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

#!/usr/bin/env python3
"""Download three physical-therapy sample videos into data/inbox.

The files are intended for pose-pipeline testing. Source pages are recorded next
to each direct MP4 URL so the origin can be reviewed before any public release
or model-training use.
"""

from __future__ import annotations

import argparse
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUTPUT_DIR = PROJECT_ROOT / "data" / "inbox"
ALLOWED_VIEWS = {"front", "side_left", "side_right", "back", "diagonal"}
NAME_PATTERN = re.compile(
    r"^P\d{3}__[a-z0-9]+(?:_[a-z0-9]+)*__(front|side_left|side_right|back|diagonal)\.mp4$"
)

VIDEOS = (
    {
        "filename": "P001__back_extension__side_left.mp4",
        "exercise": "Back Extension (Prone Press-Up)",
        "url": (
            "https://video.wixstatic.com/video/"
            "fbaf9f_4fff0eb069614ff184fbec51e1d32ed0/720p/mp4/file.mp4"
        ),
        "source_page": (
            "https://www.therehabfix.com/post/"
            "can-bigger-disc-herniations-heal-better-truth-about-healing-back-pain"
        ),
    },
    {
        "filename": "P002__bird_dog__side_left.mp4",
        "exercise": "Bird Dog (Quadruped Limb Extension)",
        "url": (
            "https://exercises.integratedperformancesystems.com/"
            "wp-content/uploads/2024/10/Bird-Dog_converted.mp4"
        ),
        "source_page": "https://exercises.integratedperformancesystems.com/bird-dog/",
    },
    {
        "filename": "P003__glute_bridge__side_right.mp4",
        "exercise": "Glute Bridge",
        "url": (
            "https://videos.pexels.com/video-files/6525487/"
            "6525487-hd_1920_1080_25fps.mp4"
        ),
        "source_page": (
            "https://www.pexels.com/video/"
            "woman-doing-glute-bridge-exercise-6525487/"
        ),
    },
)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=DEFAULT_OUTPUT_DIR,
        help=f"Destination folder (default: {DEFAULT_OUTPUT_DIR})",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Replace files that already exist.",
    )
    return parser.parse_args()


def validate_filename(filename: str) -> None:
    match = NAME_PATTERN.fullmatch(filename)
    if not match:
        raise ValueError(f"Invalid dataset filename: {filename}")
    if match.group(1) not in ALLOWED_VIEWS:
        raise ValueError(f"Invalid camera view in filename: {filename}")


def looks_like_mp4(path: Path) -> bool:
    if path.stat().st_size < 100_000:
        return False
    with path.open("rb") as file:
        header = file.read(64)
    return b"ftyp" in header


def download_video(item: dict[str, str], output_dir: Path, force: bool) -> Path:
    filename = item["filename"]
    validate_filename(filename)
    destination = output_dir / filename

    if destination.exists() and not force:
        if looks_like_mp4(destination):
            print(f"SKIP  {filename} (already exists and is a valid MP4)")
            return destination
        raise RuntimeError(
            f"{destination} exists but is not a valid MP4. Run again with --force."
        )

    temporary = destination.with_suffix(destination.suffix + ".part")
    request = urllib.request.Request(
        item["url"],
        headers={
            "User-Agent": "Mozilla/5.0 (Conrad Pose Dataset Downloader/1.0)",
            "Accept": "video/mp4,application/octet-stream;q=0.9,*/*;q=0.1",
        },
    )

    print(f"GET   {item['exercise']}")
    print(f"      {item['source_page']}")
    try:
        with urllib.request.urlopen(request, timeout=60) as response, temporary.open("wb") as file:
            while chunk := response.read(1024 * 1024):
                file.write(chunk)
    except (urllib.error.URLError, TimeoutError, OSError):
        temporary.unlink(missing_ok=True)
        raise

    if not looks_like_mp4(temporary):
        temporary.unlink(missing_ok=True)
        raise RuntimeError(f"Downloaded content is not a valid MP4: {item['url']}")

    os.replace(temporary, destination)
    print(f"SAVED {destination} ({destination.stat().st_size / 1_000_000:.1f} MB)")
    return destination


def main() -> int:
    args = parse_args()
    output_dir = args.output_dir.expanduser().resolve()
    output_dir.mkdir(parents=True, exist_ok=True)

    try:
        paths = [download_video(item, output_dir, args.force) for item in VIDEOS]
    except (ValueError, RuntimeError, urllib.error.URLError, TimeoutError, OSError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 1

    print(f"\nReady: {len(paths)} videos in {output_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

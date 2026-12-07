#!/usr/bin/env python3
"""Local web interface for the Conrad rehabilitation movement prototype."""

from __future__ import annotations

import base64
import json
import os
import shutil
import subprocess
import sys
import threading
import time
import uuid
from io import BytesIO
from pathlib import Path

import cv2
import numpy as np
from flask import Flask, abort, jsonify, render_template, request, send_file, send_from_directory
from PIL import Image
from werkzeug.utils import secure_filename


ROOT = Path(__file__).resolve().parent.parent
UPLOAD_ROOT = ROOT / "data" / "web_uploads"
OUTPUT_ROOT = ROOT / "outputs" / "comparisons"
ANALYZER = ROOT / "dataset_tools" / "compare_rehab_videos.py"
ALLOWED_EXTENSIONS = {".mp4", ".mov", ".m4v", ".webm"}
POSE_WEIGHTS = ROOT / "models" / "yolo26x-pose.pt"
SEGMENT_WEIGHTS = ROOT / "models" / "yolo26n-seg.pt"
LIVE_FRAME_BYTES = 512 * 1024

EXERCISES = {
    "squat_front": {
        "name": "Squat · front view",
        "view": "front",
        "description": "Checks squat depth and whether either knee moves inward.",
        "reference": ROOT / "data" / "raw" / "expert_reference" / "CUH01__unsupported_squat__front.mp4",
        "poster": ROOT / "data" / "previews" / "leg_rehab_20" / "LR010_unsupported_squat.jpg",
    },
    "sit_to_stand_front": {
        "name": "Sit to stand · front view",
        "view": "front",
        "description": "Checks how far the hips rise compared with the reference.",
        "reference": ROOT / "data" / "raw" / "expert_reference" / "CUH01__sit_to_stand_standard__front.mp4",
        "poster": ROOT / "data" / "previews" / "leg_rehab_20" / "LR006_sit_to_stand_standard.jpg",
    },
    "bridge_side": {
        "name": "Glute bridge · side view",
        "view": "side",
        "description": "Checks hip-extension range from a side recording.",
        "reference": ROOT / "data" / "raw" / "expert_reference" / "CUH01__double_leg_bridge__side_left.mp4",
        "poster": ROOT / "data" / "previews" / "leg_rehab_20" / "LR013_double_leg_bridge.jpg",
    },
    "squat_side": {
        "name": "Squat · side view",
        "view": "side",
        "description": "Checks knee-bend range. Upload a matching expert reference.",
        "reference": None,
        "poster": None,
    },
}

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 750 * 1024 * 1024
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0

jobs: dict[str, dict] = {}
jobs_lock = threading.Lock()
live_pose_lock = threading.Lock()
live_pose_model = None
live_pose_device = "cpu"
live_segment_model = None


def update_job(job_id: str, **changes: object) -> None:
    with jobs_lock:
        jobs[job_id].update(changes)


def allowed_video(filename: str) -> bool:
    return Path(filename).suffix.lower() in ALLOWED_EXTENSIONS


def save_upload(field_name: str, folder: Path, required: bool = True) -> Path | None:
    upload = request.files.get(field_name)
    if upload is None or not upload.filename:
        if required:
            raise ValueError(f"Please choose the {field_name.replace('_', ' ')}.")
        return None
    if not allowed_video(upload.filename):
        raise ValueError("Videos must be MP4, MOV, M4V, or WebM files.")
    filename = secure_filename(upload.filename) or f"{field_name}.mp4"
    destination = folder / f"{field_name}__{filename}"
    upload.save(destination)
    return destination


def make_browser_video(source: Path, destination: Path) -> bool:
    """Transcode OpenCV's dashboard to H.264 so modern browsers can play it."""
    capture = cv2.VideoCapture(str(source))
    if not capture.isOpened():
        return False
    width = int(capture.get(cv2.CAP_PROP_FRAME_WIDTH) or 0)
    height = int(capture.get(cv2.CAP_PROP_FRAME_HEIGHT) or 0)
    fps = float(capture.get(cv2.CAP_PROP_FPS) or 15.0)
    writer = cv2.VideoWriter(str(destination), cv2.VideoWriter_fourcc(*"avc1"), fps, (width, height))
    if not writer.isOpened():
        capture.release()
        return False
    while True:
        ok, frame = capture.read()
        if not ok:
            break
        writer.write(frame)
    writer.release()
    capture.release()
    return destination.exists() and destination.stat().st_size > 0


def result_payload(job_id: str, output_dir: Path) -> dict:
    report_path = output_dir / "comparison_report.json"
    report = json.loads(report_path.read_text(encoding="utf-8"))
    video_name = next(
        (name for name in ("browser_preview.mp4", "error_review_dashboard.mp4", "lstm_review_dashboard.mp4", "comparison_video.mp4")
         if (output_dir / name).exists()),
        None,
    )
    error = report.get("error_detection", {})
    range_check = error.get("insufficient_range", {})
    knee_check = error.get("knee_valgus", {})
    return {
        "score": report.get("similarity_score"),
        "tcn_score": report.get("tcn_similarity_score"),
        "lstm_score": report.get("lstm_similarity_score"),
        "rating": report.get("rating"),
        "method": report.get("similarity_method"),
        "angle_score": report.get("angle_alignment_score"),
        "mean_angle_error": report.get("weighted_mean_angle_error_deg"),
        "findings": error.get("findings", []),
        "observations": report.get("observations", []),
        "range_status": range_check.get("status", "not_checked"),
        "range_percent": range_check.get("median_percent_of_reference"),
        "range_reasons": range_check.get("reasons", []),
        "knee_status": knee_check.get("status", "not_checked"),
        "knee_reasons": knee_check.get("reasons", []),
        "video_url": f"/results/{job_id}/{video_name}" if video_name else None,
        "graph_url": f"/results/{job_id}/comparison_graph.png" if (output_dir / "comparison_graph.png").exists() else None,
        "report_url": f"/results/{job_id}/comparison_report.txt" if (output_dir / "comparison_report.txt").exists() else None,
        "json_url": f"/results/{job_id}/comparison_report.json",
        "folder": str(output_dir),
    }


def run_analysis(job_id: str, standard: Path, user: Path, exercise: str, output_dir: Path) -> None:
    command = [
        sys.executable,
        str(ANALYZER),
        "--standard", str(standard),
        "--user", str(user),
        "--exercise", exercise,
        "--output-dir", str(output_dir),
    ]
    update_job(job_id, status="running", stage="Reading the videos and finding body joints…")
    log_lines: list[str] = []
    try:
        process = subprocess.Popen(
            command,
            cwd=ROOT,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            bufsize=1,
            env={**os.environ, "PYTHONUNBUFFERED": "1"},
        )
        assert process.stdout is not None
        for line in process.stdout:
            clean = line.strip()
            if not clean:
                continue
            log_lines.append(clean)
            lower = clean.lower()
            if "running yolo" in lower or "loading" in lower:
                stage = "YOLO Pose is placing the skeleton on each video…"
            elif "existing yolo" in lower or "cached yolo" in lower:
                stage = "Using saved skeleton data and comparing movement…"
            elif "comparison complete" in lower:
                stage = "Preparing your results…"
            else:
                stage = None
            if stage:
                update_job(job_id, stage=stage, log=log_lines[-30:])
            else:
                update_job(job_id, log=log_lines[-30:])
        return_code = process.wait()
        if return_code != 0:
            message = log_lines[-1] if log_lines else "The analyzer stopped unexpectedly."
            raise RuntimeError(message)
        update_job(job_id, stage="Making the review video ready for your browser…")
        dashboard = next(
            (output_dir / name for name in ("error_review_dashboard.mp4", "lstm_review_dashboard.mp4", "comparison_video.mp4")
             if (output_dir / name).exists()),
            None,
        )
        if dashboard is not None:
            make_browser_video(dashboard, output_dir / "browser_preview.mp4")
        payload = result_payload(job_id, output_dir)
        update_job(job_id, status="complete", stage="Analysis complete", result=payload, log=log_lines[-30:])
    except Exception as error:
        update_job(
            job_id,
            status="failed",
            stage="Analysis could not be completed",
            error=str(error),
            log=log_lines[-30:],
        )


@app.get("/")
def index():
    public_exercises = {
        key: {
            "name": item["name"],
            "view": item["view"],
            "description": item["description"],
            "has_reference": bool(item["reference"] and item["reference"].exists()),
        }
        for key, item in EXERCISES.items()
    }
    return render_template("index.html", exercises=public_exercises)


def person_cutout(frame: np.ndarray, pose_box: np.ndarray) -> str | None:
    """Mask the person whose bounding box best matches the pose detection."""
    global live_segment_model
    if live_segment_model is None:
        from ultralytics import YOLO

        live_segment_model = YOLO(str(SEGMENT_WEIGHTS))

    result = live_segment_model.predict(
        frame, imgsz=384, classes=[0], conf=0.25, max_det=5,
        device=live_pose_device, retina_masks=True, verbose=False, save=False,
    )[0]
    if result.masks is None or len(result.masks) == 0:
        return None

    boxes = result.boxes.xyxy.cpu().numpy()
    starts = np.maximum(boxes[:, :2], pose_box[:2])
    ends = np.minimum(boxes[:, 2:], pose_box[2:])
    intersections = np.maximum(0, ends - starts).prod(axis=1)
    areas = (boxes[:, 2:] - boxes[:, :2]).prod(axis=1)
    pose_area = (pose_box[2:] - pose_box[:2]).prod()
    overlaps = intersections / np.maximum(1, areas + pose_area - intersections)
    match = int(overlaps.argmax())
    if overlaps[match] < 0.25:
        return None

    mask = result.masks.data[match].cpu().numpy().astype(np.uint8)
    # Match the preview's solid backdrop, in OpenCV's BGR channel order.
    cutout = np.full_like(frame, (21, 24, 16))
    cv2.copyTo(frame, mask, cutout)
    ok, jpeg = cv2.imencode(".jpg", cutout, [cv2.IMWRITE_JPEG_QUALITY, 88])
    if not ok:
        raise RuntimeError("Could not encode the live person cutout.")
    return base64.b64encode(jpeg.tobytes()).decode("ascii")


@app.post("/api/live-pose")
def live_pose():
    """Return visible joints for one camera frame without saving the image."""
    global live_pose_model, live_pose_device
    if request.mimetype != "image/jpeg":
        return jsonify(error="invalid_frame"), 415
    request.max_content_length = LIVE_FRAME_BYTES
    hide_background = request.args.get("background") == "hide"
    if hide_background and not SEGMENT_WEIGHTS.is_file():
        return jsonify(error="segmentation_missing"), 503
    frame_bytes = request.get_data(cache=False)
    try:
        with Image.open(BytesIO(frame_bytes), formats=["JPEG"]) as image:
            width, height = image.size
            if not (1 <= width <= 512 and 1 <= height <= 512):
                return jsonify(error="invalid_frame"), 400
            frame = cv2.cvtColor(np.asarray(image.convert("RGB")), cv2.COLOR_RGB2BGR)
    except (OSError, Image.DecompressionBombError):
        return jsonify(error="invalid_frame"), 400

    if not live_pose_lock.acquire(blocking=False):
        return jsonify(error="busy"), 429
    try:
        if live_pose_model is None:
            if not POSE_WEIGHTS.is_file():
                return jsonify(error="weights_missing"), 503
            import torch
            from ultralytics import YOLO

            if torch.cuda.is_available():
                live_pose_device = "0"
            elif torch.backends.mps.is_available():
                live_pose_device = "mps"
            live_pose_model = YOLO(str(POSE_WEIGHTS))

        result = live_pose_model.predict(
            frame, imgsz=384, conf=0.35, max_det=5, device=live_pose_device,
            verbose=False, save=False,
        )[0]
        if result.keypoints is None or not len(result.keypoints):
            return jsonify(joints=[])

        boxes = result.boxes.xyxy
        areas = (boxes[:, 2] - boxes[:, 0]) * (boxes[:, 3] - boxes[:, 1])
        person = int(areas.argmax().item())
        points = result.keypoints.data[person].cpu().tolist()
        joints = [
            [x / width, y / height]
            if confidence >= 0.5 and 0 <= x < width and 0 <= y < height else None
            for x, y, confidence in points
        ]
        if hide_background:
            cutout = person_cutout(frame, boxes[person].cpu().numpy())
            return jsonify(joints=joints, cutout=cutout)
        return jsonify(joints=joints)
    except Exception:
        app.logger.exception("Live pose estimation failed")
        return jsonify(error="inference_failed"), 500
    finally:
        live_pose_lock.release()


@app.post("/api/analyze")
def analyze():
    exercise = request.form.get("exercise", "")
    if exercise not in EXERCISES:
        return jsonify(error="Choose a supported exercise."), 400

    job_id = uuid.uuid4().hex[:12]
    upload_dir = UPLOAD_ROOT / job_id
    upload_dir.mkdir(parents=True, exist_ok=False)
    try:
        user_video = save_upload("user_video", upload_dir, required=True)
        use_builtin = request.form.get("reference_mode", "builtin") == "builtin"
        standard_video = EXERCISES[exercise]["reference"] if use_builtin else None
        if standard_video is None:
            standard_video = save_upload("reference_video", upload_dir, required=True)
        if standard_video is None or not standard_video.exists():
            raise ValueError("This exercise needs an uploaded expert reference video.")
    except ValueError as error:
        shutil.rmtree(upload_dir, ignore_errors=True)
        return jsonify(error=str(error)), 400

    output_dir = OUTPUT_ROOT / f"web_{int(time.time())}_{job_id}"
    with jobs_lock:
        jobs[job_id] = {
            "id": job_id,
            "status": "queued",
            "stage": "Waiting to start…",
            "exercise": exercise,
            "created_at": time.time(),
        }
    thread = threading.Thread(
        target=run_analysis,
        args=(job_id, standard_video, user_video, exercise, output_dir),
        daemon=True,
    )
    thread.start()
    return jsonify(job_id=job_id), 202


@app.get("/api/jobs/<job_id>")
def job_status(job_id: str):
    with jobs_lock:
        job = jobs.get(job_id)
        if job is None:
            abort(404)
        return jsonify(job)


@app.get("/api/reference/<exercise>")
def reference_video(exercise: str):
    item = EXERCISES.get(exercise)
    if not item or not item["reference"] or not item["reference"].exists():
        abort(404)
    return send_file(item["reference"], conditional=True)


@app.get("/api/reference-poster/<exercise>")
def reference_poster(exercise: str):
    item = EXERCISES.get(exercise)
    if not item or not item["poster"] or not item["poster"].exists():
        abort(404)
    return send_file(item["poster"], conditional=True)


@app.get("/results/<job_id>/<path:filename>")
def result_file(job_id: str, filename: str):
    with jobs_lock:
        job = jobs.get(job_id)
        output_folder = job.get("result", {}).get("folder") if job else None
    if not output_folder:
        abort(404)
    return send_from_directory(output_folder, filename, as_attachment=False)


@app.errorhandler(413)
def too_large(_error):
    return jsonify(error="The upload is too large. Keep each video under 750 MB."), 413


if __name__ == "__main__":
    UPLOAD_ROOT.mkdir(parents=True, exist_ok=True)
    OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)
    app.run(host="127.0.0.1", port=5055, debug=False, threaded=True)

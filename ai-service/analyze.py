"""
PostureCare AI Service — analyze.py
Pure geometric analysis using MediaPipe + calculations.py
No ML models — calculations.py gives accurate results.
"""
import io
import logging
import numpy as np
import cv2
from PIL import Image, ImageOps
from calculations import compute_all_metrics

logger = logging.getLogger("posturecare.analyze")

_pose_model = None

def _get_pose():
    global _pose_model
    if _pose_model is None:
        import mediapipe as mp
        _pose_model = mp.solutions.pose.Pose(
            static_image_mode        = True,
            model_complexity         = 1,
            enable_segmentation      = False,
            smooth_landmarks         = False,
            min_detection_confidence = 0.4,
        )
        logger.info("MediaPipe Pose loaded (complexity=1).")
    return _pose_model

# Required from head → thigh (not full knee, thigh is enough)
REQUIRED = {
    0:  "nose/head",
    11: "left shoulder",
    12: "right shoulder",
    23: "left hip",
    24: "right hip",
}
# Knees/ankles preferred but NOT required (head-to-thigh minimum)
PREFERRED = {
    25: "left knee",
    26: "right knee",
}
MIN_VIS = 0.35

def _preprocess(image_bytes: bytes) -> np.ndarray:
    arr = np.frombuffer(image_bytes, dtype=np.uint8)
    bgr = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if bgr is None:
        try:
            pil = Image.open(io.BytesIO(image_bytes))
            pil = ImageOps.exif_transpose(pil).convert("RGB")
            bgr = cv2.cvtColor(np.array(pil), cv2.COLOR_RGB2BGR)
        except Exception as e:
            raise ValueError(f"Cannot decode image: {e}")
    if bgr is None or bgr.size == 0:
        raise ValueError("Image appears empty or corrupted.")
    h, w = bgr.shape[:2]
    if w < 300 or h < 300:
        scale = max(300/w, 300/h)
        bgr   = cv2.resize(bgr, (int(w*scale), int(h*scale)), interpolation=cv2.INTER_LANCZOS4)
    elif w > 2048 or h > 2048:
        scale = min(2048/w, 2048/h)
        bgr   = cv2.resize(bgr, (int(w*scale), int(h*scale)), interpolation=cv2.INTER_AREA)
    return bgr

def _validate(lms) -> tuple:
    missing = [name for idx, name in REQUIRED.items() if lms[idx].visibility < MIN_VIS]
    if not missing:
        return True, ""
    return False, (
        "Please upload a photo showing at least your head, shoulders, and hips clearly. "
        f"Missing body parts: {', '.join(missing)}. "
        "Tips: stand upright, good lighting, plain background, fitted clothing."
    )

def analyze_image(image_bytes: bytes) -> dict:
    bgr  = _preprocess(image_bytes)
    h, w = bgr.shape[:2]
    rgb  = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)

    results = _get_pose().process(rgb)
    if not results.pose_landmarks:
        raise ValueError(
            "No human body detected. "
            "Please upload a clear photo of a person standing upright "
            "with good lighting and a plain background."
        )

    lms = results.pose_landmarks.landmark

    ok, err = _validate(lms)
    if not ok:
        raise ValueError(err)

    metrics = compute_all_metrics(lms, image_height_px=h)

    landmarks_json = [
        {"index":i,"x":round(float(lm.x),6),"y":round(float(lm.y),6),
         "z":round(float(lm.z),6),"visibility":round(float(lm.visibility),4)}
        for i, lm in enumerate(lms)
    ]

    # Check if knees visible (bonus — not required)
    knees_visible = all(lms[i].visibility >= MIN_VIS for i in [25,26])
    confidence = float(np.mean([lms[i].visibility for i in [0,11,12,23,24]]))

    logger.info(
        f"score={metrics['postureScore']} "
        f"class={metrics['classification']['label']} "
        f"knees={'yes' if knees_visible else 'no'} "
        f"conf={confidence:.3f}"
    )

    return {
        **metrics,
        "imageResolution":     {"width": w, "height": h},
        "landmarks":           landmarks_json,
        "detectionConfidence": round(confidence, 4),
        "kneesVisible":        knees_visible,
        "isDemoData":          False,
        "modelUsed":           "geometric",
    }

"""
PostureCare AI Service — server.py
Two modes:
  POST /analyze        → single image (front OR side)
  POST /analyze/dual   → front + side images (recommended)
"""
import os, logging, traceback
from contextlib import asynccontextmanager
from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, File, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

logging.basicConfig(level=logging.INFO, format="%(asctime)s  %(levelname)s  %(message)s")
logger = logging.getLogger("posturecare.server")

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("PostureCare AI Service starting...")
    yield

app = FastAPI(title="PostureCare AI Service", version="3.0.0", lifespan=lifespan)

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True,
    allow_methods=["POST","GET"], allow_headers=["*"])

MAX_IMAGE_SIZE = 16 * 1024 * 1024   # 16 MB
ALLOWED        = {"image/jpeg","image/jpg","image/png","image/webp"}

def _check(img: UploadFile):
    ct = (img.content_type or "").lower()
    if ct not in ALLOWED:
        raise HTTPException(415, f"Unsupported type '{ct}'. Use JPEG, PNG, or WEBP.")

async def _read(img: UploadFile) -> bytes:
    data = await img.read()
    if not data:
        raise HTTPException(400, "Empty image file.")
    if len(data) > MAX_IMAGE_SIZE:
        raise HTTPException(413, f"Image too large ({len(data)//1024//1024} MB). Max 16 MB.")
    return data

@app.get("/health")
async def health():
    return {"status":"ok","service":"PostureCare AI Service","version":"3.0.0","maxSizeMB":16}

@app.post("/analyze")
async def analyze_single(image: UploadFile = File(...)):
    """Single image — front view recommended."""
    _check(image)
    data = await _read(image)
    from analyze import analyze_image
    try:
        result = analyze_image(data)
    except ValueError as e:
        raise HTTPException(422, str(e))
    except Exception as e:
        logger.error(traceback.format_exc())
        raise HTTPException(500, str(e))
    logger.info(f"Single → score={result['postureScore']} class={result['classification']['label']}")
    return JSONResponse(result)

@app.post("/analyze/dual")
async def analyze_dual(
    front: UploadFile = File(..., description="Front view photo"),
    side:  UploadFile = File(..., description="Side view photo"),
):
    """
    Dual-image analysis: front + side views.
    Front: measures shoulder diff, symmetry, hip tilt.
    Side:  measures head forward tilt more accurately.
    Results are blended for higher accuracy.
    """
    _check(front); _check(side)
    front_data = await _read(front)
    side_data  = await _read(side)

    from analyze import analyze_image
    import numpy as np

    try:
        r_front = analyze_image(front_data)
    except (ValueError, Exception) as e:
        raise HTTPException(422, f"Front image: {e}")

    try:
        r_side = analyze_image(side_data)
    except (ValueError, Exception) as e:
        # Side failed — use front only
        logger.warning(f"Side image failed ({e}), using front only")
        r_front["imageCount"] = 1
        r_front["analysisMode"] = "front_only"
        return JSONResponse(r_front)

    # Blend: front better for symmetry/shoulders, side better for head tilt
    blended_score = round(
        0.60 * r_front["postureScore"] +
        0.40 * r_side["postureScore"], 2
    )
    # Head tilt: average of both (side view is more accurate for sagittal plane)
    head_tilt    = round((r_front["headTilt"] + r_side["headTilt"]) / 2, 2)
    # Shoulder/hip: from front view (more accurate for coronal plane)
    shoulder_diff = r_front["shoulderDiff"]
    hip_tilt      = r_front["hipTilt"]
    # Symmetry: from front
    symmetry      = r_front["symmetryScore"]

    from calculations import classify_posture
    classification = classify_posture(blended_score)

    result = {
        "postureScore":        blended_score,
        "headTilt":            head_tilt,
        "shoulderDiff":        shoulder_diff,
        "hipTilt":             hip_tilt,
        "symmetryScore":       symmetry,
        "classification":      classification,
        "imageResolution":     r_front["imageResolution"],
        "landmarks":           r_front["landmarks"],
        "detectionConfidence": round((r_front["detectionConfidence"] + r_side["detectionConfidence"]) / 2, 4),
        "isDemoData":          False,
        "modelUsed":           "geometric_dual",
        "imageCount":          2,
        "analysisMode":        "front_and_side",
        "frontScore":          r_front["postureScore"],
        "sideScore":           r_side["postureScore"],
    }

    logger.info(f"Dual → front={r_front['postureScore']} side={r_side['postureScore']} blended={blended_score}")
    return JSONResponse(result)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=int(os.getenv("PORT",8000)), reload=False, workers=1)

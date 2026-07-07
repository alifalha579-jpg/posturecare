"""
PostureCare — calculations.py  v7 (updated weights)
"""

import numpy as np

NOSE           =  0
LEFT_EAR       =  7
RIGHT_EAR      =  8
LEFT_SHOULDER  = 11
RIGHT_SHOULDER = 12
LEFT_HIP       = 23
RIGHT_HIP      = 24
LEFT_KNEE      = 25
RIGHT_KNEE     = 26

def _xy(lms, idx):
    lm = lms[idx]
    return np.array([lm.x, lm.y], dtype=np.float64)

def _angle_from_vertical(p_bottom, p_top):
    dx = float(p_top[0] - p_bottom[0])
    dy = float(p_top[1] - p_bottom[1])
    return float(np.clip(np.degrees(np.arctan2(abs(dx), abs(dy) + 1e-9)), 0.0, 90.0))

def _angle_from_horizontal(p1, p2):
    dy = float(p2[1] - p1[1])
    dx = float(p2[0] - p1[0])
    return float(abs(np.degrees(np.arctan2(abs(dy), abs(dx) + 1e-9))))

def calculate_head_tilt(lms) -> float:
    nose  = _xy(lms, NOSE)
    mid   = (_xy(lms, LEFT_SHOULDER) + _xy(lms, RIGHT_SHOULDER)) / 2.0
    return round(_angle_from_vertical(mid, nose), 2)

def calculate_shoulder_diff(lms, image_height_px=480) -> float:
    l = _xy(lms, LEFT_SHOULDER)
    r = _xy(lms, RIGHT_SHOULDER)
    diff_px = abs(l[1] - r[1]) * image_height_px
    return round(diff_px * (150.0 / image_height_px), 2)

def calculate_hip_tilt(lms) -> float:
    return round(_angle_from_horizontal(_xy(lms, LEFT_HIP), _xy(lms, RIGHT_HIP)), 2)

def calculate_symmetry_score(lms) -> float:
    l_hip_x = _xy(lms, LEFT_HIP)[0]
    r_hip_x = _xy(lms, RIGHT_HIP)[0]
    midline_x = (l_hip_x + r_hip_x) / 2.0

    pairs = [
        (LEFT_SHOULDER, RIGHT_SHOULDER),
        (LEFT_HIP,      RIGHT_HIP),
        (LEFT_KNEE,     RIGHT_KNEE),
    ]
    ratios = []
    for l_idx, r_idx in pairs:
        lx = _xy(lms, l_idx)[0]
        rx = _xy(lms, r_idx)[0]
        ld = abs(lx - midline_x)
        rd = abs(rx - midline_x)
        total = ld + rd
        if total < 1e-9:
            ratios.append(1.0)
            continue
        ratios.append(1.0 - abs(ld - rd) / total)

    return round(float(np.clip(np.mean(ratios) * 100.0, 0.0, 100.0)), 2)

def calculate_posture_score(head_tilt, shoulder_diff, hip_tilt, symmetry_score) -> float:
    def _head(v):
        if v < 15: return 0.0
        if v < 40: return (v - 15) / 25.0
        return 1.0

    def _shoulder(v):
        if v < 2:  return 0.0
        if v < 5:  return (v - 2) / 3.0
        return 1.0

    def _hip(v):
        if v < 5:  return 0.0
        if v < 20: return (v - 5) / 15.0
        return 1.0

    def _sym(v):
        if v >= 85: return 0.0
        return (85.0 - v) / 85.0

    penalty = (
        0.30 * _head(head_tilt)
      + 0.35 * _shoulder(shoulder_diff)
      + 0.15 * _hip(hip_tilt)
      + 0.20 * _sym(symmetry_score)
    )
    return round(float(np.clip(100.0 * (1.0 - penalty), 0.0, 100.0)), 2)

def classify_posture(score: float) -> dict:
    if   score >= 80: return {"label":"Normal",   "severity":"normal",   "color":"#10b981"}
    elif score >= 60: return {"label":"Mild",     "severity":"mild",     "color":"#f59e0b"}
    elif score >= 40: return {"label":"Moderate", "severity":"moderate", "color":"#f97316"}
    else:             return {"label":"Severe",   "severity":"severe",   "color":"#ef4444"}

def compute_all_metrics(lms, image_height_px=480) -> dict:
    ht = calculate_head_tilt(lms)
    sd = calculate_shoulder_diff(lms, image_height_px)
    hp = calculate_hip_tilt(lms)
    sy = calculate_symmetry_score(lms)
    sc = calculate_posture_score(ht, sd, hp, sy)
    return {
        "postureScore":   sc,
        "headTilt":       ht,
        "shoulderDiff":   sd,
        "hipTilt":        hp,
        "symmetryScore":  sy,
        "classification": classify_posture(sc),
    }
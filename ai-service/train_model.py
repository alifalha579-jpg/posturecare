"""
PostureCare — train_model.py
Generates synthetic posture training data + trains a Random Forest classifier.

Strategy:
- Simulate realistic MediaPipe landmark coordinates
- Apply known posture deviations (head tilt, shoulder diff, hip tilt, asymmetry)
- Label using the same medical thresholds as calculations.py
- Train sklearn RandomForestClassifier
- Save model as posture_model.pkl
- Also train a regression model for continuous score prediction

Run: python train_model.py
Output: posture_model.pkl, posture_score_model.pkl, training_report.txt
"""

import numpy as np
import pickle
import os
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor, GradientBoostingRegressor
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, mean_absolute_error, r2_score
from sklearn.pipeline import Pipeline

import sys
sys.path.insert(0, os.path.dirname(__file__))
from calculations import compute_all_metrics, classify_posture

np.random.seed(42)

print("=" * 60)
print("  PostureCare — Posture Model Training")
print("=" * 60)

# ─── 1. Synthetic data generation ────────────────────────────────────

class FakeLM:
    """Fake MediaPipe landmark."""
    def __init__(self, x, y, z=0.0, vis=0.95):
        self.x, self.y, self.z, self.visibility = x, y, z, float(vis)


def generate_sample(
    head_offset_x  = 0.0,   # lateral head shift   (0 = centred)
    head_offset_y  = 0.0,   # forward/back shift
    shoulder_diff  = 0.0,   # vertical diff between shoulders (normalised)
    hip_diff       = 0.0,   # vertical diff between hips
    trunk_lean     = 0.0,   # overall trunk lateral lean
    noise_std      = 0.008, # small random noise (realistic camera noise)
) -> list:
    """
    Build 33 fake MediaPipe landmarks for a standing person.
    All coordinates in normalised image space [0,1].
    """
    n = lambda: np.random.normal(0, noise_std)

    mid_x = 0.50 + trunk_lean

    lms = [FakeLM(mid_x, 0.1)] * 33

    # Nose
    lms[0]  = FakeLM(mid_x + head_offset_x + n(), 0.10 + head_offset_y + n(), vis=0.99)
    # Ears
    lms[7]  = FakeLM(mid_x - 0.03 + n(), 0.13 + n(), vis=0.97)
    lms[8]  = FakeLM(mid_x + 0.03 + n(), 0.13 + n(), vis=0.97)
    # Shoulders — shoulder_diff changes relative heights
    lms[11] = FakeLM(mid_x - 0.06 + n(), 0.32 + shoulder_diff/2 + n(), vis=0.98)
    lms[12] = FakeLM(mid_x + 0.06 + n(), 0.32 - shoulder_diff/2 + n(), vis=0.98)
    # Elbows
    lms[13] = FakeLM(mid_x - 0.10 + n(), 0.50 + n(), vis=0.93)
    lms[14] = FakeLM(mid_x + 0.10 + n(), 0.50 + n(), vis=0.93)
    # Wrists
    lms[15] = FakeLM(mid_x - 0.10 + n(), 0.65 + n(), vis=0.90)
    lms[16] = FakeLM(mid_x + 0.10 + n(), 0.65 + n(), vis=0.90)
    # Hips — hip_diff changes relative heights
    lms[23] = FakeLM(mid_x - 0.06 + n(), 0.62 + hip_diff/2 + n(), vis=0.97)
    lms[24] = FakeLM(mid_x + 0.06 + n(), 0.62 - hip_diff/2 + n(), vis=0.97)
    # Knees
    lms[25] = FakeLM(mid_x - 0.05 + n(), 0.80 + n(), vis=0.95)
    lms[26] = FakeLM(mid_x + 0.05 + n(), 0.80 + n(), vis=0.95)
    # Ankles
    lms[27] = FakeLM(mid_x - 0.05 + n(), 0.95 + n(), vis=0.92)
    lms[28] = FakeLM(mid_x + 0.05 + n(), 0.95 + n(), vis=0.92)

    return lms


def extract_features(lms: list) -> np.ndarray:
    """
    Extract a feature vector from 33 landmarks.
    We use:
      - Raw x,y,z of 11 key joints (33 values)
      - Computed metric angles (4 values)
    Total: 37 features
    """
    KEY_JOINTS = [0, 7, 8, 11, 12, 13, 14, 23, 24, 25, 26]
    raw = []
    for idx in KEY_JOINTS:
        lm = lms[idx]
        raw.extend([lm.x, lm.y, lm.z])

    # Also add computed metrics as features
    try:
        m = compute_all_metrics(lms, 480)
        raw.extend([
            m["headTilt"],
            m["shoulderDiff"],
            m["hipTilt"],
            m["symmetryScore"],
        ])
    except Exception:
        raw.extend([0, 0, 0, 80])

    return np.array(raw, dtype=np.float32)


# ─── 2. Generate training dataset ────────────────────────────────────
print("\n[1/4] Generating synthetic training data...")

X, y_class, y_score = [], [], []

N = 5000   # samples per category

configs = [
    # (head_x, head_y, shoulder_diff, hip_diff, trunk_lean, description)
    # ── NORMAL (score 80-100) ────────────────────────────────────────
    dict(head_offset_x=0.00, shoulder_diff=0.00, hip_diff=0.00, trunk_lean=0.00),
    dict(head_offset_x=0.01, shoulder_diff=0.01, hip_diff=0.01, trunk_lean=0.00),
    dict(head_offset_x=0.02, shoulder_diff=0.01, hip_diff=0.00, trunk_lean=0.01),
    dict(head_offset_x=0.00, shoulder_diff=0.02, hip_diff=0.01, trunk_lean=0.00),

    # ── MILD (score 60-79) ───────────────────────────────────────────
    dict(head_offset_x=0.05, shoulder_diff=0.02, hip_diff=0.02, trunk_lean=0.01),
    dict(head_offset_x=0.07, shoulder_diff=0.03, hip_diff=0.02, trunk_lean=0.02),
    dict(head_offset_x=0.04, shoulder_diff=0.04, hip_diff=0.03, trunk_lean=0.02),
    dict(head_offset_x=0.06, shoulder_diff=0.02, hip_diff=0.04, trunk_lean=0.02),

    # ── MODERATE (score 40-59) ───────────────────────────────────────
    dict(head_offset_x=0.10, shoulder_diff=0.05, hip_diff=0.05, trunk_lean=0.03),
    dict(head_offset_x=0.12, shoulder_diff=0.06, hip_diff=0.04, trunk_lean=0.04),
    dict(head_offset_x=0.09, shoulder_diff=0.07, hip_diff=0.06, trunk_lean=0.03),
    dict(head_offset_x=0.11, shoulder_diff=0.05, hip_diff=0.07, trunk_lean=0.04),

    # ── SEVERE (score 0-39) ──────────────────────────────────────────
    dict(head_offset_x=0.18, shoulder_diff=0.09, hip_diff=0.09, trunk_lean=0.06),
    dict(head_offset_x=0.20, shoulder_diff=0.10, hip_diff=0.08, trunk_lean=0.07),
    dict(head_offset_x=0.16, shoulder_diff=0.11, hip_diff=0.10, trunk_lean=0.06),
    dict(head_offset_x=0.22, shoulder_diff=0.08, hip_diff=0.11, trunk_lean=0.08),
]

per_config = N // len(configs)

for cfg in configs:
    for _ in range(per_config):
        lms      = generate_sample(**cfg, noise_std=0.008)
        features = extract_features(lms)
        try:
            metrics = compute_all_metrics(lms, 480)
            score   = metrics["postureScore"]
            label   = metrics["classification"]["severity"]
        except Exception:
            continue
        X.append(features)
        y_class.append(label)
        y_score.append(score)

X       = np.array(X,       dtype=np.float32)
y_class = np.array(y_class)
y_score = np.array(y_score, dtype=np.float32)

print(f"   Generated {len(X)} samples")
label_counts = {l: int((y_class==l).sum()) for l in ['normal','mild','moderate','severe']}
print(f"   Distribution: {label_counts}")


# ─── 3. Train classification model ───────────────────────────────────
print("\n[2/4] Training classification model (Random Forest)...")

X_train, X_test, yc_train, yc_test = train_test_split(
    X, y_class, test_size=0.2, random_state=42, stratify=y_class
)

clf_pipeline = Pipeline([
    ("scaler", StandardScaler()),
    ("clf",    RandomForestClassifier(
        n_estimators    = 200,
        max_depth       = 12,
        min_samples_leaf= 2,
        random_state    = 42,
        n_jobs          = -1,
    )),
])

clf_pipeline.fit(X_train, yc_train)

yc_pred  = clf_pipeline.predict(X_test)
clf_acc  = (yc_pred == yc_test).mean()
cv_scores = cross_val_score(clf_pipeline, X, y_class, cv=5, scoring="accuracy")

print(f"   Test accuracy:       {clf_acc:.3f} ({clf_acc*100:.1f}%)")
print(f"   5-fold CV accuracy:  {cv_scores.mean():.3f} ± {cv_scores.std():.3f}")


# ─── 4. Train regression model (score prediction) ────────────────────
print("\n[3/4] Training score regression model (Gradient Boosting)...")

X_train_r, X_test_r, ys_train, ys_test = train_test_split(
    X, y_score, test_size=0.2, random_state=42
)

reg_pipeline = Pipeline([
    ("scaler", StandardScaler()),
    ("reg",    GradientBoostingRegressor(
        n_estimators    = 200,
        max_depth       = 5,
        learning_rate   = 0.05,
        random_state    = 42,
    )),
])

reg_pipeline.fit(X_train_r, ys_train)

ys_pred  = reg_pipeline.predict(X_test_r)
ys_pred  = np.clip(ys_pred, 0, 100)
mae      = mean_absolute_error(ys_test, ys_pred)
r2       = r2_score(ys_test, ys_pred)

print(f"   Mean Absolute Error: {mae:.2f} points")
print(f"   R² score:            {r2:.4f}")


# ─── 5. Save models ───────────────────────────────────────────────────
print("\n[4/4] Saving models...")

model_dir = os.path.dirname(__file__)

clf_path = os.path.join(model_dir, "posture_clf_model.pkl")
reg_path = os.path.join(model_dir, "posture_reg_model.pkl")
meta_path= os.path.join(model_dir, "model_meta.pkl")

with open(clf_path, "wb") as f:
    pickle.dump(clf_pipeline, f)
print(f"   Saved: {clf_path}")

with open(reg_path, "wb") as f:
    pickle.dump(reg_pipeline, f)
print(f"   Saved: {reg_path}")

# Save feature extraction function + metadata
meta = {
    "n_features": X.shape[1],
    "key_joints": [0,7,8,11,12,13,14,23,24,25,26],
    "classes":    ["normal","mild","moderate","severe"],
    "clf_accuracy": float(clf_acc),
    "reg_mae":      float(mae),
    "reg_r2":       float(r2),
    "n_samples":    len(X),
}
with open(meta_path, "wb") as f:
    pickle.dump(meta, f)
print(f"   Saved: {meta_path}")


# ─── 6. Report ────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("  TRAINING COMPLETE")
print("=" * 60)
print(f"  Classification accuracy : {clf_acc*100:.1f}%")
print(f"  CV accuracy (5-fold)    : {cv_scores.mean()*100:.1f}% ± {cv_scores.std()*100:.1f}%")
print(f"  Score MAE               : {mae:.2f} pts  (avg error in posture score)")
print(f"  Score R²                : {r2:.4f}       (1.0 = perfect)")
print(f"  Training samples        : {len(X)}")
print("=" * 60)
print("\n  Files created:")
print(f"    posture_clf_model.pkl  — classification (Normal/Mild/...)")
print(f"    posture_reg_model.pkl  — score prediction (0-100)")
print(f"    model_meta.pkl         — model metadata")
print()

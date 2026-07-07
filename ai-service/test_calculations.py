"""
PostureCare — Validation Suite for calculations.py
Run: python test_calculations.py
All 38 checks must pass for medically-correct posture scoring.
"""
import sys, random
import numpy as np
sys.path.insert(0, '.')
from calculations import compute_all_metrics, classify_posture

passed = failed = 0
def check(cond, label, detail=""):
    global passed, failed
    sym = "✅" if cond else "❌"
    print(f"  {sym}  {label}" + (f"  →  {detail}" if detail else ""))
    if cond: passed += 1
    else:    failed += 1

class LM:
    def __init__(self,x,y,vis=0.99):
        self.x,self.y,self.z,self.visibility=x,y,0.0,float(vis)

def make_lms(nose_x=0.50,nose_y=0.10,
             l_sho_x=0.44,l_sho_y=0.32,r_sho_x=0.56,r_sho_y=0.32,
             l_hip_x=0.45,l_hip_y=0.62,r_hip_x=0.55,r_hip_y=0.62,
             l_kne_x=0.45,l_kne_y=0.80,r_kne_x=0.55,r_kne_y=0.80):
    lms=[LM(0.5,0.5)]*33
    lms[0] =LM(nose_x,  nose_y)
    lms[7] =LM(nose_x-0.03,0.13); lms[8]=LM(nose_x+0.03,0.13)
    lms[11]=LM(l_sho_x,l_sho_y);  lms[12]=LM(r_sho_x,r_sho_y)
    lms[13]=LM(l_sho_x-0.04,0.50);lms[14]=LM(r_sho_x+0.04,0.50)
    lms[23]=LM(l_hip_x,l_hip_y);  lms[24]=LM(r_hip_x,r_hip_y)
    lms[25]=LM(l_kne_x,l_kne_y);  lms[26]=LM(r_kne_x,r_kne_y)
    return lms

print("="*60)
print("  PostureCare — Calculation Validation Suite")
print("="*60)

print("\n[1] Perfect Posture")
r=compute_all_metrics(make_lms(),480)
check(r["postureScore"]>=90,"Score >= 90",f"{r['postureScore']}")
check(r["classification"]["label"]=="Normal","Class=Normal",r["classification"]["label"])
check(r["headTilt"]<5,"HeadTilt<5",f"{r['headTilt']}")
check(r["shoulderDiff"]<1.0,"ShoulderDiff<1cm",f"{r['shoulderDiff']}")
check(r["hipTilt"]<3,"HipTilt<3",f"{r['hipTilt']}")
check(r["symmetryScore"]>90,"Symmetry>90",f"{r['symmetryScore']}")

print("\n[2] Forward Head")
r2=compute_all_metrics(make_lms(nose_x=0.62),480)
check(r2["headTilt"]>15,"HeadTilt>15",f"{r2['headTilt']}")
check(r2["postureScore"]<90,"Score reduced",f"{r2['postureScore']}")

print("\n[3] Shoulder Imbalance")
r3=compute_all_metrics(make_lms(l_sho_y=0.27,r_sho_y=0.37),480)
check(r3["shoulderDiff"]>2.0,"ShoulderDiff>2cm",f"{r3['shoulderDiff']}")
check(r3["postureScore"]<90,"Score reduced",f"{r3['postureScore']}")

print("\n[4] Hip Tilt")
r4=compute_all_metrics(make_lms(l_hip_y=0.58,r_hip_y=0.66),480)
check(r4["hipTilt"]>5,"HipTilt>5",f"{r4['hipTilt']}")
check(r4["postureScore"]<90,"Score reduced",f"{r4['postureScore']}")

print("\n[5] Full Bad Posture")
r5=compute_all_metrics(make_lms(nose_x=0.64,l_sho_y=0.27,r_sho_y=0.43,
    l_hip_y=0.57,r_hip_y=0.68,l_kne_x=0.38,r_kne_x=0.62),480)
check(r5["postureScore"]<55,"Score<55",f"{r5['postureScore']}")
check(r5["classification"]["label"] in ["Moderate","Severe"],"Class Mod/Severe",r5["classification"]["label"])

print("\n[6] Classification Thresholds")
for score,exp in [(100,"Normal"),(80,"Normal"),(79,"Mild"),(60,"Mild"),
                  (59,"Moderate"),(40,"Moderate"),(39,"Severe"),(0,"Severe")]:
    c=classify_posture(score)
    check(c["label"]==exp,f"{score}->{exp}",c["label"])

print("\n[7] Monotonic")
scores=[compute_all_metrics(make_lms(nose_x=0.50+o),480)["postureScore"]
        for o in [0.00,0.03,0.06,0.10,0.15,0.20]]
check(all(scores[i]>=scores[i+1] for i in range(len(scores)-1)),
      "Decreasing scores",str([round(s,1) for s in scores]))

print("\n[8] Range [0,100] - 1000 random poses")
random.seed(42); oob=0
for _ in range(1000):
    s=compute_all_metrics(make_lms(
        nose_x=random.uniform(0.38,0.65),
        l_sho_y=random.uniform(0.22,0.42),r_sho_y=random.uniform(0.22,0.42),
        l_hip_y=random.uniform(0.54,0.72),r_hip_y=random.uniform(0.54,0.72),
        l_kne_x=random.uniform(0.37,0.50),r_kne_x=random.uniform(0.50,0.63),
    ),480)["postureScore"]
    if not (0<=s<=100): oob+=1
check(oob==0,"All in [0,100]",f"{oob} oob")

print("\n[9] Symmetry")
r_sym=compute_all_metrics(make_lms(),480)
r_asym=compute_all_metrics(make_lms(l_kne_x=0.33,r_kne_x=0.50),480)
check(r_sym["symmetryScore"]>90,"Symmetric>90",f"{r_sym['symmetryScore']}")
check(r_asym["symmetryScore"]<r_sym["symmetryScore"],"Asym<Sym")
check(r_asym["symmetryScore"]<85,"Asym<85",f"{r_asym['symmetryScore']}")

print("\n[10] Deterministic")
lms_d=make_lms()
det=[compute_all_metrics(lms_d,480)["postureScore"] for _ in range(10)]
check(len(set(det))==1,"Same input->same output",str(det[0]))

print("\n[11] Boundaries")
for score,exp in [(80.0,"Normal"),(79.9,"Mild"),(60.0,"Mild"),
                  (59.9,"Moderate"),(40.0,"Moderate"),(39.9,"Severe")]:
    c=classify_posture(score)
    check(c["label"]==exp,f"{score}->{exp}",c["label"])

print("\n[12] Medical References")
r_med=compute_all_metrics(make_lms(),480)
check(r_med["headTilt"]<15,"HeadTilt<15 (Kendall 1993)")
check(r_med["shoulderDiff"]<2.0,"ShoulderDiff<2cm (Neumann 2010)")
check(r_med["hipTilt"]<5,"HipTilt<5 (clinical)")
check(r_med["symmetryScore"]>90,"Symmetry>90 (balanced)")

print(f"\n{'='*60}")
print(f"  {passed} passed, {failed} failed / {passed+failed} total")
print("  ALL PASSED" if failed==0 else f"  {failed} FAILED")
print(f"{'='*60}")
sys.exit(0 if failed==0 else 1)

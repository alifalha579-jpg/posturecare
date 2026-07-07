import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { format } from "date-fns";
import { ArrowLeft, Brain, Ruler, ArrowUpDown, Maximize2, Calendar, Star } from "lucide-react";
import toast from "react-hot-toast";
import { scanAPI, doctorAPI } from "../api";
import ScoreRing  from "../components/common/ScoreRing";
import MetricCard from "../components/common/MetricCard";
import Spinner    from "../components/common/Spinner";

const DOCTOR_PHOTOS = {
  "Dr. Ahmed Al-Omar":  "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=80&h=80&fit=crop&crop=face",
  "Dr. Sara Al-Ahmad":  "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=80&h=80&fit=crop&crop=face",
  "Dr. Khalid Ibrahim": "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=80&h=80&fit=crop&crop=face",
};

export default function ScanDetailPage() {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const [scan,    setScan]    = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Retrieve stored photo previews
  const frontPreview = sessionStorage.getItem(`scan_front_${id}`);
  const sidePreview  = sessionStorage.getItem(`scan_side_${id}`);

  useEffect(() => {
    Promise.all([scanAPI.getById(id), doctorAPI.getAll()])
      .then(([sr, dr]) => {
        setScan(sr.data.data.scan);
        setDoctors(dr.data.data.doctors || []);
      })
      .catch(() => { toast.error("Scan not found."); navigate("/scan/history"); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={{ display:"flex", height:"200px", alignItems:"center", justifyContent:"center" }}><Spinner size={32} /></div>;
  if (!scan)   return null;

  const sev   = scan.classification?.severity;
  const color = sev==="normal"?"#15803d":sev==="mild"?"#a16207":sev==="moderate"?"#c2410c":"#dc2626";
  const bg    = sev==="normal"?"#dcfce7":sev==="mild"?"#fef9c3":sev==="moderate"?"#ffedd5":"#fee2e2";

  const metrics = [
    { label:"Head Tilt",     value:scan.headTilt?.toFixed(1),      unit:"°",  icon:Brain,      normal:"< 15°",  color:"#8b5cf6", description:"Angle of head from vertical midline." },
    { label:"Shoulder Diff", value:scan.shoulderDiff?.toFixed(1),  unit:"cm", icon:ArrowUpDown, normal:"< 2 cm", color:"#f59e0b", description:"Imbalance may indicate muscle tightness." },
    { label:"Hip Tilt",      value:scan.hipTilt?.toFixed(1),       unit:"°",  icon:Ruler,      normal:"< 5°",   color:"#ec4899", description:"Affects spine alignment and lower back." },
    { label:"Symmetry",      value:scan.symmetryScore?.toFixed(1), unit:"%",  icon:Maximize2,  normal:"> 80%",  color:"var(--accent-500)", description:"100% = perfectly balanced." },
  ];

  // Smart doctor recommendation
  const recommendedDoc = (() => {
    if (!doctors.length) return null;
    const preferOrtho = sev==="severe" || sev==="moderate";
    return [...doctors].sort((a,b) => {
      const aOk = preferOrtho ? (a.specialtyEn?.includes("Orthopedic")?-1:0) : (a.specialtyEn?.includes("Physical")?-1:0);
      const bOk = preferOrtho ? (b.specialtyEn?.includes("Orthopedic")?-1:0) : (b.specialtyEn?.includes("Physical")?-1:0);
      return aOk!==bOk ? aOk-bOk : b.rating-a.rating;
    })[0] || null;
  })();

  const GRADES = [
    { range:"80–100", label:"Normal",   color:"#15803d", bg:"#dcfce7", desc:"All metrics healthy." },
    { range:"60–79",  label:"Mild",     color:"#a16207", bg:"#fef9c3", desc:"Minor deviations." },
    { range:"40–59",  label:"Moderate", color:"#c2410c", bg:"#ffedd5", desc:"Needs attention." },
    { range:"0–39",   label:"Severe",   color:"#dc2626", bg:"#fee2e2", desc:"See a specialist." },
  ];

  return (
    <div className="page-fade" style={{ maxWidth:"860px", display:"flex", flexDirection:"column", gap:"1rem" }}>

      {/* Back */}
      <button onClick={() => navigate(-1)} style={{ display:"flex", alignItems:"center", gap:"0.375rem", fontSize:"0.825rem", color:"var(--text-muted)", background:"none", border:"none", cursor:"pointer", padding:0, fontWeight:500, width:"fit-content" }}
        onMouseEnter={e=>e.currentTarget.style.color="var(--primary-600)"}
        onMouseLeave={e=>e.currentTarget.style.color="var(--text-muted)"}>
        <ArrowLeft size={15} /> Back to History
      </button>

      {/* Header */}
      <div className="card" style={{ padding:"1rem 1.25rem" }}>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", flexWrap:"wrap", gap:"0.75rem" }}>
          <div>
            <h2 style={{ fontFamily:"'Sora'", fontSize:"clamp(1.1rem,3vw,1.4rem)", fontWeight:800, color:"var(--text-primary)", letterSpacing:"-0.02em", margin:0 }}>
              Posture Report
            </h2>
            <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginTop:"0.375rem", fontSize:"0.78rem", color:"var(--text-muted)" }}>
              <Calendar size={12} />
              {format(new Date(scan.createdAt), "EEEE, MMMM d, yyyy 'at' h:mm a")}
            </div>
          </div>
          <span style={{ padding:"0.3rem 0.875rem", borderRadius:"999px", fontSize:"0.78rem", fontWeight:700, background:bg, color, border:`1.5px solid ${color}44` }}>
            {scan.classification?.label}
          </span>
        </div>
      </div>

      {/* Score + Summary */}
      <div style={{ display:"grid", gap:"1rem" }} className="detail-top-grid">

        {/* Score ring + photos stacked */}
        <div className="card" style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:"0.875rem", padding:"1.25rem" }}>
          <ScoreRing score={scan.postureScore} size={145} label="Overall Score" />
          {(frontPreview || sidePreview) && (
            <div style={{ width:"100%", display:"grid", gridTemplateColumns: frontPreview && sidePreview ? "1fr 1fr" : "1fr", gap:"0.5rem" }}>
              {frontPreview && (
                <div style={{ borderRadius:"9px", overflow:"hidden", border:"1.5px solid var(--border-light)" }}>
                  <div style={{ padding:"3px 7px", background:"var(--primary-50)", fontSize:"0.6rem", fontWeight:700, color:"var(--primary-600)", textTransform:"uppercase" }}>Front</div>
                  <img src={frontPreview} alt="Front" style={{ width:"100%", height:"110px", objectFit:"contain", display:"block", background:"#f1f5f9" }} />
                </div>
              )}
              {sidePreview && (
                <div style={{ borderRadius:"9px", overflow:"hidden", border:"1.5px solid var(--border-light)" }}>
                  <div style={{ padding:"3px 7px", background:"#f0fdfa", fontSize:"0.6rem", fontWeight:700, color:"var(--accent-600)", textTransform:"uppercase" }}>Side</div>
                  <img src={sidePreview} alt="Side" style={{ width:"100%", height:"110px", objectFit:"contain", display:"block", background:"#f1f5f9" }} />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="card" style={{ display:"flex", flexDirection:"column", justifyContent:"space-between", gap:"0.875rem", padding:"1.25rem" }}>
          <div>
            <h3 style={{ fontFamily:"'Sora'", fontWeight:700, color:"var(--text-primary)", marginBottom:"0.625rem" }}>Analysis Summary</h3>
            <p style={{ fontSize:"0.85rem", color:"var(--text-secondary)", lineHeight:1.7, margin:0 }}>
              {scan.postureScore >= 80
                ? "Excellent posture! All measured metrics are within healthy ranges. Continue your current habits."
                : scan.postureScore >= 60
                ? "Your posture shows mild deviations. Targeted stretching and awareness exercises can help."
                : scan.postureScore >= 40
                ? "Moderate posture concerns detected. We recommend a physical therapy consultation."
                : "Significant posture deviations detected. Please consult a specialist as soon as possible."}
            </p>
          </div>
          {scan.notes && (
            <div style={{ padding:"0.625rem", borderRadius:"9px", background:"var(--surface-elevated)", border:"1px solid var(--border-light)" }}>
              <p style={{ fontSize:"0.65rem", color:"var(--text-muted)", marginBottom:"2px", textTransform:"uppercase", letterSpacing:"0.06em" }}>Notes</p>
              <p style={{ fontSize:"0.8rem", color:"var(--text-secondary)", margin:0 }}>{scan.notes}</p>
            </div>
          )}
          {scan.postureScore < 75 && (
            <Link to="/doctors" className="btn-primary" style={{ alignSelf:"flex-start" }}>
              Book a Consultation
            </Link>
          )}
        </div>
      </div>



      {/* Metrics */}
      <div>
        <h3 style={{ fontFamily:"'Sora'", fontWeight:700, color:"var(--text-primary)", marginBottom:"0.75rem", fontSize:"0.95rem" }}>Detailed Metrics</h3>
        <div className="grid-responsive-4">
          {metrics.map(m => <MetricCard key={m.label} {...m} />)}
        </div>
      </div>

      {/* Score guide */}
      <div className="card" style={{ padding:"1.25rem" }}>
        <h3 style={{ fontFamily:"'Sora'", fontWeight:700, color:"var(--text-primary)", marginBottom:"0.875rem", fontSize:"0.9rem" }}>
          Score Interpretation Guide
        </h3>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:"0.625rem" }} className="grades-grid">
          {GRADES.map(g => (
            <div key={g.label} style={{ padding:"0.875rem", borderRadius:"12px", background:g.bg, border:`1.5px solid ${g.color}44` }}>
              <div style={{ fontFamily:"'Sora'", fontSize:"1.1rem", fontWeight:800, color:g.color }}>{g.range}</div>
              <div style={{ fontWeight:700, fontSize:"0.85rem", color:"var(--text-primary)", marginTop:"1px" }}>{g.label}</div>
              <div style={{ fontSize:"0.7rem", color:"var(--text-muted)", marginTop:"2px" }}>{g.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Doctor recommendation */}
      {recommendedDoc && scan.postureScore < 85 && (
        <div className="card" style={{ borderColor:"var(--primary-200)", background:"var(--primary-50)", padding:"1.25rem" }}>
          <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"0.875rem" }}>
            <span style={{ fontSize:"1.1rem" }}>🩺</span>
            <h3 style={{ fontFamily:"'Sora'", fontWeight:700, color:"var(--text-primary)", margin:0, fontSize:"0.95rem" }}>Recommended for You</h3>
          </div>
          <div style={{ display:"flex", alignItems:"flex-start", gap:"1rem", flexWrap:"wrap" }}>
            <img
              src={DOCTOR_PHOTOS[recommendedDoc.nameEn] || `https://ui-avatars.com/api/?name=${encodeURIComponent(recommendedDoc.nameEn)}&size=80&background=6366f1&color=fff&bold=true`}
              alt={recommendedDoc.nameEn}
              style={{ width:"52px", height:"52px", borderRadius:"13px", objectFit:"cover", border:"2px solid var(--primary-200)", flexShrink:0 }} />
            <div style={{ flex:1, minWidth:"180px" }}>
              <p style={{ fontFamily:"'Sora'", fontWeight:700, color:"var(--text-primary)", margin:0 }}>{recommendedDoc.nameEn}</p>
              <p style={{ fontSize:"0.78rem", color:"var(--primary-600)", fontWeight:600, marginTop:"2px" }}>{recommendedDoc.specialtyEn}</p>
              <p style={{ fontSize:"0.775rem", color:"var(--text-secondary)", marginTop:"0.375rem", lineHeight:1.6, margin:"0.375rem 0 0" }}>
                {sev==="severe"
                  ? "Serious posture concerns. An orthopedic specialist can provide a comprehensive diagnosis."
                  : sev==="moderate"
                  ? "Moderate issues. A physical therapist can design a personalised correction program."
                  : "Minor deviations. A brief consultation can help optimise your posture quickly."}
              </p>
              <div style={{ display:"flex", flexWrap:"wrap", gap:"0.75rem", marginTop:"0.5rem", fontSize:"0.72rem", color:"var(--text-muted)" }}>
                <span style={{ display:"flex", alignItems:"center", gap:"0.25rem" }}>
                  <Star size={11} fill="gold" color="gold" />{recommendedDoc.rating} ({recommendedDoc.reviewCount})
                </span>
                <span>💼 {recommendedDoc.experience} yrs exp.</span>
                <span>💵 $150 / session</span>
              </div>
            </div>
            <Link to="/doctors" className="btn-primary" style={{ flexShrink:0, alignSelf:"flex-start" }}>Book Now</Link>
          </div>
        </div>
      )}

      <style>{`
        @media(min-width:580px){
          .detail-top-grid { grid-template-columns: 200px 1fr !important; }
          .grades-grid      { grid-template-columns: repeat(4,1fr) !important; }
        }
      `}</style>
    </div>
  );
}

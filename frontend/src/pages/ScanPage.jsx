import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import {
  Upload, X, CheckCircle, AlertCircle,
  Activity, Brain, Ruler, ArrowUpDown,
  Maximize2, Zap, Camera, RotateCcw,
} from "lucide-react";
import toast from "react-hot-toast";
import { scanAPI } from "../api";
import ScoreRing  from "../components/common/ScoreRing";
import MetricCard from "../components/common/MetricCard";
import Spinner    from "../components/common/Spinner";

const ACCEPT = { "image/jpeg":[".jpg",".jpeg"], "image/png":[".png"], "image/webp":[".webp"] };
const MAX_SIZE = 16 * 1024 * 1024;

const TIPS_FRONT = [
  "Face camera directly, body centred",
  "Visible from head to thighs minimum",
  "Arms relaxed at sides",
  "Plain contrasting background",
  "Even lighting from front",
];

const TIPS_SIDE = [
  "90° to camera — full left or right side",
  "Head, shoulders, hips all visible",
  "Arms relaxed, not crossed",
  "Same location as front photo",
];

// Single dropzone component
function DropZone({ label, hint, file, preview, onDrop, onRemove, isDragActive, getRootProps, getInputProps }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:"0.5rem" }}>
      <label className="label-sm">{label}</label>
      {!preview ? (
        <div {...getRootProps()} style={{
          display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
          padding:"1.75rem 1rem", borderRadius:"12px", cursor:"pointer", textAlign:"center",
          border:`2px dashed ${isDragActive ? "var(--primary-500)" : "var(--border-medium)"}`,
          background: isDragActive ? "var(--primary-50)" : "white",
          boxShadow:"var(--shadow-sm)", transition:"all 0.2s", minHeight:"120px",
        }}>
          <input {...getInputProps()} />
          <div style={{ width:"40px", height:"40px", borderRadius:"10px", background: isDragActive ? "var(--primary-100)" : "var(--surface-elevated)", border:"1.5px solid var(--border-medium)", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:"0.5rem" }}>
            <Camera size={18} color={isDragActive ? "var(--primary-600)" : "var(--text-muted)"} />
          </div>
          <p style={{ fontWeight:600, fontSize:"0.8rem", color:"var(--text-primary)", marginBottom:"2px" }}>
            {isDragActive ? "Drop here" : "Click or drag"}
          </p>
          <p style={{ fontSize:"0.68rem", color:"var(--text-muted)" }}>{hint}</p>
        </div>
      ) : (
        <div style={{ position:"relative", borderRadius:"12px", overflow:"hidden", border:"1.5px solid var(--border-light)", boxShadow:"var(--shadow-sm)" }}>
          <img src={preview} alt={label} style={{ width:"100%", height:"160px", objectFit:"cover", background:"#f1f5f9", display:"block" }} />
          <button onClick={onRemove} style={{ position:"absolute", top:"6px", right:"6px", width:"26px", height:"26px", borderRadius:"7px", background:"rgba(255,255,255,0.92)", border:"1px solid var(--border-light)", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", color:"var(--text-secondary)" }}>
            <X size={13} />
          </button>
          <div style={{ position:"absolute", bottom:"6px", left:"6px", background:"rgba(255,255,255,0.9)", borderRadius:"6px", padding:"2px 7px", fontSize:"0.62rem", color:"var(--text-muted)", fontWeight:600 }}>
            {file ? `${((file.size||0)/1024).toFixed(0)} KB` : ""}
          </div>
          {/* Green checkmark overlay */}
          <div style={{ position:"absolute", top:"6px", left:"6px", width:"22px", height:"22px", borderRadius:"999px", background:"#dcfce7", border:"1px solid #bbf7d0", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <CheckCircle size={13} color="#15803d" />
          </div>
        </div>
      )}
    </div>
  );
}

export default function ScanPage() {
  const navigate = useNavigate();

  // Front image
  const [frontFile, setFrontFile]       = useState(null);
  const [frontPreview, setFrontPreview] = useState(null);

  // Side image
  const [sideFile, setSideFile]         = useState(null);
  const [sidePreview, setSidePreview]   = useState(null);

  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState(null);
  const [notes,   setNotes]   = useState("");

  // ── Dropzone front ───────────────────────────────────────────────────
  const onDropFront = useCallback((accepted, rejected) => {
    if (rejected.length) { toast.error("Use JPEG/PNG/WEBP up to 16 MB."); return; }
    const f = accepted[0];
    setFrontFile(f); setFrontPreview(URL.createObjectURL(f)); setResult(null);
  }, []);
  const { getRootProps: gRPF, getInputProps: gIPF, isDragActive: isDragF } = useDropzone({
    onDrop:onDropFront, accept:ACCEPT, maxSize:MAX_SIZE, multiple:false,
  });

  // ── Dropzone side ────────────────────────────────────────────────────
  const onDropSide = useCallback((accepted, rejected) => {
    if (rejected.length) { toast.error("Use JPEG/PNG/WEBP up to 16 MB."); return; }
    const f = accepted[0];
    setSideFile(f); setSidePreview(URL.createObjectURL(f)); setResult(null);
  }, []);
  const { getRootProps: gRPS, getInputProps: gIPS, isDragActive: isDragS } = useDropzone({
    onDrop:onDropSide, accept:ACCEPT, maxSize:MAX_SIZE, multiple:false,
  });

  const reset = () => {
    setFrontFile(null); setFrontPreview(null);
    setSideFile(null);  setSidePreview(null);
    setResult(null);    setNotes("");
  };

  // ── Analyze ──────────────────────────────────────────────────────────
  const analyze = async () => {
    if (!frontFile) { toast.error("Please upload a front-view photo."); return; }
    setLoading(true);
    try {
      let data;
      if (frontFile && sideFile) {
        // Dual mode — better accuracy
        const fd = new FormData();
        fd.append("front", frontFile);
        fd.append("side",  sideFile);
        if (notes) fd.append("notes", notes);
        const res = await scanAPI.createDual(fd);
        data = res.data.data;
      } else {
        // Single mode — front only
        const fd = new FormData();
        fd.append("image", frontFile);
        if (notes) fd.append("notes", notes);
        const res = await scanAPI.create(fd);
        data = res.data.data;
      }
      // Store previews in sessionStorage for report page
      if (frontPreview) sessionStorage.setItem(`scan_front_${data.scan._id}`, frontPreview);
      if (sidePreview)  sessionStorage.setItem(`scan_side_${data.scan._id}`,  sidePreview);
      setResult(data);
      toast.success("Analysis complete!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Analysis failed. Check AI service.");
    } finally { setLoading(false); }
  };

  const canAnalyze = !!frontFile;
  const isDual     = !!(frontFile && sideFile);

  const metrics = result ? [
    { label:"Head Tilt",     value:result.scan.headTilt?.toFixed(1),      unit:"°",  icon:Brain,       normal:"< 15°",  color:"#8b5cf6", description:"Angle of head from vertical midline." },
    { label:"Shoulder Diff", value:result.scan.shoulderDiff?.toFixed(1),  unit:"cm", icon:ArrowUpDown,  normal:"< 2 cm", color:"#f59e0b", description:"Height difference between shoulders." },
    { label:"Hip Tilt",      value:result.scan.hipTilt?.toFixed(1),       unit:"°",  icon:Ruler,        normal:"< 5°",   color:"#ec4899", description:"Pelvic tilt from horizontal." },
    { label:"Symmetry",      value:result.scan.symmetryScore?.toFixed(1), unit:"%",  icon:Maximize2,    normal:"> 80%",  color:"var(--accent-500)", description:"Bilateral body symmetry." },
  ] : [];

  return (
    <div className="page-fade" style={{ maxWidth:"860px" }}>
      {!result ? (
        <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
          <div>
            <h2 className="section-title">Posture Analysis</h2>
            <p style={{ fontSize:"0.825rem", color:"var(--text-muted)", marginTop:"0.2rem" }}>
              Upload a <strong>front view</strong> photo (required) and optionally a <strong>side view</strong> for higher accuracy.
            </p>
          </div>

          {/* Upload grid + tips */}
          <div style={{ display:"grid", gap:"1rem" }} className="scan-outer-grid">

            {/* Photos */}
            <div style={{ display:"flex", flexDirection:"column", gap:"0.875rem" }}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.75rem" }}>
                <DropZone
                  label="Front View *"
                  hint="Face camera, head to thigh"
                  file={frontFile} preview={frontPreview}
                  onRemove={()=>{setFrontFile(null);setFrontPreview(null);}}
                  getRootProps={gRPF} getInputProps={gIPF} isDragActive={isDragF}
                />
                <DropZone
                  label="Side View (optional)"
                  hint="90° to camera, more accurate"
                  file={sideFile} preview={sidePreview}
                  onRemove={()=>{setSideFile(null);setSidePreview(null);}}
                  getRootProps={gRPS} getInputProps={gIPS} isDragActive={isDragS}
                />
              </div>

              {/* Mode badge */}
              {canAnalyze && (
                <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", padding:"0.5rem 0.75rem", borderRadius:"9px",
                  background: isDual ? "#f0fdf4" : "var(--primary-50)",
                  border:     `1.5px solid ${isDual ? "#bbf7d0" : "var(--primary-200)"}`,
                }}>
                  <div style={{ width:"7px", height:"7px", borderRadius:"50%", background: isDual ? "#10b981" : "var(--primary-500)", flexShrink:0 }} />
                  <p style={{ fontSize:"0.75rem", fontWeight:600, color: isDual ? "#15803d" : "var(--primary-700)", margin:0 }}>
                    {isDual ? "Dual-photo mode — higher accuracy (front + side)" : "Single-photo mode — front view only"}
                  </p>
                </div>
              )}

              <textarea value={notes} onChange={e=>setNotes(e.target.value)}
                placeholder="Optional notes for this scan…" rows={2}
                className="input-field" style={{ resize:"none" }} />

              <div style={{ display:"flex", gap:"0.625rem" }}>
                <button onClick={reset} className="btn-secondary" style={{ padding:"0.75rem 1rem" }}>
                  <RotateCcw size={14} /> Reset
                </button>
                <button onClick={analyze} disabled={loading || !canAnalyze} className="btn-primary"
                  style={{ flex:1, padding:"0.75rem" }}>
                  {loading ? (
                    <><span style={{ width:"16px",height:"16px",border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"white",borderRadius:"50%",animation:"spin 0.8s linear infinite",display:"inline-block" }} /> Analyzing…</>
                  ) : (
                    <><Zap size={15} /> {isDual ? "Analyze (Dual)" : "Analyze"}</>
                  )}
                </button>
              </div>
            </div>

            {/* Tips */}
            <div className="card" style={{ padding:"1rem", height:"fit-content" }}>
              <p style={{ fontFamily:"'Sora'", fontWeight:700, fontSize:"0.85rem", color:"var(--text-primary)", marginBottom:"0.75rem" }}>
                📸 Front View Tips
              </p>
              <div style={{ display:"flex", flexDirection:"column", gap:"0.4rem", marginBottom:"1rem" }}>
                {TIPS_FRONT.map((t,i) => (
                  <div key={i} style={{ display:"flex", alignItems:"flex-start", gap:"0.4rem", fontSize:"0.75rem", color:"var(--text-secondary)" }}>
                    <CheckCircle size={12} style={{ color:"var(--success)", flexShrink:0, marginTop:"1px" }} />
                    {t}
                  </div>
                ))}
              </div>
              <p style={{ fontFamily:"'Sora'", fontWeight:700, fontSize:"0.85rem", color:"var(--text-primary)", marginBottom:"0.75rem" }}>
                🔄 Side View Tips
              </p>
              <div style={{ display:"flex", flexDirection:"column", gap:"0.4rem", marginBottom:"0.875rem" }}>
                {TIPS_SIDE.map((t,i) => (
                  <div key={i} style={{ display:"flex", alignItems:"flex-start", gap:"0.4rem", fontSize:"0.75rem", color:"var(--text-secondary)" }}>
                    <CheckCircle size={12} style={{ color:"var(--accent-500)", flexShrink:0, marginTop:"1px" }} />
                    {t}
                  </div>
                ))}
              </div>
              <div style={{ padding:"0.625rem", borderRadius:"9px", background:"#fef9c3", border:"1.5px solid #fde68a" }}>
                <div style={{ display:"flex", gap:"0.4rem" }}>
                  <AlertCircle size={13} style={{ color:"#a16207", flexShrink:0, marginTop:"1px" }} />
                  <p style={{ fontSize:"0.68rem", color:"#a16207", lineHeight:1.5, margin:0 }}>
                    Max 16 MB per photo. Head to thigh minimum.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <style>{`
            @media(min-width:680px){ .scan-outer-grid{ grid-template-columns: 1fr 240px !important; } }
            @keyframes spin{ to{ transform: rotate(360deg); } }
          `}</style>
        </div>

      ) : (
        /* ── RESULTS ── */
        <div className="animate-slide-up" style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:"0.75rem" }}>
            <div>
              <h2 className="section-title">Scan Results</h2>
              <p style={{ fontSize:"0.8rem", color:"var(--text-muted)", marginTop:"0.2rem" }}>
                {isDual ? "Dual-photo analysis (front + side)" : "Single-photo analysis (front view)"}
              </p>
            </div>
            <div style={{ display:"flex", gap:"0.625rem" }}>
              <button onClick={reset} className="btn-secondary">New Scan</button>
              <button onClick={() => navigate(`/scan/${result.scan._id}`)} className="btn-primary">Full Report</button>
            </div>
          </div>

          {/* Score + photos — always side by side */}
          <div className="card" style={{ display:"grid", gridTemplateColumns:"auto 1fr", gap:"1rem", alignItems:"center" }}>
            {/* Score ring */}
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:"0.5rem", flexShrink:0 }}>
              <ScoreRing score={result.scan.postureScore} size={140} label="Overall Score" />
              <p style={{ textAlign:"center", fontSize:"0.72rem", color:"var(--text-secondary)", lineHeight:1.5, maxWidth:"160px" }}>
                {result.scan.postureScore >= 80 ? "Excellent posture! Maintain your habits." :
                 result.scan.postureScore >= 60 ? "Minor issues detected. Exercises can help." :
                 result.scan.postureScore >= 40 ? "Moderate concerns. Consider therapy." :
                 "Significant issues. Please see a specialist."}
              </p>
            </div>

            {/* Photo previews beside score */}
            <div style={{ display:"grid", gridTemplateColumns: sidePreview ? "1fr 1fr" : "1fr", gap:"0.5rem" }}>
              {frontPreview && (
                <div style={{ borderRadius:"10px", overflow:"hidden", border:"1.5px solid var(--border-light)", boxShadow:"var(--shadow-sm)" }}>
                  <div style={{ padding:"3px 8px", background:"var(--primary-50)", borderBottom:"1px solid var(--primary-100)", fontSize:"0.6rem", fontWeight:700, color:"var(--primary-600)", textTransform:"uppercase" }}>Front</div>
                  <img src={frontPreview} alt="Front" style={{ width:"100%", height:"150px", objectFit:"contain", display:"block", background:"#f1f5f9" }} />
                </div>
              )}
              {sidePreview && (
                <div style={{ borderRadius:"10px", overflow:"hidden", border:"1.5px solid var(--border-light)", boxShadow:"var(--shadow-sm)" }}>
                  <div style={{ padding:"3px 8px", background:"#f0fdfa", borderBottom:"1px solid #a7f3d0", fontSize:"0.6rem", fontWeight:700, color:"var(--accent-600)", textTransform:"uppercase" }}>Side</div>
                  <img src={sidePreview} alt="Side" style={{ width:"100%", height:"150px", objectFit:"contain", display:"block", background:"#f1f5f9" }} />
                </div>
              )}
              {!frontPreview && !sidePreview && (
                <div style={{ height:"150px", borderRadius:"10px", background:"var(--surface-elevated)", border:"1.5px dashed var(--border-medium)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <p style={{ fontSize:"0.72rem", color:"var(--text-muted)" }}>No photo available</p>
                </div>
              )}
            </div>
          </div>

          {/* Metrics */}
          <div className="grid-responsive-4">
            {metrics.map(m => <MetricCard key={m.label} {...m} />)}
          </div>

          {/* CTA */}
          {result.scan.postureScore < 70 && (
            <div className="card" style={{ borderColor:"var(--primary-200)", background:"var(--primary-50)", display:"flex", alignItems:"center", gap:"1rem", flexWrap:"wrap" }}>
              <div style={{ width:"40px", height:"40px", borderRadius:"11px", background:"var(--primary-100)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <Activity size={18} color="var(--primary-600)" />
              </div>
              <div style={{ flex:1, minWidth:"180px" }}>
                <h3 style={{ fontFamily:"'Sora'", fontWeight:700, color:"var(--text-primary)", fontSize:"0.9rem", margin:0 }}>Consult a Specialist</h3>
                <p style={{ fontSize:"0.775rem", color:"var(--text-secondary)", margin:0 }}>Professional guidance can significantly improve your posture.</p>
              </div>
              <button onClick={() => navigate("/doctors")} className="btn-primary" style={{ flexShrink:0 }}>Find Doctors</button>
            </div>
          )}

          
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { History, Trash2, Eye, ScanLine } from "lucide-react";
import toast from "react-hot-toast";
import { scanAPI } from "../api";
import ScoreRing from "../components/common/ScoreRing";
import EmptyState from "../components/common/EmptyState";
import Spinner from "../components/common/Spinner";

const BADGE = { normal:"badge-normal", mild:"badge-mild", moderate:"badge-moderate", severe:"badge-severe" };

export default function ScanHistoryPage() {
  const [scans, setScans]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [page, setPage]             = useState(1);
  const [pagination, setPagination] = useState(null);

  const fetchScans = async (p=1) => {
    setLoading(true);
    try {
      const { data } = await scanAPI.getAll({ page:p, limit:9 });
      setScans(data.data.scans);
      setPagination(data.data.pagination);
    } catch { toast.error("Failed to load scans."); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchScans(page); }, [page]);

  const handleDelete = async (id) => {
    if (!confirm("Delete this scan permanently?")) return;
    try {
      await scanAPI.delete(id);
      toast.success("Scan deleted.");
      fetchScans(page);
    } catch { toast.error("Failed to delete."); }
  };

  if (loading) return <div style={{ display:"flex", height:"200px", alignItems:"center", justifyContent:"center" }}><Spinner size={32} /></div>;

  return (
    <div className="page-fade" style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:"0.75rem" }}>
        <div>
          <h2 className="section-title">Scan History</h2>
          <p style={{ fontSize:"0.825rem", color:"var(--text-muted)", marginTop:"0.25rem" }}>
            {pagination?.total ?? 0} total scan{pagination?.total !== 1 ? "s" : ""}
          </p>
        </div>
        <Link to="/scan" className="btn-primary"><ScanLine size={15} /> New Scan</Link>
      </div>

      {scans.length === 0 ? (
        <EmptyState icon={History} title="No scans yet"
          description="Upload your first photo to start tracking your posture."
          action={<Link to="/scan" className="btn-primary">Start Scanning</Link>} />
      ) : (
        <>
          <div className="grid-responsive-3">
            {scans.map((scan, i) => (
              <div key={scan._id} className={`card card-3d animate-slide-up stagger-${Math.min(i+1,4)}`} style={{ display:"flex", flexDirection:"column", gap:"0.625rem" }}>
                {/* Header */}
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                  <div>
                    <p style={{ fontFamily:"'Sora'", fontWeight:700, fontSize:"0.875rem", color:"var(--text-primary)" }}>
                      {format(new Date(scan.createdAt), "MMM d, yyyy")}
                    </p>
                    <p style={{ fontSize:"0.7rem", color:"var(--text-muted)" }}>
                      {format(new Date(scan.createdAt), "h:mm a")}
                    </p>
                  </div>
                  <span className={BADGE[scan.classification?.severity] || "badge"}>
                    {scan.classification?.label}
                  </span>
                </div>

                {/* Score */}
                <div style={{ display:"flex", justifyContent:"center", padding:"0.1rem 0" }}>
                  <ScoreRing score={scan.postureScore} size={95} label="Score" />
                </div>

                {/* Quick metrics */}
                <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:"0.4rem" }}>
                  {[
                    ["Head",     `${scan.headTilt?.toFixed(1)}°`],
                    ["Shoulder", `${scan.shoulderDiff?.toFixed(1)} cm`],
                    ["Hip",      `${scan.hipTilt?.toFixed(1)}°`],
                    ["Symmetry", `${scan.symmetryScore?.toFixed(1)}%`],
                  ].map(([k,v]) => (
                    <div key={k} style={{ borderRadius:"8px", background:"var(--surface-elevated)", border:"1px solid var(--border-light)", padding:"0.5rem 0.625rem", textAlign:"center" }}>
                      <p style={{ fontSize:"0.6rem", color:"var(--text-muted)", marginBottom:"2px", textTransform:"uppercase", letterSpacing:"0.04em" }}>{k}</p>
                      <p style={{ fontFamily:"'Sora'", fontWeight:700, fontSize:"0.8rem", color:"var(--text-primary)" }}>{v ?? "–"}</p>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div style={{ display:"flex", gap:"0.5rem", borderTop:"1.5px solid var(--border-light)", paddingTop:"0.875rem" }}>
                  <Link to={`/scan/${scan._id}`} className="btn-secondary" style={{ flex:1, fontSize:"0.78rem", padding:"0.5rem" }}>
                    <Eye size={13} /> View
                  </Link>
                  <button onClick={() => handleDelete(scan._id)} style={{
                    padding:"0.5rem 0.75rem", borderRadius:"10px", border:"1.5px solid #fecaca",
                    background:"#fee2e2", color:"#dc2626", cursor:"pointer", display:"flex", alignItems:"center",
                    transition:"all 0.15s",
                  }}
                  onMouseEnter={e=>e.currentTarget.style.background="#fecaca"}
                  onMouseLeave={e=>e.currentTarget.style.background="#fee2e2"}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {pagination && pagination.pages > 1 && (
            <div style={{ display:"flex", justifyContent:"center", gap:"0.5rem" }}>
              {Array.from({ length:pagination.pages }, (_,i)=>i+1).map(p => (
                <button key={p} onClick={()=>setPage(p)} style={{
                  width:"36px", height:"36px", borderRadius:"9px", fontSize:"0.825rem", fontWeight:700, cursor:"pointer",
                  background: p===page ? "var(--primary-600)" : "white",
                  color:       p===page ? "white"              : "var(--text-secondary)",
                  border:     `1.5px solid ${p===page ? "var(--primary-600)" : "var(--border-medium)"}`,
                  boxShadow:   p===page ? "var(--shadow-primary)" : "var(--shadow-xs)",
                  transition:"all 0.15s",
                }}>
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ScanLine, TrendingUp, Award, BarChart2,
  ChevronRight, CalendarCheck, Activity, Zap,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";
import { format } from "date-fns";
import { scanAPI, appointmentAPI } from "../api";
import { useAuth } from "../contexts/AuthContext";
import ScoreRing from "../components/common/ScoreRing";
import Spinner   from "../components/common/Spinner";

const BADGE = {
  normal:"badge-normal", mild:"badge-mild",
  moderate:"badge-moderate", severe:"badge-severe",
};

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"white", border:"1.5px solid var(--border-light)", borderRadius:"10px", padding:"0.625rem 0.875rem", boxShadow:"var(--shadow-md)" }}>
      <p style={{ fontSize:"0.7rem", color:"var(--text-muted)", marginBottom:"2px" }}>{label}</p>
      <p style={{ fontFamily:"'Sora'", fontWeight:700, color:"var(--primary-600)", fontSize:"1rem" }}>{payload[0].value}</p>
    </div>
  );
};

export default function DashboardPage() {
  const { user }  = useAuth();
  const [stats,  setStats]  = useState(null);
  const [scans,  setScans]  = useState([]);
  const [appts,  setAppts]  = useState([]);
  const [loading,setLoading]= useState(true);

  useEffect(() => {
    Promise.all([
      scanAPI.getStats(),
      scanAPI.getAll({ limit:5 }),
      appointmentAPI.getAll(),
    ])
      .then(([s, sc, a]) => {
        setStats(s.data.data.stats);
        setScans(sc.data.data.scans);
        setAppts(a.data.data.appointments.slice(0,3));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display:"flex", height:"50vh", alignItems:"center", justifyContent:"center" }}>
      <Spinner size={32} />
    </div>
  );

  const trend = stats?.trend?.map(t => ({
    date:  format(new Date(t.date), "MMM d"),
    score: t.score,
  })) ?? [];

  return (
    <div className="page-fade" style={{ display:"flex", flexDirection:"column", gap:"1rem", maxWidth:"1100px" }}>

      {/* ── Welcome banner ── */}
      <div style={{
        padding:"1.25rem 1.5rem", borderRadius:"16px",
        background:"linear-gradient(135deg,var(--primary-700) 0%,var(--primary-500) 100%)",
        boxShadow:"var(--shadow-primary)",
        display:"flex", alignItems:"center", justifyContent:"space-between",
        flexWrap:"wrap", gap:"0.875rem",
      }}>
        <div>
          <h2 style={{ fontFamily:"'Sora'", fontSize:"clamp(1rem,3vw,1.25rem)", fontWeight:800, color:"white", letterSpacing:"-0.01em" }}>
            Welcome back, {user?.name?.split(" ")[0]} 👋
          </h2>
          <p style={{ fontSize:"0.8rem", color:"rgba(255,255,255,0.72)", marginTop:"0.2rem" }}>
            {stats
              ? `${stats.totalScans} scan${stats.totalScans!==1?"s":""} — keep tracking!`
              : "Start your first posture scan today."}
          </p>
        </div>
        <Link to="/scan" style={{
          display:"inline-flex", alignItems:"center", gap:"0.5rem",
          padding:"0.55rem 1.125rem",
          background:"white", borderRadius:"10px",
          fontWeight:700, fontSize:"0.85rem", color:"var(--primary-600)",
          textDecoration:"none", boxShadow:"var(--shadow-md)", flexShrink:0,
        }}>
          <Zap size={14} /> New Scan
        </Link>
      </div>

      {stats ? (
        <>
          {/* ── Stat cards ── */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:"0.75rem" }} className="stats-grid">
            {[
              { label:"Total Scans", value:stats.totalScans, icon:BarChart2,  color:"var(--primary-500)" },
              { label:"Avg Score",   value:stats.avgScore,   icon:TrendingUp, color:"#8b5cf6" },
              { label:"Best Score",  value:stats.bestScore,  icon:Award,      color:"#f59e0b" },
              { label:"Last Score",  value:stats.lastScore,  icon:Activity,   color:"var(--accent-500)" },
            ].map(({ label, value, icon:Icon, color }, i) => (
              <div key={label} className={`stat-card animate-slide-up stagger-${i+1}`}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"0.75rem" }}>
                  <span style={{ fontSize:"0.7rem", color:"var(--text-muted)", fontWeight:600 }}>{label}</span>
                  <div style={{ width:"28px", height:"28px", borderRadius:"8px", background:`${color}18`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                    <Icon size={13} style={{ color }} />
                  </div>
                </div>
                <div style={{ fontFamily:"'Sora'", fontSize:"clamp(1.6rem,4vw,2.1rem)", fontWeight:800, color:"var(--text-primary)", lineHeight:1 }}>
                  {value ?? 0}
                </div>
              </div>
            ))}
          </div>

          {/* ── Chart + Ring ── */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr", gap:"0.875rem" }} className="chart-grid">
            {/* Trend chart */}
            <div className="card">
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1.125rem" }}>
                <div>
                  <h3 style={{ fontFamily:"'Sora'", fontWeight:700, color:"var(--text-primary)", fontSize:"0.9rem" }}>Score Trend</h3>
                  <p style={{ fontSize:"0.7rem", color:"var(--text-muted)" }}>{trend.length} recent scans</p>
                </div>
              </div>
              {trend.length > 1 ? (
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={trend} margin={{ top:4, right:4, left:-20, bottom:0 }}>
                    <defs>
                      <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="var(--primary-500)" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="var(--primary-500)" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="var(--border-light)" strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fill:"var(--text-muted)", fontSize:10 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0,100]} tick={{ fill:"var(--text-muted)", fontSize:10 }} axisLine={false} tickLine={false} width={24} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area type="monotone" dataKey="score" stroke="var(--primary-500)" strokeWidth={2.5} fill="url(#tg)"
                      dot={{ fill:"var(--primary-500)", r:3, strokeWidth:0 }}
                      activeDot={{ r:5 }} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height:"160px", display:"flex", alignItems:"center", justifyContent:"center", color:"var(--text-muted)", fontSize:"0.825rem" }}>
                  Scan more to see your trend.
                </div>
              )}
            </div>

            {/* Score ring */}
            <div className="card" style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:"1rem" }}>
              <ScoreRing score={stats.lastScore} size={130} label="Latest Score" />
              <div style={{ width:"100%", display:"flex", flexDirection:"column", gap:"0.45rem" }}>
                {Object.entries(stats.distribution).map(([key, val]) => {
                  const c = { normal:"#10b981", mild:"#f59e0b", moderate:"#f97316", severe:"#ef4444" };
                  const pct = stats.totalScans ? (val/stats.totalScans)*100 : 0;
                  return (
                    <div key={key} style={{ display:"flex", alignItems:"center", gap:"0.5rem" }}>
                      <span style={{ fontSize:"0.65rem", color:"var(--text-muted)", width:"50px", textTransform:"capitalize" }}>{key}</span>
                      <div style={{ flex:1, height:"5px", borderRadius:"999px", background:"var(--border-light)", overflow:"hidden" }}>
                        <div style={{ height:"100%", borderRadius:"999px", background:c[key], width:`${pct}%`, transition:"width 1s" }} />
                      </div>
                      <span style={{ fontSize:"0.65rem", color:"var(--text-muted)", width:"16px", textAlign:"right" }}>{val}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Empty state */
        <div className="card" style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:"1rem", padding:"3rem 2rem", textAlign:"center" }}>
          <div style={{ width:"60px", height:"60px", borderRadius:"16px", background:"var(--primary-50)", border:"1.5px solid var(--primary-200)", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <ScanLine size={26} color="var(--primary-500)" />
          </div>
          <h3 style={{ fontFamily:"'Sora'", fontWeight:700, color:"var(--text-primary)" }}>No scans yet</h3>
          <p style={{ fontSize:"0.825rem", color:"var(--text-muted)", maxWidth:"240px" }}>Upload your first photo to get an AI posture analysis.</p>
          <Link to="/scan" className="btn-primary">Get Started</Link>
        </div>
      )}

      {/* ── Recent scans + Appointments ── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr", gap:"0.875rem" }} className="bottom-grid">

        {/* Recent Scans */}
        <div className="card">
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"0.875rem" }}>
            <h3 style={{ fontFamily:"'Sora'", fontWeight:700, color:"var(--text-primary)", fontSize:"0.9rem" }}>Recent Scans</h3>
            <Link to="/scan/history" style={{ display:"flex", alignItems:"center", gap:"0.2rem", fontSize:"0.75rem", color:"var(--primary-600)", textDecoration:"none", fontWeight:600 }}>
              All <ChevronRight size={13} />
            </Link>
          </div>
          {scans.length ? (
            <div style={{ display:"flex", flexDirection:"column", gap:"0.5rem" }}>
              {scans.map(scan => (
                <Link key={scan._id} to={`/scan/${scan._id}`}
                  style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0.625rem 0.75rem", borderRadius:"10px", background:"var(--surface-elevated)", border:"1.5px solid var(--border-light)", textDecoration:"none", transition:"all 0.15s" }}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor="var(--primary-300)";e.currentTarget.style.background="var(--primary-50)"}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor="var(--border-light)";e.currentTarget.style.background="var(--surface-elevated)"}}>
                  <div style={{ display:"flex", alignItems:"center", gap:"0.625rem" }}>
                    <div style={{ width:"36px", height:"36px", borderRadius:"9px", background:"var(--primary-100)", border:"1.5px solid var(--primary-200)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      <span style={{ fontFamily:"'Sora'", fontWeight:800, fontSize:"0.78rem", color:"var(--primary-600)" }}>{Math.round(scan.postureScore)}</span>
                    </div>
                    <div>
                      <p style={{ fontSize:"0.78rem", fontWeight:600, color:"var(--text-primary)" }}>{format(new Date(scan.createdAt),"MMM d, yyyy")}</p>
                      <p style={{ fontSize:"0.68rem", color:"var(--text-muted)" }}>{format(new Date(scan.createdAt),"h:mm a")}</p>
                    </div>
                  </div>
                  <span className={BADGE[scan.classification?.severity]||"badge"}>{scan.classification?.label}</span>
                </Link>
              ))}
            </div>
          ) : (
            <p style={{ textAlign:"center", fontSize:"0.825rem", color:"var(--text-muted)", padding:"1.5rem 0" }}>No scans yet.</p>
          )}
        </div>

        {/* Appointments */}
        <div className="card">
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"0.875rem" }}>
            <h3 style={{ fontFamily:"'Sora'", fontWeight:700, color:"var(--text-primary)", fontSize:"0.9rem" }}>Appointments</h3>
            <Link to="/appointments" style={{ display:"flex", alignItems:"center", gap:"0.2rem", fontSize:"0.75rem", color:"var(--primary-600)", textDecoration:"none", fontWeight:600 }}>
              All <ChevronRight size={13} />
            </Link>
          </div>
          {appts.length ? (
            <div style={{ display:"flex", flexDirection:"column", gap:"0.5rem" }}>
              {appts.map(appt => (
                <div key={appt._id} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0.625rem 0.75rem", borderRadius:"10px", background:"var(--surface-elevated)", border:"1.5px solid var(--border-light)" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:"0.625rem", minWidth:0 }}>
                    <div style={{ width:"36px", height:"36px", borderRadius:"9px", background:"#ede9fe", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <CalendarCheck size={15} color="#7c3aed" />
                    </div>
                    <div style={{ minWidth:0 }}>
                      <p style={{ fontSize:"0.78rem", fontWeight:600, color:"var(--text-primary)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{appt.doctor?.nameEn}</p>
                      <p style={{ fontSize:"0.68rem", color:"var(--text-muted)" }}>{format(new Date(appt.date),"MMM d")} · {appt.time}</p>
                    </div>
                  </div>
                  <span className={`badge ${appt.status==="confirmed"?"badge-normal":appt.status==="cancelled"?"badge-severe":"badge-mild"}`}>{appt.status}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:"0.75rem", padding:"1.5rem 0" }}>
              <p style={{ fontSize:"0.825rem", color:"var(--text-muted)" }}>No appointments yet.</p>
              <Link to="/doctors" className="btn-secondary" style={{ fontSize:"0.78rem", padding:"0.45rem 0.875rem" }}>Find a Doctor</Link>
            </div>
          )}
        </div>
      </div>

      {/* Responsive CSS */}
      <style>{`
        @media(min-width:640px) {
          .stats-grid { grid-template-columns: repeat(4,1fr) !important; }
          .chart-grid  { grid-template-columns: 1fr 260px !important; }
          .bottom-grid { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </div>
  );
}

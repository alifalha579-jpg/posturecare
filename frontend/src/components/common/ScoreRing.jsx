export default function ScoreRing({ score = 0, size = 140, strokeWidth = 11, label = "Posture Score" }) {
  const r       = (size - strokeWidth) / 2;
  const circ    = 2 * Math.PI * r;
  const clamped = Math.round(Math.max(0, Math.min(100, score)));
  const offset  = circ - (clamped / 100) * circ;

  const color =
    clamped >= 80 ? "#10b981" :
    clamped >= 60 ? "#f59e0b" :
    clamped >= 40 ? "#f97316" : "#ef4444";

  const bgColor =
    clamped >= 80 ? "#dcfce7" :
    clamped >= 60 ? "#fef9c3" :
    clamped >= 40 ? "#ffedd5" : "#fee2e2";

  const severity =
    clamped >= 80 ? "Normal" :
    clamped >= 60 ? "Mild"   :
    clamped >= 40 ? "Moderate" : "Severe";

  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:"0.75rem" }}>
      <div style={{ position:"relative", width:size, height:size }}>
        {/* 3D shadow base */}
        <div style={{
          position:"absolute", inset:"4px", borderRadius:"50%",
          background:`radial-gradient(circle at 35% 35%, white, ${bgColor})`,
          boxShadow:`inset 0 4px 12px rgba(0,0,0,0.08), 0 4px 16px ${color}30`,
        }} />
        <svg width={size} height={size} style={{ transform:"rotate(-90deg)", position:"relative", zIndex:1 }}>
          <circle cx={size/2} cy={size/2} r={r} fill="none"
            stroke={bgColor} strokeWidth={strokeWidth} />
          <circle cx={size/2} cy={size/2} r={r} fill="none"
            stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"
            strokeDasharray={circ} strokeDashoffset={offset}
            style={{ transition:"stroke-dashoffset 1.3s cubic-bezier(0.4,0,0.2,1)", filter:`drop-shadow(0 0 6px ${color}88)` }} />
        </svg>
        {/* Score text */}
        <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", zIndex:2 }}>
          <span style={{ fontFamily:"'Sora'", fontSize:size>120?"2.1rem":"1.5rem", fontWeight:800, color:"var(--text-primary)", lineHeight:1 }}>
            {clamped}
          </span>
          <span style={{ fontSize:"0.62rem", color:"var(--text-muted)", marginTop:"2px" }}>/ 100</span>
        </div>
      </div>
      <div style={{ textAlign:"center" }}>
        <span style={{
          display:"inline-block", padding:"0.25rem 0.75rem", borderRadius:"999px",
          fontSize:"0.78rem", fontWeight:700,
          background:bgColor, color, border:`1px solid ${color}44`,
        }}>
          {severity}
        </span>
        <p style={{ fontSize:"0.7rem", color:"var(--text-muted)", marginTop:"0.25rem" }}>{label}</p>
      </div>
    </div>
  );
}

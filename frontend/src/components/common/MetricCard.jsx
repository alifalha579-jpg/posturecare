export default function MetricCard({ label, value, unit, icon:Icon, normal, description, color="#6366f1" }) {
  const lightBg = color==="var(--primary-500)"||color==="#6366f1" ? "var(--primary-50)" : `${color}12`;
  return (
    <div className="stat-card" style={{ display:"flex", flexDirection:"column", gap:"0.75rem" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <span style={{ fontSize:"0.72rem", color:"var(--text-muted)", fontWeight:600 }}>{label}</span>
        {Icon && (
          <div style={{ width:"30px", height:"30px", borderRadius:"8px", background:lightBg, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"var(--shadow-xs)" }}>
            <Icon size={14} style={{ color }} />
          </div>
        )}
      </div>
      <div style={{ display:"flex", alignItems:"baseline", gap:"0.35rem" }}>
        <span style={{ fontFamily:"'Sora'", fontSize:"2rem", fontWeight:800, color:"var(--text-primary)", lineHeight:1 }}>{value ?? "–"}</span>
        {unit && <span style={{ fontSize:"0.8rem", color:"var(--text-muted)", fontWeight:500 }}>{unit}</span>}
      </div>
      {normal && (
        <div style={{ fontSize:"0.65rem", color:"var(--text-muted)", padding:"0.3rem 0.6rem", background:"var(--surface-elevated)", borderRadius:"6px", display:"inline-block", width:"fit-content" }}>
          Normal: {normal}
        </div>
      )}
      {description && (
        <p style={{ fontSize:"0.7rem", color:"var(--text-muted)", lineHeight:1.55, borderTop:"1px solid var(--border-light)", paddingTop:"0.625rem" }}>
          {description}
        </p>
      )}
    </div>
  );
}

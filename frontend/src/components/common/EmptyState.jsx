export default function EmptyState({ icon:Icon, title, description, action }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"3.5rem 2rem", textAlign:"center", border:"2px dashed var(--border-medium)", borderRadius:"16px", background:"var(--surface-base)" }}>
      {Icon && (
        <div style={{ width:"56px", height:"56px", borderRadius:"14px", marginBottom:"1.25rem", background:"var(--primary-50)", border:"1.5px solid var(--primary-200)", display:"flex", alignItems:"center", justifyContent:"center", color:"var(--primary-400)", boxShadow:"var(--shadow-xs)" }}>
          <Icon size={24} />
        </div>
      )}
      <h3 style={{ fontFamily:"'Sora'", fontWeight:700, fontSize:"1rem", color:"var(--text-primary)", marginBottom:"0.375rem" }}>{title}</h3>
      {description && <p style={{ fontSize:"0.8rem", color:"var(--text-muted)", maxWidth:"260px", lineHeight:1.6, marginBottom:"1.25rem" }}>{description}</p>}
      {action}
    </div>
  );
}

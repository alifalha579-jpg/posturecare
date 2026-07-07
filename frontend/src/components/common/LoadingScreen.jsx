import { Activity } from "lucide-react";
export default function LoadingScreen() {
  return (
    <div style={{ display:"flex", height:"100vh", alignItems:"center", justifyContent:"center", background:"var(--surface-bg)" }}>
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:"1.25rem" }}>
        <div style={{ width:"56px", height:"56px", borderRadius:"16px", background:"linear-gradient(135deg,var(--primary-600),var(--primary-400))", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"var(--shadow-primary)", animation:"pcPulse 2s ease-in-out infinite" }}>
          <Activity size={26} color="white" />
        </div>
        <div style={{ display:"flex", gap:"6px" }}>
          {[0,1,2].map(i => (
            <span key={i} style={{ width:"8px", height:"8px", borderRadius:"50%", background:"var(--primary-500)", display:"block", animation:"pcBounce 1.2s ease-in-out infinite", animationDelay:`${i*0.2}s` }} />
          ))}
        </div>
        <style>{`@keyframes pcBounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-10px)}} @keyframes pcPulse{0%,100%{box-shadow:var(--shadow-primary)}50%{box-shadow:0 12px 36px rgba(99,102,241,0.5)}}`}</style>
      </div>
    </div>
  );
}

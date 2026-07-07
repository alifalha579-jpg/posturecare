import { useLocation, useNavigate } from "react-router-dom";
import { Bell, Menu, ArrowLeft } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

const TITLES = {
  "/dashboard":    { title:"Dashboard",    sub:"Your posture overview" },
  "/scan":         { title:"New Scan",     sub:"AI-powered analysis" },
  "/scan/history": { title:"Scan History", sub:"All your scans" },
  "/doctors":      { title:"Find Doctors", sub:"Specialist consultations" },
  "/appointments": { title:"Appointments", sub:"Manage your schedule" },
  "/profile":      { title:"Profile",      sub:"Account settings" },
};

export default function TopBar({ onMenuClick }) {
  const { pathname } = useLocation();
  const navigate     = useNavigate();
  const { user }     = useAuth();
  const info         = TITLES[pathname] || { title:"PostureCare", sub:"" };
  const isDetail     = pathname.startsWith("/scan/") && pathname !== "/scan/history";
  const initials     = user?.name?.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase() || "U";

  return (
    <header style={{
      height:           "56px",
      display:          "flex",
      alignItems:       "center",
      justifyContent:   "space-between",
      padding:          "0 1rem",
      background:       "rgba(255,255,255,0.96)",
      backdropFilter:   "blur(20px)",
      WebkitBackdropFilter:"blur(20px)",
      borderBottom:     "1.5px solid var(--border-light)",
      boxShadow:        "var(--shadow-xs)",
      position:         "sticky",
      top:              0,
      zIndex:           30,
      flexShrink:       0,
      gap:              "0.75rem",
    }}>

      {/* Left side */}
      <div style={{ display:"flex", alignItems:"center", gap:"0.625rem", minWidth:0, flex:1 }}>
        {isDetail ? (
          <button onClick={() => navigate(-1)} style={{ background:"var(--surface-elevated)", border:"1.5px solid var(--border-light)", borderRadius:"9px", width:"32px", height:"32px", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"var(--text-secondary)", flexShrink:0, boxShadow:"var(--shadow-xs)" }}>
            <ArrowLeft size={16} />
          </button>
        ) : (
          <button
            onClick={onMenuClick}
            aria-label="Open menu"
            style={{ background:"var(--surface-elevated)", border:"1.5px solid var(--border-light)", borderRadius:"9px", width:"32px", height:"32px", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"var(--text-secondary)", flexShrink:0, boxShadow:"var(--shadow-xs)" }}>
            <Menu size={17} />
          </button>
        )}

        <div style={{ minWidth:0 }}>
          <h1 style={{ fontFamily:"'Sora'", fontWeight:700, fontSize:"1rem", color:"var(--text-primary)", lineHeight:1.25, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
            {info.title}
          </h1>
          <p style={{ fontSize:"0.65rem", color:"var(--text-muted)", lineHeight:1, display:"none" }} id="topbar-sub">{info.sub}</p>
        </div>
      </div>

      {/* Right side */}
      <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", flexShrink:0 }}>
        <button style={{
          position:"relative", width:"34px", height:"34px",
          background:"var(--surface-elevated)", border:"1.5px solid var(--border-light)",
          borderRadius:"9px", cursor:"pointer", color:"var(--text-muted)",
          display:"flex", alignItems:"center", justifyContent:"center",
          boxShadow:"var(--shadow-xs)",
        }}>
          <Bell size={16} />
          <span style={{ position:"absolute", top:"7px", right:"7px", width:"6px", height:"6px", borderRadius:"50%", background:"var(--primary-500)", border:"1.5px solid white" }} />
        </button>

        <div style={{
          width:"34px", height:"34px", borderRadius:"9px", flexShrink:0,
          background:"linear-gradient(135deg,var(--primary-600),var(--primary-400))",
          display:"flex", alignItems:"center", justifyContent:"center",
          fontFamily:"'Sora'", fontWeight:700, fontSize:"0.75rem", color:"white",
          border:"2px solid white", boxShadow:"var(--shadow-primary)", cursor:"pointer",
        }}>
          {initials}
        </div>
      </div>

      <style>{`@media(min-width:640px){#topbar-sub{display:block!important}}`}</style>
    </header>
  );
}

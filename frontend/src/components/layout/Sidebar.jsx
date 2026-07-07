import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, ScanLine, History, Users,
  CalendarCheck, User, LogOut, Activity,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import toast from "react-hot-toast";

const NAV = [
  { to:"/dashboard",    icon:LayoutDashboard, label:"Dashboard",   group:"Main" },
  { to:"/scan",         icon:ScanLine,         label:"New Scan",    group:"Main" },
  { to:"/scan/history", icon:History,          label:"Scan History",group:"Main" },
  { to:"/doctors",      icon:Users,            label:"Doctors",     group:"Care" },
  { to:"/appointments", icon:CalendarCheck,    label:"Appointments",group:"Care" },
  { to:"/profile",      icon:User,             label:"Profile",     group:"Account" },
];

export default function Sidebar({ onClose }) {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const { pathname }     = useLocation();

  const handleLogout = () => {
    logout();
    toast.success("Logged out");
    navigate("/login");
    onClose?.();
  };

  const initials = user?.name?.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase() || "U";

  return (
    <aside style={{
      width:          "240px",
      height:         "100%",
      display:        "flex",
      flexDirection:  "column",
      background:     "white",
      borderRight:    "1.5px solid var(--border-light)",
      boxShadow:      "var(--shadow-md)",
      overflow:       "hidden",
    }}>
      {/* Logo */}
      <div style={{ padding:"1.125rem 1rem", borderBottom:"1.5px solid var(--border-light)", display:"flex", alignItems:"center", gap:"0.625rem" }}>
        <div style={{ width:"34px", height:"34px", borderRadius:"9px", flexShrink:0, background:"linear-gradient(135deg,var(--primary-600),var(--primary-400))", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"var(--shadow-primary)" }}>
          <Activity size={16} color="white" />
        </div>
        <div>
          <div style={{ fontFamily:"'Sora'", fontWeight:700, fontSize:"0.925rem", color:"var(--text-primary)", lineHeight:1.2 }}>PostureCare</div>
          <div style={{ fontSize:"0.58rem", color:"var(--text-muted)", letterSpacing:"0.08em", textTransform:"uppercase" }}>AI Platform</div>
        </div>
      </div>

      {/* Nav groups */}
      <nav style={{ flex:1, padding:"0.625rem 0.625rem", overflowY:"auto" }}>
        {["Main","Care","Account"].map(group => (
          <div key={group} style={{ marginBottom:"0.375rem" }}>
            <div className="label-sm" style={{ padding:"0.5rem 0.625rem 0.3rem" }}>{group}</div>
            {NAV.filter(n=>n.group===group).map(({ to, icon:Icon, label }) => {
              const active = pathname === to || (to !== "/scan" && pathname.startsWith(to) && to !== "/");
              return (
                <NavLink key={to} to={to} onClick={onClose} style={{
                  display:"flex", alignItems:"center", gap:"0.625rem",
                  padding:"0.5rem 0.75rem", borderRadius:"9px", marginBottom:"1px",
                  fontSize:"0.855rem", fontWeight: active ? 600 : 500,
                  textDecoration:"none",
                  color:      active ? "var(--primary-600)" : "var(--text-secondary)",
                  background: active ? "var(--primary-50)"  : "transparent",
                  border:     `1.5px solid ${active ? "var(--primary-200)" : "transparent"}`,
                  boxShadow:  active ? "var(--shadow-xs)" : "none",
                  transition: "all 0.15s",
                }}>
                  <Icon size={15} />
                  {label}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div style={{ padding:"0.625rem", borderTop:"1.5px solid var(--border-light)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"0.625rem", padding:"0.625rem 0.75rem", borderRadius:"10px", background:"var(--surface-elevated)", border:"1px solid var(--border-light)" }}>
          <div style={{ width:"32px", height:"32px", borderRadius:"9px", flexShrink:0, background:"linear-gradient(135deg,var(--primary-600),var(--primary-400))", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Sora'", fontWeight:700, fontSize:"0.75rem", color:"white" }}>
            {initials}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:"0.78rem", fontWeight:600, color:"var(--text-primary)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user?.name}</div>
            <div style={{ fontSize:"0.65rem", color:"var(--text-muted)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user?.email}</div>
          </div>
          <button onClick={handleLogout} title="Logout" style={{ background:"none", border:"none", cursor:"pointer", padding:"0.3rem", borderRadius:"7px", color:"var(--text-muted)", display:"flex", transition:"color 0.15s" }}
            onMouseEnter={e=>e.currentTarget.style.color="#dc2626"}
            onMouseLeave={e=>e.currentTarget.style.color="var(--text-muted)"}>
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}

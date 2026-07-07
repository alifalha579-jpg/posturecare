/**
 * Mobile bottom navigation bar — only shown on small screens via AppLayout.
 * Replaces the sidebar for mobile users.
 */
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, ScanLine, History,
  Users, CalendarCheck,
} from "lucide-react";

const NAV = [
  { to:"/dashboard",    icon:LayoutDashboard, label:"Home"     },
  { to:"/scan",         icon:ScanLine,         label:"Scan"     },
  { to:"/scan/history", icon:History,           label:"History"  },
  { to:"/doctors",      icon:Users,             label:"Doctors"  },
  { to:"/appointments", icon:CalendarCheck,     label:"Appts"    },
];

export default function BottomNav() {
  return (
    <>
      <nav style={{
        position:"fixed", bottom:0, left:0, right:0, zIndex:45,
        height:"60px",
        display:"flex", alignItems:"stretch",
        background:"rgba(255,255,255,0.97)",
        backdropFilter:"blur(20px)",
        WebkitBackdropFilter:"blur(20px)",
        borderTop:"1.5px solid var(--border-light)",
        boxShadow:"0 -4px 20px rgba(15,23,67,0.08)",
        paddingBottom:"env(safe-area-inset-bottom)",
      }}>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              flex:1, display:"flex", flexDirection:"column",
              alignItems:"center", justifyContent:"center", gap:"3px",
              textDecoration:"none", fontSize:"0.6rem", fontWeight:600,
              color: isActive ? "var(--primary-600)" : "var(--text-muted)",
              background:"transparent", border:"none", cursor:"pointer",
              transition:"color 0.15s",
              position:"relative",
            })}
          >
            {({ isActive }) => (
              <>
                {/* Active pill indicator */}
                {isActive && (
                  <span style={{
                    position:"absolute", top:0, left:"50%",
                    transform:"translateX(-50%)",
                    width:"32px", height:"3px", borderRadius:"0 0 4px 4px",
                    background:"var(--primary-500)",
                  }} />
                )}
                <span style={{
                  display:"flex", alignItems:"center", justifyContent:"center",
                  width:"34px", height:"28px", borderRadius:"10px",
                  background: isActive ? "var(--primary-50)" : "transparent",
                  transition:"background 0.15s",
                }}>
                  <Icon size={18} />
                </span>
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  );
}

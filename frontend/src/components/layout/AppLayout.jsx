import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar    from "./Sidebar";
import TopBar     from "./TopBar";
import BottomNav  from "./BottomNav";

const MOBILE_BREAKPOINT = 768;

export default function AppLayout() {
  const [isMobile,    setIsMobile]    = useState(() => window.innerWidth < MOBILE_BREAKPOINT);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname }  = useLocation();

  // Track resize
  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < MOBILE_BREAKPOINT;
      setIsMobile(mobile);
      if (!mobile) setSidebarOpen(false);
    };
    window.addEventListener("resize", onResize, { passive:true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Close mobile sidebar on navigation
  useEffect(() => {
    if (isMobile) setSidebarOpen(false);
  }, [pathname]);

  return (
    <div style={{
      display:    "flex",
      height:     "100dvh",
      overflow:   "hidden",
      background: "var(--surface-bg)",
    }}>

      {/* Mobile backdrop */}
      {isMobile && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position:"fixed", inset:0, zIndex:40,
            background:"rgba(15,23,67,0.4)",
            backdropFilter:"blur(4px)",
            WebkitBackdropFilter:"blur(4px)",
          }}
        />
      )}

      {/* Sidebar */}
      <div style={{
        ...(isMobile ? {
          position:"fixed", top:0, left:0, zIndex:50,
          height:"100dvh",
          transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)",
          transition:"transform 0.28s cubic-bezier(0.16,1,0.3,1)",
        } : {
          position: "sticky",
          top: 0,
          height: "100dvh",
          flexShrink: 0,
        }),
      }}>
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main content */}
      <div style={{
        flex:           1,
        display:        "flex",
        flexDirection:  "column",
        overflow:       "hidden",
        minWidth:       0,
        minHeight:      0,
      }}>
        <TopBar onMenuClick={() => setSidebarOpen(s => !s)} />

        {/* Scrollable content */}
        <main style={{
          flex:                   1,
          overflowY:              "auto",
          overflowX:              "hidden",
          padding:                isMobile
            ? "1rem 0.875rem 5.5rem"   // bottom pad for bottom nav
            : "1.25rem 1.5rem 1.5rem",
          WebkitOverflowScrolling:"touch",
          minHeight:              0,
        }}>
          <Outlet />
        </main>
      </div>

      {/* Bottom nav — mobile only */}
      {isMobile && <BottomNav />}
    </div>
  );
}

import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div style={{
      minHeight:      "100dvh",
      background:     "var(--surface-bg)",
      padding:        "1.5rem",
      overflowY:      "auto",
      display:        "flex",
      alignItems:     "flex-start",
      justifyContent: "center",
    }}>
      <div style={{
        width:        "100%",
        maxWidth:     "420px",
        background:   "white",
        borderRadius: "20px",
        padding:      "clamp(1.5rem, 4vw, 2rem)",
        boxShadow:    "var(--shadow-xl), 0 0 0 1px var(--border-light)",
        margin:       "auto 0",
      }}>
        <Outlet />
      </div>
    </div>
  );
}

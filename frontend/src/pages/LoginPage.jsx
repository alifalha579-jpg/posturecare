import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";
import Spinner from "../components/common/Spinner";

export default function LoginPage() {
  const { login }   = useAuth();
  const navigate    = useNavigate();
  const [form, setForm]       = useState({ email: "", password: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error("Please fill in all fields."); return; }
    setLoading(true);
    try {
      await login(form);
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid email or password.");
    } finally { setLoading(false); }
  };

  return (
    <div>
      {/* Logo */}
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", marginBottom:"1.5rem", gap:"0.625rem" }}>
        <div style={{
          width:"48px", height:"48px", borderRadius:"14px",
          background:"linear-gradient(135deg, var(--primary-600), var(--primary-400))",
          display:"flex", alignItems:"center", justifyContent:"center",
          boxShadow:"var(--shadow-primary)",
        }}>
          <Activity size={22} color="white" />
        </div>
        <div style={{ textAlign:"center" }}>
          <h1 style={{ fontFamily:"'Sora'", fontWeight:800, fontSize:"1.25rem", color:"var(--text-primary)", margin:0 }}>
            PostureCare
          </h1>
          <p style={{ fontSize:"0.72rem", color:"var(--text-muted)", margin:"2px 0 0" }}>
            AI Posture Intelligence
          </p>
        </div>
      </div>

      <h2 style={{ fontFamily:"'Sora'", fontSize:"1.1rem", fontWeight:700, color:"var(--text-primary)", marginBottom:"0.2rem", textAlign:"center" }}>
        Sign In
      </h2>
      <p style={{ fontSize:"0.8rem", color:"var(--text-muted)", marginBottom:"1.25rem", textAlign:"center" }}>
        No account?{" "}
        <Link to="/register" style={{ color:"var(--primary-600)", fontWeight:600, textDecoration:"none" }}>
          Create one
        </Link>
      </p>

      <form onSubmit={submit} style={{ display:"flex", flexDirection:"column", gap:"0.875rem" }}>
        <div>
          <label style={{ display:"block", fontSize:"0.72rem", fontWeight:600, color:"var(--text-muted)", marginBottom:"0.375rem", textTransform:"uppercase", letterSpacing:"0.06em" }}>
            Email
          </label>
          <div style={{ position:"relative" }}>
            <Mail size={14} style={{ position:"absolute", left:"0.875rem", top:"50%", transform:"translateY(-50%)", color:"var(--text-muted)", pointerEvents:"none" }} />
            <input
              type="email" name="email" value={form.email} onChange={handle}
              placeholder="you@example.com" className="input-field"
              style={{ paddingLeft:"2.4rem" }} required
              autoComplete="email"
            />
          </div>
        </div>

        <div>
          <label style={{ display:"block", fontSize:"0.72rem", fontWeight:600, color:"var(--text-muted)", marginBottom:"0.375rem", textTransform:"uppercase", letterSpacing:"0.06em" }}>
            Password
          </label>
          <div style={{ position:"relative" }}>
            <Lock size={14} style={{ position:"absolute", left:"0.875rem", top:"50%", transform:"translateY(-50%)", color:"var(--text-muted)", pointerEvents:"none" }} />
            <input
              type={showPwd ? "text" : "password"} name="password" value={form.password} onChange={handle}
              placeholder="Enter your password" className="input-field"
              style={{ paddingLeft:"2.4rem", paddingRight:"2.75rem" }}
              required autoComplete="current-password"
            />
            <button type="button" onClick={() => setShowPwd(!showPwd)} style={{
              position:"absolute", right:"0.875rem", top:"50%", transform:"translateY(-50%)",
              background:"none", border:"none", color:"var(--text-muted)", cursor:"pointer", padding:0, display:"flex",
            }}>
              {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary"
          style={{ width:"100%", padding:"0.75rem", fontSize:"0.9rem", marginTop:"0.125rem" }}>
          {loading ? <Spinner size={16} /> : "Sign In"}
        </button>
      </form>
    </div>
  );
}
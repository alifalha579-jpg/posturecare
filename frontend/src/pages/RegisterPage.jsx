import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, User, Eye, EyeOff, Activity } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";
import Spinner from "../components/common/Spinner";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate     = useNavigate();
  const [form, setForm]       = useState({ name:"", email:"", password:"", gender:"" });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (!form.name.trim())         { toast.error("Name is required."); return; }
    if (form.password.length < 6)  { toast.error("Password must be at least 6 characters."); return; }
    if (!form.gender)              { toast.error("Please select your gender."); return; }
    setLoading(true);
    try {
      await register(form);
      toast.success("Account created! Welcome.");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed.");
    } finally { setLoading(false); }
  };

  const labelStyle = { display:"block", fontSize:"0.72rem", fontWeight:600, color:"var(--text-muted)", marginBottom:"0.375rem", textTransform:"uppercase", letterSpacing:"0.06em" };
  const iconStyle  = { position:"absolute", left:"0.875rem", top:"50%", transform:"translateY(-50%)", color:"var(--text-muted)", pointerEvents:"none" };

  return (
    <div>
      {/* Logo — compact */}
      <div style={{ display:"flex", alignItems:"center", gap:"0.625rem", marginBottom:"1.25rem" }}>
        <div style={{
          width:"40px", height:"40px", borderRadius:"12px", flexShrink:0,
          background:"linear-gradient(135deg, var(--primary-600), var(--primary-400))",
          display:"flex", alignItems:"center", justifyContent:"center",
          boxShadow:"var(--shadow-primary)",
        }}>
          <Activity size={19} color="white" />
        </div>
        <div>
          <h1 style={{ fontFamily:"'Sora'", fontWeight:800, fontSize:"1.1rem", color:"var(--text-primary)", margin:0 }}>PostureCare</h1>
          <p style={{ fontSize:"0.68rem", color:"var(--text-muted)", margin:0 }}>AI Posture Intelligence</p>
        </div>
      </div>

      <h2 style={{ fontFamily:"'Sora'", fontSize:"1.05rem", fontWeight:700, color:"var(--text-primary)", marginBottom:"0.2rem" }}>
        Create Account
      </h2>
      <p style={{ fontSize:"0.78rem", color:"var(--text-muted)", marginBottom:"1rem" }}>
        Already have an account?{" "}
        <Link to="/login" style={{ color:"var(--primary-600)", fontWeight:600, textDecoration:"none" }}>Sign in</Link>
      </p>

      <form onSubmit={submit} style={{ display:"flex", flexDirection:"column", gap:"0.75rem" }}>

        <div>
          <label style={labelStyle}>Full Name</label>
          <div style={{ position:"relative" }}>
            <User size={14} style={iconStyle} />
            <input type="text" name="name" value={form.name} onChange={handle}
              placeholder="Your full name" className="input-field" style={{ paddingLeft:"2.4rem" }} required />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Email</label>
          <div style={{ position:"relative" }}>
            <Mail size={14} style={iconStyle} />
            <input type="email" name="email" value={form.email} onChange={handle}
              placeholder="you@example.com" className="input-field" style={{ paddingLeft:"2.4rem" }} required />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Password</label>
          <div style={{ position:"relative" }}>
            <Lock size={14} style={iconStyle} />
            <input type={showPwd ? "text" : "password"} name="password" value={form.password} onChange={handle}
              placeholder="Min. 6 characters" className="input-field"
              style={{ paddingLeft:"2.4rem", paddingRight:"2.75rem" }} required autoComplete="new-password" />
            <button type="button" onClick={() => setShowPwd(!showPwd)} style={{
              position:"absolute", right:"0.875rem", top:"50%", transform:"translateY(-50%)",
              background:"none", border:"none", color:"var(--text-muted)", cursor:"pointer", padding:0, display:"flex",
            }}>
              {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>

        <div>
          <label style={labelStyle}>Gender</label>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.5rem" }}>
            {[{val:"male",label:"👨 Male"},{val:"female",label:"👩 Female"}].map(g=>(
              <button key={g.val} type="button" onClick={()=>setForm(p=>({...p,gender:g.val}))} style={{
                padding:"0.6rem", borderRadius:"10px", fontSize:"0.85rem", fontWeight:600, cursor:"pointer",
                border:`1.5px solid ${form.gender===g.val?"var(--primary-500)":"var(--border-medium)"}`,
                background: form.gender===g.val?"var(--primary-50)":"white",
                color:      form.gender===g.val?"var(--primary-600)":"var(--text-secondary)",
                transition:"all 0.15s",
              }}>{g.label}</button>
            ))}
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary"
          style={{ width:"100%", padding:"0.75rem", fontSize:"0.875rem" }}>
          {loading ? <Spinner size={16} /> : "Create Account"}
        </button>
      </form>
    </div>
  );
}

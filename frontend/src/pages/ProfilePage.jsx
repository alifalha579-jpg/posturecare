import { useState } from "react";
import { User, Mail, Shield, Save, Lock, CheckCircle, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { authAPI } from "../api";
import { useAuth } from "../contexts/AuthContext";
import Spinner from "../components/common/Spinner";

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [profile,   setProfile]   = useState({ name:user?.name||"", gender:user?.gender||"", age:user?.age||"" });
  const [passwords, setPasswords] = useState({ currentPassword:"", newPassword:"", confirmPassword:"" });
  const [saving,    setSaving]    = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [tab,       setTab]       = useState("info");

  const initials = user?.name?.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase()||"U";

  const handleSaveProfile = async e => {
    e.preventDefault(); setSaving(true);
    try {
      const { data } = await authAPI.updateMe(profile);
      updateUser(data.data.user);
      toast.success("Profile updated.");
    } catch(err) { toast.error(err.response?.data?.message||"Update failed."); }
    finally { setSaving(false); }
  };

  const handleSavePwd = async e => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) { toast.error("Passwords don't match."); return; }
    if (passwords.newPassword.length < 6) { toast.error("Min. 6 characters."); return; }
    setSavingPwd(true);
    try {
      await authAPI.changePassword({ currentPassword:passwords.currentPassword, newPassword:passwords.newPassword });
      toast.success("Password changed.");
      setPasswords({ currentPassword:"", newPassword:"", confirmPassword:"" });
    } catch(err) { toast.error(err.response?.data?.message||"Failed."); }
    finally { setSavingPwd(false); }
  };

  const handleLogout = () => { logout(); toast.success("Logged out."); navigate("/login"); };

  const TABS = [
    { key:"info",     label:"Info" },
    { key:"security", label:"Security" },
    { key:"account",  label:"Account" },
  ];

  return (
    <div className="page-fade" style={{ maxWidth:"600px", display:"flex", flexDirection:"column", gap:"0.875rem", height:"100%" }}>

      {/* Compact hero */}
      <div style={{ padding:"1rem 1.25rem", borderRadius:"14px", background:"linear-gradient(135deg,var(--primary-600),var(--primary-500))", display:"flex", alignItems:"center", gap:"1rem" }}>
        <div style={{ width:"48px", height:"48px", borderRadius:"14px", background:"rgba(255,255,255,0.25)", border:"2px solid rgba(255,255,255,0.35)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Sora'", fontWeight:800, fontSize:"1.1rem", color:"white", flexShrink:0 }}>
          {initials}
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <p style={{ fontFamily:"'Sora'", fontWeight:700, fontSize:"0.95rem", color:"white", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user?.name}</p>
          <p style={{ fontSize:"0.72rem", color:"rgba(255,255,255,0.72)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user?.email}</p>
        </div>
        <button onClick={handleLogout} style={{ display:"flex", alignItems:"center", gap:"0.375rem", padding:"0.4rem 0.75rem", borderRadius:"8px", fontSize:"0.75rem", fontWeight:600, cursor:"pointer", background:"rgba(255,255,255,0.18)", border:"1.5px solid rgba(255,255,255,0.3)", color:"white", flexShrink:0 }}>
          <LogOut size={13} /> Out
        </button>
      </div>

      {/* Tab bar */}
      <div style={{ display:"flex", gap:"0.375rem", background:"white", padding:"0.3rem", borderRadius:"11px", border:"1.5px solid var(--border-light)", boxShadow:"var(--shadow-xs)" }}>
        {TABS.map(t => (
          <button key={t.key} onClick={()=>setTab(t.key)} style={{
            flex:1, padding:"0.5rem", borderRadius:"8px", fontSize:"0.825rem", fontWeight:600, cursor:"pointer", border:"none",
            background: tab===t.key ? "var(--primary-600)" : "transparent",
            color:       tab===t.key ? "white"              : "var(--text-muted)",
            boxShadow:   tab===t.key ? "var(--shadow-primary)" : "none",
            transition:"all 0.15s",
          }}>{t.label}</button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "info" && (
        <div className="card animate-fade-in" style={{ padding:"1.25rem" }}>
          <form onSubmit={handleSaveProfile} style={{ display:"flex", flexDirection:"column", gap:"0.875rem" }}>
            <div>
              <label className="label-sm" style={{ display:"block", marginBottom:"0.4rem" }}>Full Name</label>
              <input type="text" value={profile.name} onChange={e=>setProfile(p=>({...p,name:e.target.value}))}
                className="input-field" required />
            </div>
            <div>
              <label className="label-sm" style={{ display:"block", marginBottom:"0.4rem" }}>Gender</label>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.5rem" }}>
                {[{val:"male",label:"👨 Male"},{val:"female",label:"👩 Female"}].map(g=>(
                  <button key={g.val} type="button" onClick={()=>setProfile(p=>({...p,gender:g.val}))} style={{
                    padding:"0.6rem", borderRadius:"9px", fontSize:"0.85rem", fontWeight:600, cursor:"pointer",
                    border:`1.5px solid ${profile.gender===g.val?"var(--primary-500)":"var(--border-medium)"}`,
                    background: profile.gender===g.val?"var(--primary-50)":"white",
                    color:      profile.gender===g.val?"var(--primary-600)":"var(--text-secondary)",
                    transition:"all 0.15s",
                  }}>{g.label}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="label-sm" style={{ display:"block", marginBottom:"0.4rem" }}>Age (optional)</label>
              <input type="number" min={1} max={120} value={profile.age}
                onChange={e=>setProfile(p=>({...p,age:e.target.value}))}
                placeholder="Your age" className="input-field" />
            </div>
            <button type="submit" disabled={saving} className="btn-primary" style={{ alignSelf:"flex-end" }}>
              {saving?<Spinner size={14}/>:<Save size={13}/>} Save
            </button>
          </form>
        </div>
      )}

      {tab === "security" && (
        <div className="card animate-fade-in" style={{ padding:"1.25rem" }}>
          <form onSubmit={handleSavePwd} style={{ display:"flex", flexDirection:"column", gap:"0.875rem" }}>
            {[
              {key:"currentPassword",label:"Current Password",ph:"Your current password"},
              {key:"newPassword",    label:"New Password",    ph:"Min. 6 characters"},
              {key:"confirmPassword",label:"Confirm",         ph:"Repeat new password"},
            ].map(({key,label,ph})=>(
              <div key={key}>
                <label className="label-sm" style={{ display:"block", marginBottom:"0.4rem" }}>{label}</label>
                <input type="password" value={passwords[key]}
                  onChange={e=>setPasswords(p=>({...p,[key]:e.target.value}))}
                  placeholder={ph} className="input-field" required autoComplete="new-password" />
              </div>
            ))}
            <button type="submit" disabled={savingPwd} className="btn-primary" style={{ alignSelf:"flex-end" }}>
              {savingPwd?<Spinner size={14}/>:<Lock size={13}/>} Update
            </button>
          </form>
        </div>
      )}

      {tab === "account" && (
        <div className="card animate-fade-in" style={{ padding:"1.25rem" }}>
          {[
            ["Email",        user?.email||"—"],
            ["Member since", user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US",{year:"numeric",month:"short",day:"numeric"}) : "—"],
            ["Role",         user?.role||"user"],
            ["Status",       "Active"],
          ].map(([label,val])=>(
            <div key={label} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"0.625rem 0", borderBottom:"1px solid var(--border-light)", fontSize:"0.825rem" }}>
              <span style={{ color:"var(--text-muted)", fontWeight:500 }}>{label}</span>
              <span style={{ color:label==="Status"?"#15803d":"var(--text-primary)", fontWeight:600, textTransform:"capitalize", display:"flex", alignItems:"center", gap:"0.3rem" }}>
                {label==="Status" && <CheckCircle size={12} color="#15803d" />}{val}
              </span>
            </div>
          ))}
          <button onClick={handleLogout} style={{ marginTop:"1.25rem", display:"flex", alignItems:"center", gap:"0.375rem", padding:"0.5rem 1rem", borderRadius:"8px", fontSize:"0.8rem", fontWeight:600, cursor:"pointer", background:"#fee2e2", border:"1.5px solid #fecaca", color:"#dc2626" }}>
            <LogOut size={13} /> Sign Out
          </button>
        </div>
      )}
    </div>
  );
}

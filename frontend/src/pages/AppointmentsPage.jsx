import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { CalendarCheck, Star, XCircle, Users, Clock, MapPin } from "lucide-react";
import toast from "react-hot-toast";
import { appointmentAPI } from "../api";
import EmptyState from "../components/common/EmptyState";
import Spinner from "../components/common/Spinner";

const DOCTOR_PHOTOS = {
  "Dr. Ahmed Al-Omar":  "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=80&h=80&fit=crop&crop=face",
  "Dr. Sara Al-Ahmad":  "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=80&h=80&fit=crop&crop=face",
  "Dr. Khalid Ibrahim": "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=80&h=80&fit=crop&crop=face",
};

const STATUS_CONFIG = {
  pending:   { bg:"#fef9c3", color:"#a16207", border:"#fde68a", label:"Pending"   },
  confirmed: { bg:"#dcfce7", color:"#15803d", border:"#bbf7d0", label:"Confirmed" },
  completed: { bg:"#dbeafe", color:"#1d4ed8", border:"#bfdbfe", label:"Completed" },
};

export default function AppointmentsPage() {
  const [appointments, setAppts]   = useState([]);
  const [loading,      setLoading] = useState(true);
  const [filter,       setFilter]  = useState("active");

  const fetchAppts = async () => {
    setLoading(true);
    try {
      const { data } = await appointmentAPI.getAll();
      setAppts(data.data.appointments);
    } catch { toast.error("Failed to load appointments."); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAppts(); }, []);

  const handleCancel = async (id) => {
    if (!confirm("Cancel this appointment? This action cannot be undone.")) return;
    try {
      await appointmentAPI.cancel(id);
      toast.success("Appointment cancelled.");
      // Remove from list immediately
      setAppts(prev => prev.filter(a => a._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to cancel.");
    }
  };

  const FILTERS = [
    { key:"active",    label:"Active" },
    { key:"pending",   label:"Pending" },
    { key:"confirmed", label:"Confirmed" },
    { key:"completed", label:"Completed" },
  ];

  const filtered = filter === "active"
    ? appointments.filter(a => a.status !== "cancelled")
    : appointments.filter(a => a.status === filter);

  return (
    <div className="page-fade" style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:"0.75rem" }}>
        <div>
          <h2 className="section-title">My Appointments</h2>
          <p style={{ fontSize:"0.825rem", color:"var(--text-muted)", marginTop:"0.25rem" }}>
            {appointments.filter(a=>a.status!=="cancelled").length} active appointment{appointments.filter(a=>a.status!=="cancelled").length!==1?"s":""}
          </p>
        </div>
        <Link to="/doctors" className="btn-primary" style={{ flexShrink:0 }}>
          <CalendarCheck size={15} /> Book New
        </Link>
      </div>

      {/* Filter tabs */}
      <div style={{ display:"flex", gap:"0.5rem", overflowX:"auto", paddingBottom:"2px" }}>
        {FILTERS.map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)} style={{
            padding:"0.45rem 1.1rem", borderRadius:"9px", fontSize:"0.8rem", fontWeight:600,
            cursor:"pointer", whiteSpace:"nowrap", flexShrink:0,
            background: filter===f.key ? "var(--primary-600)" : "white",
            color:       filter===f.key ? "white"              : "var(--text-secondary)",
            border:      `1.5px solid ${filter===f.key ? "var(--primary-600)" : "var(--border-medium)"}`,
            boxShadow:   filter===f.key ? "var(--shadow-primary)" : "var(--shadow-xs)",
            transition:"all 0.15s",
          }}>
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display:"flex", height:"200px", alignItems:"center", justifyContent:"center" }}><Spinner size={28} /></div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={CalendarCheck} title="No appointments"
          description={filter==="active" ? "Book your first appointment with a specialist." : `No ${filter} appointments found.`}
          action={filter==="active" && <Link to="/doctors" className="btn-primary">Find Doctors</Link>} />
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:"0.875rem" }}>
          {filtered.map(appt => {
            const sc  = STATUS_CONFIG[appt.status] || STATUS_CONFIG.pending;
            const photo = DOCTOR_PHOTOS[appt.doctor?.nameEn] ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(appt.doctor?.nameEn||"Dr")}&size=80&background=6366f1&color=fff&bold=true`;
            return (
              <div key={appt._id} className="card" style={{ padding:"1.25rem", display:"flex", gap:"1rem", alignItems:"flex-start", flexWrap:"wrap" }}>
                {/* Doctor photo */}
                <img src={photo} alt={appt.doctor?.nameEn}
                  style={{ width:"58px", height:"58px", borderRadius:"14px", objectFit:"cover", flexShrink:0, border:"2px solid var(--border-light)", boxShadow:"var(--shadow-sm)" }} />

                {/* Main info */}
                <div style={{ flex:1, minWidth:"180px" }}>
                  <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:"0.5rem", flexWrap:"wrap" }}>
                    <div>
                      <h3 style={{ fontFamily:"'Sora'", fontWeight:700, fontSize:"0.95rem", color:"var(--text-primary)" }}>{appt.doctor?.nameEn}</h3>
                      <p style={{ fontSize:"0.75rem", color:"var(--primary-600)", fontWeight:600, marginTop:"1px" }}>{appt.doctor?.specialty}</p>
                    </div>
                    <span style={{ padding:"0.25rem 0.7rem", borderRadius:"999px", fontSize:"0.7rem", fontWeight:700, background:sc.bg, color:sc.color, border:`1px solid ${sc.border}`, whiteSpace:"nowrap", flexShrink:0 }}>
                      {sc.label}
                    </span>
                  </div>

                  {/* Details grid */}
                  <div style={{ display:"flex", flexWrap:"wrap", gap:"0.75rem", marginTop:"0.625rem" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:"0.375rem", fontSize:"0.78rem", color:"var(--text-secondary)" }}>
                      <CalendarCheck size={13} color="var(--primary-500)" />
                      {format(new Date(appt.date), "EEE, MMM d yyyy")}
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:"0.375rem", fontSize:"0.78rem", color:"var(--text-secondary)" }}>
                      <Clock size={13} color="var(--primary-500)" />
                      {appt.time}
                    </div>
                    {appt.doctor?.hospitalEn && (
                      <div style={{ display:"flex", alignItems:"center", gap:"0.375rem", fontSize:"0.78rem", color:"var(--text-secondary)" }}>
                        <MapPin size={13} color="var(--primary-500)" />
                        {appt.doctor.hospitalEn}
                      </div>
                    )}
                  </div>

                  {/* Patient name */}
                  {appt.patientName && (
                    <div style={{ marginTop:"0.5rem", display:"inline-flex", alignItems:"center", gap:"0.375rem", padding:"0.2rem 0.625rem", borderRadius:"6px", background:"var(--primary-50)", border:"1px solid var(--primary-200)", fontSize:"0.72rem", color:"var(--primary-600)", fontWeight:600 }}>
                      Patient: {appt.patientName}
                    </div>
                  )}

                  {/* Scan badge */}
                  {appt.scan && (
                    <div style={{ marginTop:"0.375rem", display:"inline-flex", alignItems:"center", gap:"0.375rem", padding:"0.2rem 0.625rem", borderRadius:"6px", background:"#f0fdf4", border:"1px solid #bbf7d0", fontSize:"0.72rem", color:"#15803d", fontWeight:600 }}>
                      Scan attached · Score {Math.round(appt.scan.postureScore ?? 0)}
                    </div>
                  )}

                  {/* Fee */}
                  <div style={{ marginTop:"0.625rem", fontSize:"0.825rem" }}>
                    <span style={{ color:"var(--text-muted)" }}>Fee: </span>
                    <span style={{ fontFamily:"'Sora'", fontWeight:700, color:"var(--text-primary)" }}>$150 USD</span>
                  </div>
                </div>

                {/* Cancel */}
                {(appt.status === "pending" || appt.status === "confirmed") && (
                  <button onClick={() => handleCancel(appt._id)} style={{
                    display:"flex", alignItems:"center", gap:"0.375rem", padding:"0.5rem 0.875rem",
                    borderRadius:"10px", fontSize:"0.775rem", fontWeight:600, flexShrink:0, alignSelf:"flex-start",
                    background:"#fee2e2", border:"1.5px solid #fecaca", color:"#dc2626", cursor:"pointer",
                    transition:"all 0.15s",
                  }}
                  onMouseEnter={e=>{e.currentTarget.style.background="#fecaca";}}
                  onMouseLeave={e=>{e.currentTarget.style.background="#fee2e2";}}>
                    <XCircle size={14} /> Cancel
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

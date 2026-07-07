import { useEffect, useState } from "react";
import { Star, Search, Clock, Award, Calendar, Users, MapPin, CheckCircle, X } from "lucide-react";
import toast from "react-hot-toast";
import { doctorAPI, appointmentAPI, scanAPI } from "../api";
import EmptyState from "../components/common/EmptyState";
import Spinner    from "../components/common/Spinner";

const SPECIALTIES = ["All","Physical Therapy","Orthopedics","Rehabilitation"];

const DOCTOR_PHOTOS = {
  "Dr. Ahmed Al-Omar":  "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=120&h=120&fit=crop&crop=face",
  "Dr. Sara Al-Ahmad":  "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=120&h=120&fit=crop&crop=face",
  "Dr. Khalid Ibrahim": "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=120&h=120&fit=crop&crop=face",
};

const TIMES = ["9:00 AM","10:00 AM","11:00 AM","1:00 PM","2:00 PM","3:00 PM","4:00 PM"];

// ─── Booking Modal ────────────────────────────────────────────────────
function BookingModal({ doctor, onClose, onBooked }) {
  const today   = new Date().toISOString().split("T")[0];
  const maxDate = new Date(Date.now() + 30*24*60*60*1000).toISOString().split("T")[0];

  const [step,        setStep]        = useState(1);
  const [date,        setDate]        = useState("");
  const [time,        setTime]        = useState("");
  const [patientName, setPatientName] = useState("");
  const [notes,       setNotes]       = useState("");
  const [scanId,      setScanId]      = useState("");
  const [scans,       setScans]       = useState([]);
  const [loading,     setLoading]     = useState(false);

  useEffect(() => {
    scanAPI.getAll({ limit:10 }).then(({ data }) => setScans(data.data.scans)).catch(()=>{});
  }, []);

  const goConfirm = () => {
    if (!patientName.trim()) { toast.error("Patient name is required."); return; }
    if (!date)               { toast.error("Please select a date.");      return; }
    if (!time)               { toast.error("Please select a time slot."); return; }
    setStep(2);
  };

  const submit = async () => {
    setLoading(true);
    try {
      await appointmentAPI.book({
        doctorId: doctor._id, date, time,
        patientName, notes,
        scanId: scanId || undefined,
      });
      toast.success("Appointment booked!");
      onBooked(); onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Booking failed.");
      setStep(1);
    } finally { setLoading(false); }
  };

  const photo = DOCTOR_PHOTOS[doctor.nameEn] || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.nameEn)}&size=80&background=6366f1&color=fff&bold=true`;

  return (
    /* Full-screen overlay — scrollable on small screens */
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position:"fixed", inset:0, zIndex:1000,
        background:"rgba(15,23,67,0.45)", backdropFilter:"blur(6px)",
        display:"flex", alignItems:"center", justifyContent:"center",
        padding:"1rem", overflowY:"auto",
      }}>

      <div
        className="animate-slide-up"
        style={{
          width:"100%", maxWidth:"480px",
          background:"white", borderRadius:"20px",
          boxShadow:"var(--shadow-xl)",
          maxHeight:"calc(100dvh - 1rem)",
          overflowY:"auto",
          display:"flex", flexDirection:"column",
          WebkitOverflowScrolling:"touch",
        }}>

        {/* Header */}
        <div style={{ padding:"1.25rem 1.25rem 1rem", borderBottom:"1.5px solid var(--border-light)", display:"flex", alignItems:"center", gap:"0.875rem", position:"sticky", top:0, background:"white", zIndex:1, borderRadius:"20px 20px 0 0" }}>
          <img src={photo} alt={doctor.nameEn} style={{ width:"44px", height:"44px", borderRadius:"12px", objectFit:"cover", flexShrink:0, border:"2px solid var(--primary-100)" }} />
          <div style={{ flex:1, minWidth:0 }}>
            <h3 style={{ fontFamily:"'Sora'", fontWeight:700, fontSize:"0.925rem", color:"var(--text-primary)", margin:0 }}>{doctor.nameEn}</h3>
            <p style={{ fontSize:"0.72rem", color:"var(--primary-600)", fontWeight:600, margin:0 }}>{doctor.specialtyEn}</p>
          </div>
          <div style={{ textAlign:"right", flexShrink:0 }}>
            <p style={{ fontFamily:"'Sora'", fontWeight:800, fontSize:"1rem", color:"var(--text-primary)", margin:0 }}>$150</p>
            <p style={{ fontSize:"0.62rem", color:"var(--text-muted)", margin:0 }}>per session</p>
          </div>
          <button onClick={onClose} style={{ width:"28px", height:"28px", borderRadius:"8px", background:"var(--surface-elevated)", border:"1.5px solid var(--border-light)", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", color:"var(--text-muted)", flexShrink:0 }}>
            <X size={14} />
          </button>
        </div>

        {/* Step indicators */}
        <div style={{ padding:"0.75rem 1.25rem 0", display:"flex", gap:"0.5rem" }}>
          {[1,2].map(s => (
            <div key={s} style={{ flex:1, height:"4px", borderRadius:"999px", background: s <= step ? "var(--primary-500)" : "var(--border-light)", transition:"background 0.3s" }} />
          ))}
          <span style={{ fontSize:"0.68rem", color:"var(--text-muted)", alignSelf:"center", whiteSpace:"nowrap", marginLeft:"0.25rem" }}>
            Step {step}/2
          </span>
        </div>

        {/* ── STEP 1: Details ── */}
        {step === 1 && (
          <div style={{ padding:"1rem 1.25rem 1.25rem", display:"flex", flexDirection:"column", gap:"0.875rem" }}>

            <div>
              <label className="label-sm" style={{ display:"block", marginBottom:"0.4rem" }}>Patient Full Name *</label>
              <input type="text" value={patientName} onChange={e=>setPatientName(e.target.value)}
                placeholder="Enter patient's full name" className="input-field" />
            </div>

            <div>
              <label className="label-sm" style={{ display:"block", marginBottom:"0.4rem" }}>Date *</label>
              <input type="date" min={today} max={maxDate} value={date} onChange={e=>setDate(e.target.value)} className="input-field" />
              <p style={{ fontSize:"0.68rem", color:"var(--text-muted)", marginTop:"0.3rem" }}>
                Available: today → {new Date(Date.now()+30*24*60*60*1000).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}
              </p>
            </div>

            <div>
              <label className="label-sm" style={{ display:"block", marginBottom:"0.4rem" }}>Time Slot *</label>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"0.4rem" }}>
                {TIMES.map(t => (
                  <button key={t} type="button" onClick={()=>setTime(t)} style={{
                    padding:"0.45rem 0.25rem", borderRadius:"8px", fontSize:"0.68rem", fontWeight:600, cursor:"pointer",
                    border:`1.5px solid ${time===t ? "var(--primary-500)" : "var(--border-medium)"}`,
                    background: time===t ? "var(--primary-50)"  : "white",
                    color:      time===t ? "var(--primary-600)" : "var(--text-secondary)",
                    transition:"all 0.15s",
                  }}>{t}</button>
                ))}
              </div>
            </div>

            {scans.length > 0 && (
              <div>
                <label className="label-sm" style={{ display:"block", marginBottom:"0.4rem" }}>Attach Scan (optional)</label>
                <select value={scanId} onChange={e=>setScanId(e.target.value)} className="input-field">
                  <option value="">No scan attached</option>
                  {scans.map(s=><option key={s._id} value={s._id}>Score {Math.round(s.postureScore)} — {new Date(s.createdAt).toLocaleDateString()}</option>)}
                </select>
              </div>
            )}

            <div>
              <label className="label-sm" style={{ display:"block", marginBottom:"0.4rem" }}>Notes (optional)</label>
              <textarea value={notes} onChange={e=>setNotes(e.target.value)}
                placeholder="Describe your concern…" rows={2} className="input-field" style={{ resize:"none" }} />
            </div>

            <div style={{ display:"flex", gap:"0.625rem" }}>
              <button onClick={onClose} className="btn-secondary" style={{ flex:1 }}>Cancel</button>
              <button onClick={goConfirm} className="btn-primary" style={{ flex:2 }}>Review →</button>
            </div>
          </div>
        )}

        {/* ── STEP 2: Confirm ── */}
        {step === 2 && (
          <div style={{ padding:"1rem 1.25rem 1.25rem", display:"flex", flexDirection:"column", gap:"1rem" }}>
            <h3 style={{ fontFamily:"'Sora'", fontWeight:700, color:"var(--text-primary)", margin:0 }}>Confirm Appointment</h3>

            <div style={{ background:"var(--surface-elevated)", borderRadius:"12px", padding:"1rem", border:"1.5px solid var(--border-light)" }}>
              {[
                ["Patient",   patientName],
                ["Doctor",    doctor.nameEn],
                ["Specialty", doctor.specialtyEn],
                ["Date",      new Date(date).toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})],
                ["Time",      time],
                ["Fee",       "$150 USD"],
              ].map(([k,v]) => (
                <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"0.5rem 0", borderBottom:"1px solid var(--border-light)", fontSize:"0.825rem" }}>
                  <span style={{ color:"var(--text-muted)", fontWeight:500 }}>{k}</span>
                  <span style={{ color:"var(--text-primary)", fontWeight:600, maxWidth:"60%", textAlign:"right" }}>{v}</span>
                </div>
              ))}
            </div>

            <div style={{ padding:"0.75rem", borderRadius:"10px", background:"#f0fdf4", border:"1.5px solid #bbf7d0", display:"flex", gap:"0.5rem" }}>
              <CheckCircle size={14} color="#15803d" style={{ flexShrink:0, marginTop:"1px" }} />
              <p style={{ fontSize:"0.72rem", color:"#15803d", lineHeight:1.5, margin:0 }}>
                Appointment will be confirmed within 2 hours. You can cancel up to 24 hours before.
              </p>
            </div>

            <div style={{ display:"flex", gap:"0.625rem" }}>
              <button onClick={()=>setStep(1)} className="btn-secondary" style={{ flex:1 }}>← Edit</button>
              <button onClick={submit} disabled={loading} className="btn-primary" style={{ flex:2 }}>
                {loading
                  ? <span style={{ width:"16px",height:"16px",border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"white",borderRadius:"50%",animation:"spin 0.8s linear infinite",display:"inline-block" }} />
                  : "Confirm & Book"}
              </button>
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────
export default function DoctorsPage() {
  const [doctors,   setDoctors]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState("");
  const [specialty, setSpecialty] = useState("All");
  const [booking,   setBooking]   = useState(null);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search)              params.search    = search;
      if (specialty !== "All") params.specialty = specialty;
      const { data } = await doctorAPI.getAll(params);
      setDoctors(data.data.doctors);
    } catch { toast.error("Failed to load doctors."); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDoctors(); }, [search, specialty]);

  return (
    <div className="page-fade" style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
      <div>
        <h2 className="section-title">Find a Doctor</h2>
        <p style={{ fontSize:"0.825rem", color:"var(--text-muted)", marginTop:"0.2rem" }}>Book a consultation with a certified posture specialist.</p>
      </div>

      {/* Filters */}
      <div style={{ display:"flex", gap:"0.625rem", flexWrap:"wrap" }}>
        <div style={{ position:"relative", flex:"1", minWidth:"160px" }}>
          <Search size={14} style={{ position:"absolute", left:"0.875rem", top:"50%", transform:"translateY(-50%)", color:"var(--text-muted)", pointerEvents:"none" }} />
          <input type="text" placeholder="Search doctors…" value={search} onChange={e=>setSearch(e.target.value)} className="input-field" style={{ paddingLeft:"2.5rem" }} />
        </div>
        <div style={{ display:"flex", gap:"0.4rem", flexWrap:"wrap" }}>
          {SPECIALTIES.map(s => (
            <button key={s} onClick={()=>setSpecialty(s)} style={{
              padding:"0 0.875rem", height:"42px", borderRadius:"10px", fontSize:"0.78rem", fontWeight:600, cursor:"pointer", whiteSpace:"nowrap",
              background: specialty===s ? "var(--primary-600)" : "white",
              color:       specialty===s ? "white"              : "var(--text-secondary)",
              border:     `1.5px solid ${specialty===s ? "var(--primary-600)" : "var(--border-medium)"}`,
              boxShadow:   specialty===s ? "var(--shadow-primary)" : "var(--shadow-xs)",
              transition:"all 0.15s",
            }}>{s}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ display:"flex", height:"200px", alignItems:"center", justifyContent:"center" }}><Spinner size={28} /></div>
      ) : doctors.length === 0 ? (
        <EmptyState icon={Users} title="No doctors found" description="Try adjusting your search filters." />
      ) : (
        <div className="grid-responsive-3">
          {doctors.map(doc => {
            const photo = DOCTOR_PHOTOS[doc.nameEn] || `https://ui-avatars.com/api/?name=${encodeURIComponent(doc.nameEn)}&size=200&background=6366f1&color=fff&bold=true`;
            return (
              <div key={doc._id} className="card card-3d" style={{ padding:0, overflow:"hidden", display:"flex", flexDirection:"column" }}>
                {/* Banner + Doctor photo side by side */}
                <div style={{ display:"flex", alignItems:"center", gap:"0.75rem", padding:"0.875rem 1rem", background:"linear-gradient(135deg,var(--primary-600),var(--primary-400))", flexShrink:0 }}>
                  <img src={photo} alt={doc.nameEn} style={{ width:"52px", height:"52px", borderRadius:"12px", objectFit:"cover", objectPosition:"top", border:"2px solid rgba(255,255,255,0.35)", flexShrink:0 }} />
                  <div style={{ flex:1, minWidth:0 }}>
                    <h3 style={{ fontFamily:"'Sora'", fontWeight:700, fontSize:"0.875rem", color:"white", margin:0, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{doc.nameEn}</h3>
                    <p style={{ fontSize:"0.72rem", color:"rgba(255,255,255,0.8)", fontWeight:600, margin:"2px 0 0" }}>{doc.specialtyEn}</p>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:"0.25rem", padding:"0.2rem 0.5rem", borderRadius:"999px", background:"rgba(255,255,255,0.2)", flexShrink:0 }}>
                    <Star size={10} fill="gold" color="gold" />
                    <span style={{ fontFamily:"'Sora'", fontWeight:700, fontSize:"0.68rem", color:"white" }}>{doc.rating}</span>
                  </div>
                </div>

                {/* Content */}
                <div style={{ padding:"0.625rem 1rem 1rem", flex:1, display:"flex", flexDirection:"column", gap:"0.625rem" }}>
                  <div>
                    <div style={{ display:"flex", alignItems:"center", gap:"0.3rem", fontSize:"0.72rem", color:"var(--text-muted)" }}>
                      <MapPin size={11} /> {doc.hospitalEn}
                    </div>
                  </div>

                  {/* Stats */}
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"0.4rem" }}>
                    {[
                      { val:`${doc.reviewCount}`, sub:"Reviews",    color:"#f59e0b", bg:"#fef9c3" },
                      { val:`${doc.experience}y`, sub:"Experience", color:"var(--primary-600)", bg:"var(--primary-50)" },
                      { val:`${doc.availability?.length||0}d`, sub:"Per week", color:"var(--accent-600)", bg:"#f0fdfa" },
                    ].map(({ val, sub, color, bg }) => (
                      <div key={sub} style={{ textAlign:"center", padding:"0.375rem 0.25rem", borderRadius:"8px", background:bg }}>
                        <div style={{ fontFamily:"'Sora'", fontWeight:800, fontSize:"0.8rem", color }}>{val}</div>
                        <div style={{ fontSize:"0.58rem", color:"var(--text-muted)" }}>{sub}</div>
                      </div>
                    ))}
                  </div>

                  {/* Availability */}
                  <div style={{ display:"flex", gap:"0.25rem", flexWrap:"wrap" }}>
                    {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(day => (
                      <span key={day} style={{ padding:"0.15rem 0.4rem", borderRadius:"5px", fontSize:"0.58rem", fontWeight:600,
                        background: doc.availability?.includes(day) ? "var(--primary-50)" : "var(--surface-elevated)",
                        color:      doc.availability?.includes(day) ? "var(--primary-600)" : "var(--text-muted)",
                        border:    `1px solid ${doc.availability?.includes(day) ? "var(--primary-200)" : "var(--border-light)"}`,
                      }}>{day}</span>
                    ))}
                  </div>

                  {/* Fee + Book */}
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", paddingTop:"0.625rem", borderTop:"1.5px solid var(--border-light)", marginTop:"auto" }}>
                    <div>
                      <span style={{ fontFamily:"'Sora'", fontWeight:800, fontSize:"1rem", color:"var(--text-primary)" }}>$150</span>
                      <span style={{ fontSize:"0.65rem", color:"var(--text-muted)", marginLeft:"0.25rem" }}>USD / session</span>
                    </div>
                    <button onClick={() => setBooking(doc)} className="btn-primary" style={{ padding:"0.45rem 0.875rem", fontSize:"0.78rem" }}>
                      <Calendar size={13} /> Book
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {booking && <BookingModal doctor={booking} onClose={()=>setBooking(null)} onBooked={()=>{}} />}
    </div>
  );
}

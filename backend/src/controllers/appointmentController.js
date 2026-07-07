const Appointment = require("../models/Appointment");
const Doctor      = require("../models/Doctor");
const { success, created, error } = require("../utils/apiResponse");

// Helper: parse "10:00 AM" → minutes from midnight
function timeToMinutes(timeStr) {
  const [time, period] = timeStr.split(" ");
  let [h, m] = time.split(":").map(Number);
  if (period === "PM" && h !== 12) h += 12;
  if (period === "AM" && h === 12) h = 0;
  return h * 60 + m;
}

exports.bookAppointment = async (req, res) => {
  const { doctorId, date, time, scanId, notes, patientName } = req.body;

  // 1. Validate patient name
  if (!patientName || !patientName.trim()) {
    return error(res, "Patient name is required.", 400);
  }

  // 2. Doctor exists
  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isActive) return error(res, "Doctor not found.", 404);

  // 3. Date range: today → +30 days
  const appointmentDate = new Date(date);
  const today   = new Date(); today.setHours(0, 0, 0, 0);
  const maxDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  maxDate.setHours(23, 59, 59, 999);

  if (appointmentDate < today) {
    return error(res, "Appointment date cannot be in the past.", 400);
  }
  if (appointmentDate > maxDate) {
    return error(res, "Appointments can only be booked up to 30 days in advance.", 400);
  }

  // 5. Conflict check: same doctor, same date, within 30 minutes
  const requestedMinutes = timeToMinutes(time);
  const dayStart = new Date(date); dayStart.setHours(0, 0, 0, 0);
  const dayEnd   = new Date(date); dayEnd.setHours(23, 59, 59, 999);

  const existingAppts = await Appointment.find({
    doctor: doctorId,
    date:   { $gte: dayStart, $lte: dayEnd },
    status: { $in: ["pending", "confirmed"] },
  });

  for (const appt of existingAppts) {
    const existingMinutes = timeToMinutes(appt.time);
    const diff = Math.abs(requestedMinutes - existingMinutes);
    if (diff < 30) {
      return error(
        res,
        `This time slot conflicts with an existing appointment at ${appt.time}. Please choose a time at least 30 minutes apart.`,
        409
      );
    }
  }

  // 6. Create appointment
  const appt = await Appointment.create({
    user:        req.user._id,
    doctor:      doctorId,
    scan:        scanId || null,
    patientName: patientName.trim(),
    date:        appointmentDate,
    time,
    notes,
    status:      "pending",
  });

  await appt.populate("doctor", "name nameEn specialty image rating hospital");
  created(res, { appointment: appt }, "Appointment booked successfully.");
};

exports.getMyAppointments = async (req, res) => {
  // By default exclude cancelled; pass ?showCancelled=true to include
  const showCancelled = req.query.showCancelled === "true";
  const query = { user: req.user._id };
  if (!showCancelled) query.status = { $ne: "cancelled" };

  const appointments = await Appointment.find(query)
    .populate("doctor", "name nameEn specialty image rating hospital")
    .populate("scan",   "postureScore classification createdAt")
    .sort({ date: -1 });

  success(res, { appointments, total: appointments.length });
};

exports.cancelAppointment = async (req, res) => {
  const appt = await Appointment.findOne({ _id: req.params.id, user: req.user._id });
  if (!appt)                       return error(res, "Appointment not found.", 404);
  if (appt.status === "cancelled") return error(res, "Appointment already cancelled.", 400);
  if (appt.status === "completed") return error(res, "Cannot cancel a completed appointment.", 400);

  appt.status = "cancelled";
  await appt.save();
  success(res, { appointment: appt }, "Appointment cancelled.");
};

const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    user:        { type: mongoose.Schema.Types.ObjectId, ref: "User",   required: true, index: true },
    doctor:      { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    scan:        { type: mongoose.Schema.Types.ObjectId, ref: "Scan",   default: null },
    patientName: { type: String, required: true, trim: true, maxlength: 100 },
    date:        { type: Date,   required: true },
    time:        { type: String, required: true },
    status:      { type: String, enum: ["pending","confirmed","cancelled","completed"], default: "pending" },
    notes:       { type: String, maxlength: 1000 },
    meetingLink: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Appointment", appointmentSchema);

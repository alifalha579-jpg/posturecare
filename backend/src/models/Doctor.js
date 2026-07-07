const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    name:            { type: String, required: true, trim: true },
    nameEn:          { type: String, required: true, trim: true, unique: true },
    specialty:       { type: String, required: true },
    specialtyEn:     { type: String },
    rating:          { type: Number, min: 0, max: 5, default: 0 },
    reviewCount:     { type: Number, default: 0 },
    experience:      { type: Number },          // years
    availability:    [{ type: String }],
    hospital:        { type: String },
    hospitalEn:      { type: String },
    image:           { type: String },
    bio:             { type: String },
    bioEn:           { type: String },
    consultationFee: { type: Number },
    currency:        { type: String, default: "SAR" },
    isActive:        { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Doctor", doctorSchema);

const mongoose = require("mongoose");

const classificationSchema = new mongoose.Schema(
  {
    label:    { type: String, enum: ["Normal", "Mild", "Moderate", "Severe"] },
    severity: { type: String, enum: ["normal", "mild", "moderate", "severe"] },
    color:    String,
  },
  { _id: false }
);

const scanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  "User",
      required: true,
      index: true,
    },
    // AI metrics
    postureScore:   { type: Number, required: true, min: 0, max: 100 },
    headTilt:       { type: Number },
    shoulderDiff:   { type: Number },
    hipTilt:        { type: Number },
    symmetryScore:  { type: Number },
    classification: { type: classificationSchema },
    // Optional: store landmark data (large — store only if needed)
    landmarks:      { type: Array, default: undefined, select: false },
    // Image ref (optional: store Cloudinary URL or file path)
    imageUrl:       { type: String, default: null },
    notes:          { type: String, maxlength: 1000 },
  },
  { timestamps: true }
);

// Virtual: friendly date
scanSchema.virtual("dateFormatted").get(function () {
  return this.createdAt?.toLocaleDateString("en-SA");
});

module.exports = mongoose.model("Scan", scanSchema);

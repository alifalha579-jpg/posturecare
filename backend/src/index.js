require("dotenv").config();
require("express-async-errors");

const express      = require("express");
const cors         = require("cors");
const helmet       = require("helmet");
const morgan       = require("morgan");
const rateLimit    = require("express-rate-limit");

const { connect }  = require("./config/db");
const logger       = require("./utils/logger");
const errorHandler = require("./middleware/errorHandler");

// Routes
const authRoutes        = require("./routes/authRoutes");
const scanRoutes        = require("./routes/scanRoutes");
const doctorRoutes      = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");

// ---------------------------------------------------------------------------
const app = express();

// Security
app.use(helmet());
app.use(
  cors({
    origin: [
      process.env.FRONTEND_ORIGIN || "http://localhost:3000",
      "http://localhost:5173",
    ],
    credentials: true,
  })
);

// Rate limiting
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many requests. Try again later." },
  })
);

// Body parsing
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// HTTP request logging (dev only)
if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

// ---------------------------------------------------------------------------
// API Routes
app.use("/api/auth",         authRoutes);
app.use("/api/scans",        scanRoutes);
app.use("/api/doctors",      doctorRoutes);
app.use("/api/appointments", appointmentRoutes);

// Health
app.get("/api/health", (req, res) =>
  res.json({ success: true, service: "PostureCare API", env: process.env.NODE_ENV })
);

// 404
app.use((req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found.` })
);

// Global error handler
app.use(errorHandler);

// ---------------------------------------------------------------------------
// Start
const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await connect();
    app.listen(PORT, () => logger.info(`🚀 PostureCare API running on port ${PORT}`));
  } catch (err) {
    logger.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  }
})();

module.exports = app;

const Scan      = require("../models/Scan");
const aiService = require("../services/aiService");
const { success, created, error } = require("../utils/apiResponse");
const logger    = require("../utils/logger");

// ─── Single image scan ────────────────────────────────────────────────
exports.createScan = async (req, res) => {
  if (!req.file) return error(res, "Image file is required.", 400);

  logger.info(`Scan: name=${req.file.originalname} size=${req.file.size} user=${req.user._id}`);

  let aiResult;
  try {
    aiResult = await aiService.analyzePosture(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype,
    );
  } catch (err) {
    const detail =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      err.message ||
      "AI analysis failed.";
    logger.error(`AI error: ${detail}`);
    return error(res, detail, 502);
  }

  const scan = await Scan.create({
    user:           req.user._id,
    postureScore:   aiResult.postureScore,
    headTilt:       aiResult.headTilt,
    shoulderDiff:   aiResult.shoulderDiff,
    hipTilt:        aiResult.hipTilt,
    symmetryScore:  aiResult.symmetryScore,
    classification: aiResult.classification,
    notes:          req.body.notes,
  });

  created(res, { scan, aiDetails: aiResult }, "Scan completed successfully.");
};


// ─── Dual image scan (front + side) ──────────────────────────────────
exports.createDualScan = async (req, res) => {
  const files = req.files;
  if (!files?.front?.[0] || !files?.side?.[0]) {
    return error(res, "Both front and side images are required.", 400);
  }
  const frontFile = files.front[0];
  const sideFile  = files.side[0];

  logger.info(`Dual scan: front=${frontFile.originalname} side=${sideFile.originalname} user=${req.user._id}`);

  let aiResult;
  try {
    aiResult = await aiService.analyzePostureDual(frontFile, sideFile);
  } catch (err) {
    const detail = err.response?.data?.detail || err.response?.data?.message || err.message || "AI dual analysis failed.";
    logger.error(`AI dual error: ${detail}`);
    return error(res, detail, 502);
  }

  const scan = await Scan.create({
    user: req.user._id,
    postureScore:   aiResult.postureScore,
    headTilt:       aiResult.headTilt,
    shoulderDiff:   aiResult.shoulderDiff,
    hipTilt:        aiResult.hipTilt,
    symmetryScore:  aiResult.symmetryScore,
    classification: aiResult.classification,
    notes:          req.body.notes,
  });

  created(res, { scan, aiDetails: aiResult, analysisMode: aiResult.analysisMode }, "Dual scan complete.");
};

// ─── Multi-image scan (averaged, more stable) ─────────────────────────
exports.createMultiScan = async (req, res) => {
  const files = req.files;
  if (!files || files.length < 2) {
    return error(res, "Please upload 2 or 3 images for a stable multi-image scan.", 400);
  }
  if (files.length > 3) {
    return error(res, "Maximum 3 images allowed.", 400);
  }

  logger.info(`Multi-scan: ${files.length} images, user=${req.user._id}`);

  let aiResult;
  try {
    aiResult = await aiService.analyzePostureMulti(files);
  } catch (err) {
    const detail =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      err.message ||
      "AI multi-analysis failed.";
    logger.error(`AI multi error: ${detail}`);
    return error(res, detail, 502);
  }

  const scan = await Scan.create({
    user:           req.user._id,
    postureScore:   aiResult.postureScore,
    headTilt:       aiResult.headTilt,
    shoulderDiff:   aiResult.shoulderDiff,
    hipTilt:        aiResult.hipTilt,
    symmetryScore:  aiResult.symmetryScore,
    classification: aiResult.classification,
    notes:          req.body.notes,
  });

  created(res, {
    scan,
    aiDetails:      aiResult,
    imageCount:     aiResult.imageCount,
    stabilityScore: aiResult.stabilityScore,
    warnings:       aiResult.warnings || [],
  }, `Multi-scan complete (${aiResult.imageCount} images averaged).`);
};

// ─── List scans ───────────────────────────────────────────────────────
exports.getMyScans = async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page)  || 1);
  const limit = Math.min(50, parseInt(req.query.limit) || 10);
  const skip  = (page - 1) * limit;

  const [scans, total] = await Promise.all([
    Scan.find({ user: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Scan.countDocuments({ user: req.user._id }),
  ]);

  success(res, { scans, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
};

// ─── Single scan ──────────────────────────────────────────────────────
exports.getScanById = async (req, res) => {
  const scan = await Scan.findOne({ _id: req.params.id, user: req.user._id });
  if (!scan) return error(res, "Scan not found.", 404);
  success(res, { scan });
};

// ─── Stats ────────────────────────────────────────────────────────────
exports.getMyStats = async (req, res) => {
  const [allScans, recentScans] = await Promise.all([
    Scan.find({ user: req.user._id }).select("postureScore classification createdAt").sort({ createdAt: 1 }),
    Scan.find({ user: req.user._id }).select("postureScore classification createdAt").sort({ createdAt: -1 }).limit(7),
  ]);

  if (!allScans.length) return success(res, { stats: null }, "No scans yet.");

  const scores    = allScans.map(s => s.postureScore);
  const avgScore  = scores.reduce((a,b) => a+b, 0) / scores.length;
  const bestScore = Math.max(...scores);
  const lastScore = allScans[allScans.length - 1].postureScore;

  const distribution = { normal:0, mild:0, moderate:0, severe:0 };
  allScans.forEach(s => {
    const sev = s.classification?.severity;
    if (sev && distribution[sev] !== undefined) distribution[sev]++;
  });

  const trend = recentScans.reverse().map(s => ({ date: s.createdAt, score: s.postureScore }));

  success(res, {
    stats: {
      totalScans:   allScans.length,
      avgScore:     Math.round(avgScore * 10) / 10,
      bestScore,
      lastScore,
      distribution,
      trend,
    },
  });
};

// ─── Delete scan ──────────────────────────────────────────────────────
exports.deleteScan = async (req, res) => {
  const scan = await Scan.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!scan) return error(res, "Scan not found.", 404);
  success(res, {}, "Scan deleted.");
};

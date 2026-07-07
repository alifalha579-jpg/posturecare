const axios    = require("axios");
const FormData = require("form-data");
const logger   = require("../utils/logger");

const AI_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

const _mime = (name, type) => {
  const ext = (name || "upload.jpg").split(".").pop().toLowerCase();
  return { jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp" }[ext] || type || "image/jpeg";
};

// Single image
exports.analyzePosture = async (buffer, name, type) => {
  const form = new FormData();
  form.append("image", buffer, { filename: name || "upload.jpg", contentType: _mime(name,type) });
  const res = await axios.post(`${AI_URL}/analyze`, form, {
    headers: { ...form.getHeaders() }, timeout: 60_000, maxContentLength: 30*1024*1024,
  });
  logger.info(`AI single → score=${res.data.postureScore}`);
  return res.data;
};

// Dual image (front + side)
exports.analyzePostureDual = async (frontFile, sideFile) => {
  const form = new FormData();
  form.append("front", frontFile.buffer, { filename: frontFile.originalname || "front.jpg", contentType: _mime(frontFile.originalname, frontFile.mimetype) });
  form.append("side",  sideFile.buffer,  { filename: sideFile.originalname  || "side.jpg",  contentType: _mime(sideFile.originalname,  sideFile.mimetype)  });
  const res = await axios.post(`${AI_URL}/analyze/dual`, form, {
    headers: { ...form.getHeaders() }, timeout: 90_000, maxContentLength: 60*1024*1024,
  });
  logger.info(`AI dual → score=${res.data.postureScore} mode=${res.data.analysisMode}`);
  return res.data;
};

exports.checkHealth = async () => {
  try { return (await axios.get(`${AI_URL}/health`, { timeout:5000 })).data; }
  catch { return null; }
};

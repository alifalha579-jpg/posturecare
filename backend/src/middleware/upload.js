const multer = require("multer");
const path   = require("path");

const storage = multer.memoryStorage(); // keep in memory for forwarding to AI service

const fileFilter = (req, file, cb) => {
  const allowed = [".jpg", ".jpeg", ".png", ".webp"];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext) || file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed (JPEG, PNG, WEBP)."), false);
  }
};

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: 16 * 1024 * 1024 }, // 16 MB
});

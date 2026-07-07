const jwt    = require("jsonwebtoken");
const User   = require("../models/User");
const { error } = require("../utils/apiResponse");

exports.protect = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) {
    return error(res, "Authentication required.", 401);
  }

  const token = auth.split(" ")[1];
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return error(res, "Invalid or expired token.", 401);
  }

  const user = await User.findById(payload.id).select("-password");
  if (!user || !user.isActive) {
    return error(res, "Account not found or deactivated.", 401);
  }

  req.user = user;
  next();
};

exports.adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return error(res, "Admin access required.", 403);
  }
  next();
};

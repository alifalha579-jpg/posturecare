const jwt  = require("jsonwebtoken");
const User = require("../models/User");
const { success, created, error } = require("../utils/apiResponse");

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });

exports.register = async (req, res) => {
  const { name, email, password, age, gender } = req.body;

  const exists = await User.findOne({ email });
  if (exists) return error(res, "Email already registered.", 409);

  const user  = await User.create({ name, email, password, age, gender });
  const token = signToken(user._id);

  created(res, { token, user: user.toPublic() }, "Account created successfully.");
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    return error(res, "Invalid email or password.", 401);
  }
  if (!user.isActive) return error(res, "Account deactivated.", 403);

  const token = signToken(user._id);
  success(res, { token, user: user.toPublic() }, "Logged in successfully.");
};

exports.getMe = async (req, res) => {
  success(res, { user: req.user });
};

exports.updateProfile = async (req, res) => {
  const allowed = ["name", "age", "gender", "avatar"];
  const updates = {};
  allowed.forEach((k) => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  success(res, { user: user.toPublic() }, "Profile updated.");
};

exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select("+password");

  if (!(await user.comparePassword(currentPassword))) {
    return error(res, "Current password is incorrect.", 400);
  }

  user.password = newPassword;
  await user.save();
  success(res, {}, "Password changed successfully.");
};

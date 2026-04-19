const bcrypt = require("bcryptjs");
const { z } = require("zod");
const User = require("../models/User");
const RefreshToken = require("../models/RefreshToken");
const asyncHandler = require("../utils/asyncHandler");

const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
  }),
});

const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1),
    newPassword: z
      .string()
      .min(8)
      .max(72)
      .regex(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
        message:
          "Password must include at least one uppercase letter, one lowercase letter, and one number",
      }),
  }),
});

const getMe = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name } = req.validated.body;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { name } },
    { new: true }
  ).select("-password");

  res.json({ message: "Profile updated", user });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.validated.body;

  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    return res.status(400).json({ message: "Current password is incorrect" });
  }

  user.password = await bcrypt.hash(newPassword, 12);
  user.tokenVersion += 1;
  await user.save();

  await RefreshToken.updateMany(
    { user: user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );

  res.json({ message: "Password changed. Please login again on your devices." });
});

const listSessions = asyncHandler(async (req, res) => {
  const sessions = await RefreshToken.find({
    user: req.user._id,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  })
    .sort({ createdAt: -1 })
    .select("_id userAgent ipAddress createdAt expiresAt");

  res.json({ sessions });
});

const revokeSession = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const session = await RefreshToken.findOneAndUpdate(
    { _id: id, user: req.user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } },
    { new: true }
  );

  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  res.json({ message: "Session revoked" });
});

module.exports = {
  updateProfileSchema,
  changePasswordSchema,
  getMe,
  updateProfile,
  changePassword,
  listSessions,
  revokeSession,
};

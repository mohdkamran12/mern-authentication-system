const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const User = require("../models/User");
const RefreshToken = require("../models/RefreshToken");
const asyncHandler = require("../utils/asyncHandler");
const {
  hashToken,
  signAccessToken,
  signRefreshToken,
  randomToken,
} = require("../utils/token");
const { sendMail } = require("../utils/email");

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME_MS = 15 * 60 * 1000;

const signupSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(150),
    password: z
      .string()
      .min(8)
      .max(72)
      .regex(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
        message:
          "Password must include at least one uppercase letter, one lowercase letter, and one number",
      }),
  }),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email(),
    password: z.string().min(1),
  }),
});

const verifyEmailSchema = z.object({
  body: z.object({
    email: z.string().trim().email(),
    token: z.string().min(32),
  }),
});

const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().email(),
  }),
});

const resetPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().email(),
    token: z.string().min(32),
    password: z
      .string()
      .min(8)
      .max(72)
      .regex(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
        message:
          "Password must include at least one uppercase letter, one lowercase letter, and one number",
      }),
  }),
});

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/api/auth",
  maxAge: Number(process.env.REFRESH_COOKIE_MAX_AGE_MS || 7 * 24 * 60 * 60 * 1000),
});

const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isEmailVerified: user.isEmailVerified,
  createdAt: user.createdAt,
});

const createSession = async (res, user, req) => {
  const accessToken = signAccessToken(
    user._id.toString(),
    user.role,
    process.env.JWT_ACCESS_SECRET,
    process.env.JWT_ACCESS_EXPIRES_IN || "15m"
  );

  const { token: refreshToken, jti } = signRefreshToken(
    user._id.toString(),
    user.role,
    user.tokenVersion,
    process.env.JWT_REFRESH_SECRET,
    process.env.JWT_REFRESH_EXPIRES_IN || "7d"
  );

  const decoded = jwt.decode(refreshToken);
  const exp = decoded?.exp ? new Date(decoded.exp * 1000) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await RefreshToken.create({
    user: user._id,
    tokenHash: hashToken(refreshToken),
    jti,
    expiresAt: exp,
    userAgent: req.headers["user-agent"] || "unknown",
    ipAddress: req.ip,
  });

  res.cookie("refreshToken", refreshToken, cookieOptions());
  return accessToken;
};

const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.validated.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: "Email is already in use" });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const emailToken = randomToken();

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password: passwordHash,
    emailVerificationToken: hashToken(emailToken),
    emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  const verifyUrl = `${process.env.FRONTEND_URL}/verify-email?token=${encodeURIComponent(
    emailToken
  )}&email=${encodeURIComponent(user.email)}`;

  await sendMail({
    to: user.email,
    subject: "Verify your account",
    html: `<p>Welcome ${user.name},</p><p>Please verify your email by clicking this link:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p>`,
  });

  res.status(201).json({
    message: "Signup successful. Please check your email to verify your account.",
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body;

  const user = await User.findOne({ email: email.toLowerCase() });
  const genericError = { message: "Invalid email or password" };

  if (!user) {
    return res.status(401).json(genericError);
  }

  if (user.lockUntil && user.lockUntil > Date.now()) {
    return res.status(423).json({
      message: "Account temporarily locked due to failed login attempts",
    });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    user.loginAttempts += 1;
    if (user.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + LOCK_TIME_MS);
      user.loginAttempts = 0;
    }
    await user.save();
    return res.status(401).json(genericError);
  }

  user.loginAttempts = 0;
  user.lockUntil = undefined;
  await user.save();

  const accessToken = await createSession(res, user, req);
  res.json({
    message: "Login successful",
    accessToken,
    user: serializeUser(user),
  });
});

const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({ message: "Refresh token is required" });
  }

  let payload;
  try {
    payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    return res.status(401).json({ message: "Invalid refresh token" });
  }

  if (payload.type !== "refresh") {
    return res.status(401).json({ message: "Invalid token type" });
  }

  const tokenHash = hashToken(refreshToken);
  const storedToken = await RefreshToken.findOne({ tokenHash, revokedAt: null }).populate("user");

  if (!storedToken || !storedToken.user) {
    return res.status(401).json({ message: "Refresh token has been revoked" });
  }

  const user = storedToken.user;
  if (String(user._id) !== String(payload.sub) || user.tokenVersion !== payload.tokenVersion) {
    return res.status(401).json({ message: "Token mismatch" });
  }

  storedToken.revokedAt = new Date();
  await storedToken.save();

  const accessToken = await createSession(res, user, req);

  res.json({
    message: "Token refreshed",
    accessToken,
    user: serializeUser(user),
  });
});

const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (refreshToken) {
    await RefreshToken.updateOne(
      { tokenHash: hashToken(refreshToken), revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
  }

  res.clearCookie("refreshToken", cookieOptions());
  res.json({ message: "Logged out successfully" });
});

const verifyEmail = asyncHandler(async (req, res) => {
  const { email, token } = req.validated.body;

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return res.status(400).json({ message: "Invalid verification request" });
  }

  if (
    !user.emailVerificationToken ||
    user.emailVerificationToken !== hashToken(token) ||
    !user.emailVerificationExpires ||
    user.emailVerificationExpires < new Date()
  ) {
    return res.status(400).json({ message: "Invalid or expired verification token" });
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  res.json({ message: "Email verified successfully" });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.validated.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  if (user) {
    const resetToken = randomToken();
    user.passwordResetToken = hashToken(resetToken);
    user.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(
      resetToken
    )}&email=${encodeURIComponent(user.email)}`;

    await sendMail({
      to: user.email,
      subject: "Reset your password",
      html: `<p>You requested a password reset.</p><p>Use this link within 15 minutes:</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
    });
  }

  res.json({
    message:
      "If an account with that email exists, a password reset link has been sent.",
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { email, token, password } = req.validated.body;

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return res.status(400).json({ message: "Invalid reset request" });
  }

  if (
    !user.passwordResetToken ||
    user.passwordResetToken !== hashToken(token) ||
    !user.passwordResetExpires ||
    user.passwordResetExpires < new Date()
  ) {
    return res.status(400).json({ message: "Invalid or expired reset token" });
  }

  user.password = await bcrypt.hash(password, 12);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.tokenVersion += 1;
  await user.save();

  await RefreshToken.updateMany(
    { user: user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );

  res.clearCookie("refreshToken", cookieOptions());
  res.json({ message: "Password reset successful. Please log in again." });
});

module.exports = {
  signupSchema,
  loginSchema,
  verifyEmailSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  signup,
  login,
  refresh,
  logout,
  verifyEmail,
  forgotPassword,
  resetPassword,
};

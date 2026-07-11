import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/generateToken.js";
import { sendEmail, otpEmailTemplate, resetPasswordEmailTemplate } from "../utils/sendEmail.js";

const REFRESH_COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
};

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    role: user.role,
    theme: user.theme,
    isVerified: user.isVerified,
  };
}

async function issueTokens(res, user) {
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshTokens = [...(user.refreshTokens || []), refreshToken].slice(-5); // keep last 5 devices
  await user.save({ validateBeforeSave: false });

  res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTS);
  return accessToken;
}

// @route POST /api/auth/register
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: "Email already registered" });

    const user = await User.create({ name, email, password });
    const otp = user.generateOTP();
    await user.save({ validateBeforeSave: false });

    await sendEmail({
      to: user.email,
      subject: "Verify your LifeOS AI account",
      html: otpEmailTemplate(user.name, otp),
    });

    res.status(201).json({
      message: "Account created. Check your email for the verification code.",
      email: user.email,
    });
  } catch (err) {
    next(err);
  }
}

// @route POST /api/auth/verify-otp
export async function verifyOtp(req, res, next) {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email }).select("+otp +otpExpires");
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!user.verifyOTP(otp)) {
      return res.status(400).json({ message: "Invalid or expired code" });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save({ validateBeforeSave: false });

    const accessToken = await issueTokens(res, user);
    res.json({ message: "Account verified", accessToken, user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

// @route POST /api/auth/resend-otp
export async function resendOtp(req, res, next) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const otp = user.generateOTP();
    await user.save({ validateBeforeSave: false });

    await sendEmail({
      to: user.email,
      subject: "Your new LifeOS AI verification code",
      html: otpEmailTemplate(user.name, otp),
    });

    res.json({ message: "A new code has been sent to your email" });
  } catch (err) {
    next(err);
  }
}

// @route POST /api/auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || user.provider !== "local") {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const match = await user.comparePassword(password);
    if (!match) return res.status(401).json({ message: "Invalid email or password" });

    if (!user.isVerified) {
      return res.status(403).json({ message: "Please verify your email first", code: "NOT_VERIFIED" });
    }

    const accessToken = await issueTokens(res, user);
    res.json({ accessToken, user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

// @route POST /api/auth/google
// body: { idToken } - verified client-side via Google Identity Services,
// here we decode + trust only after verifying signature against Google's certs.
export async function googleLogin(req, res, next) {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ message: "idToken is required" });

    // Verify token against Google's public keys
    const googleRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`
    );
    if (!googleRes.ok) return res.status(401).json({ message: "Invalid Google token" });
    const payload = await googleRes.json();

    if (payload.aud !== process.env.GOOGLE_CLIENT_ID) {
      return res.status(401).json({ message: "Google token audience mismatch" });
    }

    let user = await User.findOne({ email: payload.email });
    if (!user) {
      user = await User.create({
        name: payload.name || payload.email.split("@")[0],
        email: payload.email,
        password: crypto.randomBytes(20).toString("hex"), // unused for google accounts
        avatar: payload.picture || "",
        provider: "google",
        googleId: payload.sub,
        isVerified: true,
      });
    }

    const accessToken = await issueTokens(res, user);
    res.json({ accessToken, user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

// @route POST /api/auth/forgot-password
export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    // Always respond the same way to avoid leaking which emails exist
    if (!user) {
      return res.json({ message: "If that email exists, a reset link has been sent." });
    }

    const token = user.generateResetToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
    await sendEmail({
      to: user.email,
      subject: "Reset your LifeOS AI password",
      html: resetPasswordEmailTemplate(user.name, resetUrl),
    });

    res.json({ message: "If that email exists, a reset link has been sent." });
  } catch (err) {
    next(err);
  }
}

// @route POST /api/auth/reset-password/:token
export async function resetPassword(req, res, next) {
  try {
    const { token } = req.params;
    const { password } = req.body;
    const hashed = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: Date.now() },
    }).select("+resetPasswordToken +resetPasswordExpires");

    if (!user) return res.status(400).json({ message: "Invalid or expired reset link" });

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.refreshTokens = []; // force re-login everywhere
    await user.save();

    res.json({ message: "Password reset successful. Please log in." });
  } catch (err) {
    next(err);
  }
}

// @route POST /api/auth/refresh
export async function refresh(req, res, next) {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) return res.status(401).json({ message: "No refresh token" });

    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const user = await User.findById(decoded.id).select("+refreshTokens");
    if (!user || !user.refreshTokens.includes(token)) {
      return res.status(401).json({ message: "Refresh token not recognized" });
    }

    const accessToken = generateAccessToken(user._id);
    res.json({ accessToken });
  } catch (err) {
    next(err);
  }
}

// @route POST /api/auth/logout
export async function logout(req, res, next) {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      await User.updateOne({ refreshTokens: token }, { $pull: { refreshTokens: token } });
    }
    res.clearCookie("refreshToken", REFRESH_COOKIE_OPTS);
    res.json({ message: "Logged out" });
  } catch (err) {
    next(err);
  }
}

// @route GET /api/auth/me
export async function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

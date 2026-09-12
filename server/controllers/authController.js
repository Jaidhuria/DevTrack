const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");
const { createAuthToken } = require("../services/authService");
const { sendLoginOtp } = require("../services/emailService");

const setAuthCookie = (res, user) => {
  res.cookie("devtrack_token", createAuthToken(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 604800000,
  });
};

const ensureDatabaseConnection = (res) => {
  if (mongoose.connection.readyState === 1) {
    return true;
  }

  res.status(503).json({
    message: "Database is unavailable. Start MongoDB and try again.",
  });

  return false;
};

const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Check required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (!ensureDatabaseConnection(res)) {
      return;
    }

    // 2. Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "User already exists",
      });
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // 4. Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      provider: "local",
    });

    // 5. Send response
    return res.status(201).json({
      message: "User created successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    if (!ensureDatabaseConnection(res)) {
      return;
    }

    const user = await User.findOne({ email });
    const passwordMatches = user && (await bcrypt.compare(password, user.password));

    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    user.loginOtpHash = crypto.createHash("sha256").update(otp).digest("hex");
    user.loginOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    user.loginOtpAttempts = 0;
    await user.save();
    await sendLoginOtp(user.email, otp);

    return res.json({
      message: "Verification code sent",
      requiresOtp: true,
      email: user.email,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const currentUser = async (req, res) => {
  const user = await User.findById(req.userId).select("name email provider avatar");

  if (!user) {
    return res.status(401).json({ message: "User no longer exists" });
  }

  return res.json({ user });
};

const logout = (_req, res) => {
  res.clearCookie("devtrack_token");
  return res.json({ message: "Logged out" });
};

const githubStart = (req, res) => {
  if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET) {
    return res.status(503).json({ message: "GitHub login is not configured" });
  }

  const state = crypto.randomBytes(24).toString("hex");
  res.cookie("github_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 600000,
  });

  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID,
    redirect_uri: process.env.GITHUB_CALLBACK_URL || "http://localhost:5000/api/auth/github/callback",
    scope: "read:user user:email",
    state,
  });

  return res.redirect(`https://github.com/login/oauth/authorize?${params}`);
};

const githubCallback = async (req, res) => {
  const { code, state } = req.query;
  const storedState = req.cookies.github_oauth_state;
  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  const callbackUrl = process.env.GITHUB_CALLBACK_URL || "http://localhost:5000/api/auth/github/callback";

  if (!code || !state || state !== storedState) {
    return res.redirect(`${clientUrl}/?error=github_state`);
  }

  if (mongoose.connection.readyState !== 1) {
    return res.redirect(`${clientUrl}/?error=database`);
  }

  try {
    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new URLSearchParams({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: callbackUrl,
      }),
    });
    const tokenData = await tokenResponse.json();

    if (!tokenData.access_token) {
      return res.redirect(`${clientUrl}/?error=github_token`);
    }

    const githubResponse = await fetch("https://api.github.com/user", {
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${tokenData.access_token}` },
    });
    const githubUser = await githubResponse.json();
    const emailResponse = await fetch("https://api.github.com/user/emails", {
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${tokenData.access_token}` },
    });
    const emails = await emailResponse.json();
    const email = githubUser.email || emails.find((entry) => entry.primary && entry.verified)?.email || emails[0]?.email;

    if (!githubUser.id || !email) {
      return res.redirect(`${clientUrl}/?error=github_email`);
    }

    const user = await User.findOneAndUpdate(
      { $or: [{ githubId: String(githubUser.id) }, { email }] },
      { name: githubUser.name || githubUser.login, email, provider: "github", avatar: githubUser.avatar_url, githubId: String(githubUser.id) },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );

    setAuthCookie(res, user);
    res.clearCookie("github_oauth_state");
    return res.redirect(`${clientUrl}/home`);
  } catch (error) {
    console.error("GitHub login error:", error);
    return res.redirect(`${clientUrl}/?error=github_login`);
  }
};

const verifyLoginOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !/^\d{6}$/.test(otp || "")) {
      return res.status(400).json({ message: "Enter the six-digit verification code" });
    }

    if (!ensureDatabaseConnection(res)) return;

    const user = await User.findOne({ email });
    if (!user || !user.loginOtpHash || !user.loginOtpExpiresAt || user.loginOtpExpiresAt < new Date()) {
      return res.status(401).json({ message: "Code expired. Request a new code." });
    }

    if (user.loginOtpAttempts >= 5) {
      return res.status(429).json({ message: "Too many attempts. Request a new code." });
    }

    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
    if (otpHash !== user.loginOtpHash) {
      user.loginOtpAttempts += 1;
      await user.save();
      return res.status(401).json({ message: "Incorrect verification code" });
    }

    user.loginOtpHash = undefined;
    user.loginOtpExpiresAt = undefined;
    user.loginOtpAttempts = 0;
    await user.save();
    setAuthCookie(res, user);

    return res.json({
      message: "Login successful",
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("OTP verification error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const resendLoginOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });
    if (!ensureDatabaseConnection(res)) return;

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid email or password" });

    const otp = crypto.randomInt(100000, 1000000).toString();
    user.loginOtpHash = crypto.createHash("sha256").update(otp).digest("hex");
    user.loginOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    user.loginOtpAttempts = 0;
    await user.save();
    await sendLoginOtp(user.email, otp);

    return res.json({ message: "A new verification code was sent" });
  } catch (error) {
    console.error("OTP resend error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  signup,
  login,
  verifyLoginOtp,
  resendLoginOtp,
  currentUser,
  logout,
  githubStart,
  githubCallback,
};

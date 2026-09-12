const nodemailer = require("nodemailer");

let transporter;

const createTransporter = () => {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",
      pool: true,
      maxConnections: 1,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    });
  }

  if (process.env.NODE_ENV !== "production") {
    return nodemailer.createTransport({ streamTransport: true, newline: "unix", buffer: true });
  }

  throw new Error("SMTP is not configured");
};

const getTransporter = () => {
  if (!transporter) {
    transporter = createTransporter();
  }

  return transporter;
};

const sendLoginOtp = async (email, otp) => {
  const info = await getTransporter().sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER || "DevTrack <no-reply@devtrack.local>",
    to: email,
    subject: "Your DevTrack login code",
    text: [
      "Your DevTrack verification code",
      "",
      `Your login code is: ${otp}`,
      "",
      "This code expires in 10 minutes and can only be used once.",
      "For your security, never share this code with anyone, including DevTrack support.",
      "If you did not try to sign in, you can safely ignore this email and consider changing your password.",
      "",
      "This is an automated message. Please do not reply.",
    ].join("\\n"),
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937;max-width:560px;margin:0 auto;padding:24px">
        <h2 style="margin:0 0 16px;color:#111827">Your DevTrack verification code</h2>
        <p>Use the code below to finish signing in:</p>
        <p style="font-size:30px;font-weight:700;letter-spacing:8px;color:#111827;margin:24px 0">${otp}</p>
        <p>This code expires in <strong>10 minutes</strong> and can only be used once.</p>
        <p><strong>Security precaution:</strong> Never share this code with anyone, including DevTrack support.</p>
        <p>If you did not try to sign in, you can safely ignore this email and consider changing your password.</p>
        <p style="font-size:13px;color:#6b7280;margin-top:28px">This is an automated message. Please do not reply.</p>
      </div>
    `,
  });

  if (info.message && !process.env.SMTP_HOST) {
    console.log(`Development login OTP for ${email}: ${otp}`);
  }
};

const sendPasswordResetEmail = async (email, resetUrl) => {
  const info = await getTransporter().sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER || "DevTrack <no-reply@devtrack.local>",
    to: email,
    subject: "Reset your DevTrack password",
    text: [
      "Reset your DevTrack password",
      "",
      `Use this link to choose a new password: ${resetUrl}`,
      "",
      "This link expires in 60 minutes and can only be used once.",
      "If you did not request a password reset, you can safely ignore this email.",
      "",
      "This is an automated message. Please do not reply.",
    ].join("\n"),
    html: `<p>Click <a href="${resetUrl}">here</a> to choose a new DevTrack password.</p><p>This link expires in 60 minutes and can only be used once.</p>`,
  });

  if (info.message && !process.env.SMTP_HOST) {
    console.log(`Development password reset link for ${email}: ${resetUrl}`);
  }
};

module.exports = { sendLoginOtp, sendPasswordResetEmail };
import nodemailer from "nodemailer";

let transporter;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

export async function sendEmail({ to, subject, html }) {
  const info = await getTransporter().sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject,
    html,
  });
  return info;
}

export function otpEmailTemplate(name, otp) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;background:#0D1117;color:#E7EAEE;border-radius:12px;">
      <h2 style="color:#F0A868;">LifeOS AI</h2>
      <p>Hi ${name},</p>
      <p>Your verification code is:</p>
      <p style="font-size:32px;font-weight:bold;letter-spacing:6px;color:#3ABAB4;">${otp}</p>
      <p>This code expires in 10 minutes. If you didn't request this, you can ignore this email.</p>
    </div>
  `;
}

export function resetPasswordEmailTemplate(name, resetUrl) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;background:#0D1117;color:#E7EAEE;border-radius:12px;">
      <h2 style="color:#F0A868;">LifeOS AI</h2>
      <p>Hi ${name},</p>
      <p>We received a request to reset your password. Click below to choose a new one:</p>
      <p><a href="${resetUrl}" style="display:inline-block;background:#F0A868;color:#1a1206;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:bold;">Reset Password</a></p>
      <p>This link expires in 30 minutes. If you didn't request this, you can ignore this email.</p>
    </div>
  `;
}

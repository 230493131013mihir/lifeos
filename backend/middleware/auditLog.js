import mongoose from "mongoose";
import AuditLog from "../models/AuditLog.js";

export function auditLog(req, res, next) {
  const startedAt = Date.now();

  res.on("finish", () => {
    if (!req.originalUrl.startsWith("/api") || req.originalUrl.startsWith("/api/health")) return;
    if (mongoose.connection.readyState !== 1) return;

    AuditLog.create({
      user: req.user?._id || null,
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      ip: req.ip,
      userAgent: req.get("user-agent") || "",
      durationMs: Date.now() - startedAt,
    }).catch(() => {});
  });

  next();
}

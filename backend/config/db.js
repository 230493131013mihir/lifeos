import mongoose from "mongoose";
import dns from "node:dns/promises";

function maskMongoUri(uri) {
  if (!uri) return "(missing)";
  return uri.replace(/\/\/([^:]+):([^@]+)@/, "//$1:****@");
}

export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error("MONGO_URI is missing. Add it to backend/.env or set SKIP_DB=true for UI-only development.");
    process.exit(1);
  }

  try {
    console.log(`Connecting to MongoDB: ${maskMongoUri(mongoUri)}`);
    await preflightSrvLookup(mongoUri);

    const conn = await mongoose.connect(mongoUri, {
      dbName: process.env.MONGO_DB_NAME || "lifeos-ai",
      serverSelectionTimeoutMS: Number(process.env.MONGO_SERVER_SELECTION_TIMEOUT_MS || 10000),
    });

    console.log(`Connected to MongoDB: ${conn.connection.host}`);
  } catch (err) {
    console.error("MongoDB connection failed.");
    console.error(`Code: ${err.code || err.name || "UNKNOWN"}`);
    console.error(`Host: ${err.hostname || "n/a"}`);
    console.error(`Message: ${err.message}`);

    if (err.code === "DNS_TIMEOUT" || (err.code === "ECONNREFUSED" && err.syscall === "querySrv")) {
      console.error(
        "Atlas SRV DNS lookup was refused. Check internet/DNS, Atlas cluster hostname, firewall/VPN, and Atlas Network Access IP allowlist."
      );
      console.error("For local development, use MONGO_URI=mongodb://127.0.0.1:27017/lifeos-ai or run docker compose up.");
    }

    process.exit(1);
  }
}

async function preflightSrvLookup(uri) {
  if (!uri.startsWith("mongodb+srv://")) return;

  const hostname = new URL(uri.replace("mongodb+srv://", "https://")).hostname;
  const timeoutMs = Number(process.env.MONGO_DNS_TIMEOUT_MS || 5000);

  await Promise.race([
    dns.resolveSrv(`_mongodb._tcp.${hostname}`),
    new Promise((_, reject) =>
      setTimeout(() => {
        const err = new Error(`DNS SRV lookup timed out after ${timeoutMs}ms`);
        err.code = "DNS_TIMEOUT";
        err.hostname = `_mongodb._tcp.${hostname}`;
        reject(err);
      }, timeoutMs)
    ),
  ]);
}

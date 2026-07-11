import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";

function getKey() {
  const key = process.env.VAULT_ENCRYPTION_KEY;
  if (!key || key.length !== 64) {
    throw new Error("VAULT_ENCRYPTION_KEY must be a 64-character hex string (32 bytes)");
  }
  return Buffer.from(key, "hex");
}

export function encrypt(plainText) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return {
    encryptedPassword: encrypted.toString("hex"),
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
  };
}

export function decrypt({ encryptedPassword, iv, authTag }) {
  const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), Buffer.from(iv, "hex"));
  decipher.setAuthTag(Buffer.from(authTag, "hex"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedPassword, "hex")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

export function generatePassword(length = 16, opts = {}) {
  const { upper = true, lower = true, numbers = true, symbols = true } = opts;
  let chars = "";
  if (upper) chars += "ABCDEFGHJKLMNPQRSTUVWXYZ";
  if (lower) chars += "abcdefghijkmnpqrstuvwxyz";
  if (numbers) chars += "23456789";
  if (symbols) chars += "!@#$%^&*()_+-=";
  if (!chars) chars = "abcdefghijkmnpqrstuvwxyz23456789";

  return Array.from(crypto.randomFillSync(new Uint32Array(length)))
    .map((n) => chars[n % chars.length])
    .join("");
}

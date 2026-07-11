import Vault from "../models/Vault.js";
import { encrypt, decrypt, generatePassword } from "../utils/encryption.js";

function toClient(entry, revealed = null) {
  return {
    id: entry._id,
    title: entry.title,
    username: entry.username,
    url: entry.url,
    folder: entry.folder,
    notes: entry.notes,
    password: revealed, // only populated when explicitly requested via /:id/reveal
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
  };
}

export async function getVaultEntries(req, res, next) {
  try {
    const { folder, search } = req.query;
    const filter = { user: req.user._id };
    if (folder) filter.folder = folder;
    if (search) filter.title = { $regex: search, $options: "i" };

    const entries = await Vault.find(filter).sort({ createdAt: -1 });
    res.json({ entries: entries.map((e) => toClient(e)) });
  } catch (err) {
    next(err);
  }
}

// @route GET /api/vault/:id/reveal - decrypts and returns plaintext password
export async function revealPassword(req, res, next) {
  try {
    const entry = await Vault.findOne({ _id: req.params.id, user: req.user._id });
    if (!entry) return res.status(404).json({ message: "Entry not found" });

    const password = decrypt({
      encryptedPassword: entry.encryptedPassword,
      iv: entry.iv,
      authTag: entry.authTag,
    });

    res.json({ password });
  } catch (err) {
    next(err);
  }
}

export async function createVaultEntry(req, res, next) {
  try {
    const { title, username, password, url, folder, notes } = req.body;
    if (!title || !password) {
      return res.status(400).json({ message: "title and password are required" });
    }

    const { encryptedPassword, iv, authTag } = encrypt(password);
    const entry = await Vault.create({
      user: req.user._id,
      title,
      username,
      encryptedPassword,
      iv,
      authTag,
      url,
      folder,
      notes,
    });

    res.status(201).json({ entry: toClient(entry) });
  } catch (err) {
    next(err);
  }
}

export async function updateVaultEntry(req, res, next) {
  try {
    const { title, username, password, url, folder, notes } = req.body;
    const update = { title, username, url, folder, notes };

    if (password) {
      const { encryptedPassword, iv, authTag } = encrypt(password);
      Object.assign(update, { encryptedPassword, iv, authTag });
    }

    const entry = await Vault.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      update,
      { new: true, runValidators: true }
    );
    if (!entry) return res.status(404).json({ message: "Entry not found" });
    res.json({ entry: toClient(entry) });
  } catch (err) {
    next(err);
  }
}

export async function deleteVaultEntry(req, res, next) {
  try {
    const entry = await Vault.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!entry) return res.status(404).json({ message: "Entry not found" });
    res.json({ message: "Entry deleted" });
  } catch (err) {
    next(err);
  }
}

// @route GET /api/vault/generate?length=16
export function generatePasswordEndpoint(req, res) {
  const length = Math.min(Math.max(Number(req.query.length) || 16, 8), 64);
  res.json({ password: generatePassword(length) });
}

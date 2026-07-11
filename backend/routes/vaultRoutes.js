import express from "express";
import {
  getVaultEntries,
  revealPassword,
  createVaultEntry,
  updateVaultEntry,
  deleteVaultEntry,
  generatePasswordEndpoint,
} from "../controllers/vaultController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.use(protect);

router.get("/", getVaultEntries);
router.get("/generate", generatePasswordEndpoint);
router.get("/:id/reveal", revealPassword);
router.post("/", createVaultEntry);
router.put("/:id", updateVaultEntry);
router.delete("/:id", deleteVaultEntry);

export default router;

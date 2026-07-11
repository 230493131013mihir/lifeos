import express from "express";
import {
  getJournalEntries,
  upsertJournalEntry,
  deleteJournalEntry,
} from "../controllers/journalController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.use(protect);

router.get("/", getJournalEntries);
router.put("/:date", upsertJournalEntry);
router.delete("/:date", deleteJournalEntry);

export default router;

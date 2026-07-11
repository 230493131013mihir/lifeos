import express from "express";
import {
  getExpenses,
  getSummary,
  exportCsv,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../controllers/expenseController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.use(protect);

router.get("/", getExpenses);
router.get("/summary", getSummary);
router.get("/export.csv", exportCsv);
router.post("/", createExpense);
router.put("/:id", updateExpense);
router.delete("/:id", deleteExpense);

export default router;

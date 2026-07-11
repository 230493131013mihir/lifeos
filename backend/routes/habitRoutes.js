import express from "express";
import {
  getHabits,
  createHabit,
  toggleHabitDay,
  updateHabit,
  deleteHabit,
} from "../controllers/habitController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.use(protect);

router.get("/", getHabits);
router.post("/", createHabit);
router.patch("/:id/toggle", toggleHabitDay);
router.put("/:id", updateHabit);
router.delete("/:id", deleteHabit);

export default router;

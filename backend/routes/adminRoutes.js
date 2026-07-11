import express from "express";
import {
  deleteUser,
  getAnalytics,
  getLogs,
  getReports,
  getSettings,
  getUsers,
  updateSettings,
  updateUser,
} from "../controllers/adminController.js";
import { protect, requireAdmin } from "../middleware/auth.js";

const router = express.Router();
router.use(protect, requireAdmin);

router.get("/analytics", getAnalytics);
router.get("/users", getUsers);
router.patch("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);
router.get("/logs", getLogs);
router.get("/reports", getReports);
router.get("/settings", getSettings);
router.put("/settings", updateSettings);

export default router;

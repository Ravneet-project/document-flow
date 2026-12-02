
import express from "express";
import { getActivityLogs } from "../controllers/activityController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get logged-in user's activity logs
router.get("/", protect, getActivityLogs);

export default router;

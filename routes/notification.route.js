import express from "express";
import {
  deleteNotification,
  getUserNotifications,
  markNotificationAsRead,
} from "../controllers/notification.controller.js";
import protectedRoute from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", protectedRoute, getUserNotifications);

router.put("/:id/read", protectedRoute, markNotificationAsRead);
router.delete("/:id", protectedRoute, deleteNotification);

export default router;

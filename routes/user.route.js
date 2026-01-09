import express from "express";
import protectedRoute from "../middleware/auth.middleware.js";
import {
  getSuggestions,
  getPublicProfile,
  updateProfile,
} from "../controllers/user.controller.js";

const router = express.Router();

router.get("/suggestions", protectedRoute, getSuggestions);
router.get("/:username", protectedRoute, getPublicProfile);
router.put("/updateProfile", protectedRoute, updateProfile);

export default router;

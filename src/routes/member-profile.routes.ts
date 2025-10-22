// src/routes/member-profile.routes.ts
import { Router } from "express";
import { memberProfileController } from "../container";
import { authenticate } from "../../middleware/auth";

const router = Router();

// All profile routes require authentication
router.use(authenticate);

// GET /api/members/:memberId/profile
router.get("/members/:memberId/profile", (req, res, next) =>
  memberProfileController.getProfile(req, res, next)
);

// POST /api/members/:memberId/profile
router.post("/members/:memberId/profile", (req, res, next) =>
  memberProfileController.createProfile(req, res, next)
);

// PUT /api/members/:memberId/profile
router.put("/members/:memberId/profile", (req, res, next) =>
  memberProfileController.updateProfile(req, res, next)
);

// DELETE /api/members/:memberId/profile
router.delete("/members/:memberId/profile", (req, res, next) =>
  memberProfileController.deleteProfile(req, res, next)
);

export default router;
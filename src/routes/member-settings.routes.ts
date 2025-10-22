// src/routes/member-settings.routes.ts
import { Router } from "express";
import { memberSettingsController } from "../container";
import { authenticate } from "../../middleware/auth";

const router = Router();

// All settings routes require authentication
router.use(authenticate);

// GET /api/members/:memberId/settings
router.get("/members/:memberId/settings", (req, res, next) =>
  memberSettingsController.getSettings(req, res, next)
);

// POST /api/members/:memberId/settings
router.post("/members/:memberId/settings", (req, res, next) =>
  memberSettingsController.createSettings(req, res, next)
);

// PUT /api/members/:memberId/settings
router.put("/members/:memberId/settings", (req, res, next) =>
  memberSettingsController.updateSettings(req, res, next)
);

// DELETE /api/members/:memberId/settings
router.delete("/members/:memberId/settings", (req, res, next) =>
  memberSettingsController.deleteSettings(req, res, next)
);

export default router;
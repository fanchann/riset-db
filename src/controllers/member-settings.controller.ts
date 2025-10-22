// src/controllers/member-settings.controller.ts
import { Request, Response, NextFunction } from "express";
import { MemberSettingsService } from "../services";
import { BaseController } from "./base.controller";

export class MemberSettingsController extends BaseController {
  constructor(private settingsService: MemberSettingsService) {
    super();
  }

  // GET /api/members/:memberId/settings
  async getSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const memberId = this.validateIdParam(req, res, "memberId");
      if (!memberId) return;

      const user = this.getUserFromRequest(req);
      if (!user || user.memberId !== memberId) {
        this.sendError(res, "Forbidden", "You can only view your own settings", 403);
        return;
      }

      const result = await this.settingsService.getSettingsByMemberId(memberId);
      this.sendServiceResult(res, result);
    } catch (error) {
      next(error);
    }
  }

  // POST /api/members/:memberId/settings
  async createSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const memberId = this.validateIdParam(req, res, "memberId");
      if (!memberId) return;

      const user = this.getUserFromRequest(req);
      if (!user || user.memberId !== memberId) {
        this.sendError(res, "Forbidden", "You can only manage your own settings", 403);
        return;
      }

      const result = await this.settingsService.createOrUpdateSettings(memberId, req.body);
      this.sendServiceResult(res, result, 201);
    } catch (error) {
      next(error);
    }
  }

  // PUT /api/members/:memberId/settings
  async updateSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const memberId = this.validateIdParam(req, res, "memberId");
      if (!memberId) return;

      const user = this.getUserFromRequest(req);
      if (!user || user.memberId !== memberId) {
        this.sendError(res, "Forbidden", "You can only manage your own settings", 403);
        return;
      }

      const result = await this.settingsService.updateSettings(memberId, req.body);
      this.sendServiceResult(res, result);
    } catch (error) {
      next(error);
    }
  }

  // DELETE /api/members/:memberId/settings
  async deleteSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const memberId = this.validateIdParam(req, res, "memberId");
      if (!memberId) return;

      const user = this.getUserFromRequest(req);
      if (!user || user.memberId !== memberId) {
        this.sendError(res, "Forbidden", "You can only manage your own settings", 403);
        return;
      }

      const result = await this.settingsService.deleteSettings(memberId);
      this.sendServiceResult(res, result);
    } catch (error) {
      next(error);
    }
  }
}
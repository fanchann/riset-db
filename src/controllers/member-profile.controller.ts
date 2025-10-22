// src/controllers/member-profile.controller.ts
import { Request, Response, NextFunction } from "express";
import { MemberProfileService } from "../services";
import { BaseController } from "./base.controller";

export class MemberProfileController extends BaseController {
  constructor(private profileService: MemberProfileService) {
    super();
  }

  // GET /api/members/:memberId/profile
  async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const memberId = this.validateIdParam(req, res, "memberId");
      if (!memberId) return;

      const result = await this.profileService.getProfileByMemberId(memberId);
      this.sendServiceResult(res, result);
    } catch (error) {
      next(error);
    }
  }

  // POST /api/members/:memberId/profile
  async createProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const memberId = this.validateIdParam(req, res, "memberId");
      if (!memberId) return;

      const user = this.getUserFromRequest(req);
      if (!user || user.memberId !== memberId) {
        this.sendError(res, "Forbidden", "You can only manage your own profile", 403);
        return;
      }

      const result = await this.profileService.createOrUpdateProfile(memberId, req.body);
      this.sendServiceResult(res, result, 201);
    } catch (error) {
      next(error);
    }
  }

  // PUT /api/members/:memberId/profile
  async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const memberId = this.validateIdParam(req, res, "memberId");
      if (!memberId) return;

      const user = this.getUserFromRequest(req);
      if (!user || user.memberId !== memberId) {
        this.sendError(res, "Forbidden", "You can only manage your own profile", 403);
        return;
      }

      const result = await this.profileService.updateProfile(memberId, req.body);
      this.sendServiceResult(res, result);
    } catch (error) {
      next(error);
    }
  }

  // DELETE /api/members/:memberId/profile
  async deleteProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const memberId = this.validateIdParam(req, res, "memberId");
      if (!memberId) return;

      const user = this.getUserFromRequest(req);
      if (!user || user.memberId !== memberId) {
        this.sendError(res, "Forbidden", "You can only manage your own profile", 403);
        return;
      }

      const result = await this.profileService.deleteProfile(memberId);
      this.sendServiceResult(res, result);
    } catch (error) {
      next(error);
    }
  }
}
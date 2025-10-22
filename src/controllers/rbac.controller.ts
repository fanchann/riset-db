// src/controllers/rbac.controller.ts
import { Request, Response, NextFunction } from "express";
import { RBACService } from "../services";
import { BaseController } from "./base.controller";

export class RBACController extends BaseController {
  constructor(private rbacService: RBACService) {
    super();
  }

  // ===== ROLE MANAGEMENT =====

  // GET /api/rbac/roles
  async getAllRoles(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const result = await this.rbacService.getAllRoles();
      this.sendServiceResult(res, result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/rbac/roles/:id
  async getRoleById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const roleId = this.validateIdParam(req, res);
      if (!roleId) return;

      const result = await this.rbacService.getRoleById(roleId);
      this.sendServiceResult(res, result);
    } catch (error) {
      next(error);
    }
  }

  // POST /api/rbac/roles
  async createRole(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const { name, description, isSystem } = req.body;

      if (!name) {
        this.sendError(res, "Validation error", "Role name is required", 400);
        return;
      }

      const result = await this.rbacService.createRole(name, description, isSystem);
      this.sendServiceResult(res, result, 201);
    } catch (error) {
      next(error);
    }
  }

  // ===== PERMISSION MANAGEMENT =====

  // GET /api/rbac/permissions
  async getAllPermissions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const result = await this.rbacService.getAllPermissions();
      this.sendServiceResult(res, result);
    } catch (error) {
      next(error);
    }
  }

  // POST /api/rbac/permissions
  async createPermission(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const { resource, action, description } = req.body;

      if (!resource || !action) {
        this.sendError(res, "Validation error", "Resource and action are required", 400);
        return;
      }

      const result = await this.rbacService.createPermission(resource, action, description);
      this.sendServiceResult(res, result, 201);
    } catch (error) {
      next(error);
    }
  }

  // ===== ROLE-PERMISSION ASSIGNMENT =====

  // POST /api/rbac/roles/:roleId/permissions
  async assignPermissionToRole(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const roleId = this.validateIdParam(req, res, "roleId");
      if (!roleId) return;

      const { permissionName } = req.body;

      if (!permissionName) {
        this.sendError(res, "Validation error", "Permission name is required", 400);
        return;
      }

      const result = await this.rbacService.assignPermissionToRole(roleId, permissionName);
      this.sendServiceResult(res, result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/rbac/roles/:roleId/permissions
  async getRolePermissions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const roleId = this.validateIdParam(req, res, "roleId");
      if (!roleId) return;

      const result = await this.rbacService.getRolePermissions(roleId);
      this.sendServiceResult(res, result);
    } catch (error) {
      next(error);
    }
  }

  // ===== MEMBER-ROLE ASSIGNMENT =====

  // POST /api/rbac/members/:memberId/roles
  async assignRoleToMember(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const memberId = this.validateIdParam(req, res, "memberId");
      if (!memberId) return;

      const { roleName } = req.body;

      if (!roleName) {
        this.sendError(res, "Validation error", "Role name is required", 400);
        return;
      }

      const result = await this.rbacService.assignRoleToMember(memberId, roleName);
      this.sendServiceResult(res, result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/rbac/members/:memberId/roles
  async getMemberRoles(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const memberId = this.validateIdParam(req, res, "memberId");
      if (!memberId) return;

      const result = await this.rbacService.getMemberRoles(memberId);
      this.sendServiceResult(res, result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/rbac/members/:memberId/permissions
  async getMemberPermissions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const memberId = this.validateIdParam(req, res, "memberId");
      if (!memberId) return;

      const result = await this.rbacService.getMemberPermissions(memberId);
      this.sendServiceResult(res, result);
    } catch (error) {
      next(error);
    }
  }

  // ===== UTILITY ENDPOINTS =====

  // GET /api/rbac/check-permission
  async checkPermission(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const user = this.getUserFromRequest(req);
      if (!user) return;

      const { permissionName } = req.query;

      if (!permissionName || typeof permissionName !== "string") {
        this.sendError(res, "Validation error", "Permission name is required", 400);
        return;
      }

      const hasPermission = await this.rbacService.hasPermission(user.memberId, permissionName);

      this.sendSuccess(res, { hasPermission });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/rbac/check-role
  async checkRole(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!this.requireAuth(req, res)) return;

      const user = this.getUserFromRequest(req);
      if (!user) return;

      const { roleName } = req.query;

      if (!roleName || typeof roleName !== "string") {
        this.sendError(res, "Validation error", "Role name is required", 400);
        return;
      }

      const hasRole = await this.rbacService.hasRole(user.memberId, roleName);

      this.sendSuccess(res, { hasRole });
    } catch (error) {
      next(error);
    }
  }
}
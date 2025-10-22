// src/routes/rbac.routes.ts
import { Router } from "express";
import { rbacController } from "../container";
import { authenticate, requirePermission } from "../../middleware/auth";

const router = Router();

// All RBAC routes require authentication
router.use(authenticate);

// ===== ROLE MANAGEMENT =====
// GET /api/rbac/roles
router.get("/rbac/roles", (req, res, next) =>
  rbacController.getAllRoles(req, res, next)
);

// GET /api/rbac/roles/:id
router.get("/rbac/roles/:id", (req, res, next) =>
  rbacController.getRoleById(req, res, next)
);

// POST /api/rbac/roles
router.post("/rbac/roles",
  requirePermission("roles.write"),
  (req, res, next) => rbacController.createRole(req, res, next)
);

// ===== PERMISSION MANAGEMENT =====
// GET /api/rbac/permissions
router.get("/rbac/permissions", (req, res, next) =>
  rbacController.getAllPermissions(req, res, next)
);

// POST /api/rbac/permissions
router.post("/rbac/permissions",
  requirePermission("permissions.write"),
  (req, res, next) => rbacController.createPermission(req, res, next)
);

// ===== ROLE-PERMISSION ASSIGNMENT =====
// POST /api/rbac/roles/:roleId/permissions
router.post("/rbac/roles/:roleId/permissions",
  requirePermission("roles.write"),
  (req, res, next) => rbacController.assignPermissionToRole(req, res, next)
);

// GET /api/rbac/roles/:roleId/permissions
router.get("/rbac/roles/:roleId/permissions", (req, res, next) =>
  rbacController.getRolePermissions(req, res, next)
);

// ===== MEMBER-ROLE ASSIGNMENT =====
// POST /api/rbac/members/:memberId/roles
router.post("/rbac/members/:memberId/roles",
  requirePermission("members.write"),
  (req, res, next) => rbacController.assignRoleToMember(req, res, next)
);

// GET /api/rbac/members/:memberId/roles
router.get("/rbac/members/:memberId/roles", (req, res, next) =>
  rbacController.getMemberRoles(req, res, next)
);

// GET /api/rbac/members/:memberId/permissions
router.get("/rbac/members/:memberId/permissions", (req, res, next) =>
  rbacController.getMemberPermissions(req, res, next)
);

// ===== UTILITY ENDPOINTS =====
// GET /api/rbac/check-permission?permissionName=...
router.get("/rbac/check-permission", (req, res, next) =>
  rbacController.checkPermission(req, res, next)
);

// GET /api/rbac/check-role?roleName=...
router.get("/rbac/check-role", (req, res, next) =>
  rbacController.checkRole(req, res, next)
);

export default router;
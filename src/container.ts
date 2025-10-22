// src/container.ts
import {
  MemberProfileRepository,
  MemberSettingsRepository,
  RoleRepository,
  PermissionRepository,
  MemberRoleRepository,
  RolePermissionRepository,
} from "./repositories";
import {
  MemberProfileService,
  MemberSettingsService,
  RBACService,
} from "./services";
import {
  MemberProfileController,
  MemberSettingsController,
  RBACController,
} from "./controllers";

// Repositories
const memberProfileRepository = new MemberProfileRepository();
const memberSettingsRepository = new MemberSettingsRepository();
const roleRepository = new RoleRepository();
const permissionRepository = new PermissionRepository();
const memberRoleRepository = new MemberRoleRepository();
const rolePermissionRepository = new RolePermissionRepository();

// Services
const memberProfileService = new MemberProfileService(memberProfileRepository);
const memberSettingsService = new MemberSettingsService(memberSettingsRepository);
const rbacService = new RBACService(
  roleRepository,
  permissionRepository,
  memberRoleRepository,
  rolePermissionRepository
);

// Controllers
const memberProfileController = new MemberProfileController(memberProfileService);
const memberSettingsController = new MemberSettingsController(memberSettingsService);
const rbacController = new RBACController(rbacService);

// Export all instances
export {
  // Repositories
  memberProfileRepository,
  memberSettingsRepository,
  roleRepository,
  permissionRepository,
  memberRoleRepository,
  rolePermissionRepository,

  // Services
  memberProfileService,
  memberSettingsService,
  rbacService,

  // Controllers
  memberProfileController,
  memberSettingsController,
  rbacController,
};
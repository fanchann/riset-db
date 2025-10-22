// src/repositories/role-permission.repository.ts
import { eq, and } from "drizzle-orm";
import { rolePermissions } from "../../db/schema";
import { BaseRepository } from "./base.repository";

export class RolePermissionRepository extends BaseRepository<typeof rolePermissions> {
  constructor() {
    super(rolePermissions);
  }

  async findByRoleId(roleId: string) {
    return this.findManyWhere(eq(rolePermissions.roleId, roleId));
  }

  async findByPermissionId(permissionId: string) {
    return this.findManyWhere(eq(rolePermissions.permissionId, permissionId));
  }

  async findByRoleAndPermission(roleId: string, permissionId: string) {
    // Use separate queries for simplicity
    const rolePermissionsData = await this.findByRoleId(roleId);
    return rolePermissionsData.data.find(rp => rp.permissionId === permissionId) || null;
  }

  async assignPermissionToRole(roleId: string, permissionId: string) {
    // Check if already exists
    const existing = await this.findByRoleAndPermission(roleId, permissionId);
    if (existing) {
      return existing;
    }

    return this.create({
      roleId,
      permissionId,
    });
  }

  async removePermissionFromRole(roleId: string, permissionId: string) {
    const result = await this.db
      .delete(rolePermissions)
      .where(
        and(
          eq(rolePermissions.roleId, roleId),
          eq(rolePermissions.permissionId, permissionId)
        )
      )
      .returning();

    return result.length > 0;
  }

  async getRolePermissionIds(roleId: string) {
    const rolePermissionsData = await this.findByRoleId(roleId);
    return rolePermissionsData.data.map(rp => rp.permissionId);
  }
}
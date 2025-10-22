// src/services/rbac.service.ts
import {
  RoleRepository,
  PermissionRepository,
  MemberRoleRepository,
  RolePermissionRepository
} from "../repositories";
import { ServiceResult } from "./base.service";

export class RBACService {
  constructor(
    private roleRepository: RoleRepository,
    private permissionRepository: PermissionRepository,
    private memberRoleRepository: MemberRoleRepository,
    private rolePermissionRepository: RolePermissionRepository
  ) {}

  // Role management
  async createRole(name: string, description?: string, isSystem: boolean = false): Promise<ServiceResult> {
    try {
      // Check if role already exists
      const existingRole = await this.roleRepository.findByName(name);
      if (existingRole) {
        return {
          success: false,
          error: "Conflict",
          message: "Role with this name already exists",
        };
      }

      const role = await this.roleRepository.create({
        name,
        description,
        isSystem,
      });

      return {
        success: true,
        data: role,
        message: "Role created successfully",
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async getRoleById(id: string): Promise<ServiceResult> {
    try {
      const role = await this.roleRepository.findById(id);
      if (!role) {
        return {
          success: false,
          error: "Not found",
          message: "Role not found",
        };
      }

      return {
        success: true,
        data: role,
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async getAllRoles(): Promise<ServiceResult> {
    try {
      const result = await this.roleRepository.findMany();
      return {
        success: true,
        data: result.data,
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  // Permission management
  async createPermission(resource: string, action: string, description?: string): Promise<ServiceResult> {
    try {
      const name = `${resource}.${action}`;

      // Check if permission already exists
      const existingPermission = await this.permissionRepository.findByName(name);
      if (existingPermission) {
        return {
          success: false,
          error: "Conflict",
          message: "Permission with this name already exists",
        };
      }

      const permission = await this.permissionRepository.create({
        name,
        resource,
        action,
        description,
      });

      return {
        success: true,
        data: permission,
        message: "Permission created successfully",
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async getAllPermissions(): Promise<ServiceResult> {
    try {
      const result = await this.permissionRepository.findMany();
      return {
        success: true,
        data: result.data,
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  // Role-Permission assignment
  async assignPermissionToRole(roleId: string, permissionName: string): Promise<ServiceResult> {
    try {
      // Get permission by name
      const permission = await this.permissionRepository.findByName(permissionName);
      if (!permission) {
        return {
          success: false,
          error: "Not found",
          message: "Permission not found",
        };
      }

      // Check if role exists
      const role = await this.roleRepository.findById(roleId);
      if (!role) {
        return {
          success: false,
          error: "Not found",
          message: "Role not found",
        };
      }

      // Assign permission to role
      const assignment = await this.rolePermissionRepository.assignPermissionToRole(roleId, permission.id);

      return {
        success: true,
        data: assignment,
        message: "Permission assigned to role successfully",
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async getRolePermissions(roleId: string): Promise<ServiceResult> {
    try {
      const rolePermissions = await this.rolePermissionRepository.findByRoleId(roleId);
      const permissionIds = rolePermissions.data.map(rp => rp.permissionId);

      if (permissionIds.length === 0) {
        return {
          success: true,
          data: [],
        };
      }

      const permissions = [];
      for (const permissionId of permissionIds) {
        const permission = await this.permissionRepository.findById(permissionId);
        if (permission) permissions.push(permission);
      }

      return {
        success: true,
        data: permissions,
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  // Member-Role assignment
  async assignRoleToMember(memberId: string, roleName: string): Promise<ServiceResult> {
    try {
      // Get role by name
      const role = await this.roleRepository.findByName(roleName);
      if (!role) {
        return {
          success: false,
          error: "Not found",
          message: "Role not found",
        };
      }

      // Assign role to member
      const assignment = await this.memberRoleRepository.assignRoleToMember(memberId, role.id);

      return {
        success: true,
        data: assignment,
        message: "Role assigned to member successfully",
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async getMemberRoles(memberId: string): Promise<ServiceResult> {
    try {
      const memberRoles = await this.memberRoleRepository.findByMemberId(memberId);
      const roleIds = memberRoles.data.map(mr => mr.roleId);

      if (roleIds.length === 0) {
        return {
          success: true,
          data: [],
        };
      }

      const roles = await this.roleRepository.findByIds(roleIds);

      return {
        success: true,
        data: roles,
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async getMemberPermissions(memberId: string): Promise<ServiceResult> {
    try {
      // Get member roles
      const memberRolesResult = await this.getMemberRoles(memberId);
      if (!memberRolesResult.success) {
        return memberRolesResult;
      }

      const roles = memberRolesResult.data;
      const roleIds = roles.map((role: any) => role.id);

      // Get all permissions for these roles
      const allPermissions = new Set();

      for (const roleId of roleIds) {
        const rolePermissionsResult = await this.getRolePermissions(roleId);
        if (rolePermissionsResult.success) {
          rolePermissionsResult.data.forEach((permission: any) => {
            allPermissions.add(permission);
          });
        }
      }

      return {
        success: true,
        data: Array.from(allPermissions),
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async hasPermission(memberId: string, permissionName: string): Promise<boolean> {
    try {
      const permissionsResult = await this.getMemberPermissions(memberId);
      if (!permissionsResult.success) {
        return false;
      }

      const permissions = permissionsResult.data as any[];
      return permissions.some((permission: any) => permission.name === permissionName);
    } catch (error) {
      return false;
    }
  }

  async hasRole(memberId: string, roleName: string): Promise<boolean> {
    try {
      const rolesResult = await this.getMemberRoles(memberId);
      if (!rolesResult.success) {
        return false;
      }

      const roles = rolesResult.data as any[];
      return roles.some((role: any) => role.name === roleName);
    } catch (error) {
      return false;
    }
  }
}
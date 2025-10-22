// db/helpers.ts
import { eq } from "drizzle-orm";
import { db } from "./index";
import {
  members,
  memberProfiles,
  memberSettings,
  memberMetadata,
  oauthTokens,
  type Member,
  type NewMember,
  type MemberProfile,
  type MemberSettings,
} from "./schema";

// ==========================================
// MEMBER HELPERS
// ==========================================

/**
 * Get complete member data with all relations
 */
export const getFullMember = async (memberId: string) => {
  return db.query.members.findFirst({
    where: eq(members.id, memberId),
    with: {
      profile: true,
      settings: true,
      metadata: true,
      tokens: true,
    },
  });
};

/**
 * Get member by email
 */
export const getMemberByEmail = async (email: string) => {
  return db.query.members.findFirst({
    where: eq(members.email, email),
    with: {
      profile: true,
      settings: true,
    },
  });
};

/**
 * Create member with default settings
 */
export const createMemberWithDefaults = async (data: NewMember) => {
  return db.transaction(async (tx) => {
    // Create member
    const [member] = await tx.insert(members).values(data).returning();

    // Create default settings
    await tx.insert(memberSettings).values({
      memberId: member.id,
      theme: "light",
      language: "en",
      emailNotifications: true,
      pushNotifications: true,
    });

    // Create empty metadata
    await tx.insert(memberMetadata).values({
      memberId: member.id,
      data: {},
    });

    return member;
  });
};

/**
 * Update member profile
 */
export const updateMemberProfile = async (
  memberId: string,
  profileData: Partial<MemberProfile>
) => {
  // Check if profile exists
  const existing = await db.query.memberProfiles.findFirst({
    where: eq(memberProfiles.memberId, memberId),
  });

  if (existing) {
    // Update existing
    return db
      .update(memberProfiles)
      .set({ ...profileData, updatedAt: new Date() })
      .where(eq(memberProfiles.memberId, memberId))
      .returning();
  } else {
    // Create new
    return db
      .insert(memberProfiles)
      .values({ memberId, ...profileData } as any)
      .returning();
  }
};

/**
 * Update member settings
 */
export const updateMemberSettings = async (
  memberId: string,
  settingsData: Partial<MemberSettings>
) => {
  return db
    .update(memberSettings)
    .set({ ...settingsData, updatedAt: new Date() })
    .where(eq(memberSettings.memberId, memberId))
    .returning();
};

/**
 * Update member metadata (merge with existing)
 */
export const updateMemberMetadata = async (
  memberId: string,
  newData: Record<string, any>
) => {
  const existing = await db.query.memberMetadata.findFirst({
    where: eq(memberMetadata.memberId, memberId),
  });

  const mergedData = {
    ...(existing?.data || {}),
    ...newData,
  };

  if (existing) {
    return db
      .update(memberMetadata)
      .set({ data: mergedData, updatedAt: new Date() })
      .where(eq(memberMetadata.memberId, memberId))
      .returning();
  } else {
    return db
      .insert(memberMetadata)
      .values({ memberId, data: mergedData })
      .returning();
  }
};

/**
 * Soft delete member (set isActive to false)
 */
export const softDeleteMember = async (memberId: string) => {
  return db
    .update(members)
    .set({ isActive: false, updatedAt: new Date() })
    .where(eq(members.id, memberId))
    .returning();
};

// ==========================================
// TOKEN HELPERS
// ==========================================

/**
 * Get valid token for member
 */
export const getValidToken = async (memberId: string) => {
  return db.query.oauthTokens.findFirst({
    where: eq(oauthTokens.memberId, memberId),
    orderBy: (tokens, { desc }) => [desc(tokens.createdAt)],
  });
};

/**
 * Cleanup expired tokens
 */
export const cleanupExpiredTokens = async () => {
  const now = new Date();
  return db.delete(oauthTokens).where(eq(oauthTokens.expiresAt, now));
};

// ==========================================
// SEARCH HELPERS
// ==========================================

/**
 * Search members (reusable for API endpoint)
 */
export const searchMembers = async (
  playUri: string,
  searchText: string,
  limit = 50
) => {
  const { or, ilike, and } = await import("drizzle-orm");

  return db
    .select()
    .from(members)
    .where(
      and(
        eq(members.playUri, playUri),
        or(
          ilike(members.name, `%${searchText}%`),
          ilike(members.email, `%${searchText}%`)
        ),
        eq(members.isActive, true)
      )
    )
    .limit(limit);
};

// ==========================================
// RBAC HELPERS
// ==========================================

import {
  roles,
  permissions,
  memberRoles,
  rolePermissions,
  type Role,
  type Permission,
} from "./schema";

/**
 * Get member with all roles and permissions
 */
export const getMemberWithRoles = async (memberId: string) => {
  return db.query.members.findFirst({
    where: eq(members.id, memberId),
    with: {
      memberRoles: {
        with: {
          role: {
            with: {
              rolePermissions: {
                with: {
                  permission: true,
                },
              },
            },
          },
        },
      },
    },
  });
};

/**
 * Assign role to member
 */
export const assignRoleToMember = async (
  memberId: string,
  roleName: string
) => {
  // Find role by name
  const role = await db.query.roles.findFirst({
    where: eq(roles.name, roleName),
  });

  if (!role) {
    throw new Error(`Role '${roleName}' not found`);
  }

  // Check if already assigned
  const existing = await db.query.memberRoles.findFirst({
    where: (memberRoles, { and, eq }) =>
      and(
        eq(memberRoles.memberId, memberId),
        eq(memberRoles.roleId, role.id)
      ),
  });

  if (existing) {
    return existing;
  }

  // Assign role
  return db
    .insert(memberRoles)
    .values({ memberId, roleId: role.id })
    .returning();
};

/**
 * Remove role from member
 */
export const removeRoleFromMember = async (
  memberId: string,
  roleName: string
) => {
  const role = await db.query.roles.findFirst({
    where: eq(roles.name, roleName),
  });

  if (!role) {
    throw new Error(`Role '${roleName}' not found`);
  }

  const { and } = await import("drizzle-orm");

  return db
    .delete(memberRoles)
    .where(
      and(
        eq(memberRoles.memberId, memberId),
        eq(memberRoles.roleId, role.id)
      )
    );
};

/**
 * Check if member has specific permission
 */
export const memberHasPermission = async (
  memberId: string,
  permissionName: string
): Promise<boolean> => {
  const memberData = await getMemberWithRoles(memberId);

  if (!memberData) return false;

  // Check all roles for the permission
  for (const memberRole of memberData.memberRoles) {
    const hasPermission = memberRole.role.rolePermissions.some(
      (rp) => rp.permission.name === permissionName
    );
    if (hasPermission) return true;
  }

  return false;
};

/**
 * Check if member has specific role
 */
export const memberHasRole = async (
  memberId: string,
  roleName: string
): Promise<boolean> => {
  const role = await db.query.roles.findFirst({
    where: eq(roles.name, roleName),
  });

  if (!role) return false;

  const { and } = await import("drizzle-orm");

  const memberRole = await db.query.memberRoles.findFirst({
    where: and(
      eq(memberRoles.memberId, memberId),
      eq(memberRoles.roleId, role.id)
    ),
  });

  return !!memberRole;
};

/**
 * Get all member permissions (flattened)
 */
export const getMemberPermissions = async (
  memberId: string
): Promise<Permission[]> => {
  const memberData = await getMemberWithRoles(memberId);

  if (!memberData) return [];

  const permissionsSet = new Set<Permission>();

  for (const memberRole of memberData.memberRoles) {
    for (const rp of memberRole.role.rolePermissions) {
      permissionsSet.add(rp.permission);
    }
  }

  return Array.from(permissionsSet);
};

/**
 * Create a new role
 */
export const createRole = async (
  name: string,
  description?: string,
  isSystem = false
) => {
  return db
    .insert(roles)
    .values({ name, description, isSystem })
    .returning();
};

/**
 * Create a new permission
 */
export const createPermission = async (
  resource: string,
  action: string,
  description?: string
) => {
  const name = `${resource}.${action}`;
  return db
    .insert(permissions)
    .values({ name, resource, action, description })
    .returning();
};

/**
 * Assign permission to role
 */
export const assignPermissionToRole = async (
  roleName: string,
  permissionName: string
) => {
  const role = await db.query.roles.findFirst({
    where: eq(roles.name, roleName),
  });

  const permission = await db.query.permissions.findFirst({
    where: eq(permissions.name, permissionName),
  });

  if (!role || !permission) {
    throw new Error("Role or permission not found");
  }

  // Check if already assigned
  const { and } = await import("drizzle-orm");
  const existing = await db.query.rolePermissions.findFirst({
    where: and(
      eq(rolePermissions.roleId, role.id),
      eq(rolePermissions.permissionId, permission.id)
    ),
  });

  if (existing) return existing;

  return db
    .insert(rolePermissions)
    .values({ roleId: role.id, permissionId: permission.id })
    .returning();
};
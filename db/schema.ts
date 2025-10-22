// db/schema.ts
import {
  pgTable,
  varchar,
  timestamp,
  uuid,
  text,
  boolean,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ==========================================
// CORE TABLES - Base entities yang jarang berubah
// ==========================================

// Members table - Keep it simple
export const members = pgTable("members", {
  id: uuid("id").defaultRandom().primaryKey(),
  uuid: uuid("uuid").defaultRandom().unique().notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  playUri: varchar("play_uri", { length: 500 }),
  avatarUrl: varchar("avatar_url", { length: 500 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  emailIdx: index("members_email_idx").on(table.email),
}));

// OAuth tokens table
export const oauthTokens = pgTable("oauth_tokens", {
  id: uuid("id").defaultRandom().primaryKey(),
  memberId: uuid("member_id")
    .references(() => members.id, { onDelete: "cascade" })
    .notNull(),
  accessToken: text("access_token").notNull(),
  refreshToken: text("refresh_token").notNull().unique(),
  tokenType: varchar("token_type", { length: 50 }).default("Bearer"),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ==========================================
// EXTENSION TABLES - Untuk scalability
// ==========================================

// Member profiles - Untuk data tambahan yang optional
export const memberProfiles = pgTable("member_profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  memberId: uuid("member_id")
    .references(() => members.id, { onDelete: "cascade" })
    .unique()
    .notNull(),
  bio: text("bio"),
  phone: varchar("phone", { length: 20 }),
  company: varchar("company", { length: 255 }),
  position: varchar("position", { length: 255 }),
  location: varchar("location", { length: 255 }),
  website: varchar("website", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Member settings - Untuk preferences & configuration
export const memberSettings = pgTable("member_settings", {
  id: uuid("id").defaultRandom().primaryKey(),
  memberId: uuid("member_id")
    .references(() => members.id, { onDelete: "cascade" })
    .unique()
    .notNull(),
  theme: varchar("theme", { length: 20 }).default("light"),
  language: varchar("language", { length: 10 }).default("en"),
  timezone: varchar("timezone", { length: 50 }),
  emailNotifications: boolean("email_notifications").default(true),
  pushNotifications: boolean("push_notifications").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ==========================================
// FLEXIBLE TABLE - Untuk data yang sering berubah
// ==========================================

// Member metadata - JSONB untuk flexibility
export const memberMetadata = pgTable("member_metadata", {
  id: uuid("id").defaultRandom().primaryKey(),
  memberId: uuid("member_id")
    .references(() => members.id, { onDelete: "cascade" })
    .unique()
    .notNull(),
  data: jsonb("data").notNull().$type<Record<string, any>>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ==========================================
// RBAC TABLES - Role-Based Access Control
// ==========================================

// Roles table - Define available roles
export const roles = pgTable("roles", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 50 }).unique().notNull(), // 'admin', 'user', 'moderator'
  description: text("description"),
  isSystem: boolean("is_system").default(false), // System roles can't be deleted
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  nameIdx: index("roles_name_idx").on(table.name),
}));

// Permissions table - Define available permissions
export const permissions = pgTable("permissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).unique().notNull(), // 'members.read', 'members.write'
  resource: varchar("resource", { length: 50 }).notNull(), // 'members', 'posts', 'settings'
  action: varchar("action", { length: 50 }).notNull(), // 'read', 'write', 'delete', 'admin'
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  nameIdx: index("permissions_name_idx").on(table.name),
  resourceIdx: index("permissions_resource_idx").on(table.resource),
}));

// Member roles - Many-to-many between members and roles
export const memberRoles = pgTable("member_roles", {
  id: uuid("id").defaultRandom().primaryKey(),
  memberId: uuid("member_id")
    .references(() => members.id, { onDelete: "cascade" })
    .notNull(),
  roleId: uuid("role_id")
    .references(() => roles.id, { onDelete: "cascade" })
    .notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  memberRoleIdx: index("member_roles_member_role_idx").on(table.memberId, table.roleId),
}));

// Role permissions - Many-to-many between roles and permissions
export const rolePermissions = pgTable("role_permissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  roleId: uuid("role_id")
    .references(() => roles.id, { onDelete: "cascade" })
    .notNull(),
  permissionId: uuid("permission_id")
    .references(() => permissions.id, { onDelete: "cascade" })
    .notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  rolePermissionIdx: index("role_permissions_role_permission_idx").on(table.roleId, table.permissionId),
}));

// ==========================================
// RELATIONS - One place to manage all relations
// ==========================================

export const membersRelations = relations(members, ({ one, many }) => ({
  // One-to-one
  profile: one(memberProfiles, {
    fields: [members.id],
    references: [memberProfiles.memberId],
  }),
  settings: one(memberSettings, {
    fields: [members.id],
    references: [memberSettings.memberId],
  }),
  metadata: one(memberMetadata, {
    fields: [members.id],
    references: [memberMetadata.memberId],
  }),
  // One-to-many
  tokens: many(oauthTokens),
  memberRoles: many(memberRoles),
}));

export const memberProfilesRelations = relations(memberProfiles, ({ one }) => ({
  member: one(members, {
    fields: [memberProfiles.memberId],
    references: [members.id],
  }),
}));

export const memberSettingsRelations = relations(memberSettings, ({ one }) => ({
  member: one(members, {
    fields: [memberSettings.memberId],
    references: [members.id],
  }),
}));

export const memberMetadataRelations = relations(memberMetadata, ({ one }) => ({
  member: one(members, {
    fields: [memberMetadata.memberId],
    references: [members.id],
  }),
}));

export const oauthTokensRelations = relations(oauthTokens, ({ one }) => ({
  member: one(members, {
    fields: [oauthTokens.memberId],
    references: [members.id],
  }),
}));

export const rolesRelations = relations(roles, ({ many }) => ({
  memberRoles: many(memberRoles),
  rolePermissions: many(rolePermissions),
}));

export const permissionsRelations = relations(permissions, ({ many }) => ({
  rolePermissions: many(rolePermissions),
}));

export const memberRolesRelations = relations(memberRoles, ({ one }) => ({
  member: one(members, {
    fields: [memberRoles.memberId],
    references: [members.id],
  }),
  role: one(roles, {
    fields: [memberRoles.roleId],
    references: [roles.id],
  }),
}));

export const rolePermissionsRelations = relations(rolePermissions, ({ one }) => ({
  role: one(roles, {
    fields: [rolePermissions.roleId],
    references: [roles.id],
  }),
  permission: one(permissions, {
    fields: [rolePermissions.permissionId],
    references: [permissions.id],
  }),
}));

// ==========================================
// TYPES - Export untuk type safety
// ==========================================

export type Member = typeof members.$inferSelect;
export type NewMember = typeof members.$inferInsert;

export type OAuthToken = typeof oauthTokens.$inferSelect;
export type NewOAuthToken = typeof oauthTokens.$inferInsert;

export type MemberProfile = typeof memberProfiles.$inferSelect;
export type NewMemberProfile = typeof memberProfiles.$inferInsert;

export type MemberSettings = typeof memberSettings.$inferSelect;
export type NewMemberSettings = typeof memberSettings.$inferInsert;

export type MemberMetadata = typeof memberMetadata.$inferSelect;
export type NewMemberMetadata = typeof memberMetadata.$inferInsert;

export type Role = typeof roles.$inferSelect;
export type NewRole = typeof roles.$inferInsert;

export type Permission = typeof permissions.$inferSelect;
export type NewPermission = typeof permissions.$inferInsert;

export type MemberRole = typeof memberRoles.$inferSelect;
export type NewMemberRole = typeof memberRoles.$inferInsert;

export type RolePermission = typeof rolePermissions.$inferSelect;
export type NewRolePermission = typeof rolePermissions.$inferInsert;
// db/seed-rbac.ts
import { db } from "./index";
import {
  createRole,
  createPermission,
  assignPermissionToRole,
} from "./helpers";

/**
 * Seed initial roles and permissions
 */
async function seedRBAC() {
  console.log("🌱 Seeding RBAC data...");

  try {
    // Create roles
    console.log("Creating roles...");
    const [adminRole] = await createRole("admin", "Administrator with full access", true);
    const [moderatorRole] = await createRole("moderator", "Moderator with limited admin access", true);
    const [userRole] = await createRole("user", "Regular user", true);

    console.log("✅ Roles created:", { adminRole, moderatorRole, userRole });

    // Create permissions
    console.log("Creating permissions...");
    
    // Member permissions
    await createPermission("members", "read", "View members");
    await createPermission("members", "write", "Create/update members");
    await createPermission("members", "delete", "Delete members");
    await createPermission("members", "admin", "Full member management");

    // Settings permissions
    await createPermission("settings", "read", "View settings");
    await createPermission("settings", "write", "Update settings");
    await createPermission("settings", "admin", "Full settings management");

    // Content permissions
    await createPermission("content", "read", "View content");
    await createPermission("content", "write", "Create/update content");
    await createPermission("content", "delete", "Delete content");
    await createPermission("content", "moderate", "Moderate content");

    console.log("✅ Permissions created");

    // Assign permissions to roles
    console.log("Assigning permissions to roles...");

    // Admin - Full access
    await assignPermissionToRole("admin", "members.read");
    await assignPermissionToRole("admin", "members.write");
    await assignPermissionToRole("admin", "members.delete");
    await assignPermissionToRole("admin", "members.admin");
    await assignPermissionToRole("admin", "settings.read");
    await assignPermissionToRole("admin", "settings.write");
    await assignPermissionToRole("admin", "settings.admin");
    await assignPermissionToRole("admin", "content.read");
    await assignPermissionToRole("admin", "content.write");
    await assignPermissionToRole("admin", "content.delete");
    await assignPermissionToRole("admin", "content.moderate");

    // Moderator - Limited admin access
    await assignPermissionToRole("moderator", "members.read");
    await assignPermissionToRole("moderator", "content.read");
    await assignPermissionToRole("moderator", "content.write");
    await assignPermissionToRole("moderator", "content.moderate");
    await assignPermissionToRole("moderator", "settings.read");

    // User - Basic access
    await assignPermissionToRole("user", "members.read");
    await assignPermissionToRole("user", "content.read");
    await assignPermissionToRole("user", "content.write");
    await assignPermissionToRole("user", "settings.read");

    console.log("✅ Permissions assigned to roles");

    console.log("🎉 RBAC seed completed successfully!");
  } catch (error) {
    console.error("❌ Error seeding RBAC:", error);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  seedRBAC()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

export default seedRBAC;
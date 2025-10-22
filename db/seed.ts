import "dotenv/config";
import { db } from "./index";
import { members, oauthTokens } from "./schema";

async function seed() {
  console.log("🌱 Seeding database...");

  // Seed members
  const memberData = [
    {
      name: "John Doe",
      email: "john.doe@example.com",
      playUri: "spotify:user:john_doe",
      avatarUrl: "https://example.com/avatar/john.jpg",
      isActive: true,
    },
    {
      name: "Jane Smith",
      email: "jane.smith@example.com",
      playUri: "spotify:user:jane_smith",
      avatarUrl: "https://example.com/avatar/jane.jpg",
      isActive: true,
    },
    {
      name: "Bob Johnson",
      email: "bob.johnson@example.com",
      playUri: "spotify:user:bob_johnson",
      avatarUrl: "https://example.com/avatar/bob.jpg",
      isActive: true,
    },
    {
      name: "Alice Brown",
      email: "alice.brown@example.com",
      playUri: "spotify:user:alice_brown",
      avatarUrl: "https://example.com/avatar/alice.jpg",
      isActive: false,
    },
    {
      name: "Charlie Wilson",
      email: "charlie.wilson@example.com",
      playUri: "spotify:user:charlie_wilson",
      avatarUrl: "https://example.com/avatar/charlie.jpg",
      isActive: true,
    },
  ];

  console.log("📝 Inserting members...");
  const insertedMembers = await db.insert(members).values(memberData).returning();

  console.log(`✅ Inserted ${insertedMembers.length} members`);

  // Seed OAuth tokens for active members
  const activeMembers = insertedMembers.filter(member => member.isActive);

  console.log("🔐 Generating OAuth tokens...");
  const tokenPromises = activeMembers.map(async (member) => {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days from now

    return {
      memberId: member.id,
      accessToken: `access_token_${member.id}`,
      refreshToken: `refresh_token_${member.id}`,
      tokenType: "Bearer",
      expiresAt,
    };
  });

  const tokenData = await Promise.all(tokenPromises);
  const insertedTokens = await db.insert(oauthTokens).values(tokenData).returning();

  console.log(`✅ Inserted ${insertedTokens.length} OAuth tokens`);

  console.log("🎉 Seeding completed!");
  console.log("\n📊 Summary:");
  console.log(`   Members: ${insertedMembers.length}`);
  console.log(`   OAuth Tokens: ${insertedTokens.length}`);
  console.log("\n🔍 You can now test the API endpoints:");
  console.log("   GET /api/members?playUri=spotify:user:john_doe&searchText=john");
  console.log("   GET /members/" + insertedMembers[0].uuid);
  console.log("   GET /oauth/refreshtoken/refresh_token_" + insertedMembers[0].id);
}

seed().catch((error) => {
  console.error("❌ Seeding failed:", error);
  process.exit(1);
});
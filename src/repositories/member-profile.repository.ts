// src/repositories/member-profile.repository.ts
import { eq } from "drizzle-orm";
import { memberProfiles } from "../../db/schema";
import { BaseRepository } from "./base.repository";

export class MemberProfileRepository extends BaseRepository<typeof memberProfiles> {
  constructor() {
    super(memberProfiles);
  }

  async findByMemberId(memberId: string) {
    return this.findOne(eq(memberProfiles.memberId, memberId));
  }

  async updateByMemberId(memberId: string, data: any) {
    const result = await this.db
      .update(memberProfiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(memberProfiles.memberId, memberId))
      .returning();

    return result[0] || null;
  }

  async deleteByMemberId(memberId: string) {
    const result = await this.db
      .delete(memberProfiles)
      .where(eq(memberProfiles.memberId, memberId))
      .returning({ id: memberProfiles.id });

    return result.length > 0;
  }
}
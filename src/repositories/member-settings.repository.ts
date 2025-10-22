// src/repositories/member-settings.repository.ts
import { eq } from "drizzle-orm";
import { memberSettings } from "../../db/schema";
import { BaseRepository } from "./base.repository";

export class MemberSettingsRepository extends BaseRepository<typeof memberSettings> {
  constructor() {
    super(memberSettings);
  }

  async findByMemberId(memberId: string) {
    return this.findOne(eq(memberSettings.memberId, memberId));
  }

  async updateByMemberId(memberId: string, data: any) {
    const result = await this.db
      .update(memberSettings)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(memberSettings.memberId, memberId))
      .returning();

    return result[0] || null;
  }

  async deleteByMemberId(memberId: string) {
    const result = await this.db
      .delete(memberSettings)
      .where(eq(memberSettings.memberId, memberId))
      .returning({ id: memberSettings.id });

    return result.length > 0;
  }
}
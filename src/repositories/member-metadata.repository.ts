// src/repositories/member-metadata.repository.ts
import { eq } from "drizzle-orm";
import { memberMetadata } from "../../db/schema";
import { BaseRepository } from "./base.repository";

export class MemberMetadataRepository extends BaseRepository<typeof memberMetadata> {
  constructor() {
    super(memberMetadata);
  }

  async findByMemberId(memberId: string) {
    return this.findOne(eq(memberMetadata.memberId, memberId));
  }

  async updateByMemberId(memberId: string, data: any) {
    const result = await this.db
      .update(memberMetadata)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(memberMetadata.memberId, memberId))
      .returning();

    return result[0] || null;
  }

  async deleteByMemberId(memberId: string) {
    const result = await this.db
      .delete(memberMetadata)
      .where(eq(memberMetadata.memberId, memberId))
      .returning({ id: memberMetadata.id });

    return result.length > 0;
  }

  async getMetadataValue(memberId: string, key: string) {
    const metadata = await this.findByMemberId(memberId);
    if (!metadata) return null;

    return metadata.data[key] || null;
  }

  async setMetadataValue(memberId: string, key: string, value: any) {
    const existing = await this.findByMemberId(memberId);

    if (existing) {
      const updatedData = { ...existing.data, [key]: value };
      return this.updateByMemberId(memberId, { data: updatedData });
    } else {
      return this.create({
        memberId,
        data: { [key]: value },
      });
    }
  }
}
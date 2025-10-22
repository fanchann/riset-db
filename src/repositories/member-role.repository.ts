// src/repositories/member-role.repository.ts
import { eq, and } from "drizzle-orm";
import { memberRoles } from "../../db/schema";
import { BaseRepository } from "./base.repository";

export class MemberRoleRepository extends BaseRepository<typeof memberRoles> {
  constructor() {
    super(memberRoles);
  }

  async findByMemberId(memberId: string) {
    return this.findManyWhere(eq(memberRoles.memberId, memberId));
  }

  async findByRoleId(roleId: string) {
    return this.findManyWhere(eq(memberRoles.roleId, roleId));
  }

  async findByMemberAndRole(memberId: string, roleId: string) {
    // Use separate queries for simplicity
    const memberRolesData = await this.findByMemberId(memberId);
    return memberRolesData.data.find(mr => mr.roleId === roleId) || null;
  }

  async assignRoleToMember(memberId: string, roleId: string) {
    // Check if already exists
    const existing = await this.findByMemberAndRole(memberId, roleId);
    if (existing) {
      return existing;
    }

    return this.create({
      memberId,
      roleId,
    });
  }

  async removeRoleFromMember(memberId: string, roleId: string) {
    const result = await this.db
      .delete(memberRoles)
      .where(
        and(
          eq(memberRoles.memberId, memberId),
          eq(memberRoles.roleId, roleId)
        )
      )
      .returning();

    return result.length > 0;
  }

  async getMemberRoleIds(memberId: string) {
    const memberRolesData = await this.findByMemberId(memberId);
    return memberRolesData.data.map(mr => mr.roleId);
  }
}
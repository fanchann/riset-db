// src/repositories/role.repository.ts
import { eq, ilike } from "drizzle-orm";
import { roles } from "../../db/schema";
import { BaseRepository } from "./base.repository";

export class RoleRepository extends BaseRepository<typeof roles> {
  constructor() {
    super(roles);
  }

  async findByName(name: string) {
    return this.findOne(eq(roles.name, name));
  }

  async findSystemRoles() {
    return this.findManyWhere(eq(roles.isSystem, true));
  }

  async searchRoles(searchTerm: string) {
    return this.findManyWhere(ilike(roles.name, `%${searchTerm}%`));
  }

  async findByIds(ids: string[]) {
    const conditions = ids.map(id => eq(roles.id, id));
    // For simplicity, we'll do multiple queries
    const results = [];
    for (const id of ids) {
      const role = await this.findById(id);
      if (role) results.push(role);
    }
    return results;
  }
}
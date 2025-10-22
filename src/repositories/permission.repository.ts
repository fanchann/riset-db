// src/repositories/permission.repository.ts
import { eq, ilike, and } from "drizzle-orm";
import { permissions } from "../../db/schema";
import { BaseRepository } from "./base.repository";

export class PermissionRepository extends BaseRepository<typeof permissions> {
  constructor() {
    super(permissions);
  }

  async findByName(name: string) {
    return this.findOne(eq(permissions.name, name));
  }

  async findByResource(resource: string) {
    return this.findManyWhere(eq(permissions.resource, resource));
  }

  async findByResourceAndAction(resource: string, action: string) {
    // Use separate queries for simplicity
    const allByResource = await this.findByResource(resource);
    return allByResource.data.find(p => p.action === action) || null;
  }

  async searchPermissions(searchTerm: string) {
    return this.findManyWhere(ilike(permissions.name, `%${searchTerm}%`));
  }

  async getAllResources() {
    const allPermissions = await this.findMany();
    const resources = [...new Set(allPermissions.data.map(p => p.resource))];
    return resources;
  }

  async getAllActions() {
    const allPermissions = await this.findMany();
    const actions = [...new Set(allPermissions.data.map(p => p.action))];
    return actions;
  }
}
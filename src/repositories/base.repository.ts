// src/repositories/base.repository.ts
import { eq, desc, asc, SQL } from "drizzle-orm";
import { db } from "../../db";
import { PgTable } from "drizzle-orm/pg-core";

export interface PaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export class BaseRepository<T extends PgTable> {
  protected db: typeof db;

  constructor(
    protected table: T
  ) {
    this.db = db;
  }

  async findById(id: string) {
    const result = await this.db
      .select()
      .from(this.table)
      .where(eq((this.table as any).id, id))
      .limit(1);

    return result[0] || null;
  }

  async findMany(options?: PaginationOptions) {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const offset = (page - 1) * limit;

    // Get all data first to calculate total
    const allData = await this.db.select().from(this.table);
    const total = allData.length;

    // Get paginated data
    const data = await this.db
      .select()
      .from(this.table)
      .limit(limit)
      .offset(offset);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  async create(data: any) {
    const result = await this.db
      .insert(this.table)
      .values(data)
      .returning();

    return result[0];
  }

  async update(id: string, data: any) {
    const result = await this.db
      .update(this.table)
      .set({ ...data, updatedAt: new Date() })
      .where(eq((this.table as any).id, id))
      .returning();

    return result[0] || null;
  }

  async delete(id: string) {
    const result = await this.db
      .delete(this.table)
      .where(eq((this.table as any).id, id))
      .returning({ id: (this.table as any).id });

    return result.length > 0;
  }

  async findOne(where: SQL) {
    const result = await this.db
      .select()
      .from(this.table)
      .where(where)
      .limit(1);

    return result[0] || null;
  }

  async findManyWhere(where: SQL, options?: PaginationOptions) {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const offset = (page - 1) * limit;

    // Get data with where clause
    const data = await this.db
      .select()
      .from(this.table)
      .where(where)
      .limit(limit)
      .offset(offset);

    const total = data.length; // Approximate for now
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }
}
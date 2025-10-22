// src/services/base.service.ts
import { BaseRepository } from "../repositories";

export interface ServiceResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export class BaseService {
  constructor(protected repository: BaseRepository<any>) {}

  async findById(id: string): Promise<ServiceResult> {
    try {
      const data = await this.repository.findById(id);
      if (!data) {
        return {
          success: false,
          error: "Not found",
          message: `Entity with id ${id} not found`,
        };
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async findMany(options?: any): Promise<ServiceResult> {
    try {
      const result = await this.repository.findMany(options);
      return {
        success: true,
        data: result.data,
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async create(data: any): Promise<ServiceResult> {
    try {
      // Validate data before creating
      const validation = this.validateCreateData(data);
      if (!validation.valid) {
        return {
          success: false,
          error: "Validation error",
          message: validation.message,
        };
      }

      // Transform data if needed
      const transformedData = this.transformCreateData(data);

      const result = await this.repository.create(transformedData);
      return {
        success: true,
        data: result,
        message: "Entity created successfully",
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async update(id: string, data: any): Promise<ServiceResult> {
    try {
      // Check if entity exists
      const existing = await this.repository.findById(id);
      if (!existing) {
        return {
          success: false,
          error: "Not found",
          message: `Entity with id ${id} not found`,
        };
      }

      // Validate data before updating
      const validation = this.validateUpdateData(data);
      if (!validation.valid) {
        return {
          success: false,
          error: "Validation error",
          message: validation.message,
        };
      }

      // Transform data if needed
      const transformedData = this.transformUpdateData(data);

      const result = await this.repository.update(id, transformedData);
      if (!result) {
        return {
          success: false,
          error: "Update failed",
          message: "Failed to update entity",
        };
      }

      return {
        success: true,
        data: result,
        message: "Entity updated successfully",
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async delete(id: string): Promise<ServiceResult> {
    try {
      // Check if entity exists
      const existing = await this.repository.findById(id);
      if (!existing) {
        return {
          success: false,
          error: "Not found",
          message: `Entity with id ${id} not found`,
        };
      }

      // Check if can be deleted
      const canDelete = await this.canDelete(existing);
      if (!canDelete) {
        return {
          success: false,
          error: "Cannot delete",
          message: "Entity cannot be deleted",
        };
      }

      const result = await this.repository.delete(id);
      return {
        success: true,
        data: result,
        message: "Entity deleted successfully",
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  // Validation methods - can be overridden by subclasses
  protected validateCreateData(data: any): { valid: boolean; message?: string } {
    return { valid: true };
  }

  protected validateUpdateData(data: any): { valid: boolean; message?: string } {
    return { valid: true };
  }

  protected transformCreateData(data: any): any {
    return data;
  }

  protected transformUpdateData(data: any): any {
    return data;
  }

  protected async canDelete(entity: any): Promise<boolean> {
    return true;
  }
}
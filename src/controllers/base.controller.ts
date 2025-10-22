// src/controllers/base.controller.ts
import { Request, Response, NextFunction } from "express";
import { ServiceResult } from "../services";

export interface ControllerResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export class BaseController {
  protected sendSuccess<T>(
    res: Response,
    data: T,
    message?: string,
    statusCode: number = 200
  ): Response<ControllerResponse<T>> {
    return res.status(statusCode).json({
      success: true,
      data,
      message,
    });
  }

  protected sendError(
    res: Response,
    error: string,
    message?: string,
    statusCode: number = 500
  ): Response<ControllerResponse> {
    return res.status(statusCode).json({
      success: false,
      error,
      message,
    });
  }

  protected sendServiceResult<T>(
    res: Response,
    serviceResult: ServiceResult<T>,
    successStatusCode: number = 200,
    errorStatusCode?: number
  ): Response<ControllerResponse<T>> {
    if (serviceResult.success) {
      return this.sendSuccess(res, serviceResult.data, serviceResult.message, successStatusCode);
    } else {
      const statusCode = errorStatusCode ||
        (serviceResult.error === "Not found" ? 404 :
         serviceResult.error === "Validation error" ? 400 :
         serviceResult.error === "Forbidden" ? 403 :
         serviceResult.error === "Conflict" ? 409 : 500);

      return this.sendError(res, serviceResult.error || "Error", serviceResult.message, statusCode);
    }
  }

  protected getPaginationParams(req: Request): { page?: number; limit?: number } {
    const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;

    return { page, limit };
  }

  protected validateIdParam(req: Request, res: Response, paramName: string = "id"): string | null {
    const id = req.params[paramName];
    if (!id) {
      this.sendError(res, "Validation error", `${paramName} parameter is required`, 400);
      return null;
    }

    // Basic UUID validation
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      this.sendError(res, "Validation error", `Invalid ${paramName} format`, 400);
      return null;
    }

    return id;
  }

  protected getUserFromRequest(req: Request): { memberId: string; email: string } | null {
    return (req as any).user || null;
  }

  protected requireAuth(req: Request, res: Response): boolean {
    const user = this.getUserFromRequest(req);
    if (!user) {
      this.sendError(res, "Unauthorized", "Authentication required", 401);
      return false;
    }
    return true;
  }
}
// src/services/member-settings.service.ts
import { MemberSettingsRepository } from "../repositories";
import { BaseService, ServiceResult } from "./base.service";

export class MemberSettingsService extends BaseService {
  constructor(private settingsRepository: MemberSettingsRepository) {
    super(settingsRepository);
  }

  async getSettingsByMemberId(memberId: string): Promise<ServiceResult> {
    try {
      const settings = await this.settingsRepository.findByMemberId(memberId);
      if (!settings) {
        return {
          success: false,
          error: "Not found",
          message: "Settings not found for this member",
        };
      }

      return {
        success: true,
        data: settings,
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async createOrUpdateSettings(memberId: string, settingsData: any): Promise<ServiceResult> {
    try {
      // Check if settings already exists
      const existingSettings = await this.settingsRepository.findByMemberId(memberId);

      if (existingSettings) {
        // Update existing settings
        const result = await this.settingsRepository.updateByMemberId(memberId, settingsData);
        return {
          success: true,
          data: result,
          message: "Settings updated successfully",
        };
      } else {
        // Create new settings with defaults
        const defaultSettings = {
          theme: "light",
          language: "en",
          emailNotifications: true,
          pushNotifications: true,
          ...settingsData,
        };

        const result = await this.settingsRepository.create({
          memberId,
          ...defaultSettings,
        });
        return {
          success: true,
          data: result,
          message: "Settings created successfully",
        };
      }
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async updateSettings(memberId: string, settingsData: any): Promise<ServiceResult> {
    try {
      const result = await this.settingsRepository.updateByMemberId(memberId, settingsData);
      if (!result) {
        return {
          success: false,
          error: "Not found",
          message: "Settings not found for this member",
        };
      }

      return {
        success: true,
        data: result,
        message: "Settings updated successfully",
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async deleteSettings(memberId: string): Promise<ServiceResult> {
    try {
      const result = await this.settingsRepository.deleteByMemberId(memberId);
      if (!result) {
        return {
          success: false,
          error: "Not found",
          message: "Settings not found for this member",
        };
      }

      return {
        success: true,
        data: result,
        message: "Settings deleted successfully",
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  protected validateCreateData(data: any): { valid: boolean; message?: string } {
    if (!data.memberId) {
      return { valid: false, message: "Member ID is required" };
    }

    // Validate theme
    const validThemes = ["light", "dark", "auto"];
    if (data.theme && !validThemes.includes(data.theme)) {
      return { valid: false, message: "Invalid theme. Must be one of: light, dark, auto" };
    }

    // Validate language (basic check)
    if (data.language && data.language.length !== 2) {
      return { valid: false, message: "Invalid language code. Must be 2 characters" };
    }

    return { valid: true };
  }

  protected validateUpdateData(data: any): { valid: boolean; message?: string } {
    return this.validateCreateData(data);
  }
}
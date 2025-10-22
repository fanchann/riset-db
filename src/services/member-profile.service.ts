// src/services/member-profile.service.ts
import { MemberProfileRepository } from "../repositories";
import { BaseService, ServiceResult } from "./base.service";

export class MemberProfileService extends BaseService {
  constructor(private profileRepository: MemberProfileRepository) {
    super(profileRepository);
  }

  async getProfileByMemberId(memberId: string): Promise<ServiceResult> {
    try {
      const profile = await this.profileRepository.findByMemberId(memberId);
      if (!profile) {
        return {
          success: false,
          error: "Not found",
          message: "Profile not found for this member",
        };
      }

      return {
        success: true,
        data: profile,
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async createOrUpdateProfile(memberId: string, profileData: any): Promise<ServiceResult> {
    try {
      // Check if profile already exists
      const existingProfile = await this.profileRepository.findByMemberId(memberId);

      if (existingProfile) {
        // Update existing profile
        const result = await this.profileRepository.updateByMemberId(memberId, profileData);
        return {
          success: true,
          data: result,
          message: "Profile updated successfully",
        };
      } else {
        // Create new profile
        const result = await this.profileRepository.create({
          memberId,
          ...profileData,
        });
        return {
          success: true,
          data: result,
          message: "Profile created successfully",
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

  async updateProfile(memberId: string, profileData: any): Promise<ServiceResult> {
    try {
      const result = await this.profileRepository.updateByMemberId(memberId, profileData);
      if (!result) {
        return {
          success: false,
          error: "Not found",
          message: "Profile not found for this member",
        };
      }

      return {
        success: true,
        data: result,
        message: "Profile updated successfully",
      };
    } catch (error) {
      return {
        success: false,
        error: "Database error",
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async deleteProfile(memberId: string): Promise<ServiceResult> {
    try {
      const result = await this.profileRepository.deleteByMemberId(memberId);
      if (!result) {
        return {
          success: false,
          error: "Not found",
          message: "Profile not found for this member",
        };
      }

      return {
        success: true,
        data: result,
        message: "Profile deleted successfully",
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

    // Validate optional fields
    if (data.phone && !/^[\+]?[1-9][\d]{0,15}$/.test(data.phone)) {
      return { valid: false, message: "Invalid phone number format" };
    }

    if (data.website && !/^https?:\/\/.+/.test(data.website)) {
      return { valid: false, message: "Invalid website URL format" };
    }

    return { valid: true };
  }

  protected validateUpdateData(data: any): { valid: boolean; message?: string } {
    return this.validateCreateData(data);
  }
}
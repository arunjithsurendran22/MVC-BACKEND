import { Request, Response, NextFunction } from 'express';
import { IUser } from '../models/user/user-model';
import ApiResponse from '../utils/api-response';
import { blockService, profileService } from '../services';

/**
 * Get user profile
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId } = req.body;
    console.log('userId', userId);

    const userProfile: IUser | null = await profileService.getUserProfile(userId);
    const apiResponse: ApiResponse<{userProfile:IUser | null}> = new ApiResponse<{userProfile: IUser | null}>();
    apiResponse.message = 'Profile retrieved successfully!';
    apiResponse.data = {userProfile};
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * Update user profile
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId, userName, name, email, mobileNumber, gender } = req.body;
    const updateData = {
      userName,
      name,
      email,
      mobileNumber,
      gender,
    };

    const updatedProfile: IUser | null = await profileService.updateProfile(userId, updateData);
    const apiResponse: ApiResponse<{updatedProfile: IUser | null}> = new ApiResponse<{ updatedProfile: IUser | null}>();
    apiResponse.message = 'Profile updated successfully!';
    apiResponse.data = {updatedProfile};
    apiResponse.statusCode = 200;

    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * Get all user profiles (Admin only)
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const getAllProfiles = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { adminId } = req.body;
    const pageNumber: string = req.query.pageNumber ? (req.query.pageNumber as string) : '1';
    const pageSize: string = req.query.pageSize ? (req.query.pageSize as string) : '10';
    const searchTag: string = req.query.searchTag ? (req.query.searchTag as string) : '';
    const startDate: string = req.query.startDate ? (req.query.startDate as string) : '';
    const endDate: string = req.query.endDate ? (req.query.endDate as string) : '';

    const parsedStartDate = startDate ? new Date(startDate) : undefined;
    const parsedEndDate = endDate ? new Date(endDate) : undefined;
    const { users, hasNext, totalCount } = await profileService.getAllUsers(adminId, {
      pageNumber: parseInt(pageNumber, 10),
      pageSize: parseInt(pageSize, 10),
      searchTag,
      startDate: parsedStartDate,
      endDate: parsedEndDate,
    });
    const apiResponse: ApiResponse<{ users: IUser[]; hasNext: boolean; totalCount: number }> = new ApiResponse<{
      users: IUser[];
      hasNext: boolean;
      totalCount: number;
    }>();
    apiResponse.message = 'Success!';
    apiResponse.data = { users, hasNext, totalCount };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * Get user profile
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const getProfileDetails = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { adminId } = req.body;
    const { userId } = req.params;
    let userProfile: IUser | null = await profileService.getProfileDetails(adminId, userId);
    const isBlocked :boolean =!!(await blockService.findAdminBlock(userId));
    if(userProfile){
      userProfile={
    ...userProfile.toObject?.()?? userProfile,
    isBlocked
      }
    }
    const apiResponse: ApiResponse<{userProfile: IUser | null}> = new ApiResponse<{userProfile: IUser | null}>();
    apiResponse.message = 'Profile retrieved successfully!';
    apiResponse.data = {userProfile: userProfile};
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

export default {
  getProfile,
  updateProfile,
  getAllProfiles,
  getProfileDetails,
};

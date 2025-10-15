import { NextFunction, Request, Response } from 'express'; // Ensure proper imports
import { callLogService, hostAppService, tokenService } from '../services';
import ApiResponse from '../utils/api-response';
import { IHost } from '../models/host/host-model';
import { ICallLog } from '../models/callLog/callLog-model';
import { IBlock } from '../models/block/block-model';

/**
 * Login
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const loginHost = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userName, password } = req.body;

    let fcmToken: string = '';
    if (req.headers['fcm-token']) fcmToken = req.headers['fcm-token'] as string;

    // Authenticate user
    const userData: any = await hostAppService.loginHost(userName, password);

    // Generate token
    const tokenData = await tokenService.generateHostAuthTokens(userData, 'host');

    // Save FCM token
    if (fcmToken) await hostAppService.saveFCMToken(userData._id.toString(), fcmToken);

    // Send response
    const apiResponse: ApiResponse<{ user: IHost; tokens: any }> = new ApiResponse();
    apiResponse.message = 'Success!';
    apiResponse.data = { user: userData, tokens: tokenData };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e); // Ensure the error is passed to the next middleware
  }
};

/**
 * Log out user
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const logOutUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await hostAppService.logOut(req.body.refreshToken);
    const apiRespose: ApiResponse<{}> = new ApiResponse<{}>();
    apiRespose.message = 'Success!';
    apiRespose.data = {};
    apiRespose.statusCode = 200;
    res.json(apiRespose);
  } catch (e) {
    next(e);
  }
};

/**
 * Refresh token
 * @param req
 * @param res
 * @param next
 */
const refreshTokens = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tokens = await hostAppService.refreshToken(req.body.refreshToken);
    const apiRespose: ApiResponse<{ tokens: any }> = new ApiResponse<{ tokens: any }>();
    apiRespose.message = 'Success!';
    apiRespose.data = { tokens: tokens };
    apiRespose.statusCode = 200;
    res.json(apiRespose);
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
const getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userHostId } = req.body;

    const userProfile: IHost | null = await hostAppService.getUserProfile(userHostId);
    const apiResponse: ApiResponse<IHost | null> = new ApiResponse<IHost | null>();
    apiResponse.message = 'Profile retrieved successfully!';
    apiResponse.data = userProfile;
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * Change online status of a user
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next function
 */
export const changeOnlineStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userHostId } = req.body;
    const updatedProfile: any = await hostAppService.toggleOnlineStatus(userHostId);
    const apiResponse = new ApiResponse<IHost | null>();
    apiResponse.message = 'Online status updated successfully!';
    apiResponse.data = updatedProfile;
    apiResponse.statusCode = 200;

    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all call logs for a user
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const getCallLogHosts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userHostId } = req.body;
    const pageNumber: number = parseInt(req.query.pageNumber as string, 10) || 1;
    const pageSize: number = parseInt(req.query.pageSize as string, 10) || 10;
    const searchTag: string = (req.query.searchTag as string) || '';

    const { callLogs, hasNext, totalCount } = await callLogService.getCallLogHosts(userHostId, {
      pageNumber,
      pageSize,
      searchTag,
    });

    const apiResponse: ApiResponse<{
      callLogs: ICallLog[];
      hasNext: boolean;
      totalCount: number;
    }> = new ApiResponse();

    apiResponse.message = 'Call logs fetched successfully!';
    apiResponse.data = { callLogs, hasNext, totalCount };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Block a user
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const blockUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userHostId, blockedAccountId, selectedReasons } = req.body;

    // Call the service to block the user
    const blockResult: IBlock | null = await hostAppService.blockUser(userHostId, blockedAccountId, selectedReasons);

    const apiResponse: ApiResponse<IBlock | null> = new ApiResponse<IBlock | null>();
    apiResponse.message = 'User blocked successfully!';
    apiResponse.data = blockResult;
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * Unblock a user
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const unblockUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userHostId, blockedAccountId } = req.body;

    // Call the service to unblock the user
    const unblockResult: boolean = await hostAppService.unblockUser(userHostId, blockedAccountId);

    const apiResponse: ApiResponse<boolean> = new ApiResponse<boolean>();
    apiResponse.message = 'User unblocked successfully!';
    apiResponse.data = unblockResult;
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * Get all blocked users for a user
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const getAllBlockedUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userHostId } = req.body;
    const pageNumber: string = req.query.pageNumber ? (req.query.pageNumber as string) : '1';
    const pageSize: string = req.query.pageSize ? (req.query.pageSize as string) : '10';
    const searchTag: string = req.query.searchTag ? (req.query.searchTag as string) : '';

    const { blockedUsers, hasNext, totalCount } = await hostAppService.getAllBlockedUsers(userHostId, {
      pageNumber: parseInt(pageNumber, 10),
      pageSize: parseInt(pageSize, 10),
      searchTag,
    });

    const apiResponse: ApiResponse<{ blockedUsers: IBlock[]; hasNext: boolean; totalCount: number }> = new ApiResponse<{
      blockedUsers: IBlock[];
      hasNext: boolean;
      totalCount: number;
    }>();

    apiResponse.message = 'Blocked users fetched successfully!';
    apiResponse.data = { blockedUsers, hasNext, totalCount };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * uploadProfileImage
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const uploadProfileImage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userHostId, imageUrl } = req.body;

    // Call the service to unblock the user
    const updateProfileImage: any = await hostAppService.uploadProfileImage(userHostId, imageUrl);

    const apiResponse: ApiResponse<IHost | null> = new ApiResponse<IHost | null>();
    apiResponse.message = 'Profile Image upload successfully!';
    apiResponse.data = updateProfileImage;
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * updateProfile
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userHostId, imageUrl, name, bio, languages, callSetting ,age} = req.body;

    const userProfile: IHost | null = await hostAppService.updateProfile(userHostId, imageUrl, name, bio, languages, callSetting,age);
    const apiResponse: ApiResponse<IHost | null> = new ApiResponse<IHost | null>();
    apiResponse.message = 'Profile update successfully!';
    apiResponse.data = userProfile;
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

export default {
  loginHost,
  logOutUser,
  refreshTokens,
  getProfile,
  changeOnlineStatus,
  getCallLogHosts,
  blockUser,
  unblockUser,
  getAllBlockedUsers,
  uploadProfileImage,
  updateProfile,
};

import { Request, Response, NextFunction } from 'express';
import ApiResponse from '../utils/api-response';
import { blockService } from '../services';
import { IBlock } from '../models/block/block-model';
import ERROR from '../middlewares/web_server/http-error';
import { IAdminBlock } from '../models/adminBlock/admin-block-model';
/**
 * Block a Host
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const blockHost = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId, blockedAccountId, selectedReasons } = req.body;

    // Call the service to block the user
    const blockResult: IBlock | null = await blockService.blockUser(userId, blockedAccountId, selectedReasons);

    const apiResponse: ApiResponse<{blockResult: IBlock | null}> = new ApiResponse<{blockResult: IBlock | null}>();
    apiResponse.message = 'Host blocked successfully!';
    apiResponse.data = {blockResult: blockResult};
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
const unblockHost = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId, blockedAccountId } = req.body;

    // Call the service to unblock the user
    const unblockResult: boolean = await blockService.unblockUser(userId, blockedAccountId);

    const apiResponse: ApiResponse<{unblockStatus: boolean}> = new ApiResponse<{unblockStatus: boolean}>();
    apiResponse.message = 'Host unblocked successfully!';
    apiResponse.data = {unblockStatus:unblockResult};
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * Get all blocked users for a Host
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const getAllBlockedHost = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId } = req.body;
    const pageNumber: string = req.query.pageNumber ? (req.query.pageNumber as string) : '1';
    const pageSize: string = req.query.pageSize ? (req.query.pageSize as string) : '10';
    const searchTag: string = req.query.searchTag ? (req.query.searchTag as string) : '';

    const { blockedUsers, hasNext, totalCount } = await blockService.getAllBlockedUsers(userId, {
      pageNumber: parseInt(pageNumber, 10),
      pageSize: parseInt(pageSize, 10),
      searchTag,
    });

    const apiResponse: ApiResponse<{ blockedUsers: IBlock[]; hasNext: boolean; totalCount: number }> = new ApiResponse<{
      blockedUsers: IBlock[];
      hasNext: boolean;
      totalCount: number;
    }>();

    apiResponse.message = 'Blocked Host fetched successfully!';
    apiResponse.data = { blockedUsers, hasNext, totalCount };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Block a User by admin
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const blockUserAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const {adminId, blockedAccountId,} = req.body;
    if (!adminId) {
      return next(new ERROR.AuthorizationError('Unauthorized'));
  }
    // Call the service to block the user
    const blockResult: IAdminBlock | null = await blockService.blockUserAdmin(adminId, blockedAccountId);

    const apiResponse: ApiResponse<{blockResult: IAdminBlock | null}> = new ApiResponse<{blockResult: IAdminBlock | null}>();
    apiResponse.message = 'User successfully blocked by the admin!!';
    apiResponse.data = {blockResult: blockResult};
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
const unblockUserAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { adminId,  } = req.body;
    const {blockedAccountId}=req.params;
    if (!adminId) {
      return next(new ERROR.AuthorizationError('Unauthorized'));
  }
    // Call the service to unblock the user
    const unblockResult: boolean = await blockService.unblockUserAdmin(adminId, blockedAccountId);

    const apiResponse: ApiResponse<{unblockStatus: boolean}> = new ApiResponse<{unblockStatus: boolean}>();
    apiResponse.message = 'User successfully unblocked by the admin!!';
    apiResponse.data = {unblockStatus:unblockResult};
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};



export default { blockHost, unblockHost, getAllBlockedHost,blockUserAdmin,unblockUserAdmin };

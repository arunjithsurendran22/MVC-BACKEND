import { Request, Response, NextFunction } from 'express';
import ApiResponse from '../utils/api-response';
import { IFollower } from '../models/Follower/follower-model';
import { followerService } from '../services';

/**
 * Follow a user
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const followUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId, followingId } = req.body;

    // Call the service to follow the user
    const followResult: IFollower | null = await followerService.followUser(userId, followingId);

    const apiResponse: ApiResponse<IFollower | null> = new ApiResponse<IFollower | null>();
    apiResponse.message = 'User followed successfully!';
    apiResponse.data = followResult;
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * Unfollow a user
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const unfollowUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId, followingId } = req.body;

    // Call the service to unfollow the user
    const unfollowResult: boolean = await followerService.unfollowUser(userId, followingId);

    const apiResponse: ApiResponse<boolean> = new ApiResponse<boolean>();
    apiResponse.message = 'User unfollowed successfully!';
    apiResponse.data = unfollowResult;
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * Get all followers for a user 
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const getAllFollowersForUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId } = req.body;
    const pageNumber: string = req.query.pageNumber ? (req.query.pageNumber as string) : '1';
    const pageSize: string = req.query.pageSize ? (req.query.pageSize as string) : '10';
    const searchTag: string = req.query.searchTag ? (req.query.searchTag as string) : '';

    const { followers, hasNext, totalCount } = await followerService.getAllFollowersForUser(userId, {
      pageNumber: parseInt(pageNumber, 10),
      pageSize: parseInt(pageSize, 10),
      searchTag,
    });

    const apiResponse: ApiResponse<{ followings: IFollower[]; hasNext: boolean; totalCount: number }> = new ApiResponse<{
      followings: IFollower[];
      hasNext: boolean;
      totalCount: number;
    }>();

    apiResponse.message = 'Followings fetched successfully!';
    apiResponse.data = { followings:followers, hasNext, totalCount };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

export default { followUser, unfollowUser, getAllFollowersForUser };

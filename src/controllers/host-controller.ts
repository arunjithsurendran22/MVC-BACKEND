import { Request, Response, NextFunction } from 'express';
import { hostService } from '../services';
import ApiResponse from '../utils/api-response';
import { IHost } from '../models/host/host-model';
import { IEditProfile } from '../models/EditProfileHost/edit-profile-model';

/**
 * Get user getProfileDetails
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const getLanguages = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {

    const languages = ["English", "Hindi", "Tamil", "Malayalam"]

    const apiResponse: ApiResponse<{languages:Array<string>}> = new ApiResponse<{languages:Array<string>}>();
    apiResponse.message = 'Languages retrieved successfully!';
    apiResponse.data = {languages};
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};


/**
 * Get all host profiles (Admin only)
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const getAllHosts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { adminId } = req.body; 
    const pageNumber: string = req.query.pageNumber ? (req.query.pageNumber as string) : '1';
    const pageSize: string = req.query.pageSize ? (req.query.pageSize as string) : '10';
    const searchTag: string = req.query.searchTag ? (req.query.searchTag as string) : '';
    const accountType: string = req.query.accountType ? (req.query.accountType as string) : '';
    const state: string = req.query.state ? (req.query.state as string) : '';
    const accountStatus: string = req.query.accountStatus ? (req.query.accountStatus as string) : '';
    

    const { hosts, hasNext, totalCount } = await hostService.getAllHosts(adminId, {
      pageNumber: parseInt(pageNumber, 10),
      pageSize: parseInt(pageSize, 10),
      searchTag,
      accountType,
      state,
      accountStatus
    });
    const apiResponse: ApiResponse<{ hosts: IHost[]; hasNext: boolean; totalCount: number }> = new ApiResponse<{
      hosts: IHost[];
      hasNext: boolean;
      totalCount: number;
    }>();
    apiResponse.message = 'Success!';
    apiResponse.data = { hosts, hasNext, totalCount };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all host profiles (user only)
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const getAllHostProfiles = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId } = req.body;
    const pageNumber: string = req.query.pageNumber ? (req.query.pageNumber as string) : '1';
    const pageSize: string = req.query.pageSize ? (req.query.pageSize as string) : '10';
    const searchTag: string = req.query.searchTag ? (req.query.searchTag as string) : '';
    const accountType: string = req.query.accountType ? (req.query.accountType as string ) : '';
    const language: string = req.query.language ? (req.query.language as string) : ''; 
    const gender: string = req.query.gender ? (req.query.gender as string ) : '';
    const callSetting: string = req.query.callSetting ? (req.query.callSetting as string ) : '';

    const { hosts, hasNext, totalCount } = await hostService.getAllHostsUsers(userId, {
      pageNumber: parseInt(pageNumber, 10),
      pageSize: parseInt(pageSize, 10),
      searchTag,
      accountType,
      language,
      gender,
      callSetting
    });
    const apiResponse: ApiResponse<{ hosts: IHost[]; hasNext: boolean; totalCount: number }> = new ApiResponse<{
      hosts: IHost[];
      hasNext: boolean;
      totalCount: number;
    }>();
    apiResponse.message = 'Success!';
    apiResponse.data = { hosts, hasNext, totalCount };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Add a new host
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const addHost = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const adminId = req.body.adminId;
    const {
      userName,
      name,
      countryCode,
      mobileNumber,
      password,
      profileImageUrl,
      gender,
      age,
      languages,
      coinBalance,
      freeCoinBalance,
      rating,
      ratingCount,
      bio,
      callSetting,
      accountType,
      email,
      state
    } = req.body;

    // Collect host data to be passed to the service
    const hostData = {
      userName,
      name,
      countryCode,
      mobileNumber,
      password,
      profileImageUrl,
      gender,
      age,
      languages,
      coinBalance,
      freeCoinBalance,
      rating,
      ratingCount,
      bio,
      callSetting,
      accountType,
      email,
      state
    };

    // Create a new host
    const newHost = await hostService.createHost(adminId, hostData);

    // Prepare and send the API response
    const apiResponse = new ApiResponse<IHost>();
    apiResponse.message = 'Host added successfully!';
    apiResponse.data = newHost;
    apiResponse.statusCode = 201;

    res.status(201).json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Update a host by ID
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const updateHost = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { hostId } = req.params; // Host ID to update
    const updateData = req.body;

    const updatedHost = await hostService.updateHost(hostId, updateData);

    const apiResponse = new ApiResponse<IHost>();
    apiResponse.message = 'Host updated successfully!';
    apiResponse.data = updatedHost;
    apiResponse.statusCode = 200;

    res.status(200).json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a host by ID
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const deleteHost = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { hostId } = req.params; // Host ID to delete

    await hostService.deleteHost(hostId);

    const apiResponse = new ApiResponse<null>();
    apiResponse.message = 'Host deleted successfully!';
    apiResponse.data = null;
    apiResponse.statusCode = 200;

    res.status(200).json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Get user getProfileDetails
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const getHostProfileDetails = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId } = req.body;
    const userName = req.params.username as string; //the usename of the host
    const profileData = await hostService.getProfileDetailsWithFollowing(userId, userName);
    const apiResponse: ApiResponse<{hostProfile:IHost | null, isFollowing: boolean, isBlocked: boolean}> = new ApiResponse<{hostProfile:IHost | null, isFollowing: boolean, isBlocked: boolean}>();
    apiResponse.message = 'Profile retrieved successfully!';
    apiResponse.data = profileData;
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * Get user getProfileDetails
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const getProfileDetailsAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { adminId } = req.body;
    const hostId = req.params.id;
    const userProfile: IHost | null = await hostService.getProfileDetails(adminId, hostId);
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
 * Get all ProfileEdited
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const getAllProfileEdited = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { adminId } = req.body;
    const pageNumber: string = req.query.pageNumber ? (req.query.pageNumber as string) : '1';
    const pageSize: string = req.query.pageSize ? (req.query.pageSize as string) : '10';

    const { hosts, hasNext, totalCount } = await hostService.getAllProfileEdited(adminId, {
      pageNumber: parseInt(pageNumber, 10),
      pageSize: parseInt(pageSize, 10),
    });
    const apiResponse: ApiResponse<{ hosts: IHost[]; hasNext: boolean; totalCount: number }> = new ApiResponse<{
      hosts: IHost[];
      hasNext: boolean;
      totalCount: number;
    }>();
    apiResponse.message = 'Success!';
    apiResponse.data = { hosts, hasNext, totalCount };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Update a host by ID
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const chnageEditedProfileStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { profileId } = req.params; 
    const { adminId, status } = req.body;

    const updatedHost: any = await hostService.handleEditedProfileStatus(adminId, profileId, status);

    const apiResponse = new ApiResponse<IEditProfile>();
    apiResponse.message = 'Approval status updated successfully!';
    apiResponse.data = updatedHost;
    apiResponse.statusCode = 200;

    res.status(200).json(apiResponse);
  } catch (error) {
    next(error);
  }
};

export default {
  getLanguages,
  getAllHosts,
  addHost,
  updateHost,
  deleteHost,
  getAllHostProfiles,
  getHostProfileDetails,
  getProfileDetailsAdmin,
  getAllProfileEdited,
  chnageEditedProfileStatus,
};

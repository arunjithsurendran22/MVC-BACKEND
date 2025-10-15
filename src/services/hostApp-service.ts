import { hostAppRepository, tokenRepository } from '../repositories';
import { IHost } from '../models/host/host-model';
import ERROR from '../middlewares/web_server/http-error';
import config from '../config/config';
import tokenService from './token-service';
import { validateAge, validateNotFound, validateRequiredField, validateUserAuthorization } from '../utils/validators';
import { IBlock } from '../models/block/block-model';
import BlockEntity from '../entities/block-entity';
import * as argon2 from 'argon2';
import EditProfileEntity from '../entities/edit-profile';

/**
 * Handle user authentication for login.
 * @param { string } userName - Contains userName and password.
 * @param { string } password
 */
const loginHost = async (userName: string, password: string): Promise<IHost | null> => {
  const user = await hostAppRepository.findHostByUsername(userName);
  validateNotFound(user, 'user');

  if (user){
    if(await argon2.verify(user.password, password)) {
      return user;
    }else{
      throw new ERROR.BadRequestError("Failed to login. Incorrect password!")
    }
  }else{
    throw new ERROR.NotFoundError("Failed to login. User not found!")

  } 
};

/**
 * Save FCM token.
 * @param { string } userId
 * @param { string } fcmToken
 */
const saveFCMToken = async (userId: string, fcmToken: string): Promise<void> => {
  await hostAppRepository.addFCMToken(userId, fcmToken);
};

/**
 * Logout user
 * @param { string } refreshToken
 */
const logOut = async (refreshToken: string) => {
  await hostAppRepository.findTokenAndRemove(refreshToken, config.tokenTypes.REFRESH);
};

/**
 * Refresh access and refresh token
 * @param { String }refreshToken
 */
const refreshToken = async (refreshToken: string) => {
  const tokenData = await hostAppRepository.findToken(refreshToken, config.tokenTypes.REFRESH);
  const userData: any = await hostAppRepository.findUserById(tokenData.user);

  if (!userData) throw new ERROR.NotFoundError('User not found!');

  await tokenRepository.removeToken(tokenData._id);
  return await tokenService.generateHostAuthTokens(userData, 'host');
};

/**
 * Get a user profile
 * @param {string} userId
 * @returns {Promise<IHost | null>}
 */
const getUserProfile = async (userId: string): Promise<IHost | null> => {
  validateUserAuthorization(userId);
  const userProfile = await hostAppRepository.getById(userId);
  validateNotFound(userProfile, 'userProfile');

  return userProfile;
};

/**
 * Toggle online status for a user
 * @param {string} userId
 * @returns {Promise<boolean>} - The updated online status
 */
const toggleOnlineStatus = async (userId: string): Promise<boolean> => {
  validateUserAuthorization(userId);

  const user: any = await hostAppRepository.getById(userId);
  console.log("user",user);
  
  validateNotFound(user, 'user');

  user.isOnline = !user.isOnline;
  await user.save();

  return user.isOnline;
};

/**
 * Set the online status of a user to false
 * @param {string} userId
 * @returns {Promise<boolean>} - The updated online status (false)
 */
const toOffline = async (userId: string): Promise<boolean> => {
  validateUserAuthorization(userId);

  const user: any = await hostAppRepository.getById(userId);
  validateNotFound(user, 'user');

  // Set the status to false explicitly
  user.isOnline = false;
  await user.save();

  return user.isOnline;
};

const changeBusy = async (userId: string, isBusy: boolean): Promise<boolean> => {
  validateUserAuthorization(userId);

  const user: any = await hostAppRepository.getById(userId);
  validateNotFound(user, 'user');

  // Set the status to false explicitly
  user.isBusy = isBusy;
  await user.save();

  return user.isBusy;
};


/**
 * Block a user
 * @param {string} userId
 * @param {string} blockedAccountId
 * @param {string[]} selectedReasons[]
 * @returns {Promise<IBlock>}
 */
const blockUser = async (userId: string, blockedAccountId: string, selectedReasons: string[]): Promise<IBlock> => {
  validateUserAuthorization(userId);
  validateRequiredField(blockedAccountId, 'blockedAccountId');

  // Check if the user is already blocked
  const existingBlock = await hostAppRepository.findBlock(userId, blockedAccountId);
  console.log('existingBlock', existingBlock);

  if (existingBlock) {
    throw new Error('This user is already blocked.');
  }

  const dateBlocked = new Date();
  const blockEntity: BlockEntity = new BlockEntity(
    true,
    blockedAccountId,
    userId,
    dateBlocked,
    selectedReasons,
    userId,
    new Date(),
    null,
    new Date(),
  );

  const newBlock = await hostAppRepository.saveBlock(blockEntity);

  return newBlock;
};

/**
 * Unblock a user
 * @param {string} userId
 * @param {string} blockedAccountId
 * @returns {Promise<boolean>}
 */
const unblockUser = async (userId: string, blockedAccountId: string): Promise<boolean> => {
  validateUserAuthorization(userId);
  validateRequiredField(blockedAccountId, 'blockedAccountId');

  const unblockResult = await hostAppRepository.removeBlock(userId, blockedAccountId);

  return unblockResult;
};

/**
 * Get all blocked users with pagination and optional filters
 * @param {string} userId
 * @param {Object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} options.searchTag
 * @returns {Promise<{ blockedUsers: IBlock[], hasNext: boolean, totalCount: number }>}
 */
const getAllBlockedUsers = async (
  userId: string,
  { pageNumber, pageSize, searchTag }: { pageNumber: number; pageSize: number; searchTag: string },
): Promise<{ blockedUsers: IBlock[]; hasNext: boolean; totalCount: number }> => {
  validateUserAuthorization(userId);

  const { blockedUsers, totalCount, hasNext } = await hostAppRepository.getAllBlockedUsers({
    userId,
    pageNumber,
    pageSize,
    searchTag,
  });

  return { blockedUsers, hasNext, totalCount };
};

/**
 * uploadProfileImage
 * @param {string} userHostId
 * @param {string} imageUrl
 * @returns {Promise<boolean>}
 */
const uploadProfileImage = async (userHostId: string, imageUrl: string): Promise<boolean> => {
  validateUserAuthorization(userHostId);
  validateRequiredField(imageUrl, 'imageUrl');

  const isUpdated: boolean = await hostAppRepository.uploadProfileImage(userHostId, imageUrl);

  if (!isUpdated) {
    throw new Error('Failed to update profile image.');
  }

  return true;
};

/**
 * Update a user profile
 * @param {string} userHostId
 * @param {string} imageUrl
 * @param {string} name
 * @param {string} bio
 * @param {string} callSetting
 * @returns {Promise<IHost | null>}
 */
const updateProfile = async (
  userHostId: string,
  imageUrl: string,
  name: string,
  bio: string,
  languages: any,
  callSetting: string,
  age:number,
): Promise<IHost | null> => {
  validateUserAuthorization(userHostId);
  validateRequiredField(imageUrl, 'imageUrl');
  validateRequiredField(name, 'name');
  validateRequiredField(bio, 'bio');
  //validateRequiredField(languages, 'languages');
  validateRequiredField(callSetting, 'callSetting');
  if(age){
    
    validateAge(age,"age")
  }

  const user: any = await hostAppRepository.getById(userHostId);


  const editProfileEntity = new EditProfileEntity(
    true, // documentStatus
    userHostId, // userHostId
    name, // name
    age || user.age,
    imageUrl, // profileImageUrl
    languages, // languages
    bio, // bio
    callSetting, // callSetting
    user.state || '',
    user.email || '',
    'Pending', // approvalStatus - default to 'Pending'
    userHostId, // createdUser
    new Date(), // createdAt
    null, // updatedUser
    new Date(), // updatedAt
  );
  console.log(editProfileEntity);
  
  const userProfile: any = await hostAppRepository.saveOrUpdateProfile(editProfileEntity);

  if (userProfile) {
    await hostAppRepository.updateHostProfileStatus(userHostId);
  }

  return userProfile;
};

export default {
  loginHost,
  saveFCMToken,
  logOut,
  refreshToken,
  getUserProfile,
  toggleOnlineStatus,
  blockUser,
  unblockUser,
  getAllBlockedUsers,
  uploadProfileImage,
  updateProfile,
  toOffline,
  changeBusy
};

import { Types } from 'mongoose';
import ERROR from '../middlewares/web_server/http-error';
import HOST from '../models/host/host';
import { IHost } from '../models/host/host-model';
import TOKEN from '../models/token/token';
import { IBlock } from '../models/block/block-model';
import BLOCK from '../models/block/block';
import { paginate } from '../helper/paginationHelper';
import BlockEntity from '../entities/block-entity';
import { IEditProfile } from '../models/EditProfileHost/edit-profile-model';
import EditProfileEntity from '../entities/edit-profile';
import EDITPROFILE from '../models/EditProfileHost/edit-profile';
import { Languages, CallSetting } from '../models/host/host-model';

/**
 * Find host by username.
 * @param { string } userName
 * @returns { Promise<IHost | null> }
 */
const findHostByUsername = async (userName: string): Promise<IHost | null> => {
  return await HOST.findOne({ userName, documentStatus: true });
};

/**
 * Save FCM token in user document.
 * @param { string } userId
 * @param { string } fcmToken
 */
const addFCMToken = async (userId: string, fcmToken: string): Promise<void> => {
  await HOST.findByIdAndUpdate(userId, { $addToSet: { fcmTokens: fcmToken } }, { new: true });
};

/**
 * Find token and remove
 * @param { string }token
 * @param { string }type
 */
const findTokenAndRemove = async (token: string, type: string) => {
  const refreshTokenDoc = await TOKEN.findOne({ token: token, type: type, blacklisted: false });
  if (!refreshTokenDoc) {
    throw new ERROR.NotFoundError('Token Not found!');
  }
  await TOKEN.deleteOne({ _id: refreshTokenDoc._id });
};

/**
 * Find token
 * @param { string } token
 * @param { string } type
 * @returns
 */
const findToken = async (token: string, type: string) => {
  const refreshTokenDoc = await TOKEN.findOne({ token: token, type: type, blacklisted: false });
  if (!refreshTokenDoc) {
    throw new ERROR.NotFoundError('Token Not found!');
  }
  return refreshTokenDoc;
};

/**
 * Remove token
 * @param { Types.ObjectId } id
 */
const removeToken = async (id: Types.ObjectId) => {
  await TOKEN.deleteOne({ _id: id });
};

/**
 * Find a user by id
 * @param { String } id
 * @returns { Promise<IUser | null> }
 */
const findUserById = async (id: Types.ObjectId): Promise<IHost | null> => {
  const userData: IHost | null = await HOST.findOne({ _id: id, documentStatus: true });
  return userData;
};

/**
 * Fetch a user profile by ID
 * @param {string} userId -
 * @returns {Promise<IHost | null>} -
 */
const getById = async (userId: string): Promise<IHost | null> => {
  return await HOST.findById(userId).exec();
};

/**
 * Save a new block record
 * @param {BlockEntity} blockEntity
 * @returns {Promise<IBlock>}
 */
const saveBlock = async (blockEntity: BlockEntity): Promise<IBlock> => {
  const newBlock = new BLOCK(blockEntity);
  return await newBlock.save();
};

/**
 * Remove a block record
 * @param {string} userId
 * @param {string} blockedAccountId
 * @returns {Promise<boolean>}
 */
const removeBlock = async (userId: string, blockedAccountId: string): Promise<boolean> => {
  const result = await BLOCK.deleteOne({ blockedBy: userId, blockedAccount: blockedAccountId });
  return result.deletedCount > 0;
};

/**
 * Get all blocked users with pagination and optional filters
 * @param {object} options
 * @param {string} userId
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} options.searchTag
 * @returns {Promise<{ blockedUsers: IBlock[], totalCount: number, hasNext: boolean }> }
 */
const getAllBlockedUsers = async ({
  userId,
  pageNumber,
  pageSize,
  searchTag,
}: {
  userId: string;
  pageNumber: number;
  pageSize: number;
  searchTag: string;
}): Promise<{ blockedUsers: IBlock[]; totalCount: number; hasNext: boolean }> => {
  const { data: blockedUsers, totalCount, hasNext } = await paginate(BLOCK, { pageNumber, pageSize });

  return { blockedUsers, totalCount, hasNext };
};

/**
 * Find an existing block record
 * @param {string} userId - The user who might have blocked another account
 * @param {string} blockedAccountId - The account that might already be blocked
 * @returns {Promise<IBlock | null>} - Returns the block record if found
 */
const findBlock = async (userId: string, blockedAccountId: string): Promise<IBlock | null> => {
  return await BLOCK.findOne({ blockedBy: userId, blockedAccount: blockedAccountId }).exec();
};

/**
 * updateProfileImage
 * @param {string} userHostId
 * @param {string} imageUrl
 * @returns {Promise<boolean>}
 */
const uploadProfileImage = async (userHostId: string, imageUrl: string): Promise<boolean> => {
  const result = await HOST.findOneAndUpdate(
    { _id: userHostId },
    {
      profileImageUrl: imageUrl,
      updatedAt: new Date(),
    },
    { new: true },
  );

  return !!result;
};

/**
 * Save or update user profile data
 * @param {EditProfileEntity} editProfileEntity
 * @returns {Promise<IEditProfile | null>}
 */
const saveOrUpdateProfile = async (editProfileEntity: EditProfileEntity): Promise<IEditProfile | null> => {
  // Check if profile already exists
  const existingProfile = await EDITPROFILE.findOne({ userHostId: editProfileEntity.userHostId });

  if (existingProfile) {
    // Update the existing profile
    existingProfile.name = editProfileEntity.name;
    existingProfile.profileImageUrl = editProfileEntity.profileImageUrl;
    existingProfile.languages = editProfileEntity.languages as Languages[];
    existingProfile.bio = editProfileEntity.bio;
    existingProfile.callSetting = editProfileEntity.callSetting as CallSetting;
    existingProfile.updatedUser = new Types.ObjectId(editProfileEntity.userHostId);
    existingProfile.updatedAt = new Date();

    // Save and return the updated profile
    return await existingProfile.save();
  } else {
    // Create a new profile
    const newProfile = new EDITPROFILE(editProfileEntity);

    // Save and return the new profile
    return await newProfile.save();
  }
};

/**
 * Update the host profile status and set approvalStatus to 'Pending'
 * @param {string} userHostId
 * @returns {Promise<IHost | null>}
 */
const updateHostProfileStatus = async (userHostId: string): Promise<IHost | null> => {
  const updatedProfile = await HOST.findOneAndUpdate({ _id: userHostId }, { approvalStatus: 'Pending' }, { new: true });

  return updatedProfile;
};

export default {
  findHostByUsername,
  addFCMToken,
  findTokenAndRemove,
  findToken,
  removeToken,
  findUserById,
  getById,
  saveBlock,
  removeBlock,
  getAllBlockedUsers,
  findBlock,
  uploadProfileImage,
  saveOrUpdateProfile,
  updateHostProfileStatus,
};

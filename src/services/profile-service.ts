import { IUser } from '../models/user/user-model';
import profileRepository from '../repositories/profile-repository';
import { validateDocumentExists, validateNotFound, validateRequiredField, validateUserAuthorization, validateUserExists } from '../utils/validators';

/**
 * Get a user profile
 * @param {string} userId
 * @returns {Promise<IUser | null>}
 */
const getUserProfile = async (userId: string): Promise<IUser | null> => {
  validateUserAuthorization(userId);
  const userProfile = await profileRepository.getById(userId);
  validateNotFound(userProfile,'userProfile');

  return userProfile;
};

/**
 * Update a user profile
 * @param {string} userId
 * @param {Partial<IUser>} updateData
 * @returns {Promise<IUser | null>}
 */
const updateProfile = async (userId: string, updateData: Partial<IUser>): Promise<IUser | null> => {
  validateUserAuthorization(userId);
  const existingUser = await profileRepository.getById(userId);
  validateNotFound(existingUser,'existingUser');
  const existingUserName = await profileRepository.findUserNameAlredyExists(updateData.userName, userId);
  validateUserExists(existingUserName);
  const existingMobileNumber = await profileRepository.findMobileNumberAlreadyExists(updateData.mobileNumber, userId);
  validateDocumentExists(existingMobileNumber, 'mobileNumber');
  const updatedProfile = await profileRepository.update(userId, updateData);
  validateNotFound(updatedProfile,'updatedProfile');
  return updatedProfile;
};

/**
 * Get all user profiles with pagination and optional filters
 * @param {string} adminId
 * @param {Object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} options.searchTag
 * @param {Date} options.startDate
 * @param {Date} options.endDate
 * @returns {Promise<{ users: IUser[], hasNext: boolean, totalCount: number }>}
 */
const getAllUsers = async (
  adminId: string,
  {
    pageNumber,
    pageSize,
    searchTag,
    startDate,
    endDate,
  }: { pageNumber: number; pageSize: number; searchTag: string; startDate?: Date; endDate?: Date },
): Promise<{ users: IUser[]; hasNext: boolean; totalCount: number }> => {
  validateUserAuthorization(adminId);

  const { users, totalCount, hasNext } = await profileRepository.getAllUsers({
    pageNumber,
    pageSize,
    searchTag,
    startDate,
    endDate,
  });

  return { users, hasNext, totalCount };
};

/**
 * Get a user profile
 * @param {string} adminId
 *  @param {string} userId
 * @returns {Promise<IUser | null>}
 */
const getProfileDetails = async (adminId: string, userId: string): Promise<IUser | null> => {
  validateUserAuthorization(adminId);
  validateRequiredField(userId,'userId');
  const userProfile = await profileRepository.getById(userId);
  validateNotFound(userProfile,'userProfile');

  return userProfile;
};
export default {
  getUserProfile,
  updateProfile,
  getAllUsers,
  getProfileDetails,
};

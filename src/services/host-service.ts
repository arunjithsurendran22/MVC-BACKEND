import { AccountStatus, ApprovalStatus, Gender, IHost } from '../models/host/host-model';
import { validateAge, validateNotFound, validateRequiredField } from '../utils/validators';
import { validateUserAuthorization } from '../utils/validators';
import HostEntity from '../entities/host-entity';
import { blockRepository, followerRepository, hostRepository } from '../repositories';
import * as argon2 from 'argon2';
import ERROR from '../middlewares/web_server/http-error';

/**
 * Create a new host (Admin only)
 * @param {string} adminId
 * @param {Partial<IHost>} hostData
 * @returns {Promise<IHost>}
 */
const createHost = async (adminId: string, hostData: Partial<IHost>): Promise<IHost> => {
  validateUserAuthorization(adminId);

  // Validate required fields
  validateRequiredField(hostData.userName, 'userName');
  validateRequiredField(hostData.name, 'name');
  validateRequiredField(hostData.countryCode, 'countryCode');
  validateRequiredField(hostData.mobileNumber, 'mobileNumber');
  validateRequiredField(hostData.password, 'password');
  validateRequiredField(hostData.bio, 'bio');
  validateRequiredField(hostData.callSetting, 'callSetting');
  validateRequiredField(hostData.accountType, 'accountType');
  validateAge(hostData.age, 'age');

  const existingUser = await hostRepository.findUserNameOrMobileAlreadyExists(hostData.userName, hostData.mobileNumber);
  if (existingUser) {
    if (existingUser.userName === hostData.userName) {
      throw new Error(`The username "${hostData.userName}" is already in use.`);
    }
    if (existingUser.mobileNumber === hostData.mobileNumber) {
      throw new Error(`The mobile number "${hostData.mobileNumber}" is already in use.`);
    }
  }

  const hashedPassword = await argon2.hash(hostData.password!);

  // Create a new host entity
  const hostEntity: HostEntity = new HostEntity(
    true, // documentStatus
    hostData.userName!,
    hostData.name!,
    hostData.countryCode!,
    hostData.mobileNumber!,
    hashedPassword,
    hostData.profileImageUrl! || '',
    hostData.gender! || Gender.Female,
    hostData.age || 18,
    hostData.languages!,
    hostData.coinBalance! || 0,
    hostData.freeCoinBalance! || 0,
    [],
    false,
    hostData.rating || 0,
    hostData.ratingCount || 0,
    hostData.bio!,
    hostData.callSetting!,
    hostData.accountType!,
    hostData.email!,
    ApprovalStatus.Approved,
    false,
    AccountStatus.Active,
    hostData.state || '',
    adminId,
    new Date(),
    null,
    new Date(),
  );

  // Save the host entity to the database
  const newHost = await hostRepository.saveHost(hostEntity);

  return newHost;
};

/**
 * Get all user profiles with pagination and optional filters
 * @param {string} adminId
 * @param {Object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} options.searchTag
 * @returns {Promise<{ hosts: IHost[], hasNext: boolean, totalCount: number }>}
 */
const getAllHosts = async (
  adminId: string,
  { pageNumber, pageSize, searchTag, 
    accountType,
    state,
    accountStatus  }: { pageNumber: number; pageSize: number; searchTag: string,
      accountType: string,
      state: string,
      accountStatus: string
     },
): Promise<{ hosts: IHost[]; hasNext: boolean; totalCount: number }> => {
  validateUserAuthorization(adminId);
  const { hosts, totalCount, hasNext } = await hostRepository.getAllHostsAdmin({
    pageNumber,
    pageSize,
    searchTag,
    accountType,
    state,
    accountStatus
  });

  return { hosts, hasNext, totalCount };
};

/**
 * Get all user profiles with pagination and optional filters
 * @param {string} userId
 * @param {Object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} options.searchTag
 * @returns {Promise<{ hosts: IHost[], hasNext: boolean, totalCount: number }>}
 */
const getAllHostsUsers = async (
  userId: string,
  { pageNumber, pageSize, searchTag, accountType, language, gender,
    callSetting }: { pageNumber: number; pageSize: number; searchTag: string, accountType: string,
    language :string, gender :string,
    callSetting: string },
): Promise<{ hosts: IHost[]; hasNext: boolean; totalCount: number }> => {
  validateUserAuthorization(userId);
  const blockedHosts = await blockRepository.findUserBlockedByHost(userId);
  const blockedHostIds = blockedHosts.map((block: { blockedBy: string }) => block.blockedBy);
  const { hosts, totalCount, hasNext } = await hostRepository.getAllHostsUsers({
    pageNumber,
    pageSize,
    searchTag,
    accountType,
    language,
    gender,
    callSetting,
    blockedHostIds,
  });

  return { hosts, hasNext, totalCount };
};

/**
 * Update a host by ID
 * @param {string} hostId
 * @param {Partial<IHost>} updateData
 * @returns {Promise<IHost>}
 */
const updateHost = async (hostId: string, updateData: Partial<IHost>): Promise<IHost> => {
  const existingHost = await hostRepository.getHostById(hostId);
  validateNotFound(existingHost, 'existingHost');
  const updatedHost: any = await hostRepository.updateHost(hostId, updateData);
  return updatedHost;
};

/**
 * Delete a host by ID
 * @param {string} hostId
 * @returns {Promise<void>}
 */
const deleteHost = async (hostId: string): Promise<void> => {
  const existingHost = await hostRepository.getHostById(hostId);
  validateNotFound(existingHost, 'existingHost');
  await hostRepository.deleteHost(hostId);
};

/**
 * Get a user profile
 * @param {string} userId
 * @returns {Promise<IHost | null>}
 */
const getProfileDetails = async (userId: string, hostId: string): Promise<IHost | null> => {
  validateUserAuthorization(userId);
  const userProfile = await hostRepository.getHostById(hostId);
  return userProfile;
};

/**
 * Get a user profile
 * @param {string} userId
 * @returns {Promise<IHost | null>}
 */
const getProfileDetailsWithFollowing = async (userId: string, userName: string) => {
  validateUserAuthorization(userId);
  const hostProfile = await hostRepository.getByUserName(userName);
  if(hostProfile && hostProfile._id){
    const isFollowing = await followerRepository.checkFollowing(userId, hostProfile._id);
    const isBlocked = !!await blockRepository.findBlock(userId, hostProfile._id.toString())
    return {hostProfile, isFollowing, isBlocked}

  }else{
    throw new ERROR.NotFoundError("Profile not found!")
  }
 };

/**
 * Get all ProfileEdited
 * @param {string} adminId
 * @param {Object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @returns {Promise<{ hosts: IHost[], hasNext: boolean, totalCount: number }>}
 */
const getAllProfileEdited = async (
  adminId: string,
  { pageNumber, pageSize }: { pageNumber: number; pageSize: number },
): Promise<{ hosts: IHost[]; hasNext: boolean; totalCount: number }> => {
  validateUserAuthorization(adminId);
  const { hosts, totalCount, hasNext } = await hostRepository.getAllProfileEdited({
    pageNumber,
    pageSize,
  });

  return { hosts, hasNext, totalCount };
};

/**
 * Handle the approval status of an edited profile
 * @param {string} adminId
 * @param {string} profileId
 * @param {string} status
 * @returns {Promise<object>}
 */
export const handleEditedProfileStatus = async (adminId: string, profileId: string, status: string): Promise<object> => {
  validateUserAuthorization(adminId); 

  // Find the edited profile
  const editedProfile = await hostRepository.getById(profileId);
  if (!editedProfile) {
    throw new Error('Edited profile not found');
  }

  // If status is Approved, update HOST and delete EDITPROFILE
  if (status === ApprovalStatus.Approved) {
    const updatedHost = await hostRepository.updateHostProfile(editedProfile);
    await hostRepository.deleteProfile(profileId);

    return { message: 'Profile approved and updated', updatedHost };
  }

  // If status is Rejected, delete the EDITPROFILE
  if (status === ApprovalStatus.Rejected) {
    await hostRepository.deleteProfile(profileId);
    return { message: 'Profile rejected and deleted' };
  }

  throw new Error('Invalid status. Allowed values are Approved or Rejected.');
};

export default {
  createHost,
  getAllHosts,
  updateHost,
  deleteHost,
  getAllHostsUsers,
  getProfileDetails,
  getAllProfileEdited,
  handleEditedProfileStatus,
  getProfileDetailsWithFollowing
};

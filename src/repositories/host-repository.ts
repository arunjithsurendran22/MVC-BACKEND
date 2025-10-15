import { IHost } from '../models/host/host-model';
import HostEntity from '../entities/host-entity';
import HOST from '../models/host/host';
import { excludedItems, paginate } from '../helper/paginationHelper';
import EDITPROFILE from '../models/EditProfileHost/edit-profile';
import { IEditProfile } from '../models/EditProfileHost/edit-profile-model';

/**
 * Save a new host record
 * @param {HostEntity} hostData
 * @returns {Promise<IHost>}
 */
const saveHost = async (hostData: HostEntity): Promise<IHost> => {
  const newHost = new HOST(hostData);
  return await newHost.save();
};

/**
 * Fetch a host by ID
 * @param {string} hostId
 * @returns {Promise<IHost | null>}
 */
const getHostById = async (hostId: string): Promise<IHost | null> => {
  const result = await HOST.findById(hostId).lean();
  if (!result) {
    return null;
  }
  return result as IHost;
};

/**
 * Get all user profiles with pagination and optional filters
 * @param {object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} options.searchTag
 * @returns {Promise<{ hosts: IHost[], totalCount: number, hasNext: boolean }>}
 */
const getAllHostsAdmin = async ({
  pageNumber,
  pageSize,
  searchTag,
  accountType,
  state,
  accountStatus,
}: {
  pageNumber: number;
  pageSize: number;
  searchTag: string;
  accountType: string;
  state: string;
  accountStatus: string;
}): Promise<{ hosts: IHost[]; totalCount: number; hasNext: boolean }> => {
  const filters: any = {};
  if (searchTag) {
 
    filters.$or = [
      { userName: { $regex: searchTag, $options: 'i' } },
      { name: { $regex: searchTag, $options: 'i' } },
      { mobileNumber: { $regex: searchTag, $options: 'i' } },
      { accountType: { $regex: searchTag, $options: 'i' } },
      { languages: { $regex: searchTag, $options: 'i' } },
      { gender: { $regex: searchTag, $options: 'i' } },
      { callSetting: { $regex: searchTag, $options: 'i' } },
      { email: { $regex: searchTag, $options: 'i' } },
     
    ];
  }

  if (accountType) {
    filters.accountType = accountType;
  }

  if (accountStatus) {
    filters.accountStatus = accountStatus;
  }

  if (state) {
    filters.state = state;
  }

  const { data: hosts, totalCount, hasNext } = await paginate(HOST, { pageNumber, pageSize }, filters);

  return { hosts, totalCount, hasNext };
};
/**
 * Get all user profiles with pagination and optional filters
 * Exclude hosts that have blocked the current user.
 * @param {object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} options.searchTag
 * @param {string[]} blockedHostIds - List of host IDs that blocked the current user
 * @returns {Promise<{ hosts: IHost[], totalCount: number, hasNext: boolean }>}
 */
const getAllHostsUsers = async ({
  pageNumber,
  pageSize,
  searchTag,
  accountType,
  language,
  gender,
  callSetting,
  blockedHostIds = [], // Optional parameter for blocked host IDs
}: {
  pageNumber: number;
  pageSize: number;
  searchTag: string;
  accountType: string;
  language: string;
  gender: string;
  callSetting: string;
  blockedHostIds?: string[];
}): Promise<{ hosts: IHost[]; totalCount: number; hasNext: boolean }> => {
  const filters: any = {};

  if (searchTag) {
    filters.$or = [
      { userName: { $regex: searchTag, $options: 'i' } },
      { name: { $regex: searchTag, $options: 'i' } },
      { mobileNumber: { $regex: searchTag, $options: 'i' } },
      { accountType: { $regex: searchTag, $options: 'i' } },
      { languages: { $regex: searchTag, $options: 'i' } },
      { gender: { $regex: searchTag, $options: 'i' } },
      { callSetting: { $regex: searchTag, $options: 'i' } },
    ];
  }

  if (accountType) {
    filters.accountType = accountType;
  }

  if (language) {
    filters.languages = { $elemMatch: { $eq: language } };
  }

  // Add filter to exclude blocked hosts
  if (blockedHostIds.length > 0) {
    filters._id = { $nin: blockedHostIds }; // Exclude blocked hosts
  }

  if (gender) {
    if (gender != 'All') {
      filters.gender = gender;
    }
  }

  if (callSetting) {
    filters.callSetting = callSetting;
  }

  const { data: hosts, totalCount, hasNext } = await paginate(HOST, { pageNumber, pageSize }, filters);
  // Explicitly define the types for 'a' and 'b' in the sort function
  if (hosts.length > 0) {
    const sortedHosts = hosts.sort((a: IHost, b: IHost) => {
      if (a.isOnline && !b.isOnline) {
        return -1; 
      } else if (!a.isOnline && b.isOnline) {
        return 1; 
      }
      return 0; 
    });

    return { hosts: sortedHosts, totalCount, hasNext };
  }


  return { hosts, totalCount, hasNext };
};

/**
 * Update a host by ID
 * @param {string} hostId
 * @param {Partial<IHost>} updateData
 * @returns {Promise<IHost | null>}
 */
const updateHost = async (hostId: string, updateData: Partial<IHost>): Promise<IHost | null> => {
  const updatedHost = await HOST.findByIdAndUpdate(hostId, updateData, { new: true }).lean();
  if (!updatedHost) {
    return null;
  }
  return updatedHost as IHost;
};

/**
 * Delete a host by ID
 * @param {string} hostId
 * @returns {Promise<boolean>}
 */
const deleteHost = async (hostId: string): Promise<boolean> => {
  const result = await HOST.findByIdAndDelete(hostId);
  return result !== null;
};

/**
 * Find a user by username or mobile number, checking if either is already taken by another user.
 * @param {string | undefined} userName
 * @param {string | undefined} mobileNumber
 * @param {string | undefined} excludeUserId
 * @returns {Promise<IHost | null>}
 */
const findUserNameOrMobileAlreadyExists = async (
  userName: string | undefined,
  mobileNumber: string | undefined,
  excludeUserId?: string,
): Promise<IHost | null> => {
  if (!userName && !mobileNumber) {
    return null;
  }

  const query: any = { $or: [] };

  if (userName) {
    query.$or.push({ userName });
  }
  if (mobileNumber) {
    query.$or.push({ mobileNumber });
  }
  if (excludeUserId) {
    query._id = { $ne: excludeUserId };
  }

  return await HOST.findOne(query).exec();
};

/**
 * Fetch a user profile by ID
 * @param {string} userName  -
 * @returns {Promise<IHost | null>} -
 */
const getByUserName = async (userName: string): Promise<IHost | null> => {
  return await HOST.findOne({ userName }, excludedItems).exec();
};

const findById = async (id: string): Promise<IHost | null> => {
  return await HOST.findById(id).exec();
};

/**
 * Update the rating and rating count for a given user
 * @param {string} ratedUserId
 * @param {number} newRating
 * @returns {Promise<IHost | null>}
 */
const updateRatingAndCount = async (ratedUserId: string, newRating: number): Promise<IHost | null> => {
  const ratedUser = await HOST.findById(ratedUserId);

  if (!ratedUser) {
    throw new Error('User not found');
  }
  ratedUser.ratingCount += 1;
  const totalRatings = ratedUser.rating * (ratedUser.ratingCount - 1) + newRating;
  ratedUser.rating = totalRatings / ratedUser.ratingCount;

  return await ratedUser.save();
};

/**
 * Get all ProfileEdited
 * @param {object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @returns {Promise<{ hosts: IHost[], totalCount: number, hasNext: boolean }>}
 */
const getAllProfileEdited = async ({
  pageNumber,
  pageSize,
}: {
  pageNumber: number;
  pageSize: number;
}): Promise<{ hosts: IHost[]; totalCount: number; hasNext: boolean }> => {
  const { data: hosts, totalCount, hasNext } = await paginate(EDITPROFILE, { pageNumber, pageSize });

  return { hosts, totalCount, hasNext };
};

/**
 * Change Edited Profile Status
 * @param {string} profileId
 * @param {string} status
 * @returns {Promise<IEditProfile | null>}
 */
export const changeEditedProfileStatus = async (profileId: string, status: string): Promise<IEditProfile | null> => {
  const updatedProfile = await EDITPROFILE.findByIdAndUpdate(profileId, { approvalStatus: status, updatedAt: new Date() }, { new: true });

  return updatedProfile;
};

/**
 * getById
 * @param {string} profileId
 * @returns {Promise<IEditProfile | null>}
 */
const getById = async (profileId: string): Promise<IEditProfile | null> => {
  return EDITPROFILE.findById(profileId);
};

/**
 * deleteProfile
 * @param {string} profileId
 * @returns {Promise<IEditProfile | null>}
 */
const deleteProfile = async (profileId: string): Promise<void> => {
  await EDITPROFILE.findByIdAndDelete(profileId);
};

/**
 * updateHostProfile
 * @param {object} editedProfile
 * @returns {Promise<IEditProfile | null>}
 */
const updateHostProfile = async (editedProfile: IEditProfile): Promise<IHost | null> => {
  const updatedHost = await HOST.findOneAndUpdate(
    { _id: editedProfile.userHostId },
    {
      name: editedProfile.name,
      profileImageUrl: editedProfile.profileImageUrl,
      languages: editedProfile.languages,
      bio: editedProfile.bio,
      callSetting: editedProfile.callSetting,
      approvalStatus: 'Approved',
      updatedAt: new Date(),
    },
    { new: true },
  );

  return updatedHost;
};

/**
 * Update all hosts based on their account type
 * @param {number} normalAudioCoins - Normal audio coins per minute
 * @param {number} normalVideoCoins - Normal video coins per minute
 * @param {number} professionalAudioCoins - Professional audio coins per minute
 * @param {number} professionalVideoCoins - Professional video coins per minute
 */
const updateHostsBasedOnAccountType = async (
  normalAudioCoins: number,
  normalVideoCoins: number,
  professionalAudioCoins: number,
  professionalVideoCoins: number,
) => {
  // Update normal hosts
  await HOST.updateMany(
    { accountType: 'Normal' }, // Filter for normal account type
    {
      $set: {
        audioCoinsPerMin: normalAudioCoins, // Set normal audio coins
        videoCoinsPerMin: normalVideoCoins, // Set normal video coins
      },
    },
  );

  // Update professional hosts
  await HOST.updateMany(
    { accountType: 'Professional' }, // Filter for professional account type
    {
      $set: {
        audioCoinsPerMin: professionalAudioCoins, // Set professional audio coins
        videoCoinsPerMin: professionalVideoCoins, // Set professional video coins
      },
    },
  );
};

/**
 * Clear all audio and video coins per minute for all hosts
 * Set audioCoinsPerMin and videoCoinsPerMin to 0 for both normal and professional hosts
 */
const clearCoins = async () => {
  // Update normal hosts by setting audio and video coins per minute to 0
  await HOST.updateMany(
    { accountType: 'Normal' }, // Filter for normal account type
    {
      $set: {
        audioCoinsPerMin: 0, // Set audio coins to 0
        videoCoinsPerMin: 0, // Set video coins to 0
      },
    },
  );

  // Update professional hosts by setting audio and video coins per minute to 0
  await HOST.updateMany(
    { accountType: 'Professional' }, // Filter for professional account type
    {
      $set: {
        audioCoinsPerMin: 0, // Set audio coins to 0
        videoCoinsPerMin: 0, // Set video coins to 0
      },
    },
  );
};

const resetHostCoins = async () => {
  // Update normal hosts by setting audio and video coins per minute to 0
  await HOST.updateMany(
    {
      $set: {
        coinBalance: 0
      },
    },
  );

};


export default {
  saveHost,
  getHostById,
  getAllHostsAdmin,
  getAllHostsUsers,
  updateHost,
  deleteHost,
  findUserNameOrMobileAlreadyExists,
  getByUserName,
  updateRatingAndCount,
  getAllProfileEdited,
  changeEditedProfileStatus,
  getById,
  deleteProfile,
  updateHostProfile,
  findById,
  updateHostsBasedOnAccountType,
  clearCoins,
  resetHostCoins
};

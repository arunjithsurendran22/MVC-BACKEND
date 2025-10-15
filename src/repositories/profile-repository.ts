import { excludedItems, paginate } from '../helper/paginationHelper';
import USER from '../models/user/user';
import { IUser } from '../models/user/user-model';

/**
 * Fetch a user profile by ID
 * @param {string} userId -
 * @returns {Promise<IUser | null>} -
 */
const getById = async (userId: string): Promise<IUser | null> => {
  return await USER.findById(userId, excludedItems).exec();
};

/**
 * Update a user profile by ID
 * @param {string} userId
 * @param {Partial<IUser>} updateData
 * @returns {Promise<IUser | null>}
 */
const update = async (userId: string, updateData: Partial<IUser>): Promise<IUser | null> => {
  return await USER.findByIdAndUpdate(userId, updateData, { new: true }).exec();
};

/**
 * Find a user by username, checking if the username is already taken by another user.
 * @param {string | undefined} userName
 * @param {string | undefined} excludeUserId
 * @returns {Promise<IUser | null>}
 */
const findUserNameAlredyExists = async (userName: string | undefined, excludeUserId?: string): Promise<IUser | null> => {
  if (!userName) {
    return null;
  }
  const query = excludeUserId ? { userName, _id: { $ne: excludeUserId } } : { userName };

  return await USER.findOne(query).exec();
};

/**
 * Find a user by mobile number, checking if the mobile number is already taken by another user.
 * @param {string | undefined} mobileNumber
 * @param {string | undefined} excludeUserId
 * @returns {Promise<IUser | null>}
 */
const findMobileNumberAlreadyExists = async (mobileNumber: string | undefined, excludeUserId?: string): Promise<IUser | null> => {
  if (!mobileNumber) {
    return null;
  }
  const query = excludeUserId ? { mobileNumber, _id: { $ne: excludeUserId } } : { mobileNumber };
  return await USER.findOne(query).exec();
};

/**
 * Get all user profiles with pagination and optional filters
 * @param {object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} options.searchTag
 * @param {Date} options.startDate
 * @param {Date} options.endDate
 * @returns {Promise<{ users: IUser[], totalCount: number, hasNext: boolean }>}
 */
const getAllUsers = async ({
  pageNumber,
  pageSize,
  searchTag,
  startDate,
  endDate,
}: {
  pageNumber: number;
  pageSize: number;
  searchTag: string;
  startDate?: Date;
  endDate?: Date;
}): Promise<{ users: IUser[]; totalCount: number; hasNext: boolean }> => {
  const filters: any = {};
  if (searchTag) {
    filters.$or = [
      { userName: { $regex: searchTag, $options: 'i' } },
      { name: { $regex: searchTag, $options: 'i' } },
      { mobileNumber: { $regex: searchTag, $options: 'i' } },
    ];
  }

  if (startDate && endDate) {
    filters.createdAt = { $gte: startDate, $lte: endDate };
  }

  const { data: users, totalCount, hasNext } = await paginate(USER, { pageNumber, pageSize }, filters);

  return { users, totalCount, hasNext };
};

/**
 * Fetch a user profile by username
 * @param {string} userName
 * @returns {Promise<IUser | null>}
 */
const getByUserName = async (userName: string): Promise<IUser | null> => {
  return await USER.findOne({ userName }).exec();
};

export default {
  getById,
  update,
  findUserNameAlredyExists,
  findMobileNumberAlreadyExists,
  getAllUsers,
  getByUserName,
};

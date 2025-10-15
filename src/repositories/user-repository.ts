import { IUser } from '../models/user/user-model';
import UserEntity from '../entities/user-entity';
import USER from '../models/user/user';
import { Types } from 'mongoose';

/**
 * Add new user entry to database
 * @param {UserEntity} userEntity
 * @returns {Promise<IUser>}
 */
const createNewUser = async (userEntity: UserEntity): Promise<IUser> => {
  const userData = await new USER(userEntity).save();
  return userData;
};

/**
 * Find user entry by matching country code and phone number
 * @param { String } countryCode
 * @param { String } mobileNumber
 * @returns { Promise<IUser | null> }
 */
const findUser = async (countryCode: string, mobileNumber: string): Promise<IUser | null> => {
  const userData: IUser | null = await USER.findOne({ countryCode, mobileNumber, documentStatus: true });
  return userData;
};

const findUserName = async (userName: string): Promise<IUser | null> => {
  const userData: IUser | null = await USER.findOne({ userName });
  return userData;
};

/**
 * Find User by matching user name
 * @param { String } userName
 * @returns { Promise<IUser | null>}
 */
const findUserByUserName = async (userName: string): Promise<IUser | null> => {
  const userData: IUser | null = await USER.findOne({ userName, documentStatus: true });
  return userData;
};

/**
 * Save fcm token in user document
 * @param { String } userId
 * @param { String } fcmToken
 */
const addFCMToken = async (userId: string, fcmToken: string) => {
  USER.findByIdAndUpdate(userId, { $addToSet: { fcmTokens: fcmToken } });
};

/**
 * Find a user by id
 * @param { String } id
 * @returns { Promise<IUser | null> }
 */
const findUserById = async (id: Types.ObjectId): Promise<IUser | null> => {
  const userData: IUser | null = await USER.findOne({ _id: id, documentStatus: true });
  return userData;
};

/**
 * Update user's coin balance after successful purchase
 * @param {string} userId
 * @param {number} amount
 * @returns {Promise<void>}
 */
const updateCoinBalance = async (userId: string, amount: number): Promise<void> => {
  await USER.findByIdAndUpdate(userId, { $inc: { coinBalance: amount } }, { new: true });
};

export default {
  createNewUser,
  findUser,
  findUserByUserName,
  addFCMToken,
  findUserById,
  updateCoinBalance,
  findUserName
};

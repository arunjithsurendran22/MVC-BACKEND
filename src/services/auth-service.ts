import { IUser } from '../models/user/user-model';
import { blockRepository, tokenRepository, userRepository } from '../repositories';
import UserEntity from '../entities/user-entity';
import config from '../config/config';
import ERROR from '../middlewares/web_server/http-error';
import tokenService from './token-service';

/**
 * Check user exists or not.
 * @param { any } obj
 */
const findUserExists = async (obj: any) => {
  const findUser: IUser | null = await userRepository.findUser(obj.countryCode, obj.mobileNumber);
  if (findUser && findUser._id) {
    //user login
    return true;
  } else {
    return false
  }
};

const findUserNameExists = async (obj: any) => {
  const findUser: IUser | null = await userRepository.findUserName(obj.userName);
  if (findUser && findUser._id) {
    //user login
    return true;
  } else {
    return false
  }
};

/**
 * Handle user authentication.
 * Sign up for new users and login for existing users.
 * @param { any } obj
 */
const authUser = async (obj: any) => {
  const findUser: IUser | null = await userRepository.findUser(obj.countryCode, obj.mobileNumber);
  if (findUser && findUser._id) {
       // Check if the user is blocked by the admin
  const isBlocked = await blockRepository.findAdminBlockedMe(findUser._id.toString());
  if (isBlocked) {
    throw new ERROR.BadRequestError('User is blocked by admin'); // Use ForbiddenError for better semantics
  }
    //user login
    return findUser;
  } else {
    return await createUser(obj);
  }
};

/**
 * Handle user sign up.
 * Sign up for new users
 * @param { any } obj
 */
const createUser = async (obj: any) => {
  //user sign-up
    if(!obj.countryCode || !obj.mobileNumber  || !obj.userName || !obj.country){
      throw new ERROR.BadRequestError("Parameters missing")
    }
    let duplicateUser = await userRepository.findUserByUserName(obj.userName);
    if(duplicateUser && duplicateUser._id){
      throw new ERROR.DocumentExistsError("Username already exists!")
    }else {
      const newUser: IUser = await signUpUser(obj.countryCode, obj.mobileNumber, obj.name, obj.userName, obj.country, obj.state);
    return newUser;
    }
    
 
};

/**
 * Logout user
 * @param { string } refreshToken
 */
const logOut = async (refreshToken: string) => {
  await tokenRepository.findTokenAndRemove(refreshToken, config.tokenTypes.REFRESH);
};

/**
 * Refresh access and refresh token
 * @param { String }refreshToken
 */
const refreshToken = async (refreshToken: string) => {
  const tokenData = await tokenRepository.findToken(refreshToken, config.tokenTypes.REFRESH);
  const userData = await userRepository.findUserById(tokenData.user);

  if (!userData) throw new ERROR.NotFoundError('User not found!');
 // Check if the user is blocked
 const isBlocked = await blockRepository.findAdminBlockedMe(tokenData.user.toString());
 if (isBlocked) {
   throw new ERROR.NotFoundError('User blocked by admin!!');
 }
  await tokenRepository.removeToken(tokenData._id);
  return await tokenService.generateAuthTokens(userData,'user');
};

/**
 * User sign-up
 * @param { string } countryCode
 * @param { string } mobileNumber
 */
const signUpUser = async (countryCode: string, mobileNumber: string, name: string, userName: string, country: string, state: string) => {


  //create new user entity
  const userEntity: UserEntity = new UserEntity(
    true,
    userName,
    name,
    '',
    countryCode,
    mobileNumber,
    '',
    '',
    country,
    state,
    0, //coinBalance
    0,  /** freeCoinBalance @todo: implement credit free coins logic*/
    [],
    null,
    new Date(),
    null,
    null
  );
  //save and return data
  const userData =  await userRepository.createNewUser(userEntity);
  /**
   * @todo
   * credit conins for referral logic goes here
   */
  return userData;
};


export default {
  findUserExists,
  authUser,
  logOut,
  refreshToken,
  createUser,
  findUserNameExists
};


import BlockEntity from '../entities/block-entity';
import { IBlock } from '../models/block/block-model';
import { blockRepository } from '../repositories';
import { validateUserAuthorization, validateRequiredField } from '../utils/validators';
import { IAdminBlock } from '../models/adminBlock/admin-block-model';
import AdminBlockEntity from '../entities/admin-block-entity';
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
  const existingBlock = await blockRepository.findBlock(userId, blockedAccountId);
  console.log("existingBlock", existingBlock);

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
    new Date()
  );

  const newBlock = await blockRepository.saveBlock(blockEntity);

  return newBlock;
};

const findBlock = async (blockedBy: string, blockectAccount: string) => {
  return await blockRepository.findBlock(blockedBy, blockectAccount);

}

/**
 * Unblock a user
 * @param {string} userId
 * @param {string} blockedAccountId
 * @returns {Promise<boolean>}
 */
const unblockUser = async (userId: string, blockedAccountId: string): Promise<boolean> => {
  validateUserAuthorization(userId);
  validateRequiredField(blockedAccountId, 'blockedAccountId');

  const unblockResult = await blockRepository.removeBlock(userId, blockedAccountId);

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
  { pageNumber, pageSize, searchTag }: { pageNumber: number; pageSize: number; searchTag: string }
): Promise<{ blockedUsers: IBlock[]; hasNext: boolean; totalCount: number }> => {
  validateUserAuthorization(userId);

  const { blockedUsers, totalCount, hasNext } = await blockRepository.getAllBlockedUsers({
    userId,
    pageNumber,
    pageSize,
    searchTag,
  });

  return { blockedUsers, hasNext, totalCount };
};

/**
 * Block a user by admin
 * @param {string} userId
 * @param {string} blockedAccountId
 * @param {string[]} selectedReasons[]
 * @returns {Promise<IBlock>}
 */
const blockUserAdmin = async (userId: string, blockedAccountId: string,): Promise<IAdminBlock> => {
   
  // Check if the user is already blocked
  const existingBlock = await blockRepository.findAdminBlockedMe(blockedAccountId);
  console.log("existingBlock",existingBlock);
  
  if (existingBlock) {
    throw new Error('This user is already blocked.');
  }

 const dateBlocked = new Date();
 const blockEntity: AdminBlockEntity = new AdminBlockEntity(
   true,
   blockedAccountId,
   userId,
   dateBlocked,
   userId,
   new Date(),
   null,
   new Date()
 );

 const newBlock = await blockRepository.saveBlockAdmin(blockEntity);

 return newBlock;
};

/**
* Unblock a user by user
* @param {string} userId
* @param {string} blockedAccountId
* @returns {Promise<boolean>}
*/
const unblockUserAdmin = async (userId: string, blockedAccountId: string): Promise<boolean> => {

 const unblockResult = await blockRepository.removeBlockAdmin(userId, blockedAccountId);

 return unblockResult;
};

/**
 * Find admin block
 * @param userId 
 * @param blockedAccountId 
 * @returns 
 */

const findAdminBlock= async (blockedAccountId: string): Promise<IAdminBlock | null> => {

  const blockResult = await blockRepository.findAdminBlockedMe(blockedAccountId);

  return blockResult;
};

export default { blockUser, unblockUser, getAllBlockedUsers, findBlock ,blockUserAdmin,unblockUserAdmin,findAdminBlock};

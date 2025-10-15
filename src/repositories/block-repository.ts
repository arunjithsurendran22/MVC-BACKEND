import BlockEntity from '../entities/block-entity';
import { IBlock } from '../models/block/block-model';
import { paginate } from '../helper/paginationHelper';
import BLOCK from '../models/block/block';
import AdminBlockEntity from '../entities/admin-block-entity';
import { IAdminBlock } from '../models/adminBlock/admin-block-model';
import ADMIN_BLOCK from '../models/adminBlock/admin-block';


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
 * Find an existing block record
 * @param {string} userId - The user who might have blocked another account
 * @returns {Promise<IBlock | null>} - Returns the block record if found
 */
const findUserBlockedByHost = async (userId: string): Promise<any> => {
  return await BLOCK.find({ blockedAccount: userId }).select('blockedBy').lean();
};

/**
 * Save a new block record by admin
 * @param {BlockEntity} blockEntity
 * @returns {Promise<IBlock>}
 */
const saveBlockAdmin = async (blockEntity: AdminBlockEntity): Promise<IAdminBlock> => {
  const newBlock = new ADMIN_BLOCK(blockEntity);
  return await newBlock.save();
};

/**
 * Remove a block record by admin
 * @param {string} userId
 * @param {string} blockedAccountId
 * @returns {Promise<boolean>}
 */
const removeBlockAdmin= async (userId: string, blockedAccountId: string): Promise<boolean> => {
  const result = await ADMIN_BLOCK.deleteOne({ blockedBy: userId, blockedAccount: blockedAccountId });
  return result.deletedCount > 0;
};

const findAdminBlockedMe = async (userId: string): Promise<IAdminBlock | null> => {
  // Return the users who have blocked the logged-in user
  const userData=  await ADMIN_BLOCK.findOne({ blockedAccount: userId }).select('blockedBy').exec();

  return userData
};

export default { saveBlock, removeBlock, getAllBlockedUsers, findBlock,findUserBlockedByHost,saveBlockAdmin,removeBlockAdmin,findAdminBlockedMe };

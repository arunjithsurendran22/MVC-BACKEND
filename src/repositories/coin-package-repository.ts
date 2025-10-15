import CoinPackageEntity from '../entities/coin-package-enitity';
import { paginate } from '../helper/paginationHelper';
import COIN_PACKAGE from '../models/coin-package/coin-package';
import { ICoinPackages } from '../models/coin-package/coin-package-model';

/**
 * Fetch a coin package by ID
 * @param {string} id
 * @returns {Promise<ICoinPackage | null>}
 */
const getById = async (id: string): Promise<ICoinPackages | null> => {
  return await COIN_PACKAGE.findById(id).exec();
};

/**
 * Create a new coin package
 * @param {Partial<ICoinPackage>} coinPackageData
 * @returns {Promise<ICoinPackage>}
 */
const create = async (coinPackageData: CoinPackageEntity): Promise<ICoinPackages> => {
  const newCoinPackage = new COIN_PACKAGE(coinPackageData);
  return await newCoinPackage.save();
};

/**
 * Update a coin package by ID
 * @param {string} id
 * @param {Partial<ICoinPackage>} updateData
 * @returns {Promise<ICoinPackage | null>}
 */
const update = async (id: string, updateData: Partial<ICoinPackages>): Promise<ICoinPackages | null> => {
  return await COIN_PACKAGE.findByIdAndUpdate(id, updateData, { new: true }).exec();
};

/**
 * Delete a coin package by ID
 * @param {string} id
 * @returns {Promise<void>}
 */
const deleteById = async (id: string): Promise<void> => {
  await COIN_PACKAGE.findByIdAndDelete(id).exec();
};

/**
 * Get all coin packages with pagination and optional filters
 * @param {object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} options.searchTag
 * @param {Date} options.startDate
 * @param {Date} options.endDate
 * @returns {Promise<{ coinPackages: ICoinPackage[], totalCount: number, hasNext: boolean }>}
 */
const getAll = async ({
  pageNumber,
  pageSize,
}: {
  pageNumber: number;
  pageSize: number;
}): Promise<{ coinPackages: ICoinPackages[]; totalCount: number; hasNext: boolean }> => {
  const { data: coinPackages, totalCount, hasNext } = await paginate(COIN_PACKAGE, { pageNumber, pageSize });
  return { coinPackages, totalCount, hasNext };
};

export default {
  getById,
  create,
  update,
  deleteById,
  getAll,
};

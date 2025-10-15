import CoinPackageEntity from '../entities/coin-package-enitity';
import { ICoinPackages } from '../models/coin-package/coin-package-model';
import coinPackageRepository from '../repositories/coin-package-repository';
import { validateNotFound, validateRequiredField, validateUserAuthorization } from '../utils/validators';

/**
 * Get all coin packages (for users or admin)
 * @param {Object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @returns {Promise<ICoinPackage[]>}
 */
const getAllCoinPackages = async (
  adminId: string,
  { pageNumber, pageSize }: { pageNumber: number; pageSize: number },
): Promise<{ coinPackages: ICoinPackages[]; totalCount: number; hasNext: boolean }> => {
  validateUserAuthorization(adminId);
  const { coinPackages, totalCount, hasNext } = await coinPackageRepository.getAll({
    pageNumber,
    pageSize,
  });
  return { coinPackages, totalCount, hasNext };
};

/**
 * Create a new coin package (Admin only)
 * @param {Partial<ICoinPackage>} coinPackageData
 * @returns {Promise<ICoinPackage>}
 */
const createCoinPackage = async (adminId: string, coinPackageData: Partial<ICoinPackages>): Promise<ICoinPackages> => {
  validateUserAuthorization(adminId);
  validateRequiredField(coinPackageData.coins,'coins');
  validateRequiredField(coinPackageData.price,'price');
  validateRequiredField(coinPackageData.packageName,'packageName');
  const coinPackageEntity: CoinPackageEntity = new CoinPackageEntity(
    true,
    coinPackageData.coins!,
    coinPackageData.price!,
    coinPackageData.packageName!,
    adminId,
    new Date(),
    adminId,
    new Date(),
  );
  const newCoinPackage = await coinPackageRepository.create(coinPackageEntity);
  return newCoinPackage;
};

/**
 * Update an existing coin package (Admin only)
 * @param {string} id
 * @param {Partial<ICoinPackages>} updateData
 * @returns {Promise<ICoinPackages0 | null>}
 */
const updateCoinPackage = async (id: string, adminId: string, updateData: Partial<ICoinPackages>): Promise<ICoinPackages | null> => {
  validateUserAuthorization(adminId);
  validateRequiredField(updateData.coins, 'coins');
  validateRequiredField(updateData.price, 'price');
  validateRequiredField(updateData.packageName, 'packageName');

  const existingPackage = await coinPackageRepository.getById(id);
  validateNotFound(existingPackage,'existingPackage');

  const updatedPackage = await coinPackageRepository.update(id, updateData);
  validateNotFound(updatedPackage,'updatedPackage');

  return updatedPackage;
};

/**
 * Delete a coin package (Admin only)
 * @param {string} id
 * @returns {Promise<void>}
 */
const deleteCoinPackage = async (id: string): Promise<void> => {
  const existingPackage = await coinPackageRepository.getById(id);
  validateNotFound(existingPackage,'existingPackage');

  await coinPackageRepository.deleteById(id);
};

export default {
  getAllCoinPackages,
  createCoinPackage,
  updateCoinPackage,
  deleteCoinPackage,
};

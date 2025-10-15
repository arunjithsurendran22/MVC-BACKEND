import { Request, Response, NextFunction } from 'express';
import ApiResponse from '../utils/api-response';
import { coinPackageService } from '../services';
import { ICoinPackages } from '../models/coin-package/coin-package-model';

/**
 * Get all coin packages (User)
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const getAllCoinPackagesUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId } = req.body;
    const pageNumber: string = req.query.pageNumber ? (req.query.pageNumber as string) : '1';
    const pageSize: string = req.query.pageSize ? (req.query.pageSize as string) : '10';
    const { coinPackages, totalCount, hasNext } = await coinPackageService.getAllCoinPackages(userId, {
      pageNumber: parseInt(pageNumber, 10),
      pageSize: parseInt(pageSize, 10),
    });
    const apiResponse: ApiResponse<{ coinPackages: ICoinPackages[]; hasNext: boolean; totalCount: number }> = new ApiResponse<{
      coinPackages: ICoinPackages[];
      hasNext: boolean;
      totalCount: number;
    }>();
    apiResponse.message = 'Coin packages retrieved successfully!';
    apiResponse.data = { coinPackages, hasNext, totalCount };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * Get all coin packages (Admin)
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const getAllCoinPackages = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { adminId } = req.body;
    const pageNumber: string = req.query.pageNumber ? (req.query.pageNumber as string) : '1';
    const pageSize: string = req.query.pageSize ? (req.query.pageSize as string) : '10';
    const { coinPackages, totalCount, hasNext } = await coinPackageService.getAllCoinPackages(adminId, {
      pageNumber: parseInt(pageNumber, 10),
      pageSize: parseInt(pageSize, 10),
    });
    const apiResponse: ApiResponse<{ coinPackages: ICoinPackages[]; hasNext: boolean; totalCount: number }> = new ApiResponse<{
      coinPackages: ICoinPackages[];
      hasNext: boolean;
      totalCount: number;
    }>();
    apiResponse.message = 'Coin packages retrieved successfully!';
    apiResponse.data = { coinPackages, hasNext, totalCount };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * Create a new coin package (Admin only)
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const createCoinPackage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { coins, price, packageName, adminId } = req.body;
    const newCoinPackage = await coinPackageService.createCoinPackage(adminId, {
      coins,
      price,
      packageName,
    });
    const apiResponse: ApiResponse<ICoinPackages> = new ApiResponse<ICoinPackages>();
    apiResponse.message = 'Coin package created successfully!';
    apiResponse.data = newCoinPackage;
    apiResponse.statusCode = 201;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * Update a coin package by ID (Admin only)
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const updateCoinPackage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { coins, price, packageName, adminId } = req.body;
    const updatedCoinPackage = await coinPackageService.updateCoinPackage(id, adminId, {
      coins,
      price,
      packageName,
    });
    const apiResponse: ApiResponse<ICoinPackages | null> = new ApiResponse<ICoinPackages | null>();
    apiResponse.message = 'Coin package updated successfully!';
    apiResponse.data = updatedCoinPackage;
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * Delete a coin package by ID (Admin only)
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const deleteCoinPackage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    await coinPackageService.deleteCoinPackage(id);
    const apiResponse: ApiResponse<null> = new ApiResponse<null>();
    apiResponse.message = 'Coin package deleted successfully!';
    apiResponse.statusCode = 204;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

export default {
  getAllCoinPackagesUsers,
  getAllCoinPackages,
  createCoinPackage,
  updateCoinPackage,
  deleteCoinPackage,
};

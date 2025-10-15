import { Request, Response, NextFunction } from 'express';
import ApiResponse from '../utils/api-response';
import { settingsService } from '../services';

/**
 * Create new settings
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const createSettings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { adminId, audioCoins, videoCoins, accountType } = req.body;
    let settingsData = {}

    if(accountType == 'Professional'){
      settingsData = {
        professionalAudioCoinsPerMin: audioCoins,
        professionalVideoCoinsPerMin: videoCoins,
      }
    }else{
      settingsData = {
        normalAudioCoinsPerMin: audioCoins,
        normalVideoCoinsPerMin: videoCoins,
      }
    }

    // Call the service layer to create the settings
    const createdSettings = await settingsService.createSettings(adminId, settingsData);

    // Prepare API response
    const apiResponse = new ApiResponse();
    apiResponse.message = 'Settings added successfully!';
    apiResponse.data = createdSettings;
    apiResponse.statusCode = 201;

    res.status(201).json(apiResponse);
  } catch (error) {
    next(error);
  }
};
/**
 * Get all coin data (Admin only)
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const getAllCoins = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { adminId } = req.body;
    const settings = await settingsService.getAllCoins(adminId);

    const apiResponse = new ApiResponse();
    apiResponse.message = 'Settings retrieved successfully!';
    apiResponse.data = settings;
    apiResponse.statusCode = 200;

    res.status(200).json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete settings by ID
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const deleteSettings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    await settingsService.deleteSettings(id);

    const apiResponse = new ApiResponse();
    apiResponse.message = 'Settings deleted successfully!';
    apiResponse.statusCode = 200;

    res.status(200).json(apiResponse);
  } catch (error) {
    next(error);
  }
};

const resetHostCoins = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {

    await settingsService.resetHostCoins();

    const apiResponse = new ApiResponse();
    apiResponse.message = 'Host coins updated successfully!';
    apiResponse.statusCode = 200;

    res.status(200).json(apiResponse);
  } catch (error) {
    next(error);
  }
};


export default {
  createSettings,
  getAllCoins,
  deleteSettings,
  resetHostCoins
};

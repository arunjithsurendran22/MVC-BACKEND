import { Request, Response, NextFunction } from 'express';
import ApiResponse from '../utils/api-response';
import { callRecordsService } from '../services';

/**
 * Create new call record
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const createCallRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { adminId, hostId, fromDate, toDate } = req.body;
    const callRecordData: any = {
      hostId,
      fromDate,
      toDate,
    };
    // Call the service layer to create the call record
    const createdCallRecord = await callRecordsService.createCallRecord(adminId, callRecordData);

    // Prepare API response
    const apiResponse = new ApiResponse();
    apiResponse.message = 'Call record created successfully!';
    apiResponse.data = createdCallRecord;
    apiResponse.statusCode = 201;

    res.status(201).json(apiResponse);
  } catch (error) {
    next(error);
  }
};
/**
 * Create new call record
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const createMultipleCallRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { adminId, hostIds, fromDate, toDate } = req.body; // hostIds is an array of user IDs

    if (!Array.isArray(hostIds) || hostIds.length === 0) {
      throw new Error('hostIds should be a non-empty array.');
    }

    const callRecordData = hostIds.map((hostId: string) => ({
      hostId,
      fromDate,
      toDate,
    }));

    // Call the service layer to create multiple call records
    const createdCallRecords = await callRecordsService.createMultipleCallRecords(adminId, callRecordData);

    // Prepare API response
    const apiResponse = new ApiResponse();
    apiResponse.message = 'Multiple call records created successfully!';
    apiResponse.data = createdCallRecords;
    apiResponse.statusCode = 201;

    res.status(201).json(apiResponse);
  } catch (error) {
    next(error);
  }
};


/**
 * Get all call records
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
export const getAllCallRecords = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { adminId } = req.body;
    const pageNumber = parseInt(req.query.pageNumber as string, 10) || 1;
    const pageSize = parseInt(req.query.pageSize as string, 10) || 10;
    const { callRecords, totalCount, hasNext } = await callRecordsService.getAllCallRecords({
      adminId,
      pageNumber,
      pageSize,
    });
    const apiResponse = new ApiResponse();
    apiResponse.message = 'Call records retrieved successfully!';
    apiResponse.data = { callRecords, totalCount, hasNext };
    apiResponse.statusCode = 200;
    res.status(200).json(apiResponse);
  } catch (error) {
    next(error);
  }
};
/**
 * Update call record by ID
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const updateCallRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updatedCallRecord = await callRecordsService.updateCallRecord(id, updates);

    const apiResponse = new ApiResponse();
    apiResponse.message = 'Call record updated successfully!';
    apiResponse.data = updatedCallRecord;
    apiResponse.statusCode = 200;

    res.status(200).json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete call record by ID
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const deleteCallRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    await callRecordsService.deleteCallRecord(id);
    const apiResponse = new ApiResponse();
    apiResponse.message = 'Call record deleted successfully!';
    apiResponse.statusCode = 200;

    res.status(200).json(apiResponse);
  } catch (error) {
    next(error);
  }
};

export default {
  createCallRecord,
  createMultipleCallRecord,
  getAllCallRecords,
  updateCallRecord,
  deleteCallRecord,
};

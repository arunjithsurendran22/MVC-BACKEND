import CallRecordsEntity from '../entities/callRecords-entity';
import { ICallRecords } from '../models/callRecords/callRecords-model';
import { callRecordsRepository } from '../repositories';
import { validateUserAuthorization, validateRequiredField } from '../utils/validators';
import { Types } from 'mongoose';

/**
 * Create new call record
 * @param {string} adminId
 * @param {Partial<CallRecordsEntity>} callRecordData - Data for call record to create
 * @returns {Promise<CallRecordsEntity>} - The created CallRecordsEntity
 */
const createCallRecord = async (adminId: string, callRecordData: Partial<CallRecordsEntity>): Promise<CallRecordsEntity> => {
  validateUserAuthorization(adminId);
  validateRequiredField(callRecordData.fromDate, 'fromDate');
  validateRequiredField(callRecordData.toDate, 'toDate');

  const callRecordEntity = new CallRecordsEntity(
    true,
    new Types.ObjectId(callRecordData.hostId), // Converting hostId to ObjectId
    callRecordData.fromDate ?? new Date(),
    callRecordData.toDate ?? new Date(),
    new Types.ObjectId(adminId), // Converting adminId to ObjectId
    new Date(),
    null,
    null,
  );

  // Save the created call record entity to the repository
  const newCallRecord: any = await callRecordsRepository.createCallRecord(callRecordEntity);

  return newCallRecord;
};

/**
 * Create new call record
 * @param {string} adminId
 * @param {Partial<CallRecordsEntity>} callRecordData - Data for call record to create
 * @returns {Promise<CallRecordsEntity>} - The created CallRecordsEntity
 */
const createMultipleCallRecords = async (
  adminId: string,
  callRecordsData: Array<{ hostId: string; fromDate: Date; toDate: Date }>,
): Promise<ICallRecords[]> => {
  validateUserAuthorization(adminId);

  const callRecordEntities = callRecordsData.map((record) => {
    return new CallRecordsEntity(
      true,
      new Types.ObjectId(record.hostId), 
      record.fromDate,
      record.toDate,
      new Types.ObjectId(adminId), 
      new Date(),
      null,
      null,
    );
  });

  // Save all records using repository
  const createdCallRecords = await callRecordsRepository.createMultipleCallRecords(callRecordEntities);

  return createdCallRecords;
};

/**
 * Fetch all call records
 * @param {object} options
 * @param {string} adminId - ID of the admin requesting the data
 * @param {number} pageNumber - The page number for pagination
 * @param {number} pageSize - The number of records per page
 * @returns {Promise<{ callRecords: ICallRecords[]; totalCount: number; hasNext: boolean }> }
 */
export const getAllCallRecords = async ({
  adminId,
  pageNumber,
  pageSize,
}: {
  adminId: string;
  pageNumber: number;
  pageSize: number;
}): Promise<{ callRecords: ICallRecords[]; totalCount: number; hasNext: boolean }> => {
  // Authorization check
  validateUserAuthorization(adminId);

  // Fetch records with pagination
  const { callRecords, totalCount, hasNext } = await callRecordsRepository.getAllCallRecords({
    pageNumber,
    pageSize,
  });

  return { callRecords, totalCount, hasNext };
};
/**
 * Update call record by ID
 * @param {string} id
 * @param {Partial<CallRecordsEntity>} updates
 * @returns {Promise<CallRecordsEntity>}
 */
const updateCallRecord = async (id: string, updates: Partial<CallRecordsEntity>): Promise<CallRecordsEntity> => {
  validateRequiredField(id, 'id');

  const updatedCallRecord = await callRecordsRepository.updateCallRecord(id, updates);

  if (!updatedCallRecord) {
    throw new Error(`Call Record with ID ${id} not found`);
  }

  return updatedCallRecord;
};

/**
 * Delete a call record by ID
 * @param {string} recordId - The ID of the call record to delete
 * @returns {Promise<ICallRecords | null>} - The deleted call record or null if not found
 */
export const deleteCallRecord = async (recordId: string): Promise<ICallRecords | null> => {
  // Call the repository to delete the record

  const deletedRecord = await callRecordsRepository.deleteCallRecord(recordId);
  return deletedRecord;
};

export default {
  createCallRecord,
  createMultipleCallRecords,
  getAllCallRecords,
  updateCallRecord,
  deleteCallRecord,
};

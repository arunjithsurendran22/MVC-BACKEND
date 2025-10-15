import CallRecordsEntity from '../entities/callRecords-entity';
import { paginate } from '../helper/paginationHelper';
import CALL_RECORDS from '../models/callRecords/callRecords';
import { ICallRecords } from '../models/callRecords/callRecords-model';
import { validateObjectId } from '../utils/validate-object-id';

/**
 * Create
 * @param {Partial<ICallRecords>} callRecordData
 * @returns {Promise<ICallRecords>} -
 */
const createCallRecord = async (callRecordData: CallRecordsEntity): Promise<ICallRecords> => {
  const createdCallRecord = new CALL_RECORDS(callRecordData);
  return await createdCallRecord.save();
};
/**
 * Create
 * @param {Partial<ICallRecords>} callRecordData
 * @returns {Promise<ICallRecords>} -
 */
const createMultipleCallRecords = async (callRecordsData: CallRecordsEntity[]): Promise<ICallRecords[]> => {
  const createdCallRecords:any = await CALL_RECORDS.insertMany(callRecordsData);
  return createdCallRecords;
};

/**
 * Fetch call records from the database
 * @param {object} options
 * @param {number} options.pageNumber - The page number for pagination
 * @param {number} options.pageSize - The number of records per page
 * @returns {Promise<{ callRecords: ICallRecords[]; totalCount: number; hasNext: boolean }>}
 */
export const getAllCallRecords = async ({
  pageNumber,
  pageSize,
}: {
  pageNumber: number;
  pageSize: number;
}): Promise<{ callRecords: ICallRecords[]; totalCount: number; hasNext: boolean }> => {
  const {
    data: callRecords,
    totalCount,
    hasNext,
  } = await paginate(CALL_RECORDS, {
    pageNumber,
    pageSize,
  });

  return { callRecords, totalCount, hasNext };
};

/**
 * Update call record by ID
 * @param {string} id
 * @param {Partial<CallRecordsEntity>} updates
 * @returns {Promise<ICallRecords | null>}
 */
const updateCallRecord = async (id: string, updates: Partial<CallRecordsEntity>): Promise<ICallRecords | null> => {
  const updatedCallRecord = await CALL_RECORDS.findByIdAndUpdate(id, updates, { new: true });
  return updatedCallRecord;
};

/**
 * Delete a call record by ID
 * @param {string} recordId - The ID of the call record to delete
 * @returns {Promise<ICallRecords | null>} - The deleted call record or null if not found
 */
export const deleteCallRecord = async (recordId: string): Promise<ICallRecords | null> => {
  validateObjectId(recordId);
  console.log('Deleting ID:', recordId);
  const data = await CALL_RECORDS.findOne({ _id: recordId });
  return data;
};

export default {
  createCallRecord,
  createMultipleCallRecords,
  getAllCallRecords,
  updateCallRecord,
  deleteCallRecord,
};

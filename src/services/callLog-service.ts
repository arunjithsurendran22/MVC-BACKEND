import CallLogEntity from '../entities/callLog-enitity';
import { ICallLog } from '../models/callLog/callLog-model';
import { callLogRepository, hostRepository, profileRepository } from '../repositories';
import { validateRequiredField, validateUserAuthorization } from '../utils/validators';
import callEstimationService from './call-estimation-service';
import ERROR from '../middlewares/web_server/http-error';
import { CallType } from '../models/RatingReview/RatingReview-model';

/**
 * Get all call logs for a specific user with pagination and optional filters
 * @param {string} userId
 * @param {Object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} options.searchTag
 * @returns {Promise<{ callLogs: ICallLog[], hasNext: boolean, totalCount: number }>}
 */
const getAllCallLogsForUser = async (
  userId: string,
  { pageNumber, pageSize, searchTag }: { pageNumber: number; pageSize: number; searchTag: string },
): Promise<{ callLogs: ICallLog[]; hasNext: boolean; totalCount: number }> => {
  const { callLogs, totalCount, hasNext } = await callLogRepository.getAllCallLogsUser({
    userId,
    pageNumber,
    pageSize,
    searchTag,
  });

  return { callLogs, hasNext, totalCount };
};

/**
 * Get all call logs for a specific user with pagination and optional filters
 * @param {string} userHostId
 * @param {Object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} options.searchTag
 * @returns {Promise<{ callLogs: ICallLog[], hasNext: boolean, totalCount: number }>}
 */
const getCallLogHosts = async (
  userHostId: string,
  { pageNumber, pageSize, searchTag }: { pageNumber: number; pageSize: number; searchTag: string },
): Promise<{ callLogs: ICallLog[]; hasNext: boolean; totalCount: number }> => {
  const { callLogs, totalCount, hasNext } = await callLogRepository.getCallLogHosts({
    userHostId,
    pageNumber,
    pageSize,
    searchTag,
  });

  return { callLogs, hasNext, totalCount };
};

/**
 * Get all call logs for an admin with pagination and optional filters
 * @param {string} adminId
 * @param {Object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} options.searchTag
 * @param {string} options.from
 * @param {string} options.to
 * @returns {Promise<{ callLogs: ICallLog[], hasNext: boolean, totalCount: number }> }
 */
const getAllCallLogsAdmin = async (
  adminId: string,
  { pageNumber, pageSize, searchTag, from, to, userId, hostId }: { pageNumber: number; pageSize: number; searchTag?: string; from?: string; to?: string, userId :string, hostId: string },
): Promise<{ callLogs: ICallLog[]; hasNext: boolean; totalCount: number }> => {
  // Call the repository function with parsed dates
  const { callLogs, totalCount, hasNext } = await callLogRepository.getAllCallLogsAdmin({
    pageNumber,
    pageSize,
    searchTag,
    from,
    to,
    userId,
    hostId
  });

  validateUserAuthorization(adminId);

  return { callLogs, hasNext, totalCount };
};

/**
 * Create Call Log Service
 * @param {string} userId
 * @param {string} hostId
 * @param {string} callType
 * @returns {Promise<ICallLog>}
 */
const createCall = async (userId: string, hostId: string, callType: string): Promise<ICallLog> => {
  validateUserAuthorization(userId);
  validateRequiredField(hostId, 'hostId');
  validateRequiredField(callType, 'callType');

  const userDetails: any = await profileRepository.getById(userId);
  // Initialize call log data
  const currentDate = new Date();
  const callLogEntity: CallLogEntity = new CallLogEntity(
    true, // documentStatus
    userId, // userId
    userDetails?.userName,
    userDetails?.profileImageUrl,
    hostId, // hostId
    callType, // callType
    0, // totalDuration
    0, // earnedCoins
    0, // earnedFreeCoins
    currentDate, // startedOn
    null, // endedOn
    userId, // createdUser
    currentDate, // createdAt
    null, // updatedUser
    null, // updatedAt
  );

  const savedCallLog = await callLogRepository.saveCallLog(callLogEntity);

  return savedCallLog;
};

const endCall = async (callId: string, participant: string, participantType: string, duration: number) => {
  console.log(participant, participantType);

  let callLog = await callLogRepository.findById(callId);

  if (callLog && callLog._id) {
    const hostDetails = await hostRepository.findById(callLog.hostId.toString());

    if (hostDetails) {
      const disconnectionTime = await callEstimationService.calculateTotalDisconnectedTime(callId);
      const disconnectionTimeSeconds = Math.round(disconnectionTime / 1000);
      const effectiveTimeInSeconds = duration - disconnectionTimeSeconds;
      const effectiveTimeInMinutes = effectiveTimeInSeconds / 60;

      let coinsPerMin = callLog.callType == CallType.Video ? hostDetails.videoCoinsPerMin : hostDetails.videoCoinsPerMin;
      const totalCoins = Math.round(coinsPerMin * effectiveTimeInMinutes);

      const updateData = {
        coinBalance: totalCoins,
      };
      await hostRepository.updateHost(callLog.hostId.toString(), updateData);

      return {
        totalCoinsSpent: totalCoins,
      };
    } else {
      throw new ERROR.NotFoundError('Host details not found!');
    }
  } else {
    throw new ERROR.NotFoundError('Call log not found!');
  }
};
export default {
  getAllCallLogsForUser,
  getAllCallLogsAdmin,
  getCallLogHosts,
  createCall,
  endCall,
};

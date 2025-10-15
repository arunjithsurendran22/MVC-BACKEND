import { Request, Response, NextFunction } from 'express';
import { CallType, ICallLog } from '../models/callLog/callLog-model';
import { blockService, callLogService, hostAppService, profileService } from '../services';
import ApiResponse from '../utils/api-response';
import { getSocketIOInstance } from '../socket/socketInit';
import { startRinging } from '../socket/socketHandler';
import { IUser } from '../models/user/user-model';
import { ParticipantType } from '../models/disconection-log-model.ts/disconnection-log-model';
import { AccountStatus, CallSetting, IHost } from '../models/host/host-model';
import ERROR from '../middlewares/web_server/http-error';

/**
 * Get all call logs for a user
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const getCallLogUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId } = req.body;
    const pageNumber: number = parseInt(req.query.pageNumber as string, 10) || 1;
    const pageSize: number = parseInt(req.query.pageSize as string, 10) || 10;
    const searchTag: string = (req.query.searchTag as string) || '';


    const { callLogs, hasNext, totalCount } = await callLogService.getAllCallLogsForUser(userId, {
      pageNumber,
      pageSize,
      searchTag,

    });

    const apiResponse: ApiResponse<{
      callLogs: ICallLog[];
      hasNext: boolean;
      totalCount: number;
    }> = new ApiResponse();

    apiResponse.message = 'Call logs fetched successfully!';
    apiResponse.data = { callLogs, hasNext, totalCount };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all call logs for a admin
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const getAllCallLogsAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { adminId } = req.body;
    const pageNumber: number = parseInt(req.query.pageNumber as string, 10) || 1;
    const pageSize: number = parseInt(req.query.pageSize as string, 10) || 10;
    const searchTag: string = (req.query.searchTag as string) || '';
    const from: string = req.query.from ? (req.query.from as string) : '';
    const to: string = req.query.to ? (req.query.to as string) : '';
    const userId: string = req.query.userId ? (req.query.userId as string) : ''
    const hostId: string = req.query.hostId ? (req.query.hostId as string) : ''



    const { callLogs, hasNext, totalCount } = await callLogService.getAllCallLogsAdmin(adminId, {
      pageNumber,
      pageSize,
      searchTag,
      from,
      to,
      userId,
      hostId
    });

    const apiResponse: ApiResponse<{
      callLogs: ICallLog[];
      hasNext: boolean;
      totalCount: number;
    }> = new ApiResponse();

    apiResponse.message = 'Call logs fetched successfully!';
    apiResponse.data = { callLogs, hasNext, totalCount };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Create a Call Log
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const createCall = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId, hostId, callType } = req.body;

    const userProfile: IUser | null = await profileService.getUserProfile(userId);

    // Error handling if profile not found
    if (!userProfile) {
      throw new Error('User profile not found');
    }

    await validateData(userId, hostId, callType)

    const callLog: ICallLog = await callLogService.createCall(userId, hostId, callType);

    // Start emitting "incomingCall" with user profile details
    const io = getSocketIOInstance();
    startRinging(io, hostId, userId, callType, callLog._id.toString(), userProfile);

    const apiResponse: ApiResponse<ICallLog> = new ApiResponse<ICallLog>();
    apiResponse.message = 'Call log created successfully!';
    apiResponse.data = callLog;
    apiResponse.statusCode = 201;
    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * End call 
 * @param req 
 * @param res 
 * @param next 
 */
const endCall = async (req: Request, res: Response, next: NextFunction): Promise<void> => {

  try {
    const callId = req.params.callId as string || '';
    const participant = req.body.userId;
    const participantType = ParticipantType.User;
    const duration = req.body.duration;

    const estimate = await callLogService.endCall(callId, participant, participantType, duration);

    const apiResponse: ApiResponse<any> = new ApiResponse<any>();
    apiResponse.message = 'Call ended successfully!';
    apiResponse.data = estimate;
    apiResponse.statusCode = 201;
    res.json(apiResponse);
  } catch (e) {
    next(e)
  }

}

const validateData = async (userId: string, hostId: string, callType: string) => {

  if(userId) return; /**@todo Remove this line. This line is for bypassing validation, Just for testing purpose.*/

  const userProfile: IUser | null = await profileService.getUserProfile(userId);
  const hostProfile: IHost | null = await hostAppService.getUserProfile(hostId);

  let requiredCoins = callType == CallType.Audio ? hostProfile?.audioCoinsPerMin : hostProfile?.videoCoinsPerMin;
  if (!requiredCoins) requiredCoins = 0;

  if (userProfile) {
    if (hostProfile) {
      if (hostProfile.callSetting != CallSetting.Both && callType != hostProfile.callSetting) {
        throw new ERROR.ValidationError(`${callType} calls are not allowed by this host`)
      } else {
        if (!hostProfile.isOnline) {
          throw new ERROR.ValidationError("Host is offline!")
        } else {
          if (hostProfile.isBusy) {
            throw new ERROR.ValidationError("Host is busy!")
          } else {
            if (hostProfile.accountStatus != AccountStatus.Active) {
              throw new ERROR.NotFoundError("Host is inactive!")
            } else {
              //check balance for atleast one min is present in user's profile
              if (userProfile.coinBalance < requiredCoins || userProfile.freeCoinBalance < requiredCoins) {
                throw new ERROR.ValidationError("Your coin balance is low!")
              } else {
                let userBlock = await blockService.findBlock(userId, hostId);
                if (userBlock && userBlock._id) {
                  throw new ERROR.NotFoundError("You can't create a call to a blocked account!")
                } else {
                  let hostBlock = await blockService.findBlock(hostId, userId);
                  if (hostBlock && hostBlock._id) {
                    throw new ERROR.NotFoundError("Your calls are blocked!")
                  } else {
                    return
                  }
                }
              }
            }
          }
        }
      }
    } else {
      throw new ERROR.NotFoundError("Host details not found!")
    }
  } else {
    throw new ERROR.NotFoundError("User details not found!")
  }

}

export default {
  getCallLogUsers,
  getAllCallLogsAdmin,
  createCall,
  endCall
};

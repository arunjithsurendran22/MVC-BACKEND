import { Types } from 'mongoose';
import CallLogEntity from '../entities/callLog-enitity';
import { paginate } from '../helper/paginationHelper';
import CALLLOG from '../models/callLog/callLog';
import { ICallLog } from '../models/callLog/callLog-model';

/**
 * Get all call logs with pagination and optional filters
 * @param {object} options
 * @param {number} options.pageNumber - The page number for pagination.
 * @param {number} options.pageSize - The number of records per page.
 * @param {string} [options.searchTag] - A search term for filtering call logs or hosts.
 * @param {string} [options.userId] - The user ID for filtering call logs (optional).
 * @returns {Promise<{ callLogs: ICallLog[], totalCount: number, hasNext: boolean }> }
 */
const getAllCallLogsUser = async ({
  pageNumber,
  pageSize,
  searchTag,
  userId,
}: {
  pageNumber: number;
  pageSize: number;
  searchTag?: string;
  userId?: string;
}): Promise<{ callLogs: ICallLog[]; totalCount: number; hasNext: boolean }> => {
  console.log(searchTag);
  const filters: Record<string, any> = {};
  if (userId) {
    filters.userId = new Types.ObjectId(userId);
  }

  const aggregationPipeline = [
    {
      $lookup: {
        from: 'hosts',
        localField: 'hostId',
        foreignField: '_id',
        as: 'host',
      },
    },
    { $unwind: { path: '$host', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        userId: 1,
        userName: 1,
        hostId: 1,
        callType: 1,
        totalDuration: 1,
        earnedCoins: 1,
        earnedFreeCoins: 1,
        startedOn: 1,
        endedOn: 1,
        createdAt: 1,
        host: {
          userName: 1,
          name: 1,
          mobileNumber: 1,
          profileImageUrl: 1,
          isOnline: 1,
          isBusy: 1,
          accountType: 1,
          rating: 1,
          ratingCount: 1,
          audioCoinsPerMin: 1,
          videoCoinsPerMin: 1,
          callSetting: 1,
          languages: 1,
          age:1
        },
      },
    },
  ];

  if (searchTag) {
    aggregationPipeline.push({
      $match: {
        $or: [
          { userName: { $regex: searchTag, $options: 'i' } },
          { callType: { $regex: searchTag, $options: 'i' } },
          { 'host.name': { $regex: searchTag, $options: 'i' } },
          { 'host.userName': { $regex: searchTag, $options: 'i' } }
        ]
      }
    } as any);
  }

  // Use the reusable pagination helper
  const { data: callLogs, totalCount, hasNext } = await paginate(CALLLOG, { pageNumber, pageSize }, filters, aggregationPipeline);

  return { callLogs, totalCount, hasNext };
};

/**
 * Get all call logs with pagination and optional filters
 * @param {object} options
 * @param {number} options.pageNumber - The page number for pagination.
 * @param {number} options.pageSize - The number of records per page.
 * @param {string} [options.searchTag] - A search term for filtering call logs or hosts.
 * @param {string} [options.userId] - The user ID for filtering call logs (optional).
 * @returns {Promise<{ callLogs: ICallLog[], totalCount: number, hasNext: boolean }> }
 */
// const getCallLogHosts = async ({
//   userHostId,
//   pageNumber,
//   pageSize,
//   searchTag,
// }: {
//   userHostId?: string;
//   pageNumber: number;
//   pageSize: number;
//   searchTag?: string;
// }): Promise<{ callLogs: ICallLog[]; totalCount: number; hasNext: boolean }> => {
//   console.log(searchTag);
//   const filters: Record<string, any> = {};

//   if (userHostId) {
//     filters.hostId = new Types.ObjectId(userHostId);
//   }

//   if (searchTag) {
//     filters.$or = [{ userName: { $regex: searchTag, $options: 'i' } }];
//   }

//   // Use the reusable pagination helper
//   const { data: callLogs, totalCount, hasNext } = await paginate(CALLLOG, { pageNumber, pageSize }, filters);

//   return { callLogs, totalCount, hasNext };
// };

const getCallLogHosts = async ({
  userHostId,
  pageNumber,
  pageSize,
  searchTag,
}: {
  userHostId?: string;
  pageNumber: number;
  pageSize: number;
  searchTag?: string;
}): Promise<{ callLogs: ICallLog[]; totalCount: number; hasNext: boolean }> => {
  console.log(searchTag);
  const filters: Record<string, any> = {};

  if (userHostId) {
    filters.hostId = new Types.ObjectId(userHostId);
  }

  if (searchTag) {
    filters.$or = [{ userName: { $regex: searchTag, $options: 'i' } }];
  }

  // Use the reusable pagination helper
  //const { data: callLogs, totalCount, hasNext } = await paginate(CALLLOG, { pageNumber, pageSize }, filters);

  //return { callLogs, totalCount, hasNext };

  // Aggregation pipeline to join CALLLOG with HOST collection based on hostId
  const pipeline = [
    { $match: filters }, // Apply the filters
    {
      $lookup: {
        from: 'blocks', // The name of the HOST collection in MongoDB

        let: { host: "$hostId", user: "$userId", documentStatus: true },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$blockedBy', '$$host'] },
                  { $eq: ['$blockedAccount', "$$user"] },
                  { $eq: ['$documentStatus', "$documentStatus"] }
                ]
              }
            }
          },
          {
            $project: {
              _id: 1,
              store: 1,
              stock: 1,
              mrp: 1,
              sellingPrice: 1,
              discountPercentage: 1
            }
          }
        ],
        as: "blockDetails"
      },
    },

    {
      $addFields: {
        isBlocked: { $cond: { if: { $gt: [{ $size: '$blockDetails' }, 0] }, then: true, else: false } },
      }
    },
    {
      $project: {
        __v: 0,
        createdUser: 0,
        updatedUser: 0,
        updatedAt: 0,
        documentStatus: 0,
        password: 0,
        blockDetails: 0
      }
    },
    { $skip: (pageNumber - 1) * pageSize }, // Pagination: skip records
    { $limit: pageSize }, // Pagination: limit records
  ];

  // Fetch the call logs using the pipeline
  const callLogs = await CALLLOG.aggregate(pipeline);

  // Get the total count for pagination
  const totalCount = await CALLLOG.countDocuments(filters);
  const hasNext = pageNumber * pageSize < totalCount;

  return { callLogs, totalCount, hasNext };
};


/**
 * Get all call logs with pagination, optional filters, and date range for admin
 * @param {object} options
 * @param {number} options.pageNumber - The page number for pagination.
 * @param {number} options.pageSize - The number of records per page.
 * @param {string} [options.searchTag] - A search term for filtering call logs.
 * @param {Date} [options.from] - The start date for filtering logs.
 * @param {Date} [options.to] - The end date for filtering logs.
 * @returns {Promise<{ callLogs: any[], totalCount: number, hasNext: boolean }> }
 */
const getAllCallLogsAdmin = async ({
  pageNumber,
  pageSize,
  searchTag,
  from,
  to,
  userId,
  hostId
}: {
  pageNumber: number;
  pageSize: number;
  searchTag?: string;
  from?: string;
  to?: string;
  userId?: string;
  hostId?: string;
}): Promise<{ callLogs: any[]; totalCount: number; hasNext: boolean }> => {
  const filters: Record<string, any> = { documentStatus: true };

  // Add search filters for call logs if searchTag is provided
  // if (searchTag) {
  //   filters.$or = [
  //     { userName: { $regex: searchTag, $options: 'i' } }, // Match userName
  //     { callType: { $regex: searchTag, $options: 'i' } }, // Match callType
  //   ];
  // }

  const filter2: any = { documentStatus: true };
  console.log("searchtag", searchTag)


  if (searchTag) {
    console.log("filter2")
    filter2.$or = [
      { userName: { $regex: searchTag, $options: 'i' } }, // Match userName
      { callType: { $regex: searchTag, $options: 'i' } }, // Match callType
      { 'hostDetails.name': { $regex: searchTag, $options: 'i' } }, // Match userName
      { $expr: { $regexMatch: { input: { "$toString": "$_id" }, regex: searchTag, options: "i" } } }

    ];
  }

  if (userId) {
    filters.userId = new Types.ObjectId(userId)
  }

  if (hostId) {
    filters.hostId = new Types.ObjectId(hostId)
  }


  // Add date range filter
  if (from || to) {
    filters.createdAt = {};
    if (from) {
      let fromDate = new Date(from)
      fromDate.setHours(0, 0, 0,0)
      //fromDate = new Date(fromDate.getTime() - (330 * 60 * 1000));
      console.log(fromDate)
      filters.createdAt.$gte = fromDate; // Convert to Date
    }
    if (to) {
      let toDate = new Date(to)
      toDate.setHours(23, 59, 59,999)
      //toDate = new Date(toDate.getTime() - (330 * 60 * 1000));

      filters.createdAt.$lte = toDate // Convert to Date
      console.log(toDate)

    }
  }
  

  // Aggregation pipeline to join CALLLOG with HOST collection based on hostId
  const pipeline : any = [
    { $match: filters }, // Apply the filters
    {
      $lookup: {
        from: 'hosts', // The name of the HOST collection in MongoDB
        localField: 'hostId', // Field in CALLLOG schema
        foreignField: '_id', // Field in HOST schema
        as: 'hostDetails', // Alias for the joined data
      },
    },
    {
      $unwind: {
        path: '$hostDetails', // Unwind the hostDetails array
        preserveNullAndEmptyArrays: true, // Preserve empty arrays
      },
    },
    {
      $match: filter2
    },
    {
      $sort: { createdAt: -1 }
    },
    {
      $project: {
        userId: 1,
        userName: 1,
        callType: 1,
        totalDuration: 1,
        earnedCoins: 1,
        startedOn: 1,
        endedOn: 1,
        hostId: 1,
        hostName: '$hostDetails.name', // Map host name from hostDetails
        createdAt: 1,
        updatedAt: 1,
      },
    },
    { $skip: (pageNumber - 1) * pageSize }, // Pagination: skip records
    { $limit: pageSize }, // Pagination: limit records
  ];

  // Fetch the call logs using the pipeline
  const callLogs = await CALLLOG.aggregate(pipeline);

  // Get the total count for pagination
  const totalCount = await CALLLOG.countDocuments(filters);
  const hasNext = pageNumber * pageSize < totalCount;

  return { callLogs, totalCount, hasNext };
};

/**
 * add to connection log
 * @param callId
 * @param participant
 * @param participantType
 * @param event
 * @param time
 * @returns
 */
const addConnectionLog = async (callId: string, participant: Types.ObjectId, participantType: string, event: string, time: string) => {
  let connectionLog = {
    participant,
    participantType,
    event,
    time,
  };

  return await CALLLOG.findByIdAndUpdate(callId, { $addToSet: { connectionEvents: connectionLog } }, { new: true });
};

/**
 * Save a new call log record
 * @param {CallLogEntity} callLogEntity
 * @returns {Promise<ICallLog>}
 */
const saveCallLog = async (callLogEntity: CallLogEntity): Promise<ICallLog> => {
  const newCallLog = new CALLLOG(callLogEntity);
  return await newCallLog.save();
};

const findById = async (id: string): Promise<ICallLog | null> => {
  return await CALLLOG.findById(id).exec();
};

export default {
  getAllCallLogsUser,
  getCallLogHosts,
  getAllCallLogsAdmin,
  saveCallLog,
  findById,
  addConnectionLog,
};

import { Types } from 'mongoose';
import PurchaseHistoryEntity from '../entities/purchase-history-entity';
import { paginate } from '../helper/paginationHelper';
import PURCHASE_HISTORY from '../models/purchaseHistory/purchase-history';
import { IPurchaseHistory, PurchaseStatus } from '../models/purchaseHistory/purchase-history-model';

/**
 * Save a new purchase history record
 * @param {PurchaseHistoryEntity} purchaseHistoryData
 * @returns {Promise<IPurchaseHistory>}
 */
const saveOrderDetails = async (purchaseHistoryData: PurchaseHistoryEntity): Promise<IPurchaseHistory> => {
  const newPurchaseHistory = new PURCHASE_HISTORY(purchaseHistoryData);
  return await newPurchaseHistory.save();
};

/**
 * Fetch purchase history by orderId
 * @param {string} orderId
 * @returns {Promise<IPurchaseHistory | null>}
 */
const getPurchaseHistoryByOrderId = async (orderId: string): Promise<IPurchaseHistory | null> => {
  const result = await PURCHASE_HISTORY.findOne({ paymentOrderId: orderId }).lean();
  if (!result) {
    return null;
  }
  return result as IPurchaseHistory;
};

/**
 * Update purchase history by orderId
 * @param {string} orderId
 * @param {Partial<IPurchaseHistory>} updateData
 * @returns {Promise<IPurchaseHistory | null>}
 */
const updatePurchaseHistory = async (orderId: string, updateData: Partial<IPurchaseHistory>): Promise<IPurchaseHistory | null> => {
  const updatedPurchaseHistory = await PURCHASE_HISTORY.findOneAndUpdate({ paymentOrderId: orderId }, { $set: updateData }, { new: true }).lean();

  if (!updatedPurchaseHistory) {
    return null;
  }

  return updatedPurchaseHistory as IPurchaseHistory;
};

/**
 * Get all user order histories (user only)
 * @param {object} options
 * @param {string} userId
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} searchTag
 * @returns {Promise<{ orderHistory: IPurchaseHistory[], totalCount: number, hasNext: boolean }>}
 */
const getUserOrders = async ({
  userId,
  pageNumber,
  pageSize,
  searchTag,
}: {
  userId: string;
  pageNumber: number;
  pageSize: number;
  searchTag: string;
}): Promise<{ orderHistory: IPurchaseHistory[]; totalCount: number; hasNext: boolean }> => {
  const userObjectId = new Types.ObjectId(userId);

  // Explicitly type the filters to allow dynamic keys like $or
  const filters: Record<string, any> = { userId: userObjectId,  purchaseStatus: PurchaseStatus.Completed};

  if (searchTag) {
    filters.$or = [{ paymentOrderId: { $regex: searchTag, $options: 'i' } }, { purchaseStatus: { $regex: searchTag, $options: 'i' } }];
  }

  const { data: orderHistory, totalCount, hasNext } = await paginate(PURCHASE_HISTORY, { pageNumber, pageSize }, filters);
  return { orderHistory, totalCount, hasNext };
};

/**
 * Get all user order histories (admin only)
 * @param {object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} options.searchTag
 * @param {Date} [options.startDate]
 * @param {Date} [options.endDate]
 * @returns {Promise<{ orderHistory: any[], totalCount: number, hasNext: boolean }>}}
 */
const getAllOrdersAdmin = async ({
  pageNumber,
  pageSize,
  searchTag,
  startDate,
  endDate,
  userId
}: {
  pageNumber: number;
  pageSize: number;
  searchTag?: string;
  startDate?: Date;
  endDate?: Date;
  userId?: string
}): Promise<{ orderHistory: any[]; totalCount: number; hasNext: boolean }> => {
  console.log(startDate, endDate)
  // Define aggregation pipeline for joining and searching
  let filters = {documentStatus: true, purchaseStatus: PurchaseStatus.Completed}
  const aggregationPipeline: any[] = [
    {
      $match: filters
    },
    {
      $lookup: {
        from: 'cln_users', // Name of the users collection
        localField: 'userId', // Field in the purchase history collection
        foreignField: '_id', // Field in the users collection
        as: 'userDetails', // Alias for joined data
      },
    },
    { $unwind: '$userDetails' }, // Unwind the userDetails array
  ];

  // Apply date range filter if provided
  if (startDate && endDate) {
    startDate.setHours(0, 0, 0,0)
    endDate.setHours(23,59,59,999)
    aggregationPipeline.push({
      $match: {
        createdAt: { $gte: startDate, $lte: endDate },
      },
    });
    filters = {...filters, ...{createdAt: { $gte: startDate, $lte: endDate }}}
  }else if(startDate) {
    startDate.setHours(0, 0, 0,0)

    aggregationPipeline.push({
      $match: {
        createdAt: { $gte: startDate },
      },
    });
    filters = {...filters, ...{createdAt: { $gte: startDate }}}

  }else if (endDate){
    endDate.setHours(23,59,59,999)
    aggregationPipeline.push({
      $match: {
        createdAt: { $lte: endDate },
      },
    });
    filters = {...filters, ...{createdAt: { $lte: endDate }}}
  }

  if(userId){
    aggregationPipeline.push({
      $match: {
        userId: new Types.ObjectId(userId),
      },
    });
    filters = {...filters, ...{ userId: new Types.ObjectId(userId)}}

  }

  // Apply search tag filter if provided
  if (searchTag) {
    aggregationPipeline.push({
      $match: {
        $or: [
          { 'userDetails.userName': { $regex: searchTag, $options: 'i' } },
          { 'userDetails.name': { $regex: searchTag, $options: 'i' } },
          { paymentOrderId: { $regex: searchTag, $options: 'i' } },
          { receipt: { $regex: searchTag, $options: 'i' } },
        ]
      }
    });
  }

  // Use the reusable paginate helper
  const { data: orderHistory, totalCount, hasNext } = await paginate(PURCHASE_HISTORY, { pageNumber, pageSize }, filters, aggregationPipeline);

  return { orderHistory, totalCount, hasNext };
};

/**
 * Get total revenue
 * @param {Object} options - Optional date filters
 * @param {Date} [options.startDate] - Start date for filtering
 * @param {Date} [options.endDate] - End date for filtering
 * @returns {Promise<number>} - Total revenue
 */
const getTotalRevenue = async ({ startDate, endDate }: { startDate?: Date; endDate?: Date }): Promise<number> => {
  const filters: Record<string, any> = { documentStatus: true };

  // Add date range filtering
  if (startDate) filters.createdAt = { $gte: startDate };
  if (endDate) {
    filters.createdAt = {
      ...(filters.createdAt || {}),
      $lte: endDate,
    };
  }

  // Fetch purchase history based on the filters
  const totalRevenueData = await PURCHASE_HISTORY.find(filters, 'price'); // Only fetch `price` field for efficiency

  // Calculate total revenue
  const totalRevenue = totalRevenueData.reduce(
    (sum: number, data: { price: number }) => sum + data.price,
    0
  );

  return totalRevenue;
};


export default {
  saveOrderDetails,
  getPurchaseHistoryByOrderId,
  updatePurchaseHistory,
  getUserOrders,
  getAllOrdersAdmin,
  getTotalRevenue,
};

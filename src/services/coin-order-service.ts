import { ICoinPackages } from '../models/coin-package/coin-package-model';
import { IPurchaseHistory, PurchaseStatus } from '../models/purchaseHistory/purchase-history-model';
import { coinOrderRepository, coinPackageRepository, userRepository } from '../repositories';
import { validateNotFound, validateUserAuthorization } from '../utils/validators';
import { validateRequiredField } from '../utils/validators';
import { Types } from 'mongoose';
import { generateOrderNumber } from '../helper/receipt';
import config from '../config/config';
import Razorpay from '../utils/razorpay-service';
import { IUser } from '../models/user/user-model';
import PurchaseHistoryEntity from '../entities/purchase-history-entity';

/**
 * Create a new coin order
 * @param {string} userId
 * @param {string} coinId
 * @returns {Promise<any>}
 */
const createPayment = async (userId: string, coinId: string): Promise<any> => {
  validateUserAuthorization(userId);
  validateRequiredField(coinId, 'coinId');
  const coinPackage = await coinPackageRepository.getById(coinId);
  validateNotFound(coinPackage, 'coinPackage');
  const userDetails = await userRepository.findUserById(new Types.ObjectId(userId));
  validateNotFound(userDetails, 'userDetails');
  const validUserDetails = userDetails as IUser;
  const validCoinPackage = coinPackage as ICoinPackages;
  const amount = validCoinPackage.price;
  //console.log(amount)

  const notes = {
    userId,
    username: validUserDetails.userName,
    name: validUserDetails.name,
    phone: `+${validUserDetails.countryCode}${validUserDetails.mobileNumber}`,
    email: validUserDetails.email,
  };

  const receipt = await generateOrderNumber();
  const razorpayService = new Razorpay();

  const order: any = await razorpayService.createOrder(amount, config.currency, receipt, notes);
  //console.log('order', order);

  const purchaseHistoryData = new PurchaseHistoryEntity(
    true,
    userId,
    validCoinPackage.coins,
    amount,
    null,
    PurchaseStatus.Pending,
    order.id,
    null,
    receipt,
    validCoinPackage._id,
    validCoinPackage.packageName,
    userId,
    new Date(),
    null,
    null,
  );

  const savedOrder = await coinOrderRepository.saveOrderDetails(purchaseHistoryData);

  console.log(savedOrder);

  return order;
};

/**
 * Verify the payment
 * @param {string} userId
 * @param {string} orderId
 * @param {string} paymentId
 * @param {string} signature
 * @returns {Promise<IPurchaseHistory | null>}
 */
const verifyPayment = async (userId: string, orderId: string, paymentId: string, signature: string): Promise<IPurchaseHistory | null> => {
  validateUserAuthorization(userId);
  validateRequiredField(paymentId, 'paymentId');
  validateRequiredField(orderId, 'orderId');
  validateRequiredField(signature, 'signature');

  const purchaseHistory: IPurchaseHistory | null = await coinOrderRepository.getPurchaseHistoryByOrderId(orderId);
  validateNotFound(purchaseHistory, 'purchaseHistory');

  const validPurchaseHistory = purchaseHistory as IPurchaseHistory;
  const amount = validPurchaseHistory.price;
  const currency = config.currency;

  const razorpayService = new Razorpay();
  const isVerified: boolean = await razorpayService.verifyAndCapturePayment(orderId, paymentId, amount, currency, signature);

  if (isVerified) {
    const updateData = {
      paymentId,
      purchaseStatus: PurchaseStatus.Completed,
      updatedAt: new Date(),
    };
    const updatedPurchaseHistory = await coinOrderRepository.updatePurchaseHistory(orderId, updateData);
    await userRepository.updateCoinBalance(userId, purchaseHistory?.coins || 0);
    return updatedPurchaseHistory;
  } else {
    console.log('Payment verification failed. No changes saved!');
    return null;
  }
};

/**
 * Get all user order histories (user only)
 * @param {string} userId
 * @param {Object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @returns {Promise<{ orderHistory: IPurchaseHistory[], hasNext: boolean, totalCount: number }>}
 */
const getUserOrders = async (
  userId: string,
  { pageNumber, pageSize, searchTag }: { pageNumber: number; pageSize: number; searchTag: string },
): Promise<{ orderHistory: IPurchaseHistory[]; hasNext: boolean; totalCount: number }> => {
  validateUserAuthorization(userId);

  const { orderHistory, totalCount, hasNext } = await coinOrderRepository.getUserOrders({
    userId,
    pageNumber,
    pageSize,
    searchTag,
  });

  return { orderHistory, hasNext, totalCount };
};

/**
 * Get all orders for admin with optional filters and pagination
 * @param {string} adminId - Admin ID
 * @param {Object} options - Pagination and filters
 * @param {number} options.pageNumber - Page number
 * @param {number} options.pageSize - Page size
 * @param {string} options.searchTag - Search keyword
 * @param {Date} options.startDate - Start date for filtering
 * @param {Date} options.endDate - End date for filtering
 * @returns {Promise<{ orderHistory: IPurchaseHistory[], hasNext: boolean, totalCount: number }>}
 */
const getAllOrdersAdmin = async ({
  adminId,
  pageNumber,
  pageSize,
  searchTag,
  startDate,
  endDate,
  userId
}: {
  adminId: string;
  pageNumber: number;
  pageSize: number;
  searchTag: string;
  startDate?: Date;
  endDate?: Date;
  userId?: string
}): Promise<{ orderHistory: IPurchaseHistory[]; hasNext: boolean; totalCount: number }> => {
  validateUserAuthorization(adminId);
  const { orderHistory, totalCount, hasNext } = await coinOrderRepository.getAllOrdersAdmin({
    pageNumber,
    pageSize,
    searchTag,
    startDate,
    endDate,
    userId
  });

  return { orderHistory, hasNext, totalCount };
};

/**
 * Calculate total revenue
 * @param {Object} options - Optional date filters
 * @param {string} [options.startDate] - Start date for filtering
 * @param {string} [options.endDate] - End date for filtering
 * @returns {Promise<number>} - Total revenue
 */
 const calculateTotalRevenue = async ({
  startDate,
  endDate,
}: {
  startDate?: string;
  endDate?: string;
}): Promise<number> => {
  const parsedStartDate = startDate ? new Date(startDate) : undefined;
  const parsedEndDate = endDate ? new Date(endDate) : undefined;

  return await coinOrderRepository.getTotalRevenue({ startDate: parsedStartDate, endDate: parsedEndDate });
};

export default { createPayment, verifyPayment, getUserOrders, getAllOrdersAdmin, calculateTotalRevenue };

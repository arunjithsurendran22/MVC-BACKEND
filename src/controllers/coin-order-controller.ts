import { Request, Response, NextFunction } from 'express';
import { coinOrderService } from '../services';
import { IPurchaseHistory } from '../models/purchaseHistory/purchase-history-model';
import ApiResponse from '../utils/api-response';

/**
 * Create a new coin order
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const createPayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId, coinId } = req.body;
    const newCoinOrder = await coinOrderService.createPayment(userId, coinId);
    const apiResponse: ApiResponse<{orderDetails :any}> = new ApiResponse<{orderDetails :any}>();
    apiResponse.message = 'Coin order payment created successfully!';
    apiResponse.data = {orderDetails: newCoinOrder};
    apiResponse.statusCode = 201;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * verifyPayment
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const verifyPayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.body.userId as string;
    const order_id = req.body.order_id;
    const payment_id = req.body.payment_id;
    const razorpay_signature = req.headers['x-razorpay-signature'] as string;

    const newCoinOrder = await coinOrderService.verifyPayment(userId, order_id, payment_id, razorpay_signature);
    const apiResponse: ApiResponse<{purchaseHistory: IPurchaseHistory | null}> = new ApiResponse<{ purchaseHistory: IPurchaseHistory | null}>();
    apiResponse.message = 'Coin payment verified successfully!';
    apiResponse.data = {purchaseHistory: newCoinOrder};
    apiResponse.statusCode = 201;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all user order histories (user only)
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const getUserOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId } = req.body;
    const pageNumber: string = req.query.pageNumber ? (req.query.pageNumber as string) : '1';
    const pageSize: string = req.query.pageSize ? (req.query.pageSize as string) : '10';
    const searchTag: string = req.query.searchTag ? (req.query.searchTag as string) : '';

    const { orderHistory, hasNext, totalCount } = await coinOrderService.getUserOrders(userId, {
      pageNumber: parseInt(pageNumber, 10),
      pageSize: parseInt(pageSize, 10),
      searchTag,
    });

    const apiResponse: ApiResponse<{ orderHistory: IPurchaseHistory[]; hasNext: boolean; totalCount: number }> = new ApiResponse();
    apiResponse.message = 'Success!';
    apiResponse.data = { orderHistory, hasNext, totalCount };
    apiResponse.statusCode = 200;
    res.status(200).json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * Get all order histories (Admin only) with optional filters
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const getAllCoinOrdersAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { adminId } = req.body;
    const pageNumber: string = req.query.pageNumber ? (req.query.pageNumber as string) : '1';
    const pageSize: string = req.query.pageSize ? (req.query.pageSize as string) : '10';
    const searchTag: string = req.query.searchTag ? (req.query.searchTag as string) : '';
    const from: string = req.query.from ? (req.query.from as string) : '';
    const to: string = req.query.to ? (req.query.to as string) : '';
    const userId: string = req.query.userId ? (req.query.userId as string) : '';


    const parsedStartDate = from ? new Date(from) : undefined;
    const parsedEndDate = to ? new Date(to) : undefined;

    const { orderHistory, hasNext, totalCount } = await coinOrderService.getAllOrdersAdmin({
      adminId,
      pageNumber: parseInt(pageNumber, 10),
      pageSize: parseInt(pageSize, 10),
      searchTag,
      startDate: parsedStartDate,
      endDate: parsedEndDate,
      userId
    });

    const apiResponse: ApiResponse<{ orderHistory: IPurchaseHistory[]; hasNext: boolean; totalCount: number }> = new ApiResponse();
    apiResponse.message = 'Success!';
    apiResponse.data = { orderHistory, hasNext, totalCount };
    apiResponse.statusCode = 200;
    res.status(200).json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/**
 * Calculate total revenue (Admin only) with optional date filters
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const getRevenue = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { from, to } = req.query;

    const totalRevenue = await coinOrderService.calculateTotalRevenue({
      startDate: from as string | undefined,
      endDate: to as string | undefined,
    });

    const apiResponse = new ApiResponse();
    apiResponse.message = 'Total revenue calculated successfully!';
    apiResponse.data = { totalRevenue };
    apiResponse.statusCode = 200;

    res.status(200).json(apiResponse);
  } catch (error) {
    next(error);
  }
};

export default { createPayment, verifyPayment, getUserOrders, getAllCoinOrdersAdmin, getRevenue };

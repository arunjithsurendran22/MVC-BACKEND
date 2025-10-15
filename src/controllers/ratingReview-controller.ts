import { Request, Response, NextFunction } from 'express';
import { ratingReviewService } from '../services';
import { IRatingReview } from '../models/RatingReview/RatingReview-model';
import ApiResponse from '../utils/api-response';
import ERROR from '../middlewares/web_server/http-error';

/**
 * Add a rating and review
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const addRatingAndReview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId, ratedUserId, rating, selectedFeedbackPoints, callThreadId, callType } = req.body;

    // Call the service to add the rating and review
    const ratingResult: IRatingReview = await ratingReviewService.addRatingAndReview({
      userId,
      ratedUserId,
      rating,
      selectedFeedbackPoints,
      callThreadId,
      callType,
    });

    const apiResponse: ApiResponse<IRatingReview> = new ApiResponse<IRatingReview>();
    apiResponse.message = 'Rating and review added successfully!';
    apiResponse.data = ratingResult;
    apiResponse.statusCode = 200;

    res.json(apiResponse);
  } catch (e) {
    next(e);
  }
};

/*----------------------------------------------------------------------------------*/
/**
 * Get all ratings and reviews for admin with filters
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
const getAllRatingAndReviewAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
      const { adminId } = req.body;
      if (!adminId) {
          return next(new ERROR.AuthorizationError('Unauthorized'));
      }

      const pageNumber: number = req.query.pageNumber ? parseInt(req.query.pageNumber as string) : 1;
      const pageSize: number = req.query.pageSize ? parseInt(req.query.pageSize as string) : 12;
      const searchTag: string = req.query.searchTag ? (req.query.searchTag as string) : '';
      const fromDate: string = req.query.fromDate ? (req.query.fromDate as string) : '';
      const toDate: string = req.query.toDate ? (req.query.toDate as string) : '';
      const ratedUserId: string = req.query.ratedUserId ? (req.query.ratedUserId as string) : '';
      const ratingUserId: string = req.query.ratingUserId ? (req.query.ratingUserId as string) : '';

      // Fetching the ratings and reviews with filters and pagination
      const { ratingsAndReviews, totalCount } = await ratingReviewService.getAllRatingAndReviewAdmin(
          pageNumber,
          pageSize,
          searchTag,
          fromDate,
          toDate,
          ratedUserId,
          ratingUserId
      );

      const apiResponse: ApiResponse<{ ratingsAndReviews: IRatingReview[]; totalCount: number }> =
          new ApiResponse<{ ratingsAndReviews: IRatingReview[]; totalCount: number }>();

      apiResponse.message = 'Ratings and reviews fetched successfully!';
      apiResponse.data = { ratingsAndReviews, totalCount };
      apiResponse.statusCode = 200;
      res.json(apiResponse);
  } catch (error) {
      next(error);
  }
};
/*----------------------------------------------------------------------------------*/

export default { addRatingAndReview,getAllRatingAndReviewAdmin };

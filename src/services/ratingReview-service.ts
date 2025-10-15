import { Types } from 'mongoose';
import RatingReviewEntity from '../entities/ratingReview-entity';
import { IRatingReview } from '../models/RatingReview/RatingReview-model';
import { hostRepository, ratingReviewRepository } from '../repositories';
import { validateRequiredField, validateUserAuthorization } from '../utils/validators';

/**
 * Add a rating and review
 * @param {object} params.userId
 * @param {string} params.ratedUserId
 * @param {number} params.rating
 * @param {string} params.selectedFeedbackPoints
 * @param {string} params.callThreadId
 * @param {string} params.callType
 * @returns {Promise<IRatingReview>}
 */
const addRatingAndReview = async ({
  userId,
  ratedUserId,
  rating,
  selectedFeedbackPoints,
  callThreadId,
  callType,
}: {
  userId: string;
  ratedUserId: string;
  rating: number;
  selectedFeedbackPoints: string;
  callThreadId: string;
  callType: string;
}): Promise<IRatingReview> => {
  validateUserAuthorization(userId);
  validateRequiredField(ratedUserId, 'ratedUserId');
  validateRequiredField(rating, 'rating');
  validateRequiredField(callThreadId, 'callThreadId');
  validateRequiredField(callType, 'callType');

  const ratingReviewEntity: RatingReviewEntity = new RatingReviewEntity(
    true,
    ratedUserId,
    userId,
    rating,
    selectedFeedbackPoints,
    callThreadId,
    callType,
    userId,
    new Date(),
    null,
    new Date(),
  );
  const newRatingReview = await ratingReviewRepository.saveRatingReview(ratingReviewEntity);

 
  await hostRepository.updateRatingAndCount(ratedUserId, rating);
  return newRatingReview;
};

/**
 * Get all ratings and reviews for admin with filters and pagination
 * @param {number} pageNumber
 * @param {number} pageSize
 * @param {string} searchTag
 * @param {string} fromDate
 * @param {string} toDate
 * @returns {Promise<{ ratingsAndReviews: IRatingAndReview[], totalCount: number }> }
 */
const getAllRatingAndReviewAdmin = async (
  pageNumber: number,
  pageSize: number,
  searchTag: string,
  fromDate: string,
  toDate: string,
  ratedUserId:string,
  ratingUserId:string
): Promise<{ ratingsAndReviews: IRatingReview[]; totalCount: number }> => {
  
  // Initial search condition
  let searchCondition: Record<string, any> = {
    documentStatus: true // Assuming "status: true" for active ratings and reviews
  };

  if(ratedUserId.trim()!==""){
   searchCondition={
    ...searchCondition,
    ratedUserId:new Types.ObjectId(ratedUserId)
   }
  }
  if(ratingUserId.trim()!==""){
    searchCondition={
     ...searchCondition,
     ratingUserId:new Types.ObjectId(ratingUserId)
    }
   }
 

// Add date range filter if fromDate or toDate is provided
if (fromDate && toDate) {
  // Both fromDate and toDate provided
  const fromParsedDate = new Date(`${fromDate}T00:00:00.000Z`);
  const toParsedDate = new Date(`${toDate}T23:59:59.999Z`);
  
  searchCondition.createdAt = {
    $gte: fromParsedDate,
    $lte: toParsedDate,
  };
} else if (fromDate) {
  // Only fromDate provided
  const fromParsedDate = new Date(`${fromDate}T00:00:00.000Z`);
  
  searchCondition.createdAt = {
    $gte: fromParsedDate,
  };
} else if (toDate) {
  // Only toDate provided
  const toParsedDate = new Date(`${toDate}T23:59:59.999Z`);
  
  searchCondition.createdAt = {
    $lte: toParsedDate,
  };
}


  // Pagination calculation
  const skip = (pageNumber - 1) * pageSize;

  // Fetch ratings and reviews along with total count using a repository
  const {ratingsAndReviews, totalCount} = await ratingReviewRepository.getAllRatingsAndReviews(searchCondition, skip, pageSize,searchTag) // Replace with correct repository method
 
  return { ratingsAndReviews, totalCount };
};


export default { addRatingAndReview,getAllRatingAndReviewAdmin };

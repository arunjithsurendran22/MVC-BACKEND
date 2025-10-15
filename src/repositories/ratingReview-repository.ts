
import RatingReviewEntity from "../entities/ratingReview-entity";
import RATINGREVIEW from "../models/RatingReview/RatingReview";
import { IRatingReview } from "../models/RatingReview/RatingReview-model";

/**
 * Save a new rating and review record
 * @param {RatingReviewEntity} ratingReviewEntity - 
 * @returns {Promise<IRatingReview>} 
 */
const saveRatingReview = async (ratingReviewEntity: RatingReviewEntity): Promise<IRatingReview> => {
  const newRatingReview = new RATINGREVIEW(ratingReviewEntity);
  return await newRatingReview.save();
};
/*----------------------------------------------------------------------------------*/
/**
 * Get all ratings and reviews
 * @param {Record<string, any>} searchConditions
 * @param {number} skip
 * @param {number} limit
 * @param {string} [searchTag]
 * @returns {Promise<{ ratingsAndReviews: any[]; totalCount: number }>}
 */

const getAllRatingsAndReviews = async (
  searchConditions: any,
  skip: number,
  limit: number,
  searchTag?: string
): Promise<{ ratingsAndReviews: any[]; totalCount: number }> => {
  const hasDateFilter = searchConditions?.createdAt?.$gte || searchConditions?.createdAt?.$lte;
  const sortOrder = hasDateFilter ? { createdAt: 1 } : { createdAt: -1 };
 
  
  const pipeline: any[] = [
    // Match the base search conditions
    { $match: searchConditions },

    // Lookup to populate the reporterId field with user details
    {
      $lookup: {
        from: 'hosts', // User collection
        localField: 'ratedUserId',
        foreignField: '_id',
        as: 'ratedProfileDetails',
      },
    },

    // // Unwind reporterDetails
    { $unwind: { path: '$ratedProfileDetails', preserveNullAndEmptyArrays: true } },

    // // Lookup to populate the reportedId field with user details
    {
      $lookup: {
        from: 'cln_users', // User collection
        localField: 'ratingUserId',
        foreignField: '_id',
        as: 'ratingProfileDetails',
      },
    },

    // // Unwind reportedDetails
    { $unwind: { path: '$ratingProfileDetails', preserveNullAndEmptyArrays: true } },

    // // Add additional search conditions if searchTag is provided
    ...(searchTag && searchTag.trim() !== ''
      ? [
          {
            $match: {
              $or: [
                { 'ratedProfileDetails.userName': { $regex: searchTag, $options: 'i' } },
                { 'ratedProfileDetails.name': { $regex: searchTag, $options: 'i' } },
                { 'ratingProfileDetails.userName': { $regex: searchTag, $options: 'i' } },
                { 'ratingProfileDetails.name': { $regex: searchTag, $options: 'i' } },
               
              ],
            },
          },
        ]
      : []),

    // // Project fields to include/exclude specific data
    {
      $project: {
        ratedProfileDetails: { userName: 1, mobileNumber: 1, _id: 1,name:1 },
        ratingProfileDetails: { userName: 1, mobileNumber: 1, _id: 1,name:1 },
        selectedFeedbackPoints: 1,
        callType: 1,
        createdAt: 1,
        // Exclude unnecessary fields
      },
    },

   
  ];

  // Execute the aggregation pipeline to get totalCount
  const resultWithOutPagination = await RATINGREVIEW.aggregate(pipeline);
  const totalCount = resultWithOutPagination.length?resultWithOutPagination.length: 0;

  // // Now apply pagination (skip, limit) on the data
  pipeline.push(
       // Re-apply the sorting stage after pagination
    { $sort: sortOrder },
    // Remove totalCount stage as it has already been calculated
    { $skip: skip },
    { $limit: limit },
 
    
  );

  // Execute the aggregation pipeline to get the data
  const result = await RATINGREVIEW.aggregate(pipeline);
 
  
  const data = result.length?result: [];

  return { ratingsAndReviews: data, totalCount };
};


export default { saveRatingReview ,getAllRatingsAndReviews,};

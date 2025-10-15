import FOLLOWER from '../models/Follower/follower';

import FollowerEntity from '../entities/followerEntity';
import { IFollower } from '../models/Follower/follower-model';
import { paginate } from '../helper/paginationHelper';
import { Types } from 'mongoose';


/**
 * Save a new host record
 * @param {followerEntity} followerEntity
 * @returns {Promise<IFollower>}
 */
const saveFollow = async (followerEntity: FollowerEntity): Promise<IFollower> => {
  const newHost = new FOLLOWER(followerEntity);
  return await newHost.save();
};

/**
 * Remove a follow record
 * @param {string} followerId
 * @param {string} followingId
 * @returns {Promise<boolean>}
 */
const removeFollow = async (followingId: string, followerId: string): Promise<boolean> => {
  const result = await FOLLOWER.deleteOne({ followerId, followingId });
  return result.deletedCount > 0;
};


/**
 * Get all followers for a user with pagination and optional filters
 * @param {object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} options.searchTag
 * @returns {Promise<{ followers: IFollower[], totalCount: number, hasNext: boolean }>}
 */
const getAllFollowersForUser = async ({
  userId,
  pageNumber,
  pageSize,
  searchTag,
}: {
  userId: string;
  pageNumber: number;
  pageSize: number;
  searchTag: string;
}): Promise<{ followers: IFollower[]; totalCount: number; hasNext: boolean }> => {
  const filters: any = {
    followerId: new Types.ObjectId(userId)
  };

  const aggregationPipeline: any[] = [
    {
      $lookup: {
        from: 'hosts',
        localField: 'followingId',
        foreignField: '_id',
        as: 'host',
      },
    },
    { $unwind: { path: '$host', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        followerId: 1,
        followingId: 1,
        dateFollowed: 1,
        createdUser: 1,
        createdAt: 1,
        updatedUser: 1,
        updatedAt: 1,
        host: { userName: 1, name: 1, mobileNumber: 1, profileImageUrl :1, isOnline: 1, isBusy: 1, accountType :1, rating :1, ratingCount: 1, audioCoinsPerMin :1, videoCoinsPerMin: 1, callSetting: 1, languages: 1  },
      }
    }
  ];

  if (searchTag) {
    aggregationPipeline.push({
      $match: {
        $or: [
          { 'host.userName': { $regex: searchTag, $options: 'i' } },
          { 'host.name': { $regex: searchTag, $options: 'i' } },
        ]
      }
    });
   
  }

  const { data: followers, totalCount, hasNext } = await paginate(FOLLOWER, { pageNumber, pageSize }, filters, aggregationPipeline);

  return { followers, totalCount, hasNext };
};


const checkFollowing = async (userId: string, followingId: Types.ObjectId) => {
  
    let following = await FOLLOWER.findOne({ followerId: new Types.ObjectId(userId), followingId });
    //console.log(following)
    if (following && following._id) {
      return true
    } else {
      return false
    }
  
}

export default { saveFollow, removeFollow, getAllFollowersForUser, checkFollowing };

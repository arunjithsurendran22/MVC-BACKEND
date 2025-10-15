import FollowerEntity from '../entities/followerEntity';
import { IFollower } from '../models/Follower/follower-model';
import { followerRepository } from '../repositories';
import { validateUserAuthorization, validateRequiredField } from '../utils/validators';

/**
 * Follow a user
 * @param {string} userId
 * @param {string} followingId
 * @returns {Promise<IFollower>}
 */
const followUser = async (userId: string, followingId: string): Promise<IFollower> => {
  validateUserAuthorization(userId);
  validateRequiredField(followingId, 'followingId');

  const dateFollowed = new Date();
  const followerEntity: FollowerEntity = new FollowerEntity(true, userId, followingId, dateFollowed, userId, new Date(), null, new Date());

  const newFollow = await followerRepository.saveFollow(followerEntity);

  return newFollow;
};

/**
 * Unfollow a user
 * @param {string} userId
 * @param {string} followingId
 * @returns {Promise<boolean>}
 */
const unfollowUser = async (userId: string, followingId: string): Promise<boolean> => {
  validateUserAuthorization(userId);
  validateRequiredField(followingId, 'followingId');
  const unfollowResult = await followerRepository.removeFollow(followingId, userId);

  return unfollowResult;
};

/**
 * Get all user profiles with pagination and optional filters
 * @param {string} userId
 * @param {Object} options
 * @param {number} options.pageNumber
 * @param {number} options.pageSize
 * @param {string} options.searchTag
 * @returns {Promise<{ hosts: IFollower[], hasNext: boolean, totalCount: number }>}
 */
const getAllFollowersForUser = async (
  userId: string,
  { pageNumber, pageSize, searchTag }: { pageNumber: number; pageSize: number; searchTag: string },
): Promise<{ followers: IFollower[]; hasNext: boolean; totalCount: number }> => {
  validateUserAuthorization(userId);
  const { followers, totalCount, hasNext } = await followerRepository.getAllFollowersForUser({
    userId,
    pageNumber,
    pageSize,
    searchTag,
  });

  return { followers, hasNext, totalCount };
};

export default { followUser, unfollowUser, getAllFollowersForUser };

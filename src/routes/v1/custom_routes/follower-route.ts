
import { Router } from 'express';
import { followerController } from '../../../controllers';
import { verifyUser } from '../../../middlewares/auth/verify-user';

const followerRouter = (router: Router) => {
  // USER Routes
  router.route('/follow').post(verifyUser, followerController.followUser); 
  router.route('/unfollow').delete(verifyUser, followerController.unfollowUser);
  router.route('/get-all-following').get(verifyUser, followerController.getAllFollowersForUser);

  return router;
};

export default followerRouter;

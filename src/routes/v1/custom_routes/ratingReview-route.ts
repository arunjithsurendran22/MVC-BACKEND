import { Router } from 'express';
import { ratingReviewController } from '../../../controllers';
import { verifyUser } from '../../../middlewares/auth/verify-user';
import { verifyAdmin } from '../../../middlewares/auth/verify-admin';

const ratingReviewRouter = (router: Router) => {
  // Rating and Review Routes
  router.route('/rate').post(verifyUser, ratingReviewController.addRatingAndReview); 
  router.route('/listRatingAdmin').get(verifyAdmin, ratingReviewController.getAllRatingAndReviewAdmin); 

  
  return router;
};

export default ratingReviewRouter;

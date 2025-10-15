import { Router } from 'express';
import { verifyUser } from '../../../middlewares/auth/verify-user';
import { callEstimateController } from '../../../controllers';

const callEstimateRouter = (router: Router) => {
  // Call Log Routes
  router.route('/user/update-connection-status/:callId').put(verifyUser, callEstimateController.updateUserConnectionLog);

  return router;
};

export default callEstimateRouter;

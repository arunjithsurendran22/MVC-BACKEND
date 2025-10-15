import { Router } from 'express';
import { callLogController } from '../../../controllers';
import { verifyUser } from '../../../middlewares/auth/verify-user';
import { verifyAdmin } from '../../../middlewares/auth/verify-admin';

const callLogRouter = (router: Router) => {
  // Call Log Routes
  router.route('/get-all-call-log-users').get(verifyUser, callLogController.getCallLogUsers);
  router.route('/get-all-call-log-admin').get(verifyAdmin, callLogController.getAllCallLogsAdmin);

  router.route('/start-calling').post(verifyUser, callLogController.createCall);
  router.route('/end-calling/:callId').post(verifyUser, callLogController.endCall);


  return router;
};

export default callLogRouter;

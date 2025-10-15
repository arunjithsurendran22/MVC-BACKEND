import { Router } from 'express';
import { blockController } from '../../../controllers';
import { verifyUser } from '../../../middlewares/auth/verify-user';
import { verifyAdmin } from '../../../middlewares/auth/verify-admin';

const blockRouter = (router: Router) => {
  // USER Routes
  router.route('/block-host').post(verifyUser, blockController.blockHost);
  router.route('/unblock-host').delete(verifyUser, blockController.unblockHost);
  router.route('/get-all-blocked-host').get(verifyUser, blockController.getAllBlockedHost);

   // Admin Routes
   router.route('/block-user-admin').post(verifyAdmin, blockController.blockUserAdmin);
   router.route('/unblock-user-admin/:blockedAccountId').delete(verifyAdmin, blockController.unblockUserAdmin);

  return router;
};

export default blockRouter;

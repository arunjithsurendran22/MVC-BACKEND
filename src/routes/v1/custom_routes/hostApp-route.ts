import { Router } from 'express';

import { verifyHost } from '../../../middlewares/auth/verify-host';
import { hostAppController } from '../../../controllers';

const hostAppRouter = (router: Router) => {
  router.route('/login-host').post(hostAppController.loginHost);
  router.route('/logout-host').post(hostAppController.logOutUser);
  router.route('/refreshTokens-host').post(hostAppController.refreshTokens);
  router.route('/get-profile-host').get(verifyHost, hostAppController.getProfile);
  router.route('/profile/status-chainge').put(verifyHost, hostAppController.changeOnlineStatus);
  router.route('/profile/update').post(verifyHost, hostAppController.updateProfile);
  router.route('/profile-image/upload').put(verifyHost, hostAppController.uploadProfileImage);
  router.route('/get-call-logs').get(verifyHost, hostAppController.getCallLogHosts);
  router.route('/block-user').post(verifyHost, hostAppController.blockUser);
  router.route('/unblock-user').post(verifyHost, hostAppController.unblockUser);
  router.route('/get-all-blocked-users').get(verifyHost, hostAppController.getAllBlockedUsers);
  //ADMIN
  

  return router;
};

export default hostAppRouter;

import { Router } from 'express';
import { hostController } from '../../../controllers';
import { verifyAdmin } from '../../../middlewares/auth/verify-admin';
import { verifyUser } from '../../../middlewares/auth/verify-user';

const hostRouter = (router: Router) => {
  router.route('/get-languages').get(hostController.getLanguages);
  // USER Routes
  router.route('/client/get-host-profiles').get(verifyUser, hostController.getAllHostProfiles);
  router.route('/client/get-profile-details/:username').get(verifyUser, hostController.getHostProfileDetails);

  // ADMIN Routes
  router.route('/add-host').post(verifyAdmin, hostController.addHost);
  router.route('/get-hosts').get(verifyAdmin, hostController.getAllHosts);
  router.route('/update-host/:hostId').put(verifyAdmin, hostController.updateHost);
  router.route('/delete-host/:hostId').delete(verifyAdmin, hostController.deleteHost);
  router.route('/get-profile-details/:id').get(verifyAdmin, hostController.getProfileDetailsAdmin);
  router.route('/profile-edited/get-all').get(verifyAdmin, hostController.getAllProfileEdited);
  router.route('/profile-edited/status-change/:profileId').put(verifyAdmin, hostController.chnageEditedProfileStatus);
  return router;
};

export default hostRouter;

import { Router } from 'express';
import { settingsController } from '../../../controllers';
import { verifyAdmin } from '../../../middlewares/auth/verify-admin';

const settingsRouter = (router: Router) => {
  // ADMIN Routes
  router.route('/add-coins').post(verifyAdmin, settingsController.createSettings); // Add coins
  router.route('/get-coins').get(verifyAdmin, settingsController.getAllCoins); // Get all coins
  router.route('/clear-conis/:id').delete(verifyAdmin, settingsController.deleteSettings);
  router.route('/reset-host-coins').post(verifyAdmin, settingsController.resetHostCoins);

  return router;
};

export default settingsRouter;

import { Router } from 'express';
import { coinPackageController } from '../../../controllers';
import { verifyUser } from '../../../middlewares/auth/verify-user';
import { verifyAdmin } from '../../../middlewares/auth/verify-admin';

const coinPackageRouter = (router: Router) => {
  //USER
  router.route('/get-all').get(verifyUser, coinPackageController.getAllCoinPackagesUsers);
  //ADMIN
  router.route('/get-all-coins').get(verifyAdmin, coinPackageController.getAllCoinPackages);
  router.route('/add-coin').post(verifyAdmin, coinPackageController.createCoinPackage);
  router.route('/update-coin/:id').put(verifyAdmin, coinPackageController.updateCoinPackage);
  router.route('/delete-coin/:id').delete(verifyAdmin, coinPackageController.deleteCoinPackage);
  return router;
};

export default coinPackageRouter;

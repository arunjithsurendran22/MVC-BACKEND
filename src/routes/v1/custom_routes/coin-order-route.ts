import { Router } from 'express';
import { coinOrderController } from '../../../controllers';
import { verifyUser } from '../../../middlewares/auth/verify-user';
import { verifyAdmin } from '../../../middlewares/auth/verify-admin';


const coinOrderRouter = (router: Router) => {
  // USER
  router.route('/get-my-orders').get(verifyUser, coinOrderController.getUserOrders);
  router.route('/create-payment').post(verifyUser, coinOrderController.createPayment);
  router.route('/verify-payment').post(verifyUser, coinOrderController.verifyPayment);
  // ADMIN
  router.route('/get-all-orders').get(verifyAdmin, coinOrderController.getAllCoinOrdersAdmin);
  router.route('/get-revenue').get(verifyAdmin, coinOrderController.getRevenue);
  return router;
};

export default coinOrderRouter;

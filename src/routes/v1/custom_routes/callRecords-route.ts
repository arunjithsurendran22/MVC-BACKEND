import { Router } from 'express';
import { verifyAdmin } from '../../../middlewares/auth/verify-admin';
import { callRecordsController } from '../../../controllers';

const callRecordsRouter = (router: Router) => {
  // ADMIN Routes
  router.route('/add-record').post(verifyAdmin, callRecordsController.createCallRecord);
  router.route('/add-multiple-record').post(verifyAdmin, callRecordsController.createMultipleCallRecord);
  router.route('/get-records').get(verifyAdmin, callRecordsController.getAllCallRecords); 
  router.route('/delete-callRecord/:id').delete(verifyAdmin, callRecordsController.deleteCallRecord); // Delete a specific call record

  return router;
};

export default callRecordsRouter;

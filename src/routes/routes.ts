import { Express, Router, Response } from 'express';
import {
  adminRouter,
  authRouter,
  signedUrlRouter,
  agoraAccessTokenRouter,
  profileRouter,
  coinPackageRouter,
  coinOrderRouter,
  hostRouter,
  followerRouter,
  blockRouter,
  ratingReviewRouter,
  callLogRouter,
  ticketRouter,
  callEstimateRouter,
  hostAppRouter,
  settingsRouter,
  callRecordsRouter,
} from './v1/custom_routes';
import ticketCategoryRouter from './v1/custom_routes/ticket-category-route';

export const routes = (app: Express) => {
  const router = Router();

  // custom route goes here
  router.use('/api/v1/admin', adminRouter(router));
  router.use('/api/v1/auth', authRouter(router));
  router.use('/api/v1/signed-url', signedUrlRouter(router));
  router.use('/api/v1/agora-access-token', agoraAccessTokenRouter(router));
  router.use('/api/v1/profile', profileRouter(router));
  router.use('/api/v1/coin-packages', coinPackageRouter(router));
  router.use('/api/v1/coin-order', coinOrderRouter(router));
  router.use('/api/v1/host', hostRouter(router));
  router.use('/api/v1/follower', followerRouter(router));
  router.use('/api/v1/block', blockRouter(router));
  router.use('/api/v1/rating-Review', ratingReviewRouter(router));
  router.use('/api/v1/callLog', callLogRouter(router));
  router.use('/api/v1/ticket-Category', ticketCategoryRouter(router));
  router.use('/api/v1/ticket', ticketRouter(router));
  router.use('/api/v1/call-estimate', callEstimateRouter(router));
  router.use('/api/v1/ladies-host', hostAppRouter(router));
  router.use('/api/v1/settings', settingsRouter(router));
  router.use('/api/v1/callRecords', callRecordsRouter(router));
  // default rout
  router.get('/', (res: Response) => {
    res.send('This is the router home page');
  });

  app.use(router);
};

export default routes;

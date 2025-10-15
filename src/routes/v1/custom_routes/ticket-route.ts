import { Router } from 'express';
import { verifyAdmin } from '../../../middlewares/auth/verify-admin';
import { verifyUser } from '../../../middlewares/auth/verify-user';
import { ticketController } from '../../../controllers';

const ticketRouter = (router: Router) => {
  // USERS

  router.route('/create-ticket/:categoryId').post(verifyUser, ticketController.createTicket);
  router.route('/get-all-tickets').get(verifyUser, ticketController.getTickets);
  router.route('/ticket-details/:id').get(verifyUser, ticketController.getTicketDetails);
  router.route('/update-ticekt/:id').put(verifyUser, ticketController.updateTicket);
  router.route('/delete-ticket/:id').delete(verifyUser, ticketController.removeTicket);
  router.route('/close-ticekt/:id').put(verifyUser, ticketController.closeTicket);
  router.route('/save-chat/:id').post(verifyUser, ticketController.createChatUser);
  router.route('/get-chat/:id').get(verifyUser, ticketController.getChats);
  //ADMIN
  router.route('/admin-get-tickets').get(verifyAdmin, ticketController.getTicketsAdmin);
  router.route('/admin-ticket-details/:id').get(verifyAdmin, ticketController.getTicketDetailsAdmin);
  router.route('/admin-save-chat/:id').post(verifyAdmin, ticketController.createChatAdmin);
  router.route('/admin-get-chat-from/:id').get(verifyAdmin, ticketController.getChats);
  router.route('/admin-close-ticekt-from/:id').put(verifyAdmin, ticketController.closeTicket);

  return router;
};

export default ticketRouter;

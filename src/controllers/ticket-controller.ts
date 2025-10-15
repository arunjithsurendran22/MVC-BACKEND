import { Request, Response, NextFunction } from 'express';
import ApiResponse from '../utils/api-response';
import { ITicket } from '../models/ticket/ticket-model';
import { ticketService } from '../services';
import { IChats } from '../models/chats/chats-model';

/**
 * User: Create a new ticket
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const createTicket = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { categoryId } = req.params;
    const {userId} = req.body
    const newTicket = await ticketService.addTicket(userId, categoryId);
    const apiResponse: ApiResponse<{ ticket: ITicket | null }> = new ApiResponse<{ ticket: ITicket | null }>();
    apiResponse.message = 'Ticket created successfully';
    apiResponse.data = { ticket: newTicket };
    apiResponse.statusCode = 201;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * User: Update a ticket
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const updateTicket = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const ticketId = req.params.id;
    const updatedData = req.body;
    updatedData.updatedUser = req.body?.loginUserId;
    const userId = req.body?.loginUserId;
    const updatedTicket = await ticketService.updateTicket(userId, ticketId, updatedData);
    const apiResponse: ApiResponse<{ ticket: ITicket | null }> = new ApiResponse<{ ticket: ITicket | null }>();
    apiResponse.message = 'Ticket updated successfully';
    apiResponse.data = { ticket: updatedTicket };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * User: Delete a ticket
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const removeTicket = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const ticketId = req.params.id;
    const {userId} = req.body
    const deletedTicket = await ticketService.deleteTicket(userId, ticketId);
    const apiResponse: ApiResponse<{ ticket: ITicket | null }> = new ApiResponse<{ ticket: ITicket | null }>();
    apiResponse.message = 'Ticket deleted successfully';
    apiResponse.data = { ticket: deletedTicket };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * User: Close a ticket
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const closeTicket = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const ticketId = req.params.id;
    const {userId} = req.body
    const closedTicket = await ticketService.closeTicket(userId, ticketId);
    const apiResponse: ApiResponse<{ ticket: ITicket | null }> = new ApiResponse<{ ticket: ITicket | null }>();
    apiResponse.message = 'Ticket closed successfully';
    apiResponse.data = { ticket: closedTicket };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * User: Get all tickets
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const getTickets = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const {userId} = req.body
    const tickets = await ticketService.getUserTickets(userId);
    const apiResponse: ApiResponse<{ tickets: ITicket[] }> = new ApiResponse<{ tickets: ITicket[] }>();
    apiResponse.message = 'User tickets fetched successfully';
    apiResponse.data = { tickets };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single ticket category by ID for users
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const getTicketDetails = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const ticketId = req.params.id;
    const {userId} = req.body
    const ticketDetails: ITicket | null = await ticketService.getTicketDetails(userId, ticketId);
    const apiResponse: ApiResponse<{ ticketDetails: ITicket | null }> = new ApiResponse<{ ticketDetails: ITicket | null }>();
    apiResponse.message = 'Ticket Category fetched successfully';
    apiResponse.data = { ticketDetails };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * User: Create a chat
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const createChatUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const chatData = req.body;
    const {userId} = req.body
    const ticketId = req.params.id;
    const newChat = await ticketService.createChat(userId, ticketId, chatData);
    const apiResponse: ApiResponse<{ chat: IChats | null }> = new ApiResponse<{ chat: IChats | null }>();
    apiResponse.message = 'Chat created successfully';
    apiResponse.data = { chat: newChat };
    apiResponse.statusCode = 201;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * User: Get chats for a ticket
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const getChats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const ticketId = req.params.id;
    const chats = await ticketService.getChatsByTicketId(ticketId);
    const apiResponse: ApiResponse<{ chats: any[] }> = new ApiResponse<{ chats: any[] }>();
    apiResponse.message = 'Chats fetched successfully';
    apiResponse.data = { chats };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get all tickets
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const getTicketsAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tickets = await ticketService.getAllTickets();
    const apiResponse: ApiResponse<{ tickets: ITicket[] }> = new ApiResponse<{ tickets: ITicket[] }>();
    apiResponse.message = 'Tickets fetched successfully';
    apiResponse.data = { tickets };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get a single ticket by ID
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const getTicketDetailsAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const ticketId = req.params.id;
    const ticket = await ticketService.getTicketById(ticketId);
    const apiResponse: ApiResponse<{ ticket: ITicket | null }> = new ApiResponse<{ ticket: ITicket | null }>();
    apiResponse.message = 'Ticket fetched successfully';
    apiResponse.data = { ticket };
    apiResponse.statusCode = 200;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Create a chat
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const createChatAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const chatData = req.body;
    const {adminId} = req.body
    const ticketId = req.params.id;
    const newChat = await ticketService.createChatAdmin(adminId, ticketId, chatData);
    const apiResponse: ApiResponse<{ chat: any }> = new ApiResponse<{ chat: any }>();
    apiResponse.message = 'Chat created successfully';
    apiResponse.data = { chat: newChat };
    apiResponse.statusCode = 201;
    res.json(apiResponse);
  } catch (error) {
    next(error);
  }
};

export default {
  createTicket,
  getTickets,
  getTicketDetails,
  updateTicket,
  removeTicket,
  closeTicket,
  createChatUser,
  getChats,
  getTicketsAdmin,
  getTicketDetailsAdmin,
  createChatAdmin,
};

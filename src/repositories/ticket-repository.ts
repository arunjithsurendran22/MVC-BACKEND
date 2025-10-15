import { ITicket } from '../models/ticket/ticket-model';
import CHATS from '../models/chats/chats';
import TICKET from '../models/ticket/ticket';
import TicketEntity from '../entities/ticket-entity';
import ChatsEntity from '../entities/chat-entity';
import ADMIN from '../models/admin/admin';

/**
 * Create a new Ticket
 * @param {TicketEntity} ticketEntity
 * @returns {Promise<ITicket | null>}
 */
const createTicket = async (ticketEntity: TicketEntity): Promise<ITicket | null> => {
  const ticket = new TICKET(ticketEntity);
  return await ticket.save();
};

const getAdminDetails = async () => {
  return await ADMIN.findOne();
};

/**
 * Update a Ticket
 * @param {string} ticketId
 * @param {any} updateData
 * @returns {Promise<ITicket | null>}
 */
const updateTicket = async (ticketId: string, updateData: any): Promise<ITicket | null> => {
  return await TICKET.findByIdAndUpdate(ticketId, updateData, { new: true });
};

/**
 * Soft delete a Ticket by marking it as inactive
 * @param {string} ticketId
 * @param {any} update
 * @returns {Promise<ITicket | null>}
 */
const deleteTicket = async (ticketId: string, update: any): Promise<ITicket | null> => {
  return await TICKET.findByIdAndUpdate(ticketId, update, { new: true });
};

/**
 * Get all tickets for a user
 * @param {string} userId
 * @returns {Promise<ITicket[]>}
 */
const getUserTickets = async (userId: string): Promise<ITicket[]> => {
  return await TICKET.find({ createdUser: userId, documentStatus: true });
};

/**
 * Get a single ticket category by ID for users
 * @param {string} id
 * @returns {Promise<ITicket | null>}
 */
const getTicketDetails = async (id: string): Promise<ITicket | null> => {
  return await TICKET.findById(id);
};
/**
 * Get all tickets (Admin)
 * @returns {Promise<ITicket[]>}
 */
const getAllTickets = async (): Promise<ITicket[]> => {
  return await TICKET.find({ documentStatus: true });
};

/**
 * Get a ticket by ID (Admin)
 * @param {string} ticketId
 * @returns {Promise<ITicket | null>}
 */
const getTicketById = async (ticketId: string): Promise<ITicket | null> => {
  return await TICKET.findById(ticketId);
};

/**
 * Add a new chat for a ticket
 * @param {ChatsEntity} ChatsEntity
 * @returns {Promise<any>}
 */
const addChat = async (chatsEntity: ChatsEntity): Promise<any> => {
  const chat = new CHATS(chatsEntity);
  return await chat.save();
};

/**
 * Get all chats for a ticket
 * @param {string} ticketId
 * @returns {Promise<any[]>}
 */
const getChatsByTicketId = async (ticketId: string): Promise<any[]> => {
  return await CHATS.find({ ticketId }).sort({ createdAt: 1 }); // Sorting by chat creation time
};

export default {
  createTicket,
  updateTicket,
  deleteTicket,
  getUserTickets,
  getTicketDetails,
  getAllTickets,
  getTicketById,
  addChat,
  getChatsByTicketId,
  getAdminDetails,
};

import ChatsEntity from '../entities/chat-entity';
import TicketEntity from '../entities/ticket-entity';
import { IChats } from '../models/chats/chats-model';
import { ITicket } from '../models/ticket/ticket-model';
import { ticketRepository } from '../repositories';
import { ticketCategoryRepository } from '../repositories';
import { validateNotFound, validateUserAuthorization, validateRequiredField } from '../utils/validators';

/**
 * Add a new Ticket
 * @param {string} userId
 * @param {string} categoryId
 * @returns {Promise<ITicket | null>}
 */
const addTicket = async (userId: string, categoryId: string): Promise<ITicket | null> => {
  validateUserAuthorization(userId)
  validateRequiredField(categoryId, 'Category ID')
  // Fetch the ticket category to ensure it exists
  const category: any | null = await ticketCategoryRepository.getTicketCategoryById(categoryId)
  validateNotFound(category, 'Category')

  const ticketData = new TicketEntity(category._id, category.categoryName, true, userId, new Date(), null, new Date(), userId)
  // Call the repository to save the ticket
  return await ticketRepository.createTicket(ticketData)
}

/**
 * Update Ticket
 * @param {string} userId
 * @param {string} ticketId
 * @param {any} ticketData
 * @returns {Promise<ITicket | null>}
 */
const updateTicket = async (userId: string, ticketId: string, ticketData: any): Promise<ITicket | null> => {
  validateUserAuthorization(userId)
  validateRequiredField(ticketId, 'Ticket ID')
  validateRequiredField(ticketData.title, 'Ticket Title')

  ticketData.updatedUser = userId
  return await ticketRepository.updateTicket(ticketId, ticketData)
}

/**
 * Delete Ticket (Soft Delete)
 * @param {string} userId
 * @param {string} ticketId
 * @returns {Promise<any | null>}
 */
const deleteTicket = async (userId: string, ticketId: string): Promise<any | null> => {
  validateUserAuthorization(userId)
  validateRequiredField(ticketId, 'Ticket ID')

  const update = {
    documentStatus: false,
    updatedAt: new Date(),
  }

  return await ticketRepository.deleteTicket(ticketId, update)
}

/**
 * Get all Tickets for a user
 * @param {string} userId
 * @returns {Promise<ITicket[]>}
 */
const getUserTickets = async (userId: string): Promise<ITicket[]> => {
  validateUserAuthorization(userId)
  return await ticketRepository.getUserTickets(userId)
}

/**
 * Get a single ticket category by ID for users
 * @param { string } id
 * @returns { Promise<ITicket | null> }
 */
const getTicketDetails = async (userId: string, id: string): Promise<ITicket | null> => {
  validateUserAuthorization(userId)
  validateRequiredField(id, 'Ticket ID')

  return await ticketRepository.getTicketDetails(id)
}

/**
 * Close a Ticket
 * @param {string} userId
 * @param {string} ticketId
 * @returns {Promise<ITicket | null>}
 */
const closeTicket = async (userId: string, ticketId: string): Promise<ITicket | null> => {
  validateUserAuthorization(userId)
  validateRequiredField(ticketId, 'Ticket ID')

  const update = {
    ticketStatus: 'closed',
    closedOn: new Date(),
    updatedUser: userId,
    updatedAt: new Date(),
  }

  return await ticketRepository.updateTicket(ticketId, update)
}

/**
 * Create a new chat for a ticket
 * @param {string} userId - The ID of the user sending the chat
 * @param {string} ticketId - The ticket ID to which the chat belongs
 * @param {any} chatData - The data of the chat
 * @returns {Promise<IChats>}
 */
const createChat = async (userId: string, ticketId: string, chatData: any): Promise<IChats> => {
  validateUserAuthorization(userId)
  // Ensure the message field is provided
  validateRequiredField(chatData.message, 'Chat message')

  const { message } = chatData

  // Fetch the admin details
  const adminDetails: any = await ticketRepository.getAdminDetails()
  validateNotFound(adminDetails, 'Admin')

  // Convert the ObjectId to a string
  const receiverId: string = adminDetails._id.toString()

  // Create a new instance of ChatsEntity
  const newChat = new ChatsEntity(
    null, // _id will be auto-generated
    true, // documentStatus is true by default
    ticketId, // Ticket ID from parameters
    userId, // Sender ID is the logged-in user
    receiverId, // Receiver ID as a string
    'user', // Sender Type (dynamic)
    'admin', // Receiver Type
    message, // Message from chatData
    new Date(), // dateSent is current date
    userId, // createdUser is the logged-in user
    null, // updatedUser is null for a new entity
    new Date(), // createdAt is the current date
    new Date(), // updatedAt is also the current date
  )

  // Pass the new chat entity to the repository to save it in the database
  return await ticketRepository.addChat(newChat)
}

/**
 * Get all chats for a ticket
 * @param {string} ticketId
 * @returns {Promise<any[]>}
 */
const getChatsByTicketId = async (ticketId: string): Promise<any[]> => {
  validateRequiredField(ticketId, 'Ticket ID')
  return await ticketRepository.getChatsByTicketId(ticketId)
}

/**
 * Get all tickets (Admin)
 * @returns {Promise<ITicket[]>}
 */
const getAllTickets = async (): Promise<ITicket[]> => {
  return await ticketRepository.getAllTickets()
}

/**
 * Get a ticket by ID (Admin)
 * @param {string} ticketId
 * @returns {Promise<ITicket | null>}
 */
const getTicketById = async (ticketId: string): Promise<ITicket | null> => {
  validateRequiredField(ticketId, 'Ticket ID')
  return await ticketRepository.getTicketById(ticketId)
}

/**
 * Create a new chat for a ticket
 * @param {string} adminId - The ID of the user sending the chat
 * @param {string} ticketId - The ticket ID to which the chat belongs
 * @param {any} chatData - The data of the chat
 * @returns {Promise<IChats>}
 */
const createChatAdmin = async (adminId: string, ticketId: string, chatData: any): Promise<IChats> => {
  validateUserAuthorization(adminId)
  // Ensure the message field is provided
  validateRequiredField(chatData.message, 'Chat message')

  const getTicketDetails: any = await ticketRepository.getTicketById(ticketId)
  validateNotFound(getTicketDetails, 'Ticket')

  const { message } = chatData
  const receiverId = getTicketDetails.userId

  const newChat = new ChatsEntity(
    null, // _id will be auto-generated
    true, // documentStatus is true by default
    ticketId, // Ticket ID from parameters
    adminId, // Sender ID is the logged-in user
    receiverId, // Receiver ID from chatData
    'admin', // Sender Type (can be dynamic)
    'user', // Receiver Type from chatData
    message, // Message from chatData
    new Date(), // dateSent is current date
    adminId, // createdUser is the logged-in user
    null, // updatedUser is null for a new entity
    new Date(), // createdAt is the current date
    new Date(), // updatedAt is also the current date
  )

  // Pass the new chat entity to the repository to save it in the database
  return await ticketRepository.addChat(newChat)
}

export default {
  addTicket,
  updateTicket,
  deleteTicket,
  getUserTickets,
  getTicketDetails,
  closeTicket,
  createChat,
  createChatAdmin,
  getChatsByTicketId,
  getAllTickets,
  getTicketById,
}

import TicketCategoryEntity from '../entities/ticket-category-enitity';
import { ITicketCategory } from '../models/ticket-category/ticket-category-model';
import { ticketCategoryRepository } from '../repositories';
import { validateNotFound, validateRequiredField } from '../utils/validators';
import { validateUserAuthorization } from '../utils/validators';
import { validateDocumentExists } from '../utils/validators';

/**
 * Add Ticket Category
 * @param {string} adminId
 * @param {string} categoryName
 * @returns {Promise<ITicketCategory | null>}
 */
const addTicketCategory = async (adminId: string, categoryName: string): Promise<ITicketCategory | null> => {
  validateUserAuthorization(adminId);
  validateRequiredField(categoryName, 'Ticket category name');

  const isExists = await ticketCategoryRepository.isExists(categoryName, '');
  validateDocumentExists(isExists, 'Ticket category');
  const ticketCategoryEntity = new TicketCategoryEntity(true, categoryName, adminId, new Date(), null, new Date());
  return await ticketCategoryRepository.createTicketCategory(ticketCategoryEntity);
};

/**
 * Update Ticket Category
 * @param {string} adminId
 * @param {any} obj
 * @param {string} id
 * @returns {Promise<ITicketCategory | null>}
 */
const updateTicketCategory = async (adminId: string, obj: any, id: string): Promise<ITicketCategory | null> => {
  validateUserAuthorization(adminId);
  validateRequiredField(id, 'Ticket category ID');
  validateRequiredField(obj.name, 'Ticket category name');

  const isExists = await ticketCategoryRepository.isExists(obj.name, id);
  validateDocumentExists(isExists, 'Ticket category');

  return await ticketCategoryRepository.updateTicketCategory(obj, id);
};

/**
 * Delete Ticket Category (Soft Delete)
 * @param {string} adminId
 * @param {string} id
 * @returns {Promise<any | null>}
 */
const deleteTicketCategory = async (adminId: string, id: string): Promise<any | null> => {
  validateUserAuthorization(adminId);
  validateRequiredField(id, 'Ticket category ID');

  const update = {
    documentStatus: false,
    updatedAt: new Date(),
  };

  const result = await ticketCategoryRepository.deleteTicketCategory(id, update);
  validateNotFound(result, 'Ticket category');

  return result;
};

/**
 * Get all Ticket Categories
 * @param {string} adminId
 * @returns {Promise<ITicketCategory[]>}
 */
const getTicketCategories = async (adminId: string): Promise<ITicketCategory[]> => {
  validateUserAuthorization(adminId);

  return await ticketCategoryRepository.getTicketCategories();
};

/**
 * Get Ticket Category by ID
 * @param {string} adminId
 * @param {string} id
 * @returns {Promise<ITicketCategory | null>}
 */
const getTicketCategoryById = async (adminId: string, id: string): Promise<ITicketCategory | null> => {
  validateUserAuthorization(adminId);
  validateRequiredField(id, 'Ticket category ID');

  const category = await ticketCategoryRepository.getTicketCategoryById(id);
  validateNotFound(category, 'Ticket category');

  return category;
};

/**
 * Get all ticket categories for users
 * @returns {Promise<ITicketCategory[]>}
 */
const getTicketCategoriesForUsers = async (): Promise<ITicketCategory[]> => {
  return await ticketCategoryRepository.getAllTicketCategories();
};

/**
 * Get a single ticket category by ID for users
 * @param {string} id
 * @returns {Promise<ITicketCategory | null>}
 */
const getTicketCategoryByIdUser = async (id: string): Promise<ITicketCategory | null> => {
  validateRequiredField(id, 'Ticket category ID');

  const category = await ticketCategoryRepository.getTicketCategoryById(id);
  validateNotFound(category, 'Ticket category');

  return category;
};

export default {
  addTicketCategory,
  updateTicketCategory,
  deleteTicketCategory,
  getTicketCategories,
  getTicketCategoryById,
  getTicketCategoriesForUsers,
  getTicketCategoryByIdUser,
};

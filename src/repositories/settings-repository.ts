
import SettingsEntity from '../entities/settings-entity';
import SETTINGS from '../models/settings/settings';
import { ISettings } from '../models/settings/settings-model';

const createSettings = async (settingsData: Partial<ISettings>): Promise<ISettings> => {
  // Find the existing settings document
  let existingSettings = await SETTINGS.findOne();

  if (existingSettings) {
    // Update the existing document with only the provided values
    existingSettings = await SETTINGS.findOneAndUpdate(
      {}, 
      { $set: settingsData }, 
      { new: true }
    );
    if (!existingSettings) {
      throw new Error('Unexpected error: failed to update settings.');
    }
  } else {
    // Create a new global settings document if none exists
    const createdSettings = new SETTINGS(settingsData);
    existingSettings = await createdSettings.save();
  }

  return existingSettings;
};

/**
 * Update settings by ID
 * @param {string} id
 * @param {Partial<SettingsEntity>} updates
 * @returns {Promise<ISettings | null>}
 */
const updateSettings = async (id: string, updates: Partial<SettingsEntity>): Promise<ISettings | null> => {
  const updatedSettings = await SETTINGS.findByIdAndUpdate(id, updates, { new: true });
  return updatedSettings;
};


/**
 * Fetch all settings
 * @returns {Promise<{ settings: ISettings[] }>}
 */
const getAllCoins = async (): Promise<{ settings: ISettings | null }> => {
  const settings = await SETTINGS.findOne();
  return {settings} ;
};



/**
 * Delete settings by ID
 * @param {string} id
 * @returns {Promise<boolean>}
 */
const deleteSettings = async (id: string): Promise<boolean> => {
  const result = await SETTINGS.findByIdAndDelete(id);
  return result !== null;
};

export default {
  createSettings,
  getAllCoins,
  deleteSettings,
  updateSettings
};

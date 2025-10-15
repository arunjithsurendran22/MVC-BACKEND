import { hostRepository, settingsRepository } from '../repositories';
import SettingsEntity from '../entities/settings-entity';
import { validateUserAuthorization, validateRequiredField } from '../utils/validators';
import { Types } from 'mongoose';

const createSettings = async (adminId: string, settingsData: Partial<SettingsEntity>)=> {
  // Validate admin authorization
  validateUserAuthorization(adminId);

  const {settings} = await settingsRepository.getAllCoins();

  // Create the settings entity with provided values or defaults
  const settingsEntity = new SettingsEntity(
    true, 
    (settingsData.normalAudioCoinsPerMin || settingsData.normalAudioCoinsPerMin == 0 ) ?  settingsData.normalAudioCoinsPerMin : settings?.normalAudioCoinsPerMin ? settings.normalAudioCoinsPerMin : 0, // Default to 500 if not provided
    (settingsData.normalVideoCoinsPerMin || settingsData.normalVideoCoinsPerMin == 0 )  ? settingsData.normalVideoCoinsPerMin : settings?.normalVideoCoinsPerMin ?  settings.normalVideoCoinsPerMin : 0, // Default to 300 if not provided
    (settingsData.professionalAudioCoinsPerMin || settingsData.professionalAudioCoinsPerMin  == 0 )  ? settingsData.professionalAudioCoinsPerMin : settings?.professionalAudioCoinsPerMin ? settings.professionalAudioCoinsPerMin : 0, // Default to 800 if not provided
    (settingsData.professionalVideoCoinsPerMin || settingsData.professionalVideoCoinsPerMin == 0 ) ? settingsData.professionalVideoCoinsPerMin : settings?.professionalVideoCoinsPerMin ? settings.professionalVideoCoinsPerMin : 0,
    new Types.ObjectId(adminId),
    new Date(),
    null,
    new Date(), // Default to current date if not provided
  );

  await hostRepository.updateHostsBasedOnAccountType(
    (settingsData.normalAudioCoinsPerMin || settingsData.normalAudioCoinsPerMin === 0 ) ?  settingsData.normalAudioCoinsPerMin : settings?.normalAudioCoinsPerMin ? settings.normalAudioCoinsPerMin : 0, // Default to 500 if not provided
    (settingsData.normalVideoCoinsPerMin || settingsData.normalVideoCoinsPerMin === 0 )  ? settingsData.normalVideoCoinsPerMin : settings?.normalVideoCoinsPerMin ?  settings.normalVideoCoinsPerMin : 0, // Default to 300 if not provided
    (settingsData.professionalAudioCoinsPerMin || settingsData.professionalAudioCoinsPerMin  == 0 )  ? settingsData.professionalAudioCoinsPerMin : settings?.professionalAudioCoinsPerMin ? settings.professionalAudioCoinsPerMin : 0, // Default to 800 if not provided
    (settingsData.professionalVideoCoinsPerMin || settingsData.professionalVideoCoinsPerMin == 0 ) ? settingsData.professionalVideoCoinsPerMin : settings?.professionalVideoCoinsPerMin ? settings.professionalVideoCoinsPerMin : 0,
  );

  if(settings && settings._id){
    const updatedSettings = await settingsRepository.updateSettings(settings._id.toString(), 
      {
        normalAudioCoinsPerMin : (settingsData.normalAudioCoinsPerMin || settingsData.normalAudioCoinsPerMin === 0 ) ?  settingsData.normalAudioCoinsPerMin : settings.normalAudioCoinsPerMin ? settings.normalAudioCoinsPerMin : 0, // Default to 500 if not provided
        normalVideoCoinsPerMin : (settingsData.normalVideoCoinsPerMin || settingsData.normalVideoCoinsPerMin === 0 )  ? settingsData.normalVideoCoinsPerMin : settings.normalVideoCoinsPerMin ?  settings.normalVideoCoinsPerMin : 0, // Default to 300 if not provided
        professionalAudioCoinsPerMin: (settingsData.professionalAudioCoinsPerMin || settingsData.professionalAudioCoinsPerMin  === 0 )  ? settingsData.professionalAudioCoinsPerMin : settings.professionalAudioCoinsPerMin ? settings.professionalAudioCoinsPerMin : 0, // Default to 800 if not provided
        professionalVideoCoinsPerMin: (settingsData.professionalVideoCoinsPerMin || settingsData.professionalVideoCoinsPerMin === 0 ) ? settingsData.professionalVideoCoinsPerMin : settings.professionalVideoCoinsPerMin ? settings.professionalVideoCoinsPerMin : 0,
      }
    );

    return updatedSettings

  }else{
    // Save the created settings entity to the repository
    const newSettings = await settingsRepository.createSettings(settingsEntity);
    return newSettings;
  }
  
};

/**
 * Fetch all settings
 * @param {string} adminId
 */
const getAllCoins = async (adminId: string) => {
  validateUserAuthorization(adminId);

  const settings: any = await settingsRepository.getAllCoins();
  return settings;
};


/**
 * Delete settings by ID
 * @param {string} id
 * @returns {Promise<void>}
 */
const deleteSettings = async (id: string): Promise<void> => {
  validateRequiredField(id, 'id');
  const deleted = await settingsRepository.deleteSettings(id);

  if (deleted) await hostRepository.clearCoins();
  if (!deleted) {
    throw new Error(`Settings with ID ${id} not found`);
  }
};

const resetHostCoins = async (): Promise<void> => {
  const resetData = await hostRepository.resetHostCoins();
 return resetData
};

export default {
  createSettings,
  getAllCoins,
  deleteSettings,
  resetHostCoins
};

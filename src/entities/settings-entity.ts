import { Types } from 'mongoose';

// Interface for Account Type Coins (you may already have this in your models)
export interface IAccountTypeCoins {
  audioCoinsPerMin: number;
  videoCoinsPerMin: number;
}

class SettingsEntity {
  documentStatus: boolean;
  normalAudioCoinsPerMin: number;
  normalVideoCoinsPerMin: number;
  professionalAudioCoinsPerMin: number; // Fixed spelling here
  professionalVideoCoinsPerMin: number; // Fixed spelling here
  createdUser: Types.ObjectId | null;
  createdAt: Date | null;
  updatedUser: Types.ObjectId | null;
  updatedAt: Date | null;

  constructor(
    documentStatus: boolean,
    normalAudioCoinsPerMin: number, // Directly assigning normal audio coins per minute
    normalVideoCoinsPerMin: number, // Directly assigning normal video coins per minute
    professionalAudioCoinsPerMin: number, // Directly assigning professional audio coins per minute
    professionalVideoCoinsPerMin: number, // Directly assigning professional video coins per minute
    createdUser: Types.ObjectId | null,
    createdAt: Date | null,
    updatedUser: Types.ObjectId | null,
    updatedAt: Date | null
  ) {
    this.documentStatus = documentStatus;
    this.normalAudioCoinsPerMin = normalAudioCoinsPerMin;
    this.normalVideoCoinsPerMin = normalVideoCoinsPerMin;
    this.professionalAudioCoinsPerMin = professionalAudioCoinsPerMin;
    this.professionalVideoCoinsPerMin = professionalVideoCoinsPerMin;
    this.createdUser = createdUser;
    this.createdAt = createdAt;
    this.updatedUser = updatedUser;
    this.updatedAt = updatedAt;
  }
}

export default SettingsEntity;

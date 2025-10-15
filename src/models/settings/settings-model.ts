import { Document, Types } from 'mongoose';

// Interface for Settings document
export interface ISettings extends Document {
  _id: Types.ObjectId;
  documentStatus: boolean;
  normalAudioCoinsPerMin: number;
  normalVideoCoinsPerMin: number;
  professionalAudioCoinsPerMin: number; // Fixed spelling here
  professionalVideoCoinsPerMin: number; // Fixed spelling here
  createdUser: Types.ObjectId | null;
  createdAt: Date | null;
  updatedUser: Types.ObjectId | null;
  updatedAt: Date | null;
}

import { Schema, model, Types } from 'mongoose';
import { ISettings } from './settings-model';

// Mongoose schema for settings
const settingsSchema = new Schema<ISettings>({
  documentStatus: { type: Boolean, required: true, default: true },
  normalAudioCoinsPerMin: { type: Number, required: true }, // Removed default value
  normalVideoCoinsPerMin: { type: Number, required: true }, // Removed default value
  professionalAudioCoinsPerMin: { type: Number, required: true }, // Removed default value
  professionalVideoCoinsPerMin: { type: Number, required: true }, // Removed default value
  createdUser: { type: Types.ObjectId, ref: 'User', default: null },
  createdAt: { type: Date, default: Date.now },
  updatedUser: { type: Types.ObjectId, ref: 'User', default: null },
  updatedAt: { type: Date, default: Date.now },
});

// Pre-save hook to update `updatedAt`
settingsSchema.pre<ISettings>('save', function (next) {
  this.updatedAt = new Date();
  next();
});

// Create and export the model
const SETTINGS = model<ISettings>('cln_Settings', settingsSchema);

export default SETTINGS;

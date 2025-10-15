import { Schema, model, Types, Model } from 'mongoose';
import { ICallRecords } from './callRecords-model';

// Mongoose schema for call records
const callRecordsSchema = new Schema<ICallRecords>({
  documentStatus: { type: Boolean, required: true, default: true },
  hostId: { type: Schema.Types.ObjectId, ref: 'Host', required: true },
  fromDate: { type: Date, default: null }, // Optional field
  toDate: { type: Date, default: null }, // Optional field
  createdUser: { type: Types.ObjectId, ref: 'cln_users', default: null },
  createdAt: { type: Date, default: Date.now }, // Auto-set at creation
  updatedUser: { type: Types.ObjectId, ref: 'cln_users', default: null }, 
  updatedAt: { type: Date, default: Date.now }, 
});

// Pre-save middleware to automatically update `updatedAt`
callRecordsSchema.pre<ICallRecords>('save', function (next) {
  this.updatedAt = new Date();
  next();
});

// Create and export the Mongoose model
const CALL_RECORDS: Model<ICallRecords> = model<ICallRecords>('cln_callRecords', callRecordsSchema);

export default CALL_RECORDS;

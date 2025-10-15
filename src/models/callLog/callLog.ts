import { Schema, model, Types, Model } from 'mongoose';
import { ICallLog, CallType } from './callLog-model';

const callLogSchema = new Schema<ICallLog>({
  documentStatus: { type: Boolean, required: true, default: true },
  userId: { type: Schema.Types.ObjectId, ref: 'cln_users', required: true },
  userName: { type: String, required: false },
  userProfileImage: { type: String, default: '' },
  hostId: { type: Schema.Types.ObjectId, ref: 'Host', required: true },
  callType: {
    type: String,
    enum: Object.values(CallType),
    required: true,
  },
  totalDuration: { type: Number, required: false, default: 0 },
  earnedCoins: { type: Number, required: false, default: 0 },
  earnedFreeCoins: { type: Number, required: true, default: 0 },
  startedOn: { type: Date, required: false },
  endedOn: { type: Date, required: false },
  createdUser: { type: Types.ObjectId, ref: 'cln_users', default: null },
  createdAt: { type: Date, default: Date.now },
  updatedUser: { type: Types.ObjectId, ref: 'cln_users', default: null },
  updatedAt: { type: Date, default: Date.now },
});

callLogSchema.pre<ICallLog>('save', function (next) {
  this.updatedAt = new Date();
  next();
});

const CALLLOG: Model<ICallLog> = model<ICallLog>('CallLog', callLogSchema);

export default CALLLOG;

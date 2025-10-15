import { Schema, model, Types, Model } from 'mongoose';
import { Gender, Languages, CallSetting, AccountType, IHost, ApprovalStatus, AccountStatus } from './host-model';

const hostSchema = new Schema<IHost>({
  documentStatus: { type: Boolean, required: true, default: true },
  userName: { type: String, required: true },
  name: { type: String, required: true },
  countryCode: { type: String, required: true },
  mobileNumber: { type: String, required: true },
  password: { type: String, required: true },
  profileImageUrl: { type: String, required: false },
  gender: { type: String, enum: Object.values(Gender), required: true },
  age: { type: Number, required: true},
  languages: [{ type: String, enum: Object.values(Languages)}],
  coinBalance: { type: Number, required: true, default: 0 },
  freeCoinBalance: { type: Number, required: true, default: 0 },
  fcmTokens: { type: [String], required: true, default: [] },
  isOnline: { type: Boolean, required: true, default: false },
  rating: { type: Number, required: true, default: 0 },
  ratingCount: { type: Number, required: true, default: 0 },
  bio: { type: String, required: true, default: '' },
  callSetting: { type: String, enum: Object.values(CallSetting), required: true },
  accountType: { type: String, enum: Object.values(AccountType), required: true },
  audioCoinsPerMin: { type: Number, required: true, default: 0 },
  videoCoinsPerMin: { type: Number, required: true, default: 0 },
  email: { type: String, required: true, default: '' },
  approvalStatus: {
    type: String,
    enum: Object.values(ApprovalStatus),
    required: false,
  },
  isBusy: { type: Boolean, required: true, default: false },
  accountStatus: { type: String, enum: Object.values(AccountStatus), required: true, default: AccountStatus.Active },
  state: { type: String, default: '' },
  createdUser: { type: Types.ObjectId, ref: 'cln_users', default: null },
  createdAt: { type: Date, default: Date.now },
  updatedUser: { type: Types.ObjectId, ref: 'cln_users', default: null },
  updatedAt: { type: Date, default: Date.now },
});

hostSchema.pre<IHost>('save', function (next) {
  this.updatedAt = new Date();
  next();
});

// Create the model
const HOST: Model<IHost> = model<IHost>('Host', hostSchema);

export default HOST;

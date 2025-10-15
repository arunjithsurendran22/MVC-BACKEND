import { Model, Schema, model } from 'mongoose';
import { Gender, IUser } from './user-model';

const userSchema: Schema = new Schema<IUser>({
  documentStatus: { type: Boolean, required: true, default: true },
  userName: { type: String, required: true, unique: true },
  name: { type: String, default: '' },
  email: { type: String, required: false, default: "" },
  countryCode: { type: String, required: true },
  mobileNumber: { type: String, required: true },
  profileImageUrl: { type: String },
  gender: { type: String, enum: Gender },
  country: { type: String, default: '' },
  state: { type: String, default: '' },
  coinBalance: { type: Number, default: 0 },
  freeCoinBalance: { type: Number, default: 0 },
  fcmTokens: [{ type: String }],
  createdUser: { type: Schema.Types.ObjectId },
  createdAt: { type: Date, default: Date.now },
  updatedUser: { type: Schema.Types.ObjectId },
  updatedAt: { type: Date, default: Date.now },
});

// Update the `updatedAt` field before saving the document

userSchema.pre<IUser>('save', function (next) {
  this.updatedAt = new Date();
  next();
});

const USER: Model<IUser> = model<IUser>('cln_users', userSchema);

export default USER;

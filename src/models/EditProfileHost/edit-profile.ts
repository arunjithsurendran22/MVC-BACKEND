import { Schema, model, Types, Model } from 'mongoose';
import { Languages, CallSetting, ApprovalStatus, IEditProfile } from './edit-profile-model';

const editProfileSchema = new Schema<IEditProfile>({
  documentStatus: { type: Boolean, required: true, default: true },
  userHostId: { type: String, required: true },
  name: { type: String, required: true },
  age:{ type: Number },
  profileImageUrl: { type: String, required: false },
  languages: [{ type: String, enum: Object.values(Languages), required: true }],
  bio: { type: String, required: true, default: '' },
  callSetting: { type: String, enum: Object.values(CallSetting), required: true },
  state: { type: String },
  email: { type: String },
  // New approvalStatus field
  approvalStatus: {
    type: String,
    enum: Object.values(ApprovalStatus), // Enum values
    required: true,
    default: ApprovalStatus.Pending, // Default value
  },

  createdUser: { type: Types.ObjectId, ref: 'cln_users', default: null },
  createdAt: { type: Date, default: Date.now },
  updatedUser: { type: Types.ObjectId, ref: 'cln_users', default: null },
  updatedAt: { type: Date, default: Date.now },
});

// Middleware to update 'updatedAt' before saving
editProfileSchema.pre<IEditProfile>('save', function (next) {
  this.updatedAt = new Date();
  next();
});

// Create the model
const EDITPROFILE: Model<IEditProfile> = model<IEditProfile>('edit_profile', editProfileSchema);

export default EDITPROFILE;

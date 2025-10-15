import { Schema, model, Model } from 'mongoose';
import { IAdminBlock} from './admin-block-model';

const AdminBlockSchema = new Schema<IAdminBlock>({
  documentStatus: { type: Boolean, required: true, default: true },
  blockedAccount: { type: Schema.Types.ObjectId, ref: 'cln_users', required: true },
  blockedBy: { type: Schema.Types.ObjectId, ref: 'cln_users', required: true },
  dateBlocked: { type: Date, default: null },
  createdUser: { type: Schema.Types.ObjectId, ref: 'cln_users', default: null },
  createdAt: { type: Date, default: Date.now },
  updatedUser: { type: Schema.Types.ObjectId, ref: 'cln_users', default: null },
  updatedAt: { type: Date, default: Date.now },
});

// Middleware to set `updatedAt` before saving the document
AdminBlockSchema.pre<IAdminBlock>('save', function (next) {
  this.updatedAt = new Date();
  next();
});

const BLOCK: Model<IAdminBlock> = model<IAdminBlock>('cln_admin_blocks', AdminBlockSchema);

export default BLOCK;

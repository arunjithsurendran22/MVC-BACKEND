import { Document, Types } from 'mongoose';


export interface IAdminBlock extends Document {
  _id: Types.ObjectId;
  documentStatus: boolean;
  blockedAccount: Types.ObjectId;
  blockedBy: Types.ObjectId;
  dateBlocked: Date | null;
  createdUser: Types.ObjectId | null;
  createdAt: Date | null;
  updatedUser: Types.ObjectId | null;
  updatedAt: Date | null;
}

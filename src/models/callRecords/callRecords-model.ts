import { Document, Types } from 'mongoose';


export interface ICallRecords extends Document {
  _id: Types.ObjectId;
  documentStatus: boolean;
  hostId: Types.ObjectId;
  fromDate: Date | null;
  toDate: Date | null;
  createdUser: Types.ObjectId | null;
  createdAt: Date | null;
  updatedUser: Types.ObjectId | null;
  updatedAt: Date | null;
}

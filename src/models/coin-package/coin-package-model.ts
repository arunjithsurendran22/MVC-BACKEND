import { Document, Types } from 'mongoose';


export interface ICoinPackages extends Document {
  _id: Types.ObjectId;
  documentStatus: boolean;
  coins: number;
  price: number;
  packageName: string
  createdUser: Types.ObjectId | null;
  createdAt: Date | null;
  updatedUser: Types.ObjectId | null;
  updatedAt: Date | null;
}

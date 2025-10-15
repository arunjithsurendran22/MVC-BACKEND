import { Document, Types } from 'mongoose';

export enum PurchaseStatus {
  Pending = 'Pending',
  Completed = 'Completed',
  Failed = 'Failed',
}

export interface IPurchaseHistory extends Document {
  _id: Types.ObjectId;
  documentStatus: boolean;
  userId: Types.ObjectId;
  coins: number;
  price: number;
  purchasedDate: Date | null;
  purchaseStatus: PurchaseStatus;
  paymentOrderId: string;
  paymentId: string;
  receipt: string;
  packageId: Types.ObjectId;
  packageName: string;
  createdUser: Types.ObjectId | null;
  createdAt: Date | null;
  updatedUser: Types.ObjectId | null;
  updatedAt: Date | null;
}

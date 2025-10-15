import { Model, Schema, model } from 'mongoose';
import { IPurchaseHistory, PurchaseStatus } from './purchase-history-model';

const purchaseHistorySchema: Schema = new Schema<IPurchaseHistory>({
  documentStatus: { type: Boolean, required: true, default: true },
  userId: { type: Schema.Types.ObjectId, ref: 'cln_users', required: true },
  coins: { type: Number, required: true },
  price: { type: Number, required: true },
  purchasedDate: { type: Date, default: null },
  purchaseStatus: { type: String, enum: Object.values(PurchaseStatus), required: true },
  paymentOrderId: { type: String, required: false },
  paymentId: { type: String, default: null },
  receipt: { type: String, required: true },
  packageId: {type: Schema.Types.ObjectId, required: true },
  packageName: { type: String, required: true },
  createdUser: { type: Schema.Types.ObjectId, ref: 'cln_users', default: null },
  createdAt: { type: Date, default: Date.now },
  updatedUser: { type: Schema.Types.ObjectId, ref: 'cln_users', default: null },
  updatedAt: { type: Date, default: Date.now },
});

// Update the `updatedAt` field before saving the document
purchaseHistorySchema.pre<IPurchaseHistory>('save', function (next) {
  this.updatedAt = new Date();
  next();
});

// Create the model
const PURCHASE_HISTORY: Model<IPurchaseHistory> = model<IPurchaseHistory>('cln_purchase_history', purchaseHistorySchema);

export default PURCHASE_HISTORY;

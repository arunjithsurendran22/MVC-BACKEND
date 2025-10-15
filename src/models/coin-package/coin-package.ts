import { Model, Schema, model } from 'mongoose';
import { ICoinPackages } from './coin-package-model';

const coinPackageSchema: Schema = new Schema<ICoinPackages>(
  {
    documentStatus: { type: Boolean, required: true, default: true },
    coins: { type: Number, required: true },
    price: { type: Number, required: true },
    packageName: { type: String, required: true },
    createdUser: { type: Schema.Types.ObjectId, ref: 'User', required: false },
    createdAt: { type: Date, default: Date.now },
    updatedUser: { type: Schema.Types.ObjectId, ref: 'User', required: false },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

// Update the `updatedAt` field before saving the document
coinPackageSchema.pre<ICoinPackages>('save', function (next) {
  this.updatedAt = new Date();
  next();
});

// Define the model for the schema
const COIN_PACKAGES: Model<ICoinPackages> = model<ICoinPackages>('CoinPackage', coinPackageSchema);

export default COIN_PACKAGES;

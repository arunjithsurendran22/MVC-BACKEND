import { Types } from "mongoose";

class PurchaseHistoryEntity {
    documentStatus: boolean;
    userId: string;
    coins: number;
    price: number;
    purchasedDate: Date | null;
    purchaseStatus: string;
    paymentOrderId: string;
    paymentId:string | null; 
    receipt: string;
    packageId:Types.ObjectId;
    packageName: string;
    createdUser: string | null;
    createdAt: Date | null;
    updatedUser: string | null;
    updatedAt: Date | null;
  
    constructor(
      documentStatus: boolean,
      userId: string,
      coins: number,
      price: number,
      purchasedDate: Date | null,
      purchaseStatus: string,
      paymentOrderId: string,
      paymentId:string | null,
      receipt: string,
      packageId: Types.ObjectId,
      packageName: string,
      createdUser: string | null,
      createdAt: Date | null,
      updatedUser: string | null,
      updatedAt: Date | null
    ) {
      this.documentStatus = documentStatus;
      this.userId = userId;
      this.coins = coins;
      this.price = price;
      this.purchasedDate = purchasedDate;
      this.purchaseStatus = purchaseStatus;
      this.paymentOrderId = paymentOrderId;
      this.paymentId = paymentId;
      this.receipt = receipt;
      this.packageId = packageId;
      this.packageName = packageName;
      this.createdUser = createdUser;
      this.createdAt = createdAt;
      this.updatedUser = updatedUser;
      this.updatedAt = updatedAt;
    }
  }
  
  export default PurchaseHistoryEntity;
  
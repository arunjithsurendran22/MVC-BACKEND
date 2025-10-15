import { Types } from 'mongoose';

class CallRecordsEntity {
  documentStatus: boolean;
  hostId: Types.ObjectId | undefined;
  fromDate: Date | null;
  toDate: Date | null;
  createdUser: Types.ObjectId | null;  // Adjusted to ObjectId type
  createdAt: Date | null;
  updatedUser: Types.ObjectId | null;  // Adjusted to ObjectId type
  updatedAt: Date | null;

  constructor(
    documentStatus: boolean,
    hostId: Types.ObjectId | undefined,
    fromDate: Date | null,
    toDate: Date | null,
    createdUser: Types.ObjectId | null,  // Adjusted to ObjectId type
    createdAt: Date | null,
    updatedUser: Types.ObjectId | null,  // Adjusted to ObjectId type
    updatedAt: Date | null,
  ) {
    this.documentStatus = documentStatus;
    this.hostId = hostId;
    this.fromDate = fromDate;
    this.toDate = toDate;
    this.createdUser = createdUser;
    this.createdAt = createdAt;
    this.updatedUser = updatedUser;
    this.updatedAt = updatedAt;
  }
}

export default CallRecordsEntity;
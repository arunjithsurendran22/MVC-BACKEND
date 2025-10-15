import { Document, Types } from 'mongoose';


// Enum for Call Type
export enum CallType {
  Video = 'Video',
  Audio = 'Audio',
}

// Interface for IHost Document
export interface IRatingReview extends Document {
  _id: Types.ObjectId;
  documentStatus: boolean;
  ratedUserId: Types.ObjectId; 
  ratingUserId: Types.ObjectId; 
  rating: number;
  selectedFeedbackPoints: string;
  callThreadId: Types.ObjectId;
  callType: CallType;
  createdUser: Types.ObjectId | null;
  createdAt: Date | null;
  updatedUser: Types.ObjectId | null;
  updatedAt: Date | null;
}

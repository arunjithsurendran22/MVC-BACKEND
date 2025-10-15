import { Document, Types } from 'mongoose';

// Enum for Call Type
export enum CallType {
  Video = 'Video',
  Audio = 'Audio',
}



export interface IConnectionEvent {
  participant: Types.ObjectId,
  participantType: string,
  event: string,
  time: Date
}

export interface ICallLog extends Document {
  _id: Types.ObjectId;
  documentStatus: boolean;
  userId: Types.ObjectId;
  userName:string;
  userProfileImage: string;
  hostId: Types.ObjectId;
  callType: CallType;
  totalDuration: number;
  earnedCoins: number;
  earnedFreeCoins: number;
  startedOn: Date | null;
  endedOn: Date | null;
  createdUser: Types.ObjectId | null;
  createdAt: Date | null;
  updatedUser: Types.ObjectId | null;
  updatedAt: Date | null;
}

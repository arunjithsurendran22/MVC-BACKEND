import { Document, Types } from 'mongoose';

// Languages Enum
export enum Languages {
  English = 'English',
  Hindi = 'Hindi',
  Tamil = 'Tamil',
  Malayalam = 'Malayalam'
}

// CallSetting Enum
export enum CallSetting {
  Video = 'Video',
  Audio = 'Audio',
  Both = 'Both',
}

// Approval Status Enum
export enum ApprovalStatus {
  Pending = 'Pending',
  Rejected = 'Rejected',
  Approved = 'Approved',
}

// IEditProfile Interface
export interface IEditProfile extends Document {
  _id: Types.ObjectId;
  documentStatus: boolean;
  userHostId: string;
  name: string;
  age:number;
  profileImageUrl: string;
  languages: Languages[];
  bio: string;
  callSetting: CallSetting;
  state: string;
  email: string;
  approvalStatus: ApprovalStatus; 
  createdUser: Types.ObjectId | null;
  createdAt: Date | null;
  updatedUser: Types.ObjectId | null;
  updatedAt: Date | null;
}

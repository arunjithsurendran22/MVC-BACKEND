import { Document, Types } from 'mongoose';

export enum Gender {
  Male = 'Male',
  Female = 'Female',
  Other = 'Other',
}

export enum Languages {
  English = 'English',
  Hindi = 'Hindi',
  Tamil = 'Tamil',
  Malayalam = 'Malayalam'
}

export enum CallSetting {
  Video = 'Video',
  Audio = 'Audio',
  Both = 'Both',
}

export enum AccountType {
  Normal = 'Normal',
  Professional = 'Professional',
}

export enum ApprovalStatus {
  Pending = 'Pending',
  Rejected = 'Rejected',
  Approved = 'Approved',
}

export enum AccountStatus {
  Active = 'Active',
  Inactive = 'Inactive'
}

export interface IHost extends Document {
  _id: Types.ObjectId;
  documentStatus: boolean;
  userName: string;
  name: string;
  countryCode: string;
  mobileNumber: string;
  password: string;
  profileImageUrl: string;
  gender: Gender;
  age:number;
  languages: Languages[];
  coinBalance: number;
  freeCoinBalance: number;
  fcmTokens: string[];
  isOnline: boolean;
  rating: number;
  ratingCount: number;
  bio: string;
  callSetting: CallSetting;
  accountType: AccountType;
  audioCoinsPerMin: number;
  videoCoinsPerMin: number;
  email: string;
  approvalStatus: ApprovalStatus;
  isBusy: boolean;
  accountStatus: AccountStatus;
  state: string;
  createdUser: Types.ObjectId | null;
  createdAt: Date | null;
  updatedUser: Types.ObjectId | null;
  updatedAt: Date | null;
}

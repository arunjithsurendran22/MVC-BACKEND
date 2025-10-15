import { Document, Types } from 'mongoose';

export enum Gender {
  Male = 'Male',
  Female = 'Female',
  Other = 'Other',
  None = ''
}

export interface IUser extends Document {
  _id: Types.ObjectId;
  documentStatus: boolean;
  userName: string;
  name: string;
  email: string;
  countryCode: string;
  mobileNumber: string;
  profileImageUrl: string;
  gender: Gender,
  country: string,
  state: string,
  coinBalance: number;
  freeCoinBalance: number;
  fcmTokens: string[];
  createdUser: Types.ObjectId | null;
  createdAt: Date | null;
  updatedUser: Types.ObjectId | null;
  updatedAt: Date | null;
}

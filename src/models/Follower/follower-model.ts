import { Document, Types } from 'mongoose';


export interface IFollower extends Document {
  _id: Types.ObjectId;
  documentStatus: boolean;
  followerId:Types.ObjectId
  followingId:Types.ObjectId
  dateFollowed:Date | null;
  createdUser: Types.ObjectId | null;
  createdAt: Date | null;
  updatedUser: Types.ObjectId | null;
  updatedAt: Date | null;
}

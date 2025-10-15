import { Schema, model, Model } from 'mongoose';
import { IFollower } from './follower-model';

const followerSchema = new Schema<IFollower>({
  documentStatus: { type: Boolean, required: true, default: true },
  followerId: { type: Schema.Types.ObjectId, ref: 'Host', required: true },
  followingId: { type: Schema.Types.ObjectId, ref: 'Host', required: true },
  dateFollowed: { type: Date, default: Date.now },
  createdUser: { type: Schema.Types.ObjectId, ref: 'Host', default: null },
  createdAt: { type: Date, default: Date.now },
  updatedUser: { type: Schema.Types.ObjectId, ref: 'Host', default: null },
  updatedAt: { type: Date, default: Date.now },
});

followerSchema.pre<IFollower>('save', function (next) {
  this.updatedAt = new Date();
  next();
});

const FOLLOWER: Model<IFollower> = model<IFollower>('Follower', followerSchema);

export default FOLLOWER;

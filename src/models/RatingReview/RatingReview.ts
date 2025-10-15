import { Schema, model, Types, Model } from 'mongoose';
import { CallType, IRatingReview } from './RatingReview-model';

const ratingReviewSchema = new Schema<IRatingReview>({
  documentStatus: { type: Boolean, required: true, default: true },
  ratedUserId: { type: Schema.Types.ObjectId, ref: 'Host', required: true },
  ratingUserId: { type: Schema.Types.ObjectId, ref: 'cln_users', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  selectedFeedbackPoints: {
    type: String,
    required: true,
  },
  callThreadId: { type: Schema.Types.ObjectId, ref: 'cln_calls', required: true },
  callType: {
    type: String,
    enum: Object.values(CallType),
    required: true,
  },
  createdUser: { type: Types.ObjectId, ref: 'cln_users', default: null },
  createdAt: { type: Date, default: Date.now },
  updatedUser: { type: Types.ObjectId, ref: 'cln_users', default: null },
  updatedAt: { type: Date, default: Date.now },
});

ratingReviewSchema.pre<IRatingReview>('save', function (next) {
  this.updatedAt = new Date();
  next();
});

const RATINGREVIEW: Model<IRatingReview> = model<IRatingReview>('RatingReview', ratingReviewSchema);

export default RATINGREVIEW;

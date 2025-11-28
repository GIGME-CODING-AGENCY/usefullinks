import mongoose, { Schema, Document } from 'mongoose'

export interface IComment extends Document {
  user: Schema.Types.ObjectId;
  comment: string;
  createdAt: Date;
}

interface IAdditionalLink {
  title: string;
  url: string;
  description?: string;
  thumbnail?: string;
}

interface IRating {
  userId: Schema.Types.ObjectId;
  rating: number;
}

export interface IUsefulItem extends Document {
  title: string;
  url: string;
  category: string;
  description?: string;
  thumbnail?: string;
  likes: Schema.Types.ObjectId[];
  comments: IComment[];
  ratings: IRating[];
  averageRating: number;
  userId: Schema.Types.ObjectId;
  additionalLinks: IAdditionalLink[];
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  comment: { type: String, required: true },
}, { timestamps: true });

const RatingSchema = new Schema<IRating>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
});

const AdditionalLinkSchema = new Schema<IAdditionalLink>({
  title: { type: String, required: true },
  url: { type: String, required: true },
  description: String,
  thumbnail: String,
});

const UsefulItemSchema = new Schema<IUsefulItem>({
  title: { type: String, required: true },
  url: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String },
  thumbnail: { type: String },
  likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  comments: [CommentSchema],
  ratings: [RatingSchema],
  averageRating: { type: Number, default: 0 },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  additionalLinks: [AdditionalLinkSchema],
}, { timestamps: true })

export default mongoose.models.UsefulItem || mongoose.model<IUsefulItem>('UsefulItem', UsefulItemSchema)

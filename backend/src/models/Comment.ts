import { Schema, model, Document, Types } from 'mongoose';

export interface IComment extends Document {
  activity: Types.ObjectId;
  author: Types.ObjectId;
  text: string;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    activity: { type: Schema.Types.ObjectId, ref: 'Activity', required: true, index: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

export const Comment = model<IComment>('Comment', CommentSchema);

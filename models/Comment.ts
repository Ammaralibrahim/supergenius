import mongoose, { Schema, Model, Document } from 'mongoose';

export interface IComment extends Document {
  request: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    request: {
      type: Schema.Types.ObjectId,
      ref: 'Request',
      required: [true, 'الطلب مطلوب'],
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'المستخدم مطلوب'],
      index: true,
    },
    content: {
      type: String,
      required: [true, 'نص التعليق مطلوب'],
      trim: true,
      minlength: [1, 'نص التعليق مطلوب'],
      maxlength: [1000, 'التعليق يجب أن يكون أقل من 1000 حرف'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

CommentSchema.index({ request: 1, createdAt: -1 });
CommentSchema.index({ user: 1 });

export const Comment: Model<IComment> =
  mongoose.models.Comment || mongoose.model<IComment>('Comment', CommentSchema);
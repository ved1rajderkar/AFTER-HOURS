import { Schema, model, Document } from "mongoose";

export interface IMessage extends Document {
  roomId: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: Date;
  updatedAt?: Date;
  type: "text" | "system" | "file";
  fileUrl?: string;
}

const MessageSchema = new Schema<IMessage>({
  roomId: { type: String, required: true, index: true },
  senderId: { type: String, required: true },
  senderName: { type: String, required: true },
  content: { type: String, required: true },
  createdAt: { type: Date, default: () => new Date(), index: true },
  updatedAt: { type: Date },
  type: { type: String, enum: ["text", "system", "file"], default: "text" },
  fileUrl: { type: String },
});

MessageSchema.index({ roomId: 1, createdAt: -1 });

export const Message = model<IMessage>("Message", MessageSchema);

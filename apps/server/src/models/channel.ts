import { Schema, model, Document } from "mongoose";

export interface IChannel extends Document {
  name: string;
  description?: string;
  type: "public" | "private";
  createdBy: string;
  members: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ChannelSchema = new Schema<IChannel>({
  name: { type: String, required: true, index: true },
  description: { type: String },
  type: { type: String, enum: ["public", "private"], default: "public" },
  createdBy: { type: String, required: true },
  members: [{ type: String }],
  createdAt: { type: Date, default: () => new Date() },
  updatedAt: { type: Date, default: () => new Date() },
});

ChannelSchema.index({ name: 1 });

export const Channel = model<IChannel>("Channel", ChannelSchema);

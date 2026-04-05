import { Schema, model, Document } from "mongoose";

export interface INote extends Document {
  title: string;
  content: string;
  yjsDocId: string;
  meetingId?: string;
  channelId?: string;
  createdBy: string;
  collaborators: string[];
  createdAt: Date;
  updatedAt: Date;
}

const NoteSchema = new Schema<INote>({
  title: { type: String, required: true },
  content: { type: String, default: "" },
  yjsDocId: { type: String, required: true, index: true },
  meetingId: { type: String, index: true },
  channelId: { type: String, index: true },
  createdBy: { type: String, required: true },
  collaborators: [{ type: String }],
  createdAt: { type: Date, default: () => new Date() },
  updatedAt: { type: Date, default: () => new Date() },
});

NoteSchema.index({ meetingId: 1, channelId: 1 });

export const Note = model<INote>("Note", NoteSchema);

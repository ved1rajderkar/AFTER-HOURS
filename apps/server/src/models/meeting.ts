import { Schema, model, Document } from "mongoose";

export interface IMeeting extends Document {
  roomName: string;
  title: string;
  createdBy?: string;
  createdAt: Date;
  guestAccess: boolean;
  status: "scheduled" | "active" | "ended";
  scheduledAt?: Date;
  duration?: number;
  participants: string[];
  recordings?: Array<{
    id: string;
    url: string;
    startedAt: Date;
    endedAt: Date;
    size?: number;
  }>;
  summary?: {
    transcript: Array<{
      speaker: string;
      text: string;
      timestamp: Date;
    }>;
    actionItems: Array<{
      id: string;
      description: string;
      assignee?: string;
      completed: boolean;
      createdAt: Date;
    }>;
    keyPoints: string[];
    generatedAt: Date;
  };
}

const MeetingSchema = new Schema<IMeeting>({
  roomName: { type: String, required: true, index: true, unique: true },
  title: { type: String, required: true },
  createdBy: { type: String },
  createdAt: { type: Date, default: () => new Date(), required: true },
  guestAccess: { type: Boolean, default: true },
  status: { type: String, enum: ["scheduled", "active", "ended"], default: "active" },
  scheduledAt: { type: Date },
  duration: { type: Number },
  participants: [{ type: String }],
  recordings: [{
    id: { type: String, required: true },
    url: { type: String, required: true },
    startedAt: { type: Date, required: true },
    endedAt: { type: Date, required: true },
    size: { type: Number },
  }],
  summary: {
    transcript: [{
      speaker: { type: String },
      text: { type: String },
      timestamp: { type: Date },
    }],
    actionItems: [{
      id: { type: String },
      description: { type: String },
      assignee: { type: String },
      completed: { type: Boolean, default: false },
      createdAt: { type: Date, default: () => new Date() },
    }],
    keyPoints: [{ type: String }],
    generatedAt: { type: Date },
  },
});

export const Meeting = model<IMeeting>("Meeting", MeetingSchema);

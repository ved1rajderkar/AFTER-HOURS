import { Schema, model, Document } from "mongoose";

export interface IWhiteboard extends Document {
  title: string;
  meetingId?: string;
  channelId?: string;
  createdBy: string;
  elements: Array<{
    id: string;
    type: "rectangle" | "ellipse" | "line" | "text" | "freehand" | "arrow";
    x: number;
    y: number;
    width: number;
    height: number;
    color: string;
    strokeWidth: number;
    content?: string;
    points?: [number, number][];
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const WhiteboardSchema = new Schema<IWhiteboard>({
  title: { type: String, required: true },
  meetingId: { type: String, index: true },
  channelId: { type: String, index: true },
  createdBy: { type: String, required: true },
  elements: [{
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ["rectangle", "ellipse", "line", "text", "freehand", "arrow"],
      required: true,
    },
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    color: { type: String, default: "#000000" },
    strokeWidth: { type: Number, default: 2 },
    content: { type: String },
    points: [[Number]],
  }],
  createdAt: { type: Date, default: () => new Date() },
  updatedAt: { type: Date, default: () => new Date() },
});

export const Whiteboard = model<IWhiteboard>("Whiteboard", WhiteboardSchema);

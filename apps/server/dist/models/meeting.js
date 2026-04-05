import { Schema, model } from "mongoose";
const MeetingSchema = new Schema({
    roomName: { type: String, required: true, index: true, unique: true },
    title: { type: String, required: true },
    createdBy: { type: String },
    createdAt: { type: Date, default: () => new Date(), required: true },
    guestAccess: { type: Boolean, default: true },
});
export const Meeting = model("Meeting", MeetingSchema);

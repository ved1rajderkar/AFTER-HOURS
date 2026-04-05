import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { Meeting } from "../models/meeting.js";

export const createMeeting = async (req: Request, res: Response) => {
  const { title, roomName, guestAccess = true, scheduledAt } = req.body;
  if (!title || !roomName) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: "title and roomName are required" });
  }
  try {
    const meeting = await Meeting.create({
      title,
      roomName,
      createdBy: req.userId || "guest",
      guestAccess,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
    });
    return res.status(StatusCodes.CREATED).json(meeting);
  } catch (err: any) {
    if (err.code === 11000) {
      return res.status(StatusCodes.CONFLICT).json({ message: "Meeting with this roomName already exists" });
    }
    console.error(err);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "Error creating meeting" });
  }
};

export const getMeeting = async (req: Request, res: Response) => {
  const { roomName } = req.params;
  const meeting = await Meeting.findOne({ roomName });
  if (!meeting) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Meeting not found" });
  }
  return res.json(meeting);
};

export const listMeetings = async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const skip = (page - 1) * limit;
  const createdBy = req.userId;

  const query = createdBy ? { createdBy } : {};
  const [meetings, total] = await Promise.all([
    Meeting.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Meeting.countDocuments(query),
  ]);

  return res.json({
    success: true,
    data: meetings,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
};

export const updateMeeting = async (req: Request, res: Response) => {
  const { roomName } = req.params;
  const updates = req.body;
  const meeting = await Meeting.findOneAndUpdate(
    { roomName },
    { ...updates, updatedAt: new Date() },
    { new: true, runValidators: true }
  );
  if (!meeting) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Meeting not found" });
  }
  return res.json(meeting);
};

export const endMeeting = async (req: Request, res: Response) => {
  const { roomName } = req.params;
  const meeting = await Meeting.findOneAndUpdate(
    { roomName },
    { status: "ended" },
    { new: true }
  );
  if (!meeting) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Meeting not found" });
  }
  return res.json(meeting);
};

export const deleteMeeting = async (req: Request, res: Response) => {
  const { roomName } = req.params;
  const meeting = await Meeting.findOneAndDelete({ roomName });
  if (!meeting) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Meeting not found" });
  }
  return res.status(StatusCodes.NO_CONTENT).send();
};

import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { Whiteboard } from "../models/whiteboard.js";

export const listWhiteboards = async (req: Request, res: Response) => {
  const { meetingId, channelId } = req.query;
  const query: Record<string, string> = {};
  if (meetingId) query.meetingId = meetingId as string;
  if (channelId) query.channelId = channelId as string;

  const whiteboards = await Whiteboard.find(query).sort({ updatedAt: -1 });
  return res.json({ success: true, data: whiteboards });
};

export const createWhiteboard = async (req: Request, res: Response) => {
  const { title, meetingId, channelId } = req.body;
  if (!title) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: "title is required" });
  }

  const whiteboard = await Whiteboard.create({
    title,
    meetingId,
    channelId,
    createdBy: req.userId || "guest",
    elements: [],
  });

  return res.status(StatusCodes.CREATED).json(whiteboard);
};

export const getWhiteboard = async (req: Request, res: Response) => {
  const { whiteboardId } = req.params;
  const whiteboard = await Whiteboard.findById(whiteboardId);
  if (!whiteboard) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Whiteboard not found" });
  }
  return res.json(whiteboard);
};

export const updateWhiteboard = async (req: Request, res: Response) => {
  const { whiteboardId } = req.params;
  const { elements, title } = req.body;

  const updateData: Record<string, any> = { updatedAt: new Date() };
  if (elements) updateData.elements = elements;
  if (title) updateData.title = title;

  const whiteboard = await Whiteboard.findByIdAndUpdate(
    whiteboardId,
    updateData,
    { new: true, runValidators: true }
  );
  if (!whiteboard) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Whiteboard not found" });
  }
  return res.json(whiteboard);
};

export const addElement = async (req: Request, res: Response) => {
  const { whiteboardId } = req.params;
  const element = req.body;

  const whiteboard = await Whiteboard.findByIdAndUpdate(
    whiteboardId,
    { $push: { elements: element }, updatedAt: new Date() },
    { new: true }
  );
  if (!whiteboard) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Whiteboard not found" });
  }
  return res.json(whiteboard);
};

export const deleteWhiteboard = async (req: Request, res: Response) => {
  const { whiteboardId } = req.params;
  const whiteboard = await Whiteboard.findByIdAndDelete(whiteboardId);
  if (!whiteboard) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Whiteboard not found" });
  }
  return res.status(StatusCodes.NO_CONTENT).send();
};

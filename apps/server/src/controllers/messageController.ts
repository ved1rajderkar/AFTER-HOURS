import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { Message } from "../models/message.js";

export const getMessages = async (req: Request, res: Response) => {
  const { roomId } = req.params;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 50;
  const skip = (page - 1) * limit;

  const [messages, total] = await Promise.all([
    Message.find({ roomId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Message.countDocuments({ roomId }),
  ]);

  return res.json({
    success: true,
    data: messages.reverse(),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
};

export const createMessage = async (req: Request, res: Response) => {
  const { roomId } = req.params;
  const { content, type = "text", fileUrl } = req.body;
  if (!content) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: "content is required" });
  }

  const message = await Message.create({
    roomId,
    senderId: req.userId || "guest",
    senderName: req.userName || "Guest",
    content,
    type,
    fileUrl,
  });

  return res.status(StatusCodes.CREATED).json(message);
};

export const deleteMessage = async (req: Request, res: Response) => {
  const { roomId, messageId } = req.params;
  const message = await Message.findOneAndDelete({ _id: messageId, roomId });
  if (!message) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Message not found" });
  }
  return res.status(StatusCodes.NO_CONTENT).send();
};

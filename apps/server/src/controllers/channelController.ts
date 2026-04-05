import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { Channel } from "../models/channel.js";

export const listChannels = async (req: Request, res: Response) => {
  const channels = await Channel.find().sort({ createdAt: 1 });
  return res.json({ success: true, data: channels });
};

export const createChannel = async (req: Request, res: Response) => {
  const { name, description, type = "public" } = req.body;
  if (!name) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: "name is required" });
  }

  const channel = await Channel.create({
    name,
    description,
    type,
    createdBy: req.userId || "system",
    members: [req.userId || "system"],
  });

  return res.status(StatusCodes.CREATED).json(channel);
};

export const getChannel = async (req: Request, res: Response) => {
  const { channelId } = req.params;
  const channel = await Channel.findById(channelId);
  if (!channel) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Channel not found" });
  }
  return res.json(channel);
};

export const updateChannel = async (req: Request, res: Response) => {
  const { channelId } = req.params;
  const channel = await Channel.findByIdAndUpdate(
    channelId,
    { ...req.body, updatedAt: new Date() },
    { new: true, runValidators: true }
  );
  if (!channel) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Channel not found" });
  }
  return res.json(channel);
};

export const deleteChannel = async (req: Request, res: Response) => {
  const { channelId } = req.params;
  const channel = await Channel.findByIdAndDelete(channelId);
  if (!channel) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Channel not found" });
  }
  return res.status(StatusCodes.NO_CONTENT).send();
};

export const addMember = async (req: Request, res: Response) => {
  const { channelId } = req.params;
  const { userId } = req.body;
  if (!userId) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: "userId is required" });
  }

  const channel = await Channel.findByIdAndUpdate(
    channelId,
    { $addToSet: { members: userId }, updatedAt: new Date() },
    { new: true }
  );
  if (!channel) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Channel not found" });
  }
  return res.json(channel);
};

export const removeMember = async (req: Request, res: Response) => {
  const { channelId } = req.params;
  const { userId } = req.body;
  const channel = await Channel.findByIdAndUpdate(
    channelId,
    { $pull: { members: userId }, updatedAt: new Date() },
    { new: true }
  );
  if (!channel) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Channel not found" });
  }
  return res.json(channel);
};

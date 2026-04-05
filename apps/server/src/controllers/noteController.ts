import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { Note } from "../models/note.js";
import { randomUUID } from "crypto";

export const listNotes = async (req: Request, res: Response) => {
  const { meetingId, channelId } = req.query;
  const query: Record<string, string> = {};
  if (meetingId) query.meetingId = meetingId as string;
  if (channelId) query.channelId = channelId as string;

  const notes = await Note.find(query).sort({ updatedAt: -1 });
  return res.json({ success: true, data: notes });
};

export const createNote = async (req: Request, res: Response) => {
  const { title, meetingId, channelId, content = "" } = req.body;
  if (!title) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: "title is required" });
  }

  const yjsDocId = randomUUID();
  const note = await Note.create({
    title,
    content,
    yjsDocId,
    meetingId,
    channelId,
    createdBy: req.userId || "guest",
    collaborators: [req.userId || "guest"],
  });

  return res.status(StatusCodes.CREATED).json(note);
};

export const getNote = async (req: Request, res: Response) => {
  const { noteId } = req.params;
  const note = await Note.findById(noteId);
  if (!note) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Note not found" });
  }
  return res.json(note);
};

export const updateNote = async (req: Request, res: Response) => {
  const { noteId } = req.params;
  const { title, content, collaborators } = req.body;
  const note = await Note.findByIdAndUpdate(
    noteId,
    {
      ...(title && { title }),
      ...(content !== undefined && { content }),
      ...(collaborators && { collaborators }),
      updatedAt: new Date(),
    },
    { new: true, runValidators: true }
  );
  if (!note) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Note not found" });
  }
  return res.json(note);
};

export const deleteNote = async (req: Request, res: Response) => {
  const { noteId } = req.params;
  const note = await Note.findByIdAndDelete(noteId);
  if (!note) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Note not found" });
  }
  return res.status(StatusCodes.NO_CONTENT).send();
};

export const addCollaborator = async (req: Request, res: Response) => {
  const { noteId } = req.params;
  const { userId } = req.body;
  if (!userId) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: "userId is required" });
  }

  const note = await Note.findByIdAndUpdate(
    noteId,
    { $addToSet: { collaborators: userId }, updatedAt: new Date() },
    { new: true }
  );
  if (!note) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: "Note not found" });
  }
  return res.json(note);
};

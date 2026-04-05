import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import admin from "firebase-admin";
import { User } from "../models/user.js";

export const register = async (req: Request, res: Response) => {
  const { email, name } = req.body;
  if (!email || !name) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: "email and name are required" });
  }
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(StatusCodes.UNAUTHORIZED).json({ message: "No token provided" });

    const decoded = await admin.auth().verifyIdToken(token);
    const isFirstUser = (await User.countDocuments()) === 0;

    await User.findOneAndUpdate(
      { firebaseUid: decoded.uid },
      {
        firebaseUid: decoded.uid,
        email: decoded.email || email,
        name: decoded.name || name,
        role: isFirstUser ? "admin" : "user",
      },
      { upsert: true, new: true }
    );

    if (isFirstUser) {
      await admin.auth().setCustomUserClaims(decoded.uid, { role: "admin" });
    }

    return res.status(StatusCodes.CREATED).json({
      user: { uid: decoded.uid, email: decoded.email, name: decoded.name },
    });
  } catch (err: any) {
    console.error(err);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "Error creating account" });
  }
};

export const verify = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(StatusCodes.UNAUTHORIZED).json({ message: "No token provided" });

    const decoded = await admin.auth().verifyIdToken(token);

    let user = await User.findOne({ firebaseUid: decoded.uid });
    if (!user) {
      const isFirstUser = (await User.countDocuments()) === 0;
      user = await User.create({
        firebaseUid: decoded.uid,
        email: decoded.email || "",
        name: decoded.name || "",
        role: isFirstUser ? "admin" : "user",
      });
      if (isFirstUser) {
        await admin.auth().setCustomUserClaims(decoded.uid, { role: "admin" });
      }
    }

    return res.json({
      user: { uid: decoded.uid, email: decoded.email, name: decoded.name, role: user.role },
    });
  } catch (err: any) {
    console.error(err);
    return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Invalid token" });
  }
};

export const me = async (req: Request, res: Response) => {
  if (!req.userId) {
    return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Not authenticated" });
  }
  try {
    const user = await User.findOne({ firebaseUid: req.userId });
    if (!user) {
      return res.status(StatusCodes.NOT_FOUND).json({ message: "User not found" });
    }
    return res.json({ user: { uid: user.firebaseUid, email: user.email, name: user.name, role: user.role } });
  } catch (err: any) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "Error fetching user" });
  }
};

export const listUsers = async (_req: Request, res: Response) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    return res.json({ users });
  } catch (err: any) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "Error fetching users" });
  }
};

export const updateUserRole = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { role } = req.body;
  if (!role || !["admin", "user"].includes(role)) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid role" });
  }
  try {
    const user = await User.findOneAndUpdate({ firebaseUid: userId }, { role }, { new: true });
    if (!user) {
      return res.status(StatusCodes.NOT_FOUND).json({ message: "User not found" });
    }
    await admin.auth().setCustomUserClaims(userId, { role });
    return res.json({ user });
  } catch (err: any) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "Error updating user" });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    const user = await User.findOneAndDelete({ firebaseUid: userId });
    if (!user) {
      return res.status(StatusCodes.NOT_FOUND).json({ message: "User not found" });
    }
    await admin.auth().deleteUser(userId);
    return res.status(StatusCodes.NO_CONTENT).send();
  } catch (err: any) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "Error deleting user" });
  }
};

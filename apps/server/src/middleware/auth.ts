import { Request, Response, NextFunction } from "express";
import admin from "firebase-admin";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      userEmail?: string;
      userName?: string;
      userRole?: string;
    }
  }
}

if (!admin.apps.length) {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
    : undefined;

  if (serviceAccount) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
    });
  } else {
    admin.initializeApp();
  }
}

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.userId = decoded.uid;
    req.userEmail = decoded.email || "";
    req.userName = decoded.name || "";
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const optionalAuth = async (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    try {
      const token = authHeader.split(" ")[1];
      const decoded = await admin.auth().verifyIdToken(token);
      req.userId = decoded.uid;
      req.userEmail = decoded.email || "";
      req.userName = decoded.name || "";
    } catch {
      // ignore invalid tokens for optional auth
    }
  }
  next();
};

export const adminOnly = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.userId) return res.status(401).json({ message: "Not authenticated" });
  try {
    const userRecord = await admin.auth().getUser(req.userId);
    if (userRecord.customClaims?.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    req.userRole = "admin";
    next();
  } catch {
    return res.status(403).json({ message: "Admin access required" });
  }
};

export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error" });
};

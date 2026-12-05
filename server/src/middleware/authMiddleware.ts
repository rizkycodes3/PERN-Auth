import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import pool from "../config/db.js";
import { env } from "../config/env.js";

declare global {
  namespace Express {
    interface Request {
      user?: { id: number; username: string; email: string };
    }
  }
}

export const protect = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload & { id: number };

    const { rows } = await pool.query("SELECT id, username, email FROM users WHERE id = $1", [decoded.id]);

    if (rows.length === 0) {
      return res.status(401).json({ message: "Not authorized, user not found" });
    }

    req.user = rows[0];
    next();
  } catch (err) {
    console.error("Auth error:", err);
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
};

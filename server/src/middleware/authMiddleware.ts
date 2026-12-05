import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { Request, Response, NextFunction } from "express";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        username: string;
        email: string;
      };
    }
  }
}

export const protect = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      throw new Error("FATAL ERROR: JWT_SECRET is not defined.");
    }

    const decoded = jwt.verify(token, JWT_SECRET) as jwt.JwtPayload & { id: number };

    const user = await pool.query("SELECT id, username, email FROM users WHERE id = $1", [decoded.id]);

    if (user.rows.length === 0) {
      return res.status(401).json({ message: "Not authorized, user not found" });
    }

    req.user = user.rows[0];
    next();
  } catch (err) {
    console.error(err);
    res.status(401).json({ message: "Not authorized, token failed" });
  }
};

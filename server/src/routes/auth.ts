import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import pool from "../config/db.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

const cookieOptions: express.CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
};

const generateToken = (id: number) => {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    throw new Error("FATAL ERROR: JWT_SECRET is not defined.");
  }

  return jwt.sign({ id }, JWT_SECRET, {
    expiresIn: "30d",
  });
};

router.post("/register", async (req, res) => {
  const { username, email, password }: { username: string; email: string; password: string } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ message: "Please provide all required fields" });
  }

  const userExists = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  if (userExists.rows.length > 0) {
    return res.status(400).json({ message: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await pool.query("INSERT INTO users(username, email, password) VALUES($1, $2, $3) RETURNING id, username, email", [username, email, hashedPassword]);

  const token = generateToken(newUser.rows[0].id);
  res.cookie("token", token, cookieOptions);
  return res.status(201).json({ user: newUser.rows[0], token });
});

router.post("/login", async (req, res) => {
  const { email, password }: { email: string; password: string } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Please provide all required fields" });
  }

  const user = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  if (user.rows.length === 0) {
    return res.status(400).json({ message: "Invalid credentials" });
  }

  interface UserDataType {
    id: number;
    username: string;
    email: string;
    password: string;
  }

  const userData: UserDataType = user.rows[0];
  const isMatch = await bcrypt.compare(password, userData.password);
  if (!isMatch) {
    return res.status(400).json({ message: "Invalid credentials" });
  }

  const token = generateToken(userData.id);
  res.cookie("token", token, cookieOptions);
  res.json({
    user: {
      id: userData.id,
      username: userData.username,
      email: userData.email,
    },
  });
});

interface AuthRequests extends express.Request {
  user?: {
    id: number;
    username: string;
    email: string;
  };
}
router.get("/me", protect, async (req: AuthRequests, res: express.Response) => {
  res.json(req.user);
  // return info of the user from protect middleware
});

router.post("/logout", (req, res) => {
  res.cookie("token", "", { ...cookieOptions, maxAge: 1 });
  res.json({ message: "Logged out successfully" });
});

export default router;

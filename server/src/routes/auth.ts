import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { protect } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { env } from "../config/env.js";

const router = express.Router();

const cookieOptions: express.CookieOptions = {
  httpOnly: true,
  secure: env.isProd,
  sameSite: env.isProd ? "none" : "lax",
  maxAge: 30 * 24 * 60 * 60 * 1000,
  path: "/",
};

const generateToken = (id: number) => jwt.sign({ id }, env.JWT_SECRET, { expiresIn: "30d" });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { username, email, password } = req.body ?? {};

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }
    if (typeof username !== "string" || username.length < 3 || username.length > 50) {
      return res.status(400).json({ message: "Username must be 3-50 characters" });
    }
    if (typeof email !== "string" || !EMAIL_RE.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }
    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    try {
      const { rows } = await pool.query(
        `INSERT INTO users (username, email, password)
         VALUES ($1, $2, $3)
         RETURNING id, username, email`,
        [username, email.toLowerCase(), hashedPassword],
      );

      const user = rows[0];
      res.cookie("token", generateToken(user.id), cookieOptions);
      return res.status(201).json({ user }); // tidak perlu kirim token di body
    } catch (err: any) {
      // unique_violation (email sudah ada)
      if (err?.code === "23505") {
        return res.status(400).json({ message: "User already exists" });
      }
      throw err;
    }
  }),
);

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    const { rows } = await pool.query("SELECT id, username, email, password FROM users WHERE email = $1", [String(email).toLowerCase()]);

    if (rows.length === 0) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    res.cookie("token", generateToken(user.id), cookieOptions);
    return res.json({
      user: { id: user.id, username: user.username, email: user.email },
    });
  }),
);

router.get("/me", protect, (req, res) => {
  return res.json(req.user);
});

router.post("/logout", (req, res) => {
  res.clearCookie("token", { ...cookieOptions, maxAge: undefined });
  return res.json({ message: "Logged out successfully" });
});

export default router;

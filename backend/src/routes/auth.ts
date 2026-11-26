import bcrypt from "bcryptjs";
import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import pool from "../lib/db";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "secret-key";

router.post("/register", async (req: Request, res: Response): Promise<any> => {
  const { email, password, fullName, role } = req.body;
  try {
    const [existing]: any = await pool.execute(
      "SELECT * FROM users WHERE email = ?",
      [email],
    );
    if (existing.length > 0)
      return res.status(400).json({ error: "User exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = crypto.randomUUID();
    const assignedRole = role === "INSTRUCTOR" ? "INSTRUCTOR" : "STUDENT";
    const initialCredits = assignedRole === "INSTRUCTOR" ? 0 : 50;

    await pool.execute(
      "INSERT INTO users (user_id, email, password, full_name, role, credits) VALUES (?, ?, ?, ?, ?, ?)",
      [userId, email, hashedPassword, fullName, assignedRole, initialCredits],
    );

    const token = jwt.sign({ id: userId, role: assignedRole }, JWT_SECRET);
    res.json({
      token,
      user: {
        id: userId,
        email,
        fullName,
        role: assignedRole,
        credits: initialCredits,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/login", async (req: Request, res: Response): Promise<any> => {
  try {
    const { email, password } = req.body;

    const [rows]: any = await pool.execute(
      "SELECT * FROM users WHERE email = ?",
      [email],
    );
    const user = rows[0];

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // FIX: Use the global JWT_SECRET defined at the top of your file
    const token = jwt.sign({ id: user.user_id, role: user.role }, JWT_SECRET, {
      expiresIn: "1d",
    });

    res.json({
      token,
      user: {
        id: user.user_id,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
        credits: user.credits,
      },
    });
  } catch (err: any) {
    console.error("Login Error:", err);
    res.status(500).json({ error: "Internal server error during login" });
  }
});

router.get("/me", async (req: Request, res: Response): Promise<any> => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const [users]: any = await pool.execute(
      "SELECT user_id, email, full_name, role, credits FROM users WHERE user_id = ?",
      [decoded.id],
    );

    const user = users[0];
    if (!user) return res.status(404).json({ error: "Not found" });

    res.json({
      id: user.user_id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
      credits: user.credits,
    });
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
});

router.post(
  "/forgot-password",
  async (req: Request, res: Response): Promise<any> => {
    try {
      const { email, newPassword } = req.body;

      if (!email || !newPassword) {
        return res
          .status(400)
          .json({ error: "Email and new password are required" });
      }

      const [rows]: any = await pool.execute(
        "SELECT user_id FROM users WHERE email = ?",
        [email],
      );

      if (rows.length === 0) {
        return res.status(404).json({ error: "User not found" });
      }

      // FIX: Remove require("bcrypt") and use the globally imported bcryptjs
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      await pool.execute("UPDATE users SET password = ? WHERE email = ?", [
        hashedPassword,
        email,
      ]);

      res.json({ message: "Password updated successfully" });
    } catch (err: any) {
      console.error("Forgot Password Error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);

export default router;

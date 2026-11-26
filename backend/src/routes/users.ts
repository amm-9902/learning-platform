import bcrypt from "bcryptjs";
import { Router, Request, Response } from "express";
import crypto from "crypto";
import pool from "../lib/db";

const router = Router();

// Create or get user
router.post("/", async (req: Request, res: Response): Promise<any> => {
  const { email, fullName, role, password } = req.body;

  if (!email || !fullName || !password) {
    return res
      .status(400)
      .json({ error: "Email, fullName, and password are required." });
  }

  try {
    const [existing]: any = await pool.execute(
      "SELECT * FROM users WHERE email = ?",
      [email],
    );
    if (existing.length > 0) {
      return res.json(existing[0]);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = crypto.randomUUID();
    const assignedRole = role === "INSTRUCTOR" ? "INSTRUCTOR" : "STUDENT";
    const initialCredits = assignedRole === "INSTRUCTOR" ? 0 : 50;

    await pool.execute(
      "INSERT INTO users (user_id, email, password, full_name, role, credits) VALUES (?, ?, ?, ?, ?, ?)",
      [userId, email, hashedPassword, fullName, assignedRole, initialCredits],
    );

    const [newUser]: any = await pool.execute(
      "SELECT * FROM users WHERE user_id = ?",
      [userId],
    );
    res.json(newUser[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get user profile with enrollments & instructed courses
router.get("/:id", async (req: Request, res: Response): Promise<any> => {
  try {
    const userId = req.params.id;
    const [users]: any = await pool.execute(
      "SELECT user_id, email, full_name, role, credits FROM users WHERE user_id = ?",
      [userId],
    );

    if (users.length === 0)
      return res.status(404).json({ error: "User not found" });
    const user = users[0];

    const [instructedCourses]: any = await pool.execute(
      "SELECT * FROM courses WHERE instructor_id = ?",
      [userId],
    );
    user.instructedCourses = instructedCourses;

    const [enrollments]: any = await pool.execute(
      `
      SELECT e.*, c.title, c.thumbnail_url 
      FROM enrollments e 
      JOIN courses c ON e.course_id = c.course_id 
      WHERE e.student_id = ?
    `,
      [userId],
    );
    user.enrollments = enrollments;

    res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post(
  "/:id/credits",
  async (req: Request, res: Response): Promise<any> => {
    const userId = req.params.id;
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: "Invalid amount" });
    }

    try {
      // 1. Add credits to the user in the database
      await pool.execute(
        "UPDATE users SET credits = credits + ? WHERE user_id = ?",
        [amount, userId],
      );

      // 2. Fetch the newly updated balance
      const [rows]: any = await pool.execute(
        "SELECT credits FROM users WHERE user_id = ?",
        [userId],
      );

      // 3. Return the new total to the frontend
      res.json({ credits: rows[0].credits });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },
);

export default router;

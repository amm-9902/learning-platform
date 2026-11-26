import { Router, Request, Response } from "express";
import crypto from "crypto";
import pool from "../lib/db";

const router = Router();

// GET /api/instructor/dashboard
router.get("/dashboard", async (req: Request, res: Response): Promise<any> => {
  // Replace this with how you extract the user ID from your auth middleware (e.g., req.user.id)
  const instructorId = req.headers["x-user-id"] as string;

  if (!instructorId) return res.status(401).json({ error: "Unauthorized" });

  try {
    // 1. Total students and historical income
    const [stats]: any = await pool.execute(
      `
      SELECT 
        COUNT(DISTINCT e.student_id) as totalStudents,
        IFNULL(SUM(c.price), 0) as totalIncome
      FROM courses c
      LEFT JOIN enrollments e ON c.course_id = e.course_id
      WHERE c.instructor_id = ?
    `,
      [instructorId],
    );

    // 2. Current available credits
    const [userRows]: any = await pool.execute(
      "SELECT credits FROM users WHERE user_id = ?",
      [instructorId],
    );

    // 3. Top 5 popular courses
    const [popularCourses]: any = await pool.execute(
      `
      SELECT 
        c.course_id as id,
        c.title,
        c.price,
        COUNT(e.course_id) as enrollments,
        IFNULL(SUM(c.price), 0) as revenue
      FROM courses c
      LEFT JOIN enrollments e ON c.course_id = e.course_id
      WHERE c.instructor_id = ?
      GROUP BY c.course_id, c.title, c.price
      ORDER BY enrollments DESC
      LIMIT 5
    `,
      [instructorId],
    );

    res.json({
      totalStudents: Number(stats[0]?.totalStudents || 0),
      totalIncome: Number(stats[0]?.totalIncome || 0),
      availableCredits: parseInt(userRows[0]?.credits || 0, 10),
      popularCourses: popularCourses.map((c: any) => ({
        ...c,
        price: Number(c.price),
        enrollments: Number(c.enrollments),
        revenue: Number(c.revenue),
      })),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/instructor/withdraw
router.post("/withdraw", async (req: Request, res: Response): Promise<any> => {
  const instructorId = req.headers["x-user-id"] as string;

  if (!instructorId) return res.status(401).json({ error: "Unauthorized" });

  const connection = await pool.getConnection();
  await connection.beginTransaction();

  try {
    // 1. Lock user row to prevent double-spending
    const [users]: any = await connection.execute(
      "SELECT credits FROM users WHERE user_id = ? FOR UPDATE",
      [instructorId],
    );

    const credits = parseInt(users[0]?.credits || 0, 10);

    if (credits <= 0) {
      await connection.rollback();
      return res
        .status(400)
        .json({ error: "No credits available to collect." });
    }

    // 2. Reset credits to 0
    await connection.execute("UPDATE users SET credits = 0 WHERE user_id = ?", [
      instructorId,
    ]);

    // 3. Insert payout record
    const payoutId = crypto.randomUUID();
    await connection.execute(
      "INSERT INTO payouts (payout_id, instructor_id, amount) VALUES (?, ?, ?)",
      [payoutId, instructorId, credits],
    );

    await connection.commit();
    res.json({
      success: true,
      withdrawnAmount: credits,
      message: `Successfully collected ${credits} credits!`,
    });
  } catch (err: any) {
    await connection.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    connection.release();
  }
});

export default router;

import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import pool from "../lib/db";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "secret-key";

const authenticate = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Unauthorized" });
  }
};

router.post(
  "/",
  authenticate,
  async (req: any, res: Response): Promise<any> => {
    const { courseId } = req.body;
    const studentId = req.user.id;

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // 1. Fetch course details and instructor
      const [courses]: any = await connection.execute(
        "SELECT price, instructor_id FROM courses WHERE course_id = ?",
        [courseId],
      );
      const course = courses[0];

      // 2. Fetch user's credits and lock row
      const [users]: any = await connection.execute(
        "SELECT credits FROM users WHERE user_id = ? FOR UPDATE",
        [studentId],
      );
      const user = users[0];

      if (!course || !user) {
        await connection.rollback();
        return res.status(404).json({ error: "Course or User not found" });
      }

      const price = parseInt(course.price, 10);
      if (user.credits < price) {
        await connection.rollback();
        return res.status(400).json({ error: "Insufficient credits" });
      }

      // 3. Deduct from student
      await connection.execute(
        "UPDATE users SET credits = credits - ? WHERE user_id = ?",
        [price, studentId],
      );

      // 4. Add to instructor (for their dashboard)
      await connection.execute(
        "UPDATE users SET credits = credits + ? WHERE user_id = ?",
        [price, course.instructor_id],
      );

      // 5. Create Enrollment
      const enrollmentId = crypto.randomUUID();
      await connection.execute(
        "INSERT INTO enrollments (enrollment_id, student_id, course_id) VALUES (?, ?, ?)",
        [enrollmentId, studentId, courseId],
      );

      await connection.commit();
      res.json({ enrollmentId, remainingCredits: user.credits - price });
    } catch (err: any) {
      await connection.rollback();
      res.status(500).json({ error: err.message });
    } finally {
      connection.release();
    }
  },
);

router.get("/my-courses", authenticate, async (req: any, res: Response) => {
  try {
    const [enrollments]: any = await pool.execute(
      `SELECT e.*, c.title, c.thumbnail_url 
       FROM enrollments e 
       JOIN courses c ON e.course_id = c.course_id 
       WHERE e.student_id = ?`,
      [req.user.id],
    );
    res.json(enrollments);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/progress", authenticate, async (req: any, res: Response) => {
  const { enrollmentId, lessonId, isCompleted } = req.body;
  const progressId = crypto.randomUUID();
  try {
    await pool.execute(
      `INSERT INTO lesson_progress (progress_id, enrollment_id, lesson_id, is_completed) 
       VALUES (?, ?, ?, ?) 
       ON DUPLICATE KEY UPDATE is_completed = ?`,
      [progressId, enrollmentId, lessonId, isCompleted, isCompleted],
    );
    res.json({ success: true, isCompleted });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/users/:id/enrolled-courses
router.get(
  "/:id/enrolled-courses",
  async (req: Request, res: Response): Promise<any> => {
    try {
      const userId = req.params.id;

      // Fetch just the course_ids the user is enrolled in
      const [enrollments]: any = await pool.execute(
        "SELECT course_id FROM enrollments WHERE student_id = ?",
        [userId],
      );

      // Map it to a simple array of IDs: ['course-id-1', 'course-id-2']
      const enrolledCourseIds = enrollments.map((e: any) => e.course_id);

      res.json(enrolledCourseIds);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },
);

export default router;

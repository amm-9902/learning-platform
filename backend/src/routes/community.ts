import { Router, Request, Response } from "express";
import crypto from "crypto";
import pool from "../lib/db";

const router = Router();

router.post("/reviews", async (req: Request, res: Response) => {
  const { courseId, studentId, rating, comment } = req.body;
  const reviewId = crypto.randomUUID();
  try {
    await pool.execute(
      "INSERT INTO reviews (review_id, course_id, student_id, rating, comment) VALUES (?, ?, ?, ?, ?)",
      [reviewId, courseId, studentId, rating, comment],
    );
    res
      .status(201)
      .json({ id: reviewId, courseId, studentId, rating, comment });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/questions", async (req: Request, res: Response) => {
  const { courseId, studentId, title, body } = req.body;
  const questionId = crypto.randomUUID();
  try {
    await pool.execute(
      "INSERT INTO questions (question_id, course_id, student_id, title, body) VALUES (?, ?, ?, ?, ?)",
      [questionId, courseId, studentId, title, body],
    );
    res.status(201).json({ id: questionId, courseId, studentId, title, body });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/answers", async (req: Request, res: Response) => {
  const { questionId, userId, body } = req.body;
  const answerId = crypto.randomUUID();
  try {
    await pool.execute(
      "INSERT INTO answers (answer_id, question_id, user_id, body) VALUES (?, ?, ?, ?)",
      [answerId, questionId, userId, body],
    );
    res.status(201).json({ id: answerId, questionId, userId, body });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

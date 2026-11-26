import { Router, Request, Response } from "express";
import crypto from "crypto";
import pool from "../lib/db";

const router = Router();

const extractYoutubeId = (url: string) => {
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/,
  );
  return match ? match[1] : url;
};

// 1. Get all published courses
router.get("/", async (req: Request, res: Response) => {
  try {
    const [courses]: any = await pool.execute(`
      SELECT c.*, u.full_name as instructor_name, u.email as instructor_email 
      FROM courses c 
      JOIN users u ON c.instructor_id = u.user_id
    `);
    res.json(courses);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Get single course details (reconstructing nested data)
router.get("/:id", async (req: Request, res: Response): Promise<any> => {
  try {
    const courseId = req.params.id;

    // 1. Fetch course
    const [courseRows]: any = await pool.execute(
      "SELECT * FROM courses WHERE course_id = ?",
      [courseId],
    );
    if (courseRows.length === 0)
      return res.status(404).json({ error: "Course not found" });
    const course = courseRows[0];

    // Map course_id to id for frontend
    course.id = course.course_id;

    // 2. Fetch instructor safely
    const [instructor]: any = await pool.execute(
      "SELECT user_id as id, full_name as fullName, email FROM users WHERE user_id = ?",
      [course.instructor_id],
    );
    course.instructor = instructor[0] || null;

    // 3. Fetch sections and lessons safely
    const [sections]: any = await pool.execute(
      "SELECT * FROM sections WHERE course_id = ? ORDER BY `order` ASC",
      [courseId],
    );

    for (const section of sections) {
      section.id = section.section_id; // Map id for frontend

      const [lessons]: any = await pool.execute(
        "SELECT * FROM lessons WHERE section_id = ? ORDER BY `order` ASC",
        [section.section_id],
      );

      for (const lesson of lessons) {
        lesson.id = lesson.lesson_id; // Map id for frontend

        // Try fetching video (wrapped in try/catch in case lesson_id doesn't exist on videos table)
        try {
          const [videos]: any = await pool.execute(
            "SELECT * FROM videos WHERE lesson_id = ?",
            [lesson.lesson_id],
          );
          lesson.video = videos[0] || null;
        } catch (videoErr) {
          lesson.video = null;
        }
      }
      section.lessons = lessons;
    }
    course.sections = sections;

    // 4. Fetch Reviews (Prevents frontend crashes if it tries to map over them)
    try {
      const [reviews]: any = await pool.execute(
        `
        SELECT r.*, u.full_name 
        FROM reviews r 
        JOIN users u ON r.student_id = u.user_id 
        WHERE r.course_id = ?
      `,
        [courseId],
      );
      course.reviews = reviews.map((r: any) => ({
        ...r,
        student: { fullName: r.full_name },
      }));
    } catch (e) {
      course.reviews = [];
    }

    // 5. Fetch Questions
    try {
      const [questions]: any = await pool.execute(
        `
        SELECT q.*, u.full_name 
        FROM questions q 
        JOIN users u ON q.student_id = u.user_id 
        WHERE q.course_id = ?
      `,
        [courseId],
      );
      course.questions = questions.map((q: any) => ({
        ...q,
        student: { fullName: q.full_name },
        answers: [],
      }));
    } catch (e) {
      course.questions = [];
    }

    res.json(course);
  } catch (err: any) {
    console.error("🚨 Error fetching course details:", err);
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/courses/:id - Edit course details
router.put("/:id", async (req: Request, res: Response): Promise<any> => {
  try {
    const courseId = req.params.id;
    const instructorId = req.headers["x-user-id"]; // or from verifyToken req.user.id
    const { title, description, price } = req.body;

    // Verify ownership
    const [courses]: any = await pool.execute(
      "SELECT instructor_id FROM courses WHERE course_id = ?",
      [courseId],
    );

    if (courses.length === 0)
      return res.status(404).json({ error: "Course not found" });
    if (courses[0].instructor_id !== instructorId) {
      return res.status(403).json({ error: "You do not own this course" });
    }

    // Update course
    await pool.execute(
      "UPDATE courses SET title = ?, description = ?, price = ? WHERE course_id = ?",
      [title, description, price, courseId],
    );

    res.json({ message: "Course updated successfully" });
  } catch (err: any) {
    console.error("Update Course Error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// 3. Create new course (Instructor)
router.post("/", async (req: Request, res: Response): Promise<any> => {
  const {
    instructorId,
    title,
    description,
    price,
    status,
    thumbnailUrl,
    lessons,
  } = req.body;

  if (!instructorId || !title || !description || !thumbnailUrl) {
    return res.status(400).json({
      error: "Instructor, title, description and thumbnailUrl are required.",
    });
  }

  const connection = await pool.getConnection();
  await connection.beginTransaction();

  try {
    const courseId = crypto.randomUUID();
    const sectionId = crypto.randomUUID();

    await connection.execute(
      "INSERT INTO courses (course_id, instructor_id, title, description, price, status, thumbnail_url) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [
        courseId,
        instructorId,
        title,
        description,
        price || 0,
        status || "DRAFT",
        thumbnailUrl,
      ],
    );

    await connection.execute(
      "INSERT INTO sections (section_id, course_id, title, `order`) VALUES (?, ?, ?, ?)",
      [sectionId, courseId, "Course Curriculum", 1],
    );

    if (lessons && lessons.length > 0) {
      for (let i = 0; i < lessons.length; i++) {
        const lesson = lessons[i];
        const lessonId = crypto.randomUUID();
        const videoId = crypto.randomUUID();

        await connection.execute(
          "INSERT INTO lessons (lesson_id, section_id, title, `order`) VALUES (?, ?, ?, ?)",
          [lessonId, sectionId, lesson.title, i + 1],
        );

        await connection.execute(
          "INSERT INTO videos (video_id, lesson_id, uploader_id, title, youtube_id) VALUES (?, ?, ?, ?, ?)",
          [
            videoId,
            lessonId,
            instructorId,
            lesson.title,
            extractYoutubeId(lesson.youtubeUrl),
          ],
        );
      }
    }

    await connection.commit();
    res.status(201).json({ id: courseId, title, success: true });
  } catch (err: any) {
    await connection.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    connection.release();
  }
});

// 4. Update existing course
router.put("/:id", async (req: Request, res: Response) => {
  const { title, description, price, thumbnailUrl } = req.body;
  try {
    await pool.execute(
      "UPDATE courses SET title = ?, description = ?, price = ?, thumbnail_url = ? WHERE course_id = ?",
      [title, description, price || 0, thumbnailUrl, req.params.id],
    );
    res.json({ success: true, courseId: req.params.id });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Add section to course
router.post("/:id/sections", async (req: Request, res: Response) => {
  const { title } = req.body;
  const sectionId = crypto.randomUUID();
  try {
    await pool.execute(
      "INSERT INTO sections (section_id, course_id, title, `order`) VALUES (?, ?, ?, ?)",
      [sectionId, req.params.id, title, 1], // Handle ordering logic as needed
    );
    res.status(201).json({ id: sectionId, title });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

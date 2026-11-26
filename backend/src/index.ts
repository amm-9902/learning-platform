import cors from "cors";
import dotenv from "dotenv";
import express from "express";

import authRouter from "./routes/auth";
import communityRouter from "./routes/community";
import coursesRouter from "./routes/courses";
import enrollmentsRouter from "./routes/enrollments";
import usersRouter from "./routes/users";
import instructorRoutes from "./routes/instructor";
import pool from "./lib/db"; // Added your raw SQL pool

dotenv.config();

const app = express();

// Updated CORS configuration
app.use(cors());

app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/courses", coursesRouter);
app.use("/api/enrollments", enrollmentsRouter);
app.use("/api/community", communityRouter);
app.use("/api/instructor", instructorRoutes);

// Replaced Prisma with Raw SQL
app.post("/api/users/:id/credits", async (req, res) => {
  const { amount } = req.body;
  const userId = req.params.id;

  try {
    // 1. Increment credits by the amount
    await pool.execute(
      "UPDATE users SET credits = credits + ? WHERE user_id = ?",
      [amount, userId],
    );

    // 2. Fetch the updated credits to return to the client
    const [rows]: any = await pool.execute(
      "SELECT credits FROM users WHERE user_id = ?",
      [userId],
    );

    res.json({ credits: rows[0]?.credits || 0 });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () =>
  console.log(`🚀 Backend running at http://localhost:${PORT}`),
);

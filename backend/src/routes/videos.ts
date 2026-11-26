import { Router, Request, Response } from "express";
import crypto from "crypto";
import pool from "../lib/db";

const router = Router();

router.post("/", async (req: Request, res: Response): Promise<any> => {
  const { uploaderId, title, youtubeId } = req.body;

  if (!uploaderId || !title || !youtubeId) {
    return res
      .status(400)
      .json({ error: "uploaderId, title and youtubeId are required." });
  }

  const videoId = crypto.randomUUID();
  try {
    await pool.execute(
      "INSERT INTO videos (video_id, uploader_id, title, youtube_id) VALUES (?, ?, ?, ?)",
      [videoId, uploaderId, title, youtubeId],
    );
    res.status(201).json({ id: videoId, uploaderId, title, youtubeId });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

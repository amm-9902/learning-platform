"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const router = (0, express_1.Router)();
// Upload/Register YouTube Video
router.post("/", async (req, res) => {
    const { uploaderId, title, youtubeId } = req.body;
    if (!uploaderId || !title || !youtubeId) {
        return res.status(400).json({ error: "uploaderId, title and youtubeId are required." });
    }
    try {
        const video = await prisma_1.prisma.video.create({
            data: {
                uploaderId,
                title,
                youtubeId,
            },
        });
        res.status(201).json(video);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
exports.default = router;

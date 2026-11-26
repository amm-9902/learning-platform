"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const router = (0, express_1.Router)();
// Add course review
router.post("/reviews", async (req, res) => {
    const { courseId, studentId, rating, comment } = req.body;
    try {
        const review = await prisma_1.prisma.review.create({
            data: { courseId, studentId, rating, comment },
        });
        res.status(201).json(review);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Post a question
router.post("/questions", async (req, res) => {
    const { courseId, studentId, title, body } = req.body;
    try {
        const question = await prisma_1.prisma.question.create({
            data: { courseId, studentId, title, body },
        });
        res.status(201).json(question);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Post an answer to a question
router.post("/answers", async (req, res) => {
    const { questionId, userId, body } = req.body;
    try {
        const answer = await prisma_1.prisma.answer.create({
            data: { questionId, userId, body },
        });
        res.status(201).json(answer);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
exports.default = router;

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = require("../lib/prisma");
const router = (0, express_1.Router)();
const JWT_SECRET = process.env.JWT_SECRET || "secret-key";
// Middleware for authentication
const authenticate = (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token)
        return res.status(401).json({ error: "Unauthorized" });
    try {
        req.user = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        next();
    }
    catch {
        res.status(401).json({ error: "Unauthorized" });
    }
};
// Purchase/Enroll using Credits
router.post("/", authenticate, async (req, res) => {
    const { courseId } = req.body;
    const studentId = req.user.id;
    try {
        const course = await prisma_1.prisma.course.findUnique({ where: { id: courseId } });
        const user = await prisma_1.prisma.user.findUnique({ where: { id: studentId } });
        if (!course || !user)
            return res.status(404).json({ error: "Course or User not found" });
        if (user.credits < Number(course.price)) {
            return res.status(400).json({ error: "Insufficient credits" });
        }
        // Deduct credits and create enrollment in transaction
        const [updatedUser, enrollment] = await prisma_1.prisma.$transaction([
            prisma_1.prisma.user.update({
                where: { id: studentId },
                data: { credits: { decrement: Number(course.price) } },
            }),
            prisma_1.prisma.enrollment.create({
                data: {
                    studentId,
                    courseId,
                },
            }),
        ]);
        res.json({ enrollment, remainingCredits: updatedUser.credits });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Get Enrolled Courses
router.get("/my-courses", authenticate, async (req, res) => {
    try {
        const enrollments = await prisma_1.prisma.enrollment.findMany({
            where: { studentId: req.user.id },
            include: { progresses: true, course: true },
        });
        res.json(enrollments);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Progress Update
router.post("/progress", authenticate, async (req, res) => {
    const { enrollmentId, lessonId, isCompleted } = req.body;
    try {
        const progress = await prisma_1.prisma.lessonProgress.upsert({
            where: { enrollmentId_lessonId: { enrollmentId, lessonId } },
            update: { isCompleted },
            create: { enrollmentId, lessonId, isCompleted },
        });
        res.json(progress);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
exports.default = router;

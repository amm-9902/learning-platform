"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const router = (0, express_1.Router)();
// Get all published courses
router.get("/", async (req, res) => {
    try {
        const courses = await prisma_1.prisma.course.findMany({
            include: {
                instructor: { select: { fullName: true, email: true } },
                reviews: true,
                sections: {
                    include: { lessons: true },
                },
            },
        });
        res.json(courses);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Get single course details with sections, lessons, and questions
router.get("/:id", async (req, res) => {
    try {
        const course = await prisma_1.prisma.course.findUnique({
            where: { id: req.params.id },
            include: {
                instructor: { select: { id: true, fullName: true } },
                sections: {
                    include: {
                        lessons: {
                            include: { video: true },
                        },
                    },
                },
                reviews: { include: { student: { select: { fullName: true } } } },
                questions: {
                    include: {
                        student: { select: { fullName: true } },
                        answers: {
                            include: { user: { select: { fullName: true, role: true } } },
                        },
                    },
                },
            },
        });
        if (!course)
            return res.status(404).json({ error: "Course not found" });
        res.json(course);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Create new course (Instructor)
router.post("/", async (req, res) => {
    const { instructorId, title, description, price, status, thumbnailUrl } = req.body;
    if (!instructorId || !title || !description || !thumbnailUrl) {
        return res
            .status(400)
            .json({ error: "Instructor, title, description and thumbnailUrl are required." });
    }
    try {
        const course = await prisma_1.prisma.course.create({
            data: {
                instructorId,
                title,
                description,
                price: Number(price ?? 0),
                status: status || "DRAFT",
                thumbnailUrl,
            },
        });
        res.status(201).json(course);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Add section to course
router.post("/:id/sections", async (req, res) => {
    const { title } = req.body;
    try {
        const section = await prisma_1.prisma.section.create({
            data: {
                courseId: req.params.id,
                title,
            },
        });
        res.status(201).json(section);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
exports.default = router;

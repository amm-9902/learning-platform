"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const router = (0, express_1.Router)();
// Create or get user
router.post("/", async (req, res) => {
    const { email, fullName, role, password } = req.body;
    if (!email || !fullName || !password) {
        return res
            .status(400)
            .json({ error: "Email, fullName, and password are required." });
    }
    try {
        let user = await prisma_1.prisma.user.findUnique({ where: { email } });
        if (!user) {
            const hashedPassword = await bcryptjs_1.default.hash(password, 10);
            user = await prisma_1.prisma.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    fullName,
                    role: role === "INSTRUCTOR" ? "INSTRUCTOR" : "STUDENT",
                    credits: role === "INSTRUCTOR" ? 0 : 50,
                },
            });
        }
        res.json(user);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Get user profile with enrollments & instructed courses
router.get("/:id", async (req, res) => {
    try {
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: req.params.id },
            include: {
                instructedCourses: true,
                enrollments: { include: { course: true } },
            },
        });
        if (!user)
            return res.status(404).json({ error: "User not found" });
        res.json(user);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
exports.default = router;

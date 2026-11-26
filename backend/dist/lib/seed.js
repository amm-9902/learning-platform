"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log("Seeding database...");
    // Create Users
    const instructor = await prisma.user.create({
        data: {
            email: "instructor@edu.com",
            password: "seed-password",
            fullName: "Dr. Sarah Connor",
            role: "INSTRUCTOR",
            credits: 0,
        },
    });
    const student = await prisma.user.create({
        data: {
            email: "student@edu.com",
            password: "seed-password",
            fullName: "Alex Johnson",
            role: "STUDENT",
            credits: 50,
        },
    });
    // Create YouTube Video
    const video = await prisma.video.create({
        data: {
            uploaderId: instructor.id,
            title: "Full Stack Web Dev Overview",
            youtubeId: "dQw4w9WgXcQ",
        },
    });
    // Create Course with Sections & Lessons
    const course = await prisma.course.create({
        data: {
            instructorId: instructor.id,
            title: "Full-Stack React & Node.js Mastery",
            description: "Build production-ready full-stack products with React and Node.js.",
            price: 49.99,
            status: "PUBLISHED",
            thumbnailUrl: "https://images.unsplash.com/photo-1555099962-4199c345e5dd",
            sections: {
                create: [
                    {
                        title: "Module 1: Introduction",
                        lessons: {
                            create: [
                                { title: "1. Welcome to the Course", videoId: video.id },
                                { title: "2. Setting up VS Code" },
                            ],
                        },
                    },
                ],
            },
        },
    });
    // Enrollment
    await prisma.enrollment.create({
        data: {
            studentId: student.id,
            courseId: course.id,
            progressPercent: 50,
        },
    });
    // Review & Q&A
    await prisma.review.create({
        data: {
            courseId: course.id,
            studentId: student.id,
            rating: 5,
            comment: "Excellent course structure!",
        },
    });
    const question = await prisma.question.create({
        data: {
            courseId: course.id,
            studentId: student.id,
            title: "How do I run Prisma migrations in production?",
            body: "Should I use prisma migrate dev or prisma migrate deploy?",
        },
    });
    await prisma.answer.create({
        data: {
            questionId: question.id,
            userId: instructor.id,
            body: "Always use `npx prisma migrate deploy` in production pipelines!",
        },
    });
    console.log("Seeding finished successfully.");
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});

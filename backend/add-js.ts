// backend/add-js.ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // 1. Try to find an instructor, or create one if the database is empty
  let instructor = await prisma.user.findFirst({
    where: { role: "INSTRUCTOR" },
  });

  if (!instructor) {
    console.log("No instructor found. Creating a default instructor...");
    instructor = await prisma.user.create({
      data: {
        email: "instructor@javascript.com",
        fullName: "JS Master",
        role: "INSTRUCTOR",
      },
    });
  }

  // 2. Add the Video (Storing the YouTube embed link)
  const video = await prisma.video.create({
    data: {
      uploaderId: instructor.id,
      title: "JavaScript Tutorial for Beginners",
      youtubeUrl:
        "https://www.youtube.com/embed/Ihy0QziLDf0?list=PLZPZq0r_RZOO1zkgO4bIdfuLpizCeHYKv",
      renditions: {
        create: [{ resolution: "1080p" }],
      },
    },
  });

  // 3. Create the "Javascript Course" and link the video
  const course = await prisma.course.create({
    data: {
      instructorId: instructor.id,
      title: "Javascript Course",
      price: 15.0,
      status: "PUBLISHED",
      sections: {
        create: [
          {
            title: "Module 1: JavaScript Fundamentals",
            lessons: {
              create: [{ title: "1. Introduction to JS", videoId: video.id }],
            },
          },
        ],
      },
    },
  });

  console.log("✅ Successfully added Javascript Course! Course ID:", course.id);
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());

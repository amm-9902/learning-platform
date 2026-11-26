import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { CourseCard } from "../components/CourseCard";
import { useUser } from "../context/UserContext";
import { useEffect, useState } from "react";
import type { Course } from "../types";
import api from "../api/client";

export function MyLearningPage() {
  const { enrollments } = useUser();
  const [allCourses, setAllCourses] = useState<Course[]>([]);

  useEffect(() => {
    api
      .get("/courses")
      .then((res) => setAllCourses(res.data))
      .catch(console.error);
  }, []);

  const enrolledCourseIds = new Set(enrollments.map((e: any) => e.course_id));
  const courses = allCourses.filter((course) =>
    enrolledCourseIds.has(course.course_id),
  );

  console.log("courses", courses);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto px-6 pt-12 pb-24"
    >
      <div className="mb-12">
        <h2 className="text-4xl font-bold tracking-tight mb-4 text-zinc-50">
          My Learning
        </h2>
        <p className="text-zinc-400 text-lg max-w-2xl">
          Continue the courses you are enrolled in.
        </p>
      </div>

      {courses.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-10 text-center">
          <p className="text-zinc-400 mb-6">
            You have not enrolled in any courses yet.
          </p>
          <Link
            to="/"
            className="inline-flex bg-zinc-100 text-zinc-950 px-5 py-2.5 rounded-lg font-semibold hover:bg-white transition-colors"
          >
            Browse courses
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map((course, index) => (
            <CourseCard
              key={course.course_id}
              course={course}
              delay={index * 0.05}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}

import { motion } from "framer-motion";
import { User } from "lucide-react";
import { Link } from "react-router-dom";
import { courseDescription, courseThumbnail, formatPrice } from "../lib/media";
import type { Course } from "../types";

type CourseCardProps = {
  course: Course;
  delay?: number;
};

export function CourseCard({ course, delay = 0 }: CourseCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ delay }}
    >
      <Link
        to={`/course/${course.course_id}`}
        className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden cursor-pointer group block h-full"
      >
        <div className="relative h-48 overflow-hidden bg-zinc-800">
          <img
            src={courseThumbnail(course.course_id)}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 to-transparent" />
        </div>
        <div className="p-6">
          <h3 className="font-bold text-lg mb-2 leading-tight group-hover:text-zinc-300 transition-colors">
            {course.title}
          </h3>
          <p className="text-zinc-400 text-sm mb-4 line-clamp-2">
            {courseDescription(course.title)}
          </p>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-zinc-500">
              <User className="w-4 h-4" />
              <span>{course.instructor?.fullName ?? "Unknown Instructor"}</span>
            </div>
            <span className="font-semibold text-zinc-100">
              ${formatPrice(course.price)}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

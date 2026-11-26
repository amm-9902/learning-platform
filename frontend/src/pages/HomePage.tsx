import { motion } from "framer-motion";
import { User } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { type Course } from "../types";

export const HomePage: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const navigate = useNavigate();

  console.log("courses", courses);

  useEffect(() => {
    api.get("/courses").then((res) => setCourses(res.data));
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto px-6 pt-12 pb-24"
    >
      <div className="mb-12">
        <h2 className="text-4xl font-bold tracking-tight mb-4 text-zinc-50">
          Master your craft.
        </h2>
        <p className="text-zinc-400 text-lg max-w-2xl">
          Premium courses designed by industry leaders. Elevate your skills with
          production-ready patterns and elegant architecture.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {courses.map((course) => (
          <motion.div
            key={course.course_id}
            whileHover={{ y: -4 }}
            className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden cursor-pointer group"
            onClick={() => navigate(`/course/${course.course_id}`)}
          >
            <div className="relative h-48 overflow-hidden bg-zinc-800">
              <img
                src={course.thumbnail_url}
                alt={course.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
              />
              <div className="absolute inset-0 bg-linear-to-t from-zinc-900 to-transparent" />
            </div>
            <div className="p-6">
              <h3 className="font-bold text-lg mb-2 leading-tight group-hover:text-zinc-300 transition-colors">
                {course.title}
              </h3>
              <p className="text-zinc-400 text-sm mb-4 line-clamp-2">
                {course.description}
              </p>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-zinc-500">
                  <User className="w-4 h-4" />
                  <span>{course.instructor?.fullName}</span>
                </div>
                <span className="font-semibold text-zinc-100">
                  {course.price} Credits
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

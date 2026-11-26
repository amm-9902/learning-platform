import { motion } from "framer-motion";
import { Award, BookOpen, Clock, PlayCircle, Star, User } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { type Course } from "../types";

export const CourseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const { user, updateUserCredits } = useAuth();
  const navigate = useNavigate();

  const isInstructorOwner = user?.id === course?.instructor_id;

  console.log("course", course);

  useEffect(() => {
    api.get(`/courses/${id}`).then((res) => setCourse(res.data));
    api.get("/enrollments/my-courses").then((res) => {
      console.log("res", res);
      const enrolled = res.data.some((e: any) => e.course_id === id);
      setIsEnrolled(enrolled);
    });
  }, [id]);

  const handleEnroll = async () => {
    if (!course || !user) return;
    try {
      const res = await api.post("/enrollments", {
        courseId: course.course_id,
      });
      setIsEnrolled(true);
      updateUserCredits(res.data.remainingCredits);
    } catch (err: any) {
      alert(err.response?.data?.error || "Enrollment failed");
    }
  };

  if (!course)
    return (
      <div className="p-12 text-center text-zinc-500">Loading course...</div>
    );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-24"
    >
      <div className="bg-zinc-900 border-b border-zinc-800 py-16">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-12 items-center">
          <div className="lg:col-span-2 space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold text-zinc-50 leading-tight">
              {course.title}
            </h1>
            <p className="text-xl text-zinc-400">{course.description}</p>
            <div className="flex items-center gap-6 text-sm text-zinc-400">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className="text-zinc-200 font-medium">4.9</span>
              </div>
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" /> Created by{" "}
                {course.instructor?.fullName}
              </div>
            </div>
          </div>

          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-2xl relative lg:-bottom-12">
            <img
              src={course.thumbnail_url}
              alt="Course Preview"
              className="w-full h-48 object-cover rounded-xl mb-6 opacity-75"
            />
            <div className="text-3xl font-bold mb-6">
              {course.price} Credits
            </div>

            {isEnrolled ? (
              <button
                onClick={() => navigate(`/learn/${course.course_id}`)}
                className="w-full bg-zinc-100 text-zinc-950 py-3 rounded-lg font-semibold hover:bg-white transition-colors flex items-center justify-center gap-2"
              >
                <PlayCircle className="w-5 h-5" /> Go to course
              </button>
            ) : isInstructorOwner ? (
              <button
                onClick={() => navigate(`/i-course-detail/${course.course_id}`)}
                className="w-full bg-zinc-100 text-zinc-950 py-3 rounded-lg font-semibold hover:bg-white transition-colors"
              >
                Edit Course
              </button>
            ) : user && user.credits >= course.price ? (
              <button
                onClick={handleEnroll}
                className="w-full bg-zinc-100 text-zinc-950 py-3 rounded-lg font-semibold hover:bg-white transition-colors"
              >
                Enroll Now
              </button>
            ) : (
              <div className="space-y-3">
                <button
                  disabled
                  className="w-full bg-zinc-800 text-zinc-500 py-3 rounded-lg font-semibold cursor-not-allowed"
                >
                  Not enough credits
                </button>
                <button
                  onClick={() => navigate("/profile")}
                  className="w-full bg-zinc-900 text-emerald-400 border border-emerald-900/50 py-2 rounded-lg font-medium hover:bg-zinc-800 transition-colors"
                >
                  Buy Credits
                </button>
              </div>
            )}
            <div className="mt-4 space-y-3 text-sm text-zinc-400">
              <div className="flex items-center gap-3">
                <Award className="w-4 h-4" /> Certificate of completion
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4" /> Full lifetime access
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
            <BookOpen className="w-6 h-6" /> Course Content
          </h2>
          <div className="border border-zinc-800 rounded-xl overflow-hidden bg-zinc-900/50">
            {course.sections?.map((section, idx) => (
              <div
                key={section.id}
                className={`border-zinc-800 ${idx !== 0 ? "border-t" : ""}`}
              >
                <div className="bg-zinc-900 p-4 font-semibold text-zinc-200 flex justify-between">
                  {section.title}
                  <span className="text-zinc-500 text-sm font-normal">
                    {section.lessons.length} lectures
                  </span>
                </div>
                <div className="divide-y divide-zinc-800/50">
                  {section.lessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      className="p-4 pl-8 flex items-center gap-4 text-sm text-zinc-400"
                    >
                      <PlayCircle className="w-4 h-4" /> {lesson.title}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

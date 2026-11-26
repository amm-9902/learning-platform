import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, Play } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { QnAPanel } from "../components/QnAPanel";
import api from "../services/api";
import type { Course, Lesson, LessonProgress } from "../types";

export const PlayerPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [enrollmentId, setEnrollmentId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"overview" | "qa">("overview");

  useEffect(() => {
    api.get(`/courses/${courseId}`).then((res) => {
      setCourse(res.data);
      if (res.data.sections?.[0]?.lessons?.[0]) {
        setCurrentLesson(res.data.sections[0].lessons[0]);
      }
    });

    api.get("/enrollments/my-courses").then((res) => {
      const match = res.data.find((e: any) => e.courseId === courseId);
      if (match) {
        setEnrollmentId(match.id);
        setProgress(match.progresses || []);
      }
    });
  }, [courseId]);

  const toggleComplete = async (lessonId: string) => {
    if (!enrollmentId) return;
    const existing = progress.find((p) => p.lessonId === lessonId);
    const isCompleted = !existing?.isCompleted;

    const res = await api.post("/enrollments/progress", {
      enrollmentId,
      lessonId,
      isCompleted,
    });

    setProgress((prev) => {
      const idx = prev.findIndex((p) => p.lessonId === lessonId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = res.data;
        return copy;
      }
      return [...prev, res.data];
    });
  };

  if (!course || !currentLesson)
    return (
      <div className="p-12 text-center text-zinc-500">
        Loading learning environment...
      </div>
    );

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)] overflow-hidden bg-zinc-950">
      <div className="flex-1 flex flex-col h-full overflow-y-auto">
        <div className="w-full bg-black aspect-video relative">
          <iframe
            src={`https://www.youtube.com/embed/${currentLesson.video?.youtubeId}?autoplay=1&rel=0`}
            title={currentLesson.title}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        <div className="p-8 max-w-5xl mx-auto w-full">
          <h2 className="text-2xl font-bold text-zinc-100 mb-6">
            {currentLesson.title}
          </h2>

          <div className="flex border-b border-zinc-800 gap-8 mb-8">
            <button
              className={`pb-4 font-medium relative ${activeTab === "overview" ? "text-zinc-100" : "text-zinc-500"}`}
              onClick={() => setActiveTab("overview")}
            >
              Overview
              {activeTab === "overview" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-100" />
              )}
            </button>
            <button
              className={`pb-4 font-medium relative ${activeTab === "qa" ? "text-zinc-100" : "text-zinc-500"}`}
              onClick={() => setActiveTab("qa")}
            >
              Q&A
              {activeTab === "qa" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-100" />
              )}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-zinc-400 space-y-4"
              >
                <p>
                  Welcome to {currentLesson.title}. Follow along with the code
                  samples and take notes.
                </p>
              </motion.div>
            )}
            {activeTab === "qa" && (
              <motion.div
                key="qa"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <QnAPanel courseId={courseId!} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="w-full lg:w-96 border-l border-zinc-800 bg-zinc-950 flex flex-col h-full">
        <div className="p-6 border-b border-zinc-800 bg-zinc-900/30">
          <h3 className="font-semibold text-zinc-100 mb-2">Course Content</h3>
        </div>

        <div className="flex-1 overflow-y-auto">
          {course.sections?.map((section) => (
            <div key={section.id} className="border-b border-zinc-800/50">
              <div className="p-4 bg-zinc-900/20 font-medium text-sm text-zinc-300">
                {section.title}
              </div>
              <div className="flex flex-col">
                {section.lessons.map((lesson) => {
                  const isDone = progress.some(
                    (p) => p.lessonId === lesson.id && p.isCompleted,
                  );
                  const isActive = lesson.id === currentLesson.id;
                  return (
                    <div
                      key={lesson.id}
                      onClick={() => setCurrentLesson(lesson)}
                      className={`flex items-start gap-3 p-4 cursor-pointer ${isActive ? "bg-zinc-900" : "hover:bg-zinc-900/50"}`}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleComplete(lesson.id);
                        }}
                      >
                        <CheckCircle
                          className={`w-5 h-5 ${isDone ? "text-green-500 fill-green-500/20" : "text-zinc-600"}`}
                        />
                      </button>
                      <div>
                        <p
                          className={`text-sm ${isActive ? "text-zinc-100 font-medium" : "text-zinc-400"}`}
                        >
                          {lesson.title}
                        </p>
                        <div className="flex items-center gap-1 mt-1 text-xs text-zinc-600">
                          <Play className="w-3 h-3" /> Video
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, Play } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/client";
import { QnAPanel } from "../components/QnAPanel";
import { useUser } from "../context/UserContext";
import { toEmbedUrl } from "../lib/media";
import type { Course, Question } from "../types";

function progressKey(enrollmentId: string) {
  return `lumina_progress_${enrollmentId}`;
}

function readCompleted(enrollmentId: string) {
  try {
    const raw = localStorage.getItem(progressKey(enrollmentId));
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function CoursePlayerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { ready, getEnrollment, isEnrolled } = useUser();
  const [course, setCourse] = useState<Course | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "qa">("overview");
  const [completed, setCompleted] = useState<string[]>([]);

  const enrollment = id ? getEnrollment(id) : undefined;

  useEffect(() => {
    if (!id) return;
    api
      .get(`/courses/${id}`)
      .then((res) => {
        const data: Course = res.data;
        setCourse(data);
        setQuestions(data.questions ?? []);
        const first = data.sections?.[0]?.lessons?.[0];
        if (first) setActiveLessonId(first.id);
      })
      .catch((err) => console.error(err));
  }, [id]);

  useEffect(() => {
    if (ready && id && !isEnrolled(id)) {
      navigate(`/course/${id}`, { replace: true });
    }
  }, [ready, id, isEnrolled, navigate]);

  useEffect(() => {
    if (enrollment) setCompleted(readCompleted(enrollment.id));
  }, [enrollment]);

  const lessons = useMemo(
    () => course?.sections?.flatMap((section) => section.lessons) ?? [],
    [course],
  );
  const currentLesson = lessons.find((lesson) => lesson.id === activeLessonId);
  const embedUrl = toEmbedUrl(currentLesson?.video?.youtubeId);
  const progressPercent =
    lessons.length === 0
      ? 0
      : Math.round((completed.length / lessons.length) * 100);

  const toggleComplete = async (lessonId: string) => {
    if (!enrollment) return;
    const isCompleted = !completed.includes(lessonId);
    const next = isCompleted
      ? [...completed, lessonId]
      : completed.filter((id) => id !== lessonId);
    setCompleted(next);
    localStorage.setItem(progressKey(enrollment.id), JSON.stringify(next));
    try {
      await api.post("/enrollments/progress", {
        enrollmentId: enrollment.id,
        lessonId,
        isCompleted,
        watchTimeSeconds: 0,
      });
    } catch (err) {
      console.error(err);
    }
  };

  if (!ready || !course || !currentLesson) {
    return (
      <div className="p-12 text-center text-zinc-500 animate-pulse">
        Loading player...
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col lg:flex-row h-[calc(100vh-64px)] overflow-hidden bg-zinc-950"
    >
      <div className="flex-1 flex flex-col h-full overflow-y-auto custom-scrollbar">
        <div className="w-full bg-black aspect-video relative">
          {embedUrl ? (
            <iframe
              src={`${embedUrl}${embedUrl.includes("?") ? "&" : "?"}autoplay=1&rel=0&modestbranding=1`}
              title={currentLesson.title}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-zinc-500">
              No video available for this lesson
            </div>
          )}
        </div>

        <div className="p-8 max-w-5xl mx-auto w-full">
          <h2 className="text-2xl font-bold text-zinc-100 mb-6">
            {currentLesson.title}
          </h2>

          <div className="flex border-b border-zinc-800 gap-8 mb-8">
            {(["overview", "qa"] as const).map((tab) => (
              <button
                key={tab}
                className={`pb-4 font-medium transition-colors relative ${
                  activeTab === tab
                    ? "text-zinc-100"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === "overview" ? "Overview" : "Q&A"}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-100" />
                )}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-zinc-400 space-y-4"
              >
                <p>
                  In this lesson, we cover {currentLesson.title.toLowerCase()}.
                  Make sure to follow along with the provided materials and
                  pause the video when taking notes.
                </p>
                <div className="bg-zinc-900/50 p-6 rounded-xl border border-zinc-800/50">
                  <h4 className="font-semibold text-zinc-300 mb-2">
                    Instructor Notes
                  </h4>
                  <p className="text-sm">
                    Taught by {course.instructor?.fullName ?? "your instructor"}
                    . Revisit this lesson anytime from the course content
                    sidebar.
                  </p>
                </div>
              </motion.div>
            )}
            {activeTab === "qa" && (
              <motion.div
                key="qa"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <QnAPanel
                  courseId={course.id}
                  questions={questions}
                  onPosted={(question: Question) =>
                    setQuestions((prev) => [question, ...prev])
                  }
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="w-full lg:w-96 border-l border-zinc-800 bg-zinc-950 flex flex-col h-full">
        <div className="p-6 border-b border-zinc-800 bg-zinc-900/30">
          <h3 className="font-semibold text-zinc-100 mb-2">Course Content</h3>
          <div className="flex items-center gap-4 text-xs font-medium">
            <div className="flex-1 bg-zinc-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-zinc-100 h-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-zinc-400">{progressPercent}% complete</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {(course.sections ?? []).map((section) => (
            <div key={section.id} className="border-b border-zinc-800/50">
              <div className="p-4 bg-zinc-900/20 font-medium text-sm text-zinc-300">
                {section.title}
              </div>
              <div className="flex flex-col">
                {section.lessons.map((lesson) => {
                  const isCompleted = completed.includes(lesson.id);
                  const isActive = lesson.id === currentLesson.id;
                  return (
                    <div
                      key={lesson.id}
                      className={`group flex items-start gap-3 p-4 cursor-pointer transition-colors ${
                        isActive ? "bg-zinc-900" : "hover:bg-zinc-900/50"
                      }`}
                      onClick={() => setActiveLessonId(lesson.id)}
                    >
                      <button
                        className="mt-0.5 text-zinc-600 hover:text-zinc-300 focus:outline-none"
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleComplete(lesson.id);
                        }}
                      >
                        <CheckCircle
                          className={`w-5 h-5 transition-colors ${
                            isCompleted
                              ? "text-green-500 fill-green-500/20"
                              : ""
                          }`}
                        />
                      </button>
                      <div className="flex-1">
                        <p
                          className={`text-sm ${
                            isActive
                              ? "text-zinc-100 font-medium"
                              : "text-zinc-400 group-hover:text-zinc-300"
                          }`}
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
    </motion.div>
  );
}

import { AnimatePresence, motion } from "framer-motion";
import { User } from "lucide-react";
import React, { useEffect, useState } from "react";
import api from "../services/api";
import { type Question } from "../types";

export const QnAPanel: React.FC<{
  courseId: string;
  questions?: Question[];
  onPosted?: (question: Question) => void;
}> = ({ courseId, questions: controlledQuestions, onPosted }) => {
  const [localQuestions, setLocalQuestions] = useState<Question[]>([]);
  const [isAsking, setIsAsking] = useState(false);
  const [qTitle, setQTitle] = useState("");
  const [qBody, setQBody] = useState("");

  const questions = controlledQuestions ?? localQuestions;

  const fetchQuestions = async () => {
    const res = await api.get(`/community/courses/${courseId}/questions`);
    setLocalQuestions(res.data);
  };

  useEffect(() => {
    if (!controlledQuestions) {
      fetchQuestions();
    }
  }, [courseId, controlledQuestions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qTitle.trim() || !qBody.trim()) return;

    const res = await api.post("/community/questions", {
      courseId,
      title: qTitle,
      body: qBody,
    });

    const postedQuestion = res.data as Question;
    setQTitle("");
    setQBody("");
    setIsAsking(false);

    if (onPosted) {
      onPosted(postedQuestion);
    } else {
      setLocalQuestions((prev) => [postedQuestion, ...prev]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg text-zinc-200">
          All questions in this course
        </h3>
        <button
          onClick={() => setIsAsking(!isAsking)}
          className="text-sm bg-zinc-800 hover:bg-zinc-700 text-zinc-100 px-4 py-2 rounded-lg transition-colors"
        >
          {isAsking ? "Cancel" : "Ask a new question"}
        </button>
      </div>

      <AnimatePresence>
        {isAsking && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
            onSubmit={handleSubmit}
          >
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 mb-6 space-y-4">
              <input
                type="text"
                placeholder="Question title"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-zinc-500 transition-colors"
                value={qTitle}
                onChange={(e) => setQTitle(e.target.value)}
              />
              <textarea
                placeholder="Describe your issue or question in detail..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-zinc-500 transition-colors min-h-[100px] resize-none"
                value={qBody}
                onChange={(e) => setQBody(e.target.value)}
              />
              <button
                type="submit"
                disabled={!qTitle.trim() || !qBody.trim()}
                className="bg-zinc-100 text-zinc-950 font-medium px-6 py-2 rounded-lg text-sm disabled:opacity-50 hover:bg-white transition-colors"
              >
                Post Question
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {questions.length === 0 ? (
          <p className="text-zinc-500 text-sm py-8 text-center bg-zinc-900/30 rounded-xl border border-zinc-800/50">
            No questions asked yet. Be the first!
          </p>
        ) : (
          questions.map((q) => (
            <div
              key={q.id}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-5"
            >
              <div className="flex gap-4">
                <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-zinc-500" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-zinc-200">{q.title}</h4>
                  <p className="text-sm text-zinc-400 mt-1 mb-3">{q.body}</p>
                  <div className="flex items-center gap-4 text-xs text-zinc-500 mb-4">
                    <span>{q.student?.fullName}</span>
                    <span>•</span>
                    <span>{new Date(q.createdAt).toLocaleDateString()}</span>
                  </div>

                  {q.answers && q.answers.length > 0 && (
                    <div className="mt-4 pl-4 border-l-2 border-zinc-800 space-y-4">
                      {q.answers.map((a) => (
                        <div
                          key={a.id}
                          className="bg-zinc-950/50 p-4 rounded-lg border border-zinc-800/50"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span
                              className={`text-xs font-semibold ${a.user?.role === "INSTRUCTOR" ? "text-indigo-400" : "text-zinc-300"}`}
                            >
                              {a.user?.fullName}{" "}
                              {a.user?.role === "INSTRUCTOR" && "(Instructor)"}
                            </span>
                          </div>
                          <p className="text-sm text-zinc-300">{a.body}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Save,
  MessageSquare,
  BookOpen,
  Settings,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export const InstructorCourseDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [course, setCourse] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"edit" | "curriculum" | "qa">(
    "edit",
  );
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: 0,
  });

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await api.get(`/courses/${id}`);
        setCourse(res.data);
        setFormData({
          title: res.data.title,
          description: res.data.description,
          price: res.data.price,
        });
      } catch (err) {
        console.error(err);
      }
    };
    fetchCourse();
  }, [id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.put(`/courses/${id}`, formData, {
        headers: { "x-user-id": user?.id },
      });
      alert("Course updated successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to update course");
    } finally {
      setIsSaving(false);
    }
  };

  if (!course) return <div className="text-white p-6">Loading...</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto px-6 pt-8 pb-24 text-zinc-100"
    >
      <button
        onClick={() => navigate("/dashboard")}
        className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      <div className="flex justify-between items-end mb-8 border-b border-zinc-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">{course.title}</h1>
          <p className="text-zinc-400">Course Management Workspace</p>
        </div>
        <div className="flex gap-4 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
          <button
            onClick={() => setActiveTab("edit")}
            className={`px-4 py-2 rounded flex items-center gap-2 text-sm font-medium transition-colors ${activeTab === "edit" ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-white"}`}
          >
            <Settings className="w-4 h-4" /> Basics
          </button>
          <button
            onClick={() => setActiveTab("curriculum")}
            className={`px-4 py-2 rounded flex items-center gap-2 text-sm font-medium transition-colors ${activeTab === "curriculum" ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-white"}`}
          >
            <BookOpen className="w-4 h-4" /> Curriculum
          </button>
          <button
            onClick={() => setActiveTab("qa")}
            className={`px-4 py-2 rounded flex items-center gap-2 text-sm font-medium transition-colors ${activeTab === "qa" ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-white"}`}
          >
            <MessageSquare className="w-4 h-4" /> Q&A
          </button>
        </div>
      </div>

      {/* EDIT BASICS TAB */}
      {activeTab === "edit" && (
        <form
          onSubmit={handleSave}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-6"
        >
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Course Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 outline-none focus:border-zinc-500 transition-colors"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Description
            </label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 outline-none focus:border-zinc-500 transition-colors"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Price (Credits)
            </label>
            <input
              type="number"
              value={formData.price}
              onChange={(e) =>
                setFormData({ ...formData, price: Number(e.target.value) })
              }
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 outline-none focus:border-zinc-500 transition-colors"
              min="0"
              required
            />
          </div>

          <div className="pt-4 border-t border-zinc-800 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Save className="w-4 h-4" />{" "}
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}

      {/* CURRICULUM TAB PLACEHOLDER */}
      {activeTab === "curriculum" && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center">
          <BookOpen className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
          <h3 className="text-xl font-bold mb-2">Curriculum Editor</h3>
          <p className="text-zinc-500">
            Drag and drop sections and lessons here. (Coming soon)
          </p>
        </div>
      )}

      {/* Q&A TAB PLACEHOLDER */}
      {activeTab === "qa" && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center">
          <MessageSquare className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
          <h3 className="text-xl font-bold mb-2">Student Questions</h3>
          <p className="text-zinc-500">No unanswered questions yet.</p>
        </div>
      )}
    </motion.div>
  );
};

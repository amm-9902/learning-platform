import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Plus, Trash2, ArrowLeft } from "lucide-react";
import api from "../services/api";

export const EditCoursePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [isLoading, setIsLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [lessons, setLessons] = useState<any[]>([]);

  useEffect(() => {
    api.get(`/courses/${id}`).then((res) => {
      const course = res.data;
      setTitle(course.title);
      setDescription(course.description);
      setPrice(course.price.toString());
      setThumbnailUrl(course.thumbnailUrl);
      
      // Extract lessons from the first section and rebuild YouTube URLs
      const existingLessons = course.sections?.[0]?.lessons?.map((l: any) => ({
        id: l.id,
        title: l.title,
        youtubeUrl: `https://youtube.com/watch?v=${l.video.youtubeId}`
      })) || [];
      
      setLessons(existingLessons);
      setIsLoading(false);
    }).catch(() => {
      alert("Failed to load course");
      navigate("/instructor");
    });
  }, [id, navigate]);

  const handleLessonChange = (index: number, field: string, value: string) => {
    const updatedLessons = [...lessons];
    updatedLessons[index] = { ...updatedLessons[index], [field]: value };
    setLessons(updatedLessons);
  };

  const handleAddLesson = () => {
    setLessons([...lessons, { title: "", youtubeUrl: "" }]);
  };

  const handleRemoveLesson = (index: number) => {
    setLessons(lessons.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put(`/courses/${id}`, {
        title,
        description,
        thumbnailUrl,
        price: parseFloat(price),
        lessons,
      });
      navigate("/instructor");
    } catch (err) {
      alert("Failed to update course");
    }
  };

  if (isLoading) return <div className="text-center p-12 text-zinc-500">Loading course details...</div>;

  return (
    <div className="max-w-4xl mx-auto px-6 pt-12 pb-24">
      <button onClick={() => navigate("/instructor")} className="flex items-center gap-2 text-zinc-400 hover:text-zinc-100 mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      <h1 className="text-3xl font-bold text-zinc-100 mb-8">Edit Course</h1>

      <form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 space-y-8">
        <div>
          <h2 className="text-xl font-bold mb-4">Course Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4 md:col-span-2">
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1">Course Title</label>
                <input required type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 outline-none focus:border-zinc-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1">Course Description</label>
                <textarea required value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 outline-none focus:border-zinc-500 min-h-[100px]" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">Price (Credits)</label>
              <input required type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 outline-none focus:border-zinc-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">Thumbnail URL</label>
              <input required type="url" value={thumbnailUrl} onChange={(e) => setThumbnailUrl(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 outline-none focus:border-zinc-500" />
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-800 pt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Curriculum (Videos)</h2>
            <button type="button" onClick={handleAddLesson} className="flex items-center gap-2 text-sm bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-4 py-2 rounded-lg transition-colors">
              <Plus className="w-4 h-4" /> Add Video
            </button>
          </div>
          
          <div className="space-y-4">
            {lessons.map((lesson, index) => (
              <div key={index} className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 relative">
                <button type="button" onClick={() => handleRemoveLesson(index)} className="absolute top-4 right-4 text-zinc-500 hover:text-red-400 transition-colors">
                  <Trash2 className="w-5 h-5" />
                </button>
                <h3 className="font-semibold text-zinc-300 mb-4">Video {index + 1}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-500 mb-1">Video Title</label>
                    <input required type="text" value={lesson.title} onChange={(e) => handleLessonChange(index, "title", e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-sm text-zinc-100 outline-none focus:border-zinc-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-500 mb-1">YouTube URL</label>
                    <input required type="url" value={lesson.youtubeUrl} onChange={(e) => handleLessonChange(index, "youtubeUrl", e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-sm text-zinc-100 outline-none focus:border-zinc-500" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button type="submit" className="w-full bg-indigo-500 text-white font-bold px-8 py-4 rounded-xl hover:bg-indigo-400 transition-colors text-lg">
          Save Changes
        </button>
      </form>
    </div>
  );
};
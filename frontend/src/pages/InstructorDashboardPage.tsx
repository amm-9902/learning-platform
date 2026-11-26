import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";

const InstructorDashboardPage = () => {
  const { user, updateUserCredits } = useAuth();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  if (user && user.role !== "INSTRUCTOR") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-white bg-zinc-950">
        <h1 className="text-6xl font-bold mb-4">404</h1>
        <p className="text-xl text-zinc-400 mb-6">Page not found.</p>
        <Link to="/" className="text-blue-500 hover:underline">
          Return to Home
        </Link>
      </div>
    );
  }

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get("/instructor/dashboard", {
          headers: {
            "x-user-id": user?.id,
          },
        });
        setDashboardData(res.data);
      } catch (err: any) {
        setError(err.response?.data?.error || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchDashboard();
    }
  }, [user?.id]);

  const handleWithdraw = async () => {
    try {
      const res = await api.post(
        "/instructor/withdraw",
        {},
        {
          headers: {
            "x-user-id": user?.id,
          },
        },
      );

      // Update local dashboard state
      setDashboardData((prev: any) => ({ ...prev, availableCredits: 0 }));

      // UPDATE GLOBAL CONTEXT SO NAVBAR RESETS TO 0
      updateUserCredits(0);

      // USE THE `res` HERE:
      // Show the dynamic message from the backend (e.g., "Successfully collected 300 credits!")
      alert(res.data.message || "Withdrawal successful!");
    } catch (err: any) {
      alert(err.response?.data?.error || "Withdrawal failed");
    }
  };

  if (loading)
    return <div className="p-6 text-white">Loading dashboard...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;

  // The backend returns popularCourses, not courses
  const courses = dashboardData?.popularCourses || [];

  return (
    <div className="p-6 max-w-5xl mx-auto text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Instructor Dashboard</h1>
        {/* Create Course Button */}
        <button
          onClick={() => navigate("/instructor/create-course")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium transition-colors"
        >
          + Create Course
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Card 1: Total Balance (Dark Mode styling) */}
        <div className="p-6 border border-zinc-800 rounded-lg shadow-sm bg-zinc-900">
          <h2 className="text-xl font-semibold mb-2 text-zinc-200">
            Total Balance
          </h2>
          <p className="text-4xl text-green-500 font-bold mb-4">
            ${dashboardData?.availableCredits || 0}
          </p>
          <button
            onClick={handleWithdraw}
            disabled={
              !dashboardData?.availableCredits ||
              dashboardData?.availableCredits <= 0
            }
            className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded disabled:bg-zinc-900 disabled:text-zinc-600 disabled:opacity-50 transition-colors border border-zinc-700 disabled:border-zinc-800"
          >
            Withdraw Funds
          </button>
        </div>

        {/* Card 2: Total Enrollments (Dark Mode styling) */}
        <div className="p-6 border border-zinc-800 rounded-lg shadow-sm bg-zinc-900">
          <h2 className="text-xl font-semibold mb-2 text-zinc-200">
            Total Enrollments
          </h2>
          <p className="text-4xl text-blue-500 font-bold">
            {dashboardData?.totalStudents || 0}
          </p>
        </div>
      </div>

      <h2 className="text-2xl font-bold mb-4">Your Courses</h2>
      <div className="grid gap-4">
        {courses.map((course: any) => (
          <div
            key={course.id}
            className="p-4 border border-zinc-800 rounded bg-zinc-900 shadow-sm flex justify-between items-center hover:bg-zinc-800/50 transition-colors cursor-pointer"
            onClick={() => navigate(`/i-course-detail/${course.id}`)}
          >
            <div>
              <h3 className="text-lg font-semibold text-zinc-100">
                {course.title}
              </h3>
              <p className="text-zinc-400">Price: ${course.price}</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-blue-400">
                {course.enrollments} enrollments
              </p>
              <p className="text-sm text-green-500">
                ${course.revenue} revenue
              </p>
            </div>
          </div>
        ))}
        {courses.length === 0 && (
          <p className="text-zinc-400">You haven't created any courses yet.</p>
        )}
      </div>
    </div>
  );
};

export default InstructorDashboardPage;

import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { UserProvider } from "./context/UserContext";
import { AuthPage } from "./pages/AuthPage";
import { CourseDetailPage } from "./pages/CourseDetailPage";
import { HomePage } from "./pages/HomePage";
import { PlayerPage } from "./pages/PlayerPage";
import { ProfilePage } from "./pages/ProfilePage";
import { EditCoursePage } from "./pages/EditCoursePage";
import InstructorDashboardPage from "./pages/InstructorDashboardPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { InstructorCourseDetail } from "./pages/InstructorCourseDetail";
import { MyLearningPage } from "./pages/MyLearningPage";

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { token } = useAuth();

  if (!token) return <Navigate to="/auth" replace />;
  else return <>{children}</>;
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <UserProvider>
          <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-zinc-800 flex flex-col">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/auth" element={<AuthPage />} />
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <HomePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/course/:id"
                  element={
                    <ProtectedRoute>
                      <CourseDetailPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/learn/:courseId"
                  element={
                    <ProtectedRoute>
                      <PlayerPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/instructor"
                  element={
                    // <ProtectedRoute>
                    <InstructorDashboardPage />
                    // </ProtectedRoute>
                  }
                />
                <Route
                  path="/instructor/course/:id/edit"
                  element={
                    <ProtectedRoute>
                      <EditCoursePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/learning"
                  element={
                    <ProtectedRoute>
                      <MyLearningPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/forgot-password"
                  element={<ForgotPasswordPage />}
                />
                <Route
                  path="/i-course-detail/:id"
                  element={<InstructorCourseDetail />}
                />
              </Routes>
            </main>
          </div>
        </UserProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

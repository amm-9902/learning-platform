import { motion } from "framer-motion";
import { Play } from "lucide-react";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"STUDENT" | "INSTRUCTOR">("STUDENT");
  const [error, setError] = useState("");

  // Removed `token` from here since the context handles state and localStorage natively
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    let success = false;

    if (isLogin) {
      success = await login(email, password);
    } else {
      success = await register(email, password, fullName, role);
    }

    // Since AuthContext already handles localStorage, we just check if it succeeded
    if (success) {
      navigate("/");
    } else {
      setError(
        isLogin ? "Invalid credentials" : "User already exists with this email",
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md p-8 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl"
      >
        <div className="flex justify-center mb-8">
          <div className="w-12 h-12 bg-zinc-100 rounded-xl flex items-center justify-center">
            <Play className="w-6 h-6 text-zinc-950 ml-1" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-center mb-8">
          {isLogin ? "Welcome back to Lumina" : "Create your account"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 outline-none focus:border-zinc-500"
                placeholder="John Doe"
                required
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 outline-none focus:border-zinc-500"
              placeholder="you@example.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 outline-none focus:border-zinc-500"
              placeholder="••••••••"
              required
            />
          </div>

          {!isLogin && (
            <div className="pt-2">
              <label className="block text-sm font-medium text-zinc-400 mb-2">
                I want to...
              </label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setRole("STUDENT")}
                  className={`flex-1 p-3 border rounded-lg cursor-pointer flex items-center justify-center gap-2 transition-colors ${role === "STUDENT" ? "border-zinc-400 bg-zinc-800 text-zinc-100" : "border-zinc-800 text-zinc-500"}`}
                >
                  Learn
                </button>
                <button
                  type="button"
                  onClick={() => setRole("INSTRUCTOR")}
                  className={`flex-1 p-3 border rounded-lg cursor-pointer flex items-center justify-center gap-2 transition-colors ${role === "INSTRUCTOR" ? "border-zinc-400 bg-zinc-800 text-zinc-100" : "border-zinc-800 text-zinc-500"}`}
                >
                  Teach
                </button>
              </div>
            </div>
          )}

          {error && <p className="text-red-400 text-sm text-center">{error}</p>}

          <button
            type="submit"
            className="w-full bg-zinc-100 text-zinc-950 font-bold py-3 rounded-lg hover:bg-white transition-colors mt-4"
          >
            {isLogin ? "Sign In" : "Create Account"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-zinc-500">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
            className="text-zinc-300 hover:text-white font-medium"
          >
            {isLogin ? "Sign up" : "Sign in"}
          </button>
        </div>

        <Link className="cursor-pointer" to={"/forgot-password"}>
          <p className="text-sm underline  mt-6 text-zinc-600 text-center">
            Forgot password
          </p>
        </Link>
      </motion.div>
    </div>
  );
};

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await api.post("/auth/forgot-password", { email, newPassword });
      setMessage("Password reset successful! Redirecting to login...");
      setTimeout(() => navigate("/auth"), 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to reset password");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 p-4">
      <div className="w-full max-w-md p-8 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl">
        <h2 className="text-2xl font-bold text-center mb-6">Reset Password</h2>
        <p className="text-red-400 text-sm text-center mb-6">
          Warning: Unverified reset enabled for local testing only.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 outline-none focus:border-zinc-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 outline-none focus:border-zinc-500"
              required
            />
          </div>

          {error && <p className="text-red-400 text-sm text-center">{error}</p>}
          {message && (
            <p className="text-emerald-400 text-sm text-center">{message}</p>
          )}

          <button
            type="submit"
            className="w-full bg-zinc-100 text-zinc-950 font-bold py-3 rounded-lg hover:bg-white transition-colors mt-2"
          >
            Reset Password
          </button>
        </form>
      </div>
    </div>
  );
};

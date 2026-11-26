import { User as UserIcon } from "lucide-react";
import React from "react";
import { useAuth } from "../context/AuthContext";
// 1. Fix the import path to match your custom axios instance
import { useNavigate } from "react-router-dom";
import api from "../api/client";

export const ProfilePage: React.FC = () => {
  const { user, updateUserCredits } = useAuth();
  const navigate = useNavigate();

  const handleBuyCredits = async (amount: number) => {
    try {
      const res = await api.post(`/users/${user?.id}/credits`, { amount });

      // 2. This updates the global context and UI instantly
      updateUserCredits(res.data.credits);
      alert(`Successfully added ${amount} credits!`);
    } catch {
      alert("Failed to purchase credits");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/auth");
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-6 pt-12 pb-24">
      <div className="flex items-center gap-6 mb-12">
        <div className="w-24 h-24 bg-zinc-800 border border-zinc-700 rounded-full flex items-center justify-center">
          <UserIcon className="w-10 h-10 text-zinc-500" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-zinc-100">{user.fullName}</h1>
          <p className="text-zinc-400 capitalize">
            {user.role.toLowerCase()} Account • {user.email}
          </p>
          <div className="mt-3 inline-flex items-center gap-2 bg-emerald-950/30 border border-emerald-900/50 text-emerald-400 px-4 py-1.5 rounded-full font-bold">
            Current Balance: {user.credits} Credits
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="ml-auto px-4 py-2 rounded-lg bg-red-500 hover:bg-red-400 cursor-pointer transition-all duration-200"
        >
          <p className="text-white font-bold text-sm">Logout</p>
        </button>
      </div>

      <h2 className="text-2xl font-bold mb-6">Buy Credits</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { amount: 50, price: 5 },
          { amount: 150, price: 12, popular: true },
          { amount: 500, price: 35 },
        ].map((pkg, i) => (
          <div
            key={i}
            className={`relative bg-zinc-900 border rounded-2xl p-6 flex flex-col items-center ${pkg.popular ? "border-indigo-500" : "border-zinc-800"}`}
          >
            <div className="text-4xl font-bold text-zinc-100 mb-2">
              {pkg.amount}
            </div>
            <div className="text-zinc-400 text-sm mb-6">Credits</div>
            <div className="text-2xl text-zinc-300 font-medium mb-6">
              ${pkg.price}.00
            </div>
            <button
              onClick={() => handleBuyCredits(pkg.amount)}
              className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg font-bold transition-colors"
            >
              Purchase
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

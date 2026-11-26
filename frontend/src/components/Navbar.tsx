import { Coins, Play, Search, User } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useUser } from "../context/UserContext";

export function Navbar() {
  const { credits, user } = useUser();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");

  const onSearch = (event: FormEvent) => {
    event.preventDefault();
    const next = query.trim();
    navigate(next ? `/?q=${encodeURIComponent(next)}` : "/");
  };

  return (
    <header className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="text-xl font-bold tracking-tight flex items-center gap-2 hover:text-zinc-300 transition-colors"
          >
            <div className="w-8 h-8 bg-zinc-100 rounded flex items-center justify-center">
              <Play className="w-4 h-4 text-zinc-950 ml-1" />
            </div>
            Lumina
          </Link>
          <form
            onSubmit={onSearch}
            className="hidden md:flex items-center bg-zinc-900 border border-zinc-800 rounded-full px-4 py-2 w-80 focus-within:border-zinc-500 transition-colors"
          >
            <Search className="w-4 h-4 text-zinc-400 mr-2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for anything..."
              className="bg-transparent border-none outline-none text-sm w-full placeholder:text-zinc-500"
            />
          </form>
        </div>
        <div className="flex items-center gap-6 text-sm font-medium text-zinc-300">
          <Link
            to="/profile"
            className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-full hover:border-zinc-600 transition-colors"
          >
            <Coins className="w-4 h-4 text-zinc-400" />
            <span>{credits} Credits</span>
          </Link>
          <Link to="/learning" className="hover:text-white transition-colors">
            My Learning
          </Link>
          {user?.role === "INSTRUCTOR" && (
            <Link
              to="/instructor"
              className="hover:text-white transition-colors"
            >
              My Courses
            </Link>
          )}
          <Link to="/profile">
            <button
              className="w-8 h-8 bg-zinc-800 rounded-full flex items-center justify-center border border-zinc-700"
              title={user?.fullName ?? "Account"}
            >
              <User className="w-4 h-4" />
            </button>
          </Link>
        </div>
      </div>
    </header>
  );
}

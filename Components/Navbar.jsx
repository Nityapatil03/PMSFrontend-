import React from "react";
import { Bell, Search, LogOut, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ title = "Dashboard" }) {
  const { user, logout } = useAuth();

  const userInitial = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-ink/10 bg-white sticky top-0 z-10">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative hidden md:block">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search patients, records..."
            className="pl-9 pr-4 py-1.5 text-sm rounded-lg bg-stone/50 border border-ink/10 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-ink placeholder:text-gray-400 transition-all w-60"
          />
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative p-2 text-gray-500 hover:text-ink hover:bg-stone/50 rounded-lg transition-colors"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-teal-500 rounded-full" />
        </button>

        <div className="h-6 w-px bg-ink/10" />

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700 font-semibold text-sm">
            {userInitial || <User className="w-4 h-4" />}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-sm font-semibold text-ink leading-tight">
              {user?.name || "Guest User"}
            </p>
            <p className="text-xs text-teal-600 font-medium capitalize">
              {user?.role || "Staff"}
            </p>
          </div>
        </div>

        {logout && (
          <button
            onClick={logout}
            type="button"
            title="Log out"
            aria-label="Log out"
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline font-medium">Logout</span>
          </button>
        )}
      </div>
    </header>
  );
}
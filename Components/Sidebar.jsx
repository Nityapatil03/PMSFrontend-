import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Calendar,
  Stethoscope,
  Settings,
  Activity,
} from "lucide-react";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/patients", label: "Patients", icon: Users },
  { to: "/appointments", label: "Appointments", icon: Calendar },
  { to: "/doctors", label: "Doctors", icon: Stethoscope },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-100 flex items-center space-x-3">
        <div className="p-2 bg-teal-50 text-teal-600 rounded-lg">
          <Activity className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-ink leading-tight">PMS</h2>
          <p className="text-xs text-gray-500">Patient Management</p>
        </div>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-teal-500 text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-100 hover:text-ink"
                }`
              }
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </nav>
      <div className="p-4 border-t border-gray-100 text-xs text-gray-400 text-center">
        v1.0.0 &bull; Healthcare Portal
      </div>
    </aside>
  );
}

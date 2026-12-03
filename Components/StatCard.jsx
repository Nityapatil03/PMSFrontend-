import React from "react";

const ACCENTS = {
  teal: "bg-teal-50 text-teal-600",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
  slate: "bg-slate-100 text-slate-600",
  blue: "bg-blue-50 text-blue-600",
  emerald: "bg-emerald-50 text-emerald-600",
};

export default function StatCard({ label, value, icon: Icon, accent = "teal" }) {
  const accentClass = ACCENTS[accent] || ACCENTS.teal;

  return (
    <div className="bg-white border border-ink/10 rounded-xl p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
      <div className={`w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0 ${accentClass}`}>
        {Icon && <Icon className="w-5 h-5" />}
      </div>
      <div>
        <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">
          {label}
        </div>
        <div className="font-display text-2xl font-bold text-ink mt-0.5">
          {value ?? 0}
        </div>
      </div>
    </div>  
  );
}

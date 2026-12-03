import React, { useEffect, useState } from "react";
import {
  User,
  Shield,
  Building2,
  Bell,
  Server,
  CheckCircle2,
  LogOut,
  RefreshCw,
} from "lucide-react";
import Layout from "../Components/Layout";
import api from "../Services/api";
import { useAuth } from "../context/AuthContext";

const DEFAULT_PREFS = {
  clinicName: "MediTrack Healthcare",
  clinicPhone: "+1-555-0100",
  defaultSlotMinutes: "30",
  workingHoursStart: "09:00",
  workingHoursEnd: "17:00",
  appointmentReminders: true,
  soundAlerts: false,
};

export default function Settings() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(user || null);
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem("pms_settings");
      return saved ? { ...DEFAULT_PREFS, ...JSON.parse(saved) } : DEFAULT_PREFS;
    } catch {
      return DEFAULT_PREFS;
    }
  });
  const [savedBanner, setSavedBanner] = useState(false);
  const [apiStatus, setApiStatus] = useState({ state: "checking", message: "Checking..." });

  const checkHealth = () => {
    setApiStatus({ state: "checking", message: "Checking..." });
    api
      .get("/health")
      .then((res) =>
        setApiStatus({
          state: "online",
          message: res.data?.message || "PMS API is Running",
        })
      )
      .catch(() =>
        setApiStatus({
          state: "offline",
          message: "Cannot reach backend server on port 5000",
        })
      );
  };

  useEffect(() => {
    api
      .get("/auth/me")
      .then((res) => {
        if (res.data?.user) setProfile(res.data.user);
      })
      .catch(() => {});
    checkHealth();
  }, []);

  const savePreferences = (e) => {
    e.preventDefault();
    localStorage.setItem("pms_settings", JSON.stringify(prefs));
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const resetPreferences = () => {
    setPrefs(DEFAULT_PREFS);
    localStorage.setItem("pms_settings", JSON.stringify(DEFAULT_PREFS));
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <Layout title="Settings">
      <div className="max-w-4xl space-y-6">
        {/* Account Profile */}
        <section className="bg-white border border-ink/10 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-teal-50 text-teal-600 rounded-lg">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">
                  Account Profile
                </h2>
                <p className="text-xs text-ink/50">
                  Signed-in staff account details
                </p>
              </div>
            </div>

            {logout && (
              <button
                type="button"
                onClick={logout}
                className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 border border-rose-200 text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div className="p-3.5 rounded-lg bg-stone/50 border border-ink/5">
              <div className="text-xs text-ink/50 mb-1">Full Name</div>
              <div className="font-medium text-ink">{profile?.name || "-"}</div>
            </div>

            <div className="p-3.5 rounded-lg bg-stone/50 border border-ink/5">
              <div className="text-xs text-ink/50 mb-1">Email Address</div>
              <div className="font-medium text-ink">{profile?.email || "-"}</div>
            </div>

            <div className="p-3.5 rounded-lg bg-stone/50 border border-ink/5">
              <div className="text-xs text-ink/50 mb-1">Role</div>
              <div className="inline-flex items-center gap-1.5 font-medium text-teal-700 capitalize">
                <Shield className="w-3.5 h-3.5" />
                <span>{profile?.role || "Staff"}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-stone/50 border border-ink/5">
              <div className="text-xs text-ink/50 mb-1">Member Since</div>
              <div className="font-medium text-ink">
                {profile?.createdAt
                  ? new Date(profile.createdAt).toLocaleDateString()
                  : "-"}
              </div>
            </div>
          </div>
        </section>

        {/* Clinic & Scheduling Preferences */}
        <form
          onSubmit={savePreferences}
          className="bg-white border border-ink/10 rounded-xl p-6 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-teal-50 text-teal-600 rounded-lg">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">
                  Clinic Preferences
                </h2>
                <p className="text-xs text-ink/50">
                  General portal and appointment defaults
                </p>
              </div>
            </div>

            {savedBanner && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Settings saved
              </span>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-ink/70 block mb-1">
                Clinic Name
              </label>
              <input
                type="text"
                value={prefs.clinicName}
                onChange={(e) =>
                  setPrefs({ ...prefs, clinicName: e.target.value })
                }
                className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-ink/70 block mb-1">
                Clinic Contact Number
              </label>
              <input
                type="text"
                value={prefs.clinicPhone}
                onChange={(e) =>
                  setPrefs({ ...prefs, clinicPhone: e.target.value })
                }
                className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-ink/70 block mb-1">
                Default Appointment Duration
              </label>
              <select
                value={prefs.defaultSlotMinutes}
                onChange={(e) =>
                  setPrefs({ ...prefs, defaultSlotMinutes: e.target.value })
                }
                className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">60 minutes</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-medium text-ink/70 block mb-1">
                  Opening Time
                </label>
                <input
                  type="time"
                  value={prefs.workingHoursStart}
                  onChange={(e) =>
                    setPrefs({ ...prefs, workingHoursStart: e.target.value })
                  }
                  className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-ink/70 block mb-1">
                  Closing Time
                </label>
                <input
                  type="time"
                  value={prefs.workingHoursEnd}
                  onChange={(e) =>
                    setPrefs({ ...prefs, workingHoursEnd: e.target.value })
                  }
                  className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-ink/10 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink/60 uppercase tracking-wider">
              <Bell className="w-3.5 h-3.5" />
              <span>Notifications</span>
            </div>

            <label className="flex items-center justify-between text-sm cursor-pointer">
              <span className="text-ink">
                Enable upcoming appointment reminders
              </span>
              <input
                type="checkbox"
                checked={prefs.appointmentReminders}
                onChange={(e) =>
                  setPrefs({
                    ...prefs,
                    appointmentReminders: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-teal-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between text-sm cursor-pointer">
              <span className="text-ink">Enable notification sound alerts</span>
              <input
                type="checkbox"
                checked={prefs.soundAlerts}
                onChange={(e) =>
                  setPrefs({ ...prefs, soundAlerts: e.target.checked })
                }
                className="w-4 h-4 accent-teal-600 rounded"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={resetPreferences}
              className="px-4 py-2 border border-ink/15 text-sm rounded-lg hover:bg-stone/50 font-medium text-ink/70"
            >
              Reset Defaults
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm rounded-lg font-medium shadow-sm transition-colors"
            >
              Save Preferences
            </button>
          </div>
        </form>

        {/* Backend API Status */}
        <section className="bg-white border border-ink/10 rounded-xl p-6 shadow-sm flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-stone rounded-lg text-ink/70">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-ink">
                System & API Connection
              </h3>
              <p className="text-xs text-ink/60 flex items-center gap-1.5 mt-0.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    apiStatus.state === "online"
                      ? "bg-emerald-500"
                      : apiStatus.state === "offline"
                      ? "bg-rose-500"
                      : "bg-amber-400"
                  }`}
                />
                <span>{apiStatus.message}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={checkHealth}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 border border-ink/15 rounded-lg hover:bg-stone transition-colors text-ink"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Test Connection</span>
          </button>
        </section>
      </div>
    </Layout>
  );
}


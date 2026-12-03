import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarClock, User, UserCheck, UserX } from "lucide-react";
import Layout from "../Components/Layout";
import StatCard from "../Components/StatCard";
import api from "../Services/api";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [todayAppts, setTodayAppts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);

    Promise.all([
      api.get("/patients/stats/summary"),
      api.get("/appointments").catch(() => null),
    ])
      .then(([s, a]) => {
        setStats(s.data);
        if (a) setTodayAppts(a.data.appointments || []);
      })
      .catch((err) => console.error("Dashboard load error:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Dashboard">
      {loading ? (
        <div className="text-ink/50 text-sm">Loading Dashboard.....</div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              label="Total patients"
              value={stats?.total ?? 0}
              icon={User}
              accent="teal"
            />
            <StatCard
              label="Active patients"
              value={stats?.active ?? 0}
              icon={UserCheck}
              accent="emerald"
            />
            <StatCard
              label="Discharged"
              value={stats?.discharged ?? 0}
              icon={UserX}
              accent="slate"
            />
            <StatCard
              label="Today's Appointments"
              value={todayAppts.length}
              icon={CalendarClock}
              accent="amber"
            />
          </div>

          <div className="bg-white border border-ink/10 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg">Today's Appointments</h2>
              <Link to="/appointments" className="text-sm text-teal-600 hover:underline">
                View All
              </Link>
            </div>
            {todayAppts.length === 0 ? (
              <p className="text-sm text-ink/50">No appointments scheduled for today.</p>
            ) : (
              <div className="divide-y divide-ink/10">
                {todayAppts.map((a) => (
                  <div key={a._id} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <div className="font-medium">
                        {a.patient?.firstName} {a.patient?.lastName}
                      </div>
                      <div className="text-ink/50">{a.reason}</div>
                    </div>
                    <div className="text-right">
                      <div>{a.time}</div>
                      <div className="text-ink/50">{a.doctor?.name}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}

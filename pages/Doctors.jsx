import React, { useEffect, useState, useCallback } from "react";
import {
  Stethoscope,
  Plus,
  Search,
  Pencil,
  Trash2,
  Phone,
  Mail,
  Clock,
  Building2,
  X,
} from "lucide-react";
import Layout from "../Components/Layout";
import api from "../Services/api";
import { useAuth } from "../context/AuthContext";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const emptyDoctor = {
  name: "",
  specialization: "",
  department: "",
  email: "",
  phone: "",
  AvailableDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  Availablefrom: "09:00",
  AvailableTo: "17:00",
  status: "Active",
};

const statusBadge = {
  Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  OnLeave: "bg-amber-50 text-amber-700 border-amber-200",
  Inactive: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function Doctors() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyDoctor);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const loadDoctors = useCallback(() => {
    setLoading(true);
    setError("");
    api
      .get("/doctors", { params: search ? { search } : {} })
      .then((res) => setDoctors(res.data.doctors || []))
      .catch((err) =>
        setError(err.response?.data?.message || "Failed to load doctors.")
      )
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(loadDoctors, 250);
    return () => clearTimeout(timer);
  }, [loadDoctors]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyDoctor);
    setFormError("");
    setShowModal(true);
  };

  const openEdit = (doc) => {
    setEditingId(doc._id);
    setForm({
      name: doc.name || "",
      specialization: doc.specialization || "",
      department: doc.department || "",
      email: doc.email || "",
      phone: doc.phone || "",
      AvailableDays: doc.AvailableDays?.length ? doc.AvailableDays : [],
      Availablefrom: doc.Availablefrom || "09:00",
      AvailableTo: doc.AvailableTo || "17:00",
      status: doc.status || "Active",
    });
    setFormError("");
    setShowModal(true);
  };

  const toggleDay = (day) => {
    setForm((prev) => {
      const exists = prev.AvailableDays.includes(day);
      return {
        ...prev,
        AvailableDays: exists
          ? prev.AvailableDays.filter((d) => d !== day)
          : [...prev.AvailableDays, day],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError("");

    try {
      if (editingId) {
        await api.put(`/doctors/${editingId}`, form);
      } else {
        await api.post("/doctors", form);
      }
      setShowModal(false);
      loadDoctors();
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Failed to save doctor record."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete Dr./record "${name}"?`)) return;
    setError("");
    try {
      await api.delete(`/doctors/${id}`);
      setDoctors((prev) => prev.filter((d) => d._id !== id));
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete doctor record."
      );
    }
  };

  return (
    <Layout title="Doctors">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name or specialization..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 text-sm rounded-lg border border-ink/15 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 w-64 md:w-80 text-ink"
            />
          </div>

          {isAdmin ? (
            <button
              type="button"
              onClick={openCreate}
              className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Doctor</span>
            </button>
          ) : (
            <span className="text-xs text-ink/50 bg-white border border-ink/10 rounded-lg px-3 py-2">
              Admin role required to add or edit doctors
            </span>
          )}
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg px-4 py-3">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white border border-ink/10 rounded-xl p-8 text-center text-sm text-ink/50">
            Loading doctors...
          </div>
        ) : doctors.length === 0 ? (
          <div className="bg-white border border-ink/10 rounded-xl p-12 text-center">
            <Stethoscope className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600 font-medium text-base mb-1">
              No doctors found
            </p>
            <p className="text-xs text-gray-400">
              {search
                ? "Try a different name or specialization"
                : isAdmin
                ? "Click '+ Add Doctor' to add a doctor profile"
                : "No doctors have been added yet"}
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {doctors.map((doc) => (
              <div
                key={doc._id}
                className="bg-white border border-ink/10 rounded-xl p-5 shadow-sm hover:border-teal-300 transition-colors flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center flex-shrink-0">
                        <Stethoscope className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-ink leading-tight">
                          {doc.name}
                        </h3>
                        <p className="text-xs text-teal-700 font-medium mt-0.5">
                          {doc.specialization}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                        statusBadge[doc.status] || statusBadge.Active
                      }`}
                    >
                      {doc.status || "Active"}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-ink/70">
                    {doc.department && (
                      <div className="flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                        <span>{doc.department}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                      <span>{doc.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                      <span className="truncate">{doc.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                      <span>
                        {doc.Availablefrom || "09:00"} –{" "}
                        {doc.AvailableTo || "17:00"}
                      </span>
                    </div>
                  </div>

                  {doc.AvailableDays?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {doc.AvailableDays.map((day) => (
                        <span
                          key={day}
                          className="px-2 py-0.5 text-[11px] bg-stone rounded text-ink/70 font-medium"
                        >
                          {day}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {isAdmin && (
                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-ink/10">
                    <button
                      type="button"
                      onClick={() => openEdit(doc)}
                      className="flex items-center gap-1 text-xs border border-ink/15 rounded-lg px-2.5 py-1.5 hover:bg-stone text-ink"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(doc._id, doc.name)}
                      className="flex items-center gap-1 text-xs border border-rose-200 text-rose-600 rounded-lg px-2.5 py-1.5 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-ink/10 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-ink">
                  {editingId ? "Edit Doctor" : "Add New Doctor"}
                </h3>
                <p className="text-xs text-ink/50">
                  Enter doctor profile and schedule availability.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 text-ink/40 hover:text-ink rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg px-3 py-2 mb-4">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-ink/70 block mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Dr. Alice Smith"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-ink/70 block mb-1">
                    Specialization *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Cardiology"
                    value={form.specialization}
                    onChange={(e) =>
                      setForm({ ...form, specialization: e.target.value })
                    }
                    className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-ink/70 block mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="doctor@example.com"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-ink/70 block mb-1">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+1-555-0100"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-ink/70 block mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    placeholder="Outpatient"
                    value={form.department}
                    onChange={(e) =>
                      setForm({ ...form, department: e.target.value })
                    }
                    className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-ink/70 block mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                    className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="Active">Active</option>
                    <option value="OnLeave">OnLeave</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-ink/70 block mb-1.5">
                  Available Days
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {DAYS.map((day) => {
                    const active = form.AvailableDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                          active
                            ? "bg-teal-600 text-white border-teal-600"
                            : "bg-white text-ink/70 border-ink/15 hover:bg-stone"
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-ink/70 block mb-1">
                    Available From
                  </label>
                  <input
                    type="time"
                    value={form.Availablefrom}
                    onChange={(e) =>
                      setForm({ ...form, Availablefrom: e.target.value })
                    }
                    className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-ink/70 block mb-1">
                    Available To
                  </label>
                  <input
                    type="time"
                    value={form.AvailableTo}
                    onChange={(e) =>
                      setForm({ ...form, AvailableTo: e.target.value })
                    }
                    className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-ink/15 text-sm rounded-lg hover:bg-stone/50 font-medium text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm rounded-lg font-medium shadow-sm transition-colors disabled:opacity-60"
                >
                  {submitting
                    ? "Saving..."
                    : editingId
                    ? "Update Doctor"
                    : "Create Doctor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}


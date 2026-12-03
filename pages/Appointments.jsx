import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  Clock,
  Pencil,
  Plus,
  Search,
  Stethoscope,
  Trash2,
  User,
  X,
  XCircle,
} from "lucide-react";
import Layout from "../Components/Layout";
import api from "../Services/api";

const STATUS_TABS = ["all", "Scheduled", "Completed", "Cancelled"];

const STATUS_META = {
  Scheduled: {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    Icon: AlertCircle,
  },
  Completed: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Icon: CheckCircle,
  },
  Cancelled: {
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    Icon: XCircle,
  },
};

const getEmptyForm = () => ({
  patient: "",
  doctor: "",
  date: new Date().toISOString().slice(0, 10),
  time: "10:00",
  status: "Scheduled",
  reason: "",
  notes: "",
});

const formatDate = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getPatientName = (patient) => {
  if (!patient) return "Patient";
  if (typeof patient === "string") return patient;
  return `${patient.firstName || ""} ${patient.lastName || ""}`.trim() || "Patient";
};

const getDoctorName = (doctor) => {
  if (!doctor) return "Doctor";
  if (typeof doctor === "string") return doctor;
  return doctor.name || "Doctor";
};

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(getEmptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [apptsRes, patientsRes, doctorsRes] = await Promise.all([
        api.get("/appointments"),
        api.get("/patients").catch(() => ({ data: { patients: [] } })),
        api.get("/doctors").catch(() => ({ data: { doctors: [] } })),
      ]);

      setAppointments(apptsRes.data.appointments || []);
      setPatients(patientsRes.data.patients || []);
      setDoctors(doctorsRes.data.doctors || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load appointments from server"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(getEmptyForm());
    setModalError("");
    setShowModal(true);
  };

  const openEditModal = (appt) => {
    setEditingId(appt._id);
    setForm({
      patient: appt.patient?._id || appt.patient || "",
      doctor: appt.doctor?._id || appt.doctor || "",
      date: appt.date ? new Date(appt.date).toISOString().slice(0, 10) : "",
      time: appt.time || "10:00",
      status: appt.status || "Scheduled",
      reason: appt.reason || "",
      notes: appt.notes || "",
    });
    setModalError("");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError("");

    try {
      if (editingId) {
        const { data } = await api.put(`/appointments/${editingId}`, form);
        setAppointments((prev) =>
          prev.map((item) => (item._id === editingId ? data.appointment : item))
        );
      } else {
        await api.post("/appointments", form);
        await fetchData();
      }
      setShowModal(false);
      setEditingId(null);
      setForm(getEmptyForm());
    } catch (err) {
      setModalError(
        err.response?.data?.message || "Failed to save appointment"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    setError("");
    try {
      await api.put(`/appointments/${id}`, { status: newStatus });
      setAppointments((prev) =>
        prev.map((a) => (a._id === id ? { ...a, status: newStatus } : a))
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this appointment?")) return;
    setError("");
    try {
      await api.delete(`/appointments/${id}`);
      setAppointments((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete appointment");
    }
  };

  const filteredAppointments = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return appointments.filter((a) => {
      const matchesFilter =
        filter === "all" || a.status?.toLowerCase() === filter.toLowerCase();
      if (!matchesFilter) return false;
      if (!query) return true;

      return (
        getPatientName(a.patient).toLowerCase().includes(query) ||
        getDoctorName(a.doctor).toLowerCase().includes(query) ||
        (a.reason || "").toLowerCase().includes(query)
      );
    });
  }, [appointments, filter, searchTerm]);

  return (
    <Layout title="Appointments">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by patient, doctor, reason..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 text-sm rounded-lg border border-ink/15 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 w-64 md:w-80"
              />
            </div>

            <div className="flex items-center bg-gray-100 p-1 rounded-lg text-xs font-medium">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 rounded-md capitalize transition-colors ${
                    filter === tab
                      ? "bg-white text-teal-700 shadow-sm"
                      : "text-gray-600 hover:text-ink"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Book Appointment</span>
          </button>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg p-3">
            {error}
          </div>
        )}

        <div className="bg-white border border-ink/10 rounded-xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-8 text-center text-sm text-ink/50">
              Loading appointments...
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="p-12 text-center">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600 font-medium text-base mb-1">
                No appointments found
              </p>
              <p className="text-xs text-gray-400">
                {searchTerm || filter !== "all"
                  ? "Try adjusting your search or filter criteria"
                  : "Book your first appointment using the button above"}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone/50 border-b border-ink/10 text-xs font-semibold text-ink/70 uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3.5">Date & Time</th>
                    <th className="px-5 py-3.5">Patient</th>
                    <th className="px-5 py-3.5">Doctor</th>
                    <th className="px-5 py-3.5">Reason</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {filteredAppointments.map((a) => {
                    const statusKey = a.status || "Scheduled";
                    const meta = STATUS_META[statusKey] || STATUS_META.Scheduled;
                    const StatusIcon = meta.Icon;

                    return (
                      <tr
                        key={a._id}
                        className="hover:bg-stone/30 transition-colors"
                      >
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="font-medium text-ink">
                            {formatDate(a.date)}
                          </div>
                          <div className="text-xs text-ink/50 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" />
                            <span>{a.time || "-"}</span>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="font-medium text-ink flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                            <span>{getPatientName(a.patient)}</span>
                          </div>
                          {a.patient?.phone && (
                            <div className="text-xs text-ink/50 mt-0.5">
                              {a.patient.phone}
                            </div>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div className="font-medium text-ink flex items-center gap-1.5">
                            <Stethoscope className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                            <span>{getDoctorName(a.doctor)}</span>
                          </div>
                          {a.doctor?.specialization && (
                            <div className="text-xs text-ink/50 mt-0.5">
                              {a.doctor.specialization}
                            </div>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div className="text-ink font-medium max-w-xs truncate">
                            {a.reason || "General Checkup"}
                          </div>
                          {a.notes && (
                            <div className="text-xs text-ink/50 max-w-xs truncate mt-0.5">
                              {a.notes}
                            </div>
                          )}
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${meta.badge}`}
                          >
                            <StatusIcon className="w-3 h-3" />
                            {statusKey}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <select
                              aria-label="Update appointment status"
                              value={statusKey}
                              onChange={(e) =>
                                handleStatusChange(a._id, e.target.value)
                              }
                              className="text-xs border border-ink/15 rounded-md px-2 py-1 bg-white text-ink focus:outline-none focus:ring-1 focus:ring-teal-500"
                            >
                              <option value="Scheduled">Scheduled</option>
                              <option value="Completed">Completed</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => openEditModal(a)}
                              title="Edit appointment"
                              aria-label="Edit appointment"
                              className="p-1.5 text-ink/70 hover:text-ink hover:bg-stone border border-ink/15 rounded-md transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(a._id)}
                              title="Delete appointment"
                              aria-label="Delete appointment"
                              className="p-1.5 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-md transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <AppointmentModal
          editingId={editingId}
          form={form}
          setForm={setForm}
          patients={patients}
          doctors={doctors}
          submitting={submitting}
          modalError={modalError}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmit}
        />
      )}
    </Layout>
  );
}

function AppointmentModal({
  editingId,
  form,
  setForm,
  patients,
  doctors,
  submitting,
  modalError,
  onClose,
  onSubmit,
}) {
  const updateField = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-ink/10">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-display text-lg font-bold text-ink">
              {editingId ? "Edit Appointment" : "Book New Appointment"}
            </h3>
            <p className="text-xs text-ink/50 mt-0.5">
              Fill in patient and doctor details to schedule.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 text-ink/40 hover:text-ink rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {modalError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg p-2.5 mb-3">
            {modalError}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-ink/70 block mb-1">
              Select Patient *
            </label>
            {patients.length > 0 ? (
              <select
                required
                value={form.patient}
                onChange={(e) => updateField("patient", e.target.value)}
                className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">-- Choose Patient --</option>
                {patients.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.firstName} {p.lastName} ({p.phone || p.email})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                required
                placeholder="Enter Patient MongoDB ID"
                value={form.patient}
                onChange={(e) => updateField("patient", e.target.value)}
                className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            )}
          </div>

          <div>
            <label className="text-xs font-medium text-ink/70 block mb-1">
              Select Doctor *
            </label>
            {doctors.length > 0 ? (
              <select
                required
                value={form.doctor}
                onChange={(e) => updateField("doctor", e.target.value)}
                className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">-- Choose Doctor --</option>
                {doctors.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name} ({d.specialization})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                required
                placeholder="Enter Doctor MongoDB ID"
                value={form.doctor}
                onChange={(e) => updateField("doctor", e.target.value)}
                className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink/70 block mb-1">
                Date *
              </label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => updateField("date", e.target.value)}
                className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink/70 block mb-1">
                Time *
              </label>
              <input
                type="time"
                required
                value={form.time}
                onChange={(e) => updateField("time", e.target.value)}
                className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          {editingId && (
            <div>
              <label className="text-xs font-medium text-ink/70 block mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-ink/70 block mb-1">
              Reason for Visit
            </label>
            <input type="text" placeholder="e.g. Regular health checkup" value={form.reason} onChange={(e) => updateField("reason", e.target.value)} className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>

          <div>
            <label className="text-xs font-medium text-ink/70 block mb-1">
              Notes
            </label>
            <textarea rows={2} placeholder="Optional notes or patient requests" value={form.notes}
              onChange={(e) => updateField("notes", e.target.value)}
              className="w-full text-sm px-3 py-2 border border-ink/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-ink/15 text-sm rounded-lg hover:bg-stone/50 font-medium text-ink"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm rounded-lg font-medium shadow-sm transition-colors disabled:opacity-60">{submitting ? "Saving..." : editingId ? "Update Appointment" : "Book Appointment"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

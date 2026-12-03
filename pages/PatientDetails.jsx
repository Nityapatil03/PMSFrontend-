import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Plus, Trash2 } from "lucide-react";
import Layout from "../Components/Layout";
import api from "../Services/api";

const emptyVitals = {
    bloodPressure: "",
    heartRate: "",
    temperature: "",
    weight: "",
    notes: "",
};

export default function PatientDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [patient, setPatient] = useState(null);
    const [showVitals, setShowVitals] = useState(false);
    const [vitals, setVitals] = useState(emptyVitals);
    const [error, setError] = useState("");

    const load = () =>
        api.get(`/patients/${id}`)
            .then((res) => setPatient(res.data.patient))
            .catch((err) => setError(err.response?.data?.message || "Failed to load patient."));

    useEffect(() => {
        load();
    }, [id]);

    const remove = async () => {
        if (!window.confirm("Delete this patient record? This cannot be undone.")) return;
        setError("");
        try {
            await api.delete(`/patients/${id}`);
            navigate("/patients");
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete patient.");
        }
    };

    const addVitals = async (e) => {
        e.preventDefault();
        setError("");
        try {
            await api.post(`/patients/${id}/vitals`, vitals);
            setVitals(emptyVitals);
            setShowVitals(false);
            load();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to save vitals.");
        }
    };

    if (!patient && !error) {
        return (
            <Layout title="Patient">
                <div className="text-sm text-ink/50">Loading...</div>
            </Layout>
        );
    }

    if (!patient && error) {
        return (
            <Layout title="Patient">
                <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg px-4 py-3">
                    {error}
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Patient Details">
            <Link
                to="/patients"
                className="inline-flex items-center gap-1.5 text-sm text-ink/60 hover:text-ink mb-4"
            >
                <ArrowLeft size={15} /> Back to patients
            </Link>

            {error && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg px-4 py-3 mb-4">
                    {error}
                </div>
            )}

            <div className="bg-white border border-ink/10 rounded-xl p-6 mb-6">
                <div className="flex items-start justify-between flex-wrap gap-3">
                    <div>
                        <h2 className="font-display text-2xl">
                            {patient.firstName} {patient.lastName}
                        </h2>
                        <p className="text-sm text-ink/60 mt-1">
                            {patient.gender} · Age {patient.age ?? "-"} · {patient.bloodGroup}
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <Link
                            to={`/patients/${id}/edit`}
                            className="flex items-center gap-1.5 text-sm border border-ink/15 rounded-lg px-3 py-2 hover:bg-stone"
                        >
                            <Pencil size={14} /> Edit
                        </Link>

                        <button
                            type="button"
                            onClick={remove}
                            className="flex items-center gap-1.5 text-sm border border-rose-200 text-rose-600 rounded-lg px-3 py-2 hover:bg-rose-50"
                        >
                            <Trash2 size={14} /> Delete
                        </button>
                    </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4 mt-6 text-sm">
                    <Detail label="Phone" value={patient.phone} />
                    <Detail label="Email" value={patient.email} />
                    <Detail label="Address" value={patient.address} />
                    <Detail label="Status" value={patient.status} />
                    <Detail label="Allergies" value={patient.allergicReaction} />
                    <Detail label="Chronic Conditions" value={patient.chronicCondition} />
                    <Detail label="Emergency Contact" value={patient.emergencyContact?.name ? `${patient.emergencyContact.name} (${patient.emergencyContact.relationship || "-"}) • ${patient.emergencyContact.contactNumber || patient.emergencyContact.phone || "-"}` : "-"} />
                </div>
            </div>


            <div className="bg-white border border-ink/10 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display text-lg">Vital History</h3>
                    <button
                        type="button"
                        onClick={() => setShowVitals((s) => !s)}
                        className="flex items-center gap-1.5 text-sm bg-teal-600 hover:bg-teal-700 text-white rounded-lg px-3 py-2"
                    >
                        <Plus size={15} /> Log Vitals
                    </button>
                </div>

                {showVitals && (
                    <form onSubmit={addVitals} className="grid sm:grid-cols-5 gap-4 mb-5 bg-stone rounded-lg p-4">
                        <Vinput label="Blood Pressure" value={vitals.bloodPressure} onChange={(v) => setVitals({ ...vitals, bloodPressure: v })} placeholder="120/80" />
                        <Vinput label="Heart Rate" value={vitals.heartRate} onChange={(v) => setVitals({ ...vitals, heartRate: v })} type="number" placeholder="bpm" />
                        <Vinput label="Temp (°F)" value={vitals.temperature} onChange={(v) => setVitals({ ...vitals, temperature: v })} type="number" />
                        <Vinput label="Weight (lbs)" value={vitals.weight} onChange={(v) => setVitals({ ...vitals, weight: v })} type="number" />
                        <Vinput label="Notes" value={vitals.notes} onChange={(v) => setVitals({ ...vitals, notes: v })} />
                        <button type="submit" className="sm:col-span-5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm py-2 mt-1">
                            Save Vitals
                        </button>
                    </form>
                )}

                {patient.vitals?.length ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-ink/50 border-b border-ink/10">
                                    <th className="py-2 pr-4">Date</th>
                                    <th className="py-2 pr-4">BP</th>
                                    <th className="py-2 pr-4">HR</th>
                                    <th className="py-2 pr-4">Temp</th>
                                    <th className="py-2 pr-4">Weight</th>
                                    <th className="py-2">Notes</th>
                                </tr>
                            </thead>
                            <tbody>
                                {patient.vitals.map((v, i) => (
                                    <tr key={i} className="border-b border-ink/5">
                                        <td className="py-2 pr-4">{new Date(v.date).toLocaleDateString()}</td>
                                        <td className="py-2 pr-4">{v.bloodPressure || "-"}</td>
                                        <td className="py-2 pr-4">{v.heartRate || "-"}</td>
                                        <td className="py-2 pr-4">{v.temperature || "-"}</td>
                                        <td className="py-2 pr-4">{v.weight || "-"}</td>
                                        <td className="py-2">{v.notes || "-"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="text-sm text-ink/50">No vitals recorded yet.</p>
                )}
            </div>
        </Layout>
    );
}

function Detail({ label, value }) {
    return (
        <div>
            <div className="text-xs font-medium text-ink/50 mb-0.5">{label}</div>
            <div className="text-ink">{value || "-"}</div>
        </div>
    );
}

function Vinput({ label, type = "text", value, onChange, placeholder }) {
    return (
        <div>
            <label className="text-xs font-medium text-ink/60 mb-1 block">{label}</label>
            <input type={type} value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full px-3 py-1.5 border border-ink/15 rounded-lg text-sm text-ink bg-white focus:outline-none focus:ring-2 focus:ring-teal-500" />
        </div>
    );
}
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "../Components/Layout";
import api from "../Services/api";


const empty = {
    firstName: "",
    lastName: "",
    DOB: "",
    gender: "Male",
    email: "",
    phone: "",
    address: "",
    bloodGroup: "O+",
    allergicReaction: "",
    chronicCondition: "",
    emergencyContact: { name: "", relationship: "", contactNumber: "" },
    status: "Active",
};

const inputClass =
    "w-full px-3 py-2 border border-ink/15 rounded-lg text-sm text-ink bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all";
const labelClass = "text-xs font-medium text-ink/70 mb-1 block";

export default function PatientForm() {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const navigate = useNavigate();
    const [form, setForm] = useState(empty);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!isEdit) return;
        api.get(`/patients/${id}`)
            .then((res) => {
                const p = res.data.patient;
                setForm({
                    ...empty,
                    ...p,
                    DOB: p.DOB ? p.DOB.slice(0, 10) : "",
                    allergicReaction: p.allergicReaction || "",
                    chronicCondition: p.chronicCondition || "",
                    emergencyContact: p.emergencyContact || {
                        name: "",
                        relationship: "",
                        contactNumber: "",
                    },
                });
            })
            .catch((err) => {
                setError(err.response?.data?.message || "Failed to load patient.");
            });
    }, [id, isEdit]);

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        setBusy(true);

        try {
            if (isEdit) {
                await api.put(`/patients/${id}`, form);
                navigate(`/patients/${id}`);
            } else {
                const res = await api.post("/patients", form);
                navigate(`/patients/${res.data.patient._id}`);
            }
        } catch (err) {
            setError(err.response?.data?.message || "Patient could not be saved.");
        } finally {
            setBusy(false);
        }
    };

    const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
    const setEC = (k, v) =>
        setForm((f) => ({
            ...f,
            emergencyContact: { ...f.emergencyContact, [k]: v },
        }));

    return (
        <Layout title={isEdit ? "Edit Patient" : "New Patient"}>
            <form
                onSubmit={submit}
                className="bg-white border border-ink/10 rounded-xl p-6 max-w-3xl space-y-6"
            >
                {error && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg px-3 py-2">
                        {error}
                    </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label className={labelClass}>First Name</label>
                        <input
                            type="text"
                            required
                            value={form.firstName}
                            onChange={(e) => set("firstName", e.target.value)}
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Last Name</label>
                        <input
                            type="text"
                            required
                            value={form.lastName}
                            onChange={(e) => set("lastName", e.target.value)}
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Date of Birth</label>
                        <input
                            type="date"
                            required
                            value={form.DOB}
                            onChange={(e) => set("DOB", e.target.value)}
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Gender</label>
                        <select
                            value={form.gender}
                            onChange={(e) => set("gender", e.target.value)}
                            className={inputClass}
                        >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div>
                        <label className={labelClass}>Phone</label>
                        <input
                            type="tel"
                            required
                            value={form.phone}
                            onChange={(e) => set("phone", e.target.value)}
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Email</label>
                        <input
                            type="email"
                            required
                            value={form.email}
                            onChange={(e) => set("email", e.target.value)}
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Blood Group</label>
                        <select
                            value={form.bloodGroup}
                            onChange={(e) => set("bloodGroup", e.target.value)}
                            className={inputClass}
                        >
                            {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unkown"].map((bg) => (
                                <option key={bg} value={bg}>
                                    {bg}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className={labelClass}>Status</label>
                        <select
                            value={form.status}
                            onChange={(e) => set("status", e.target.value)}
                            className={inputClass}
                        >
                            <option value="Active">Active</option>
                            <option value="Discharged">Discharged</option>
                        </select>
                    </div>

                    <div className="sm:col-span-2">
                        <label className={labelClass}>Address</label>
                        <input
                            type="text"
                            value={form.address}
                            onChange={(e) => set("address", e.target.value)}
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Allergies</label>
                        <input
                            type="text"
                            value={form.allergicReaction}
                            onChange={(e) => set("allergicReaction", e.target.value)}
                            className={inputClass}
                            placeholder="e.g. Penicillin"
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Chronic Conditions</label>
                        <input
                            type="text"
                            value={form.chronicCondition}
                            onChange={(e) => set("chronicCondition", e.target.value)}
                            className={inputClass}
                            placeholder="e.g. Hypertension"
                        />
                    </div>
                </div>

                <div>
                    <h2 className="text-sm font-medium text-ink mb-3">Emergency Contact</h2>
                    <div className="grid sm:grid-cols-3 gap-4">
                        <div>
                            <label className={labelClass}>Name</label>
                            <input
                                type="text"
                                value={form.emergencyContact.name}
                                onChange={(e) => setEC("name", e.target.value)}
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Relationship</label>
                            <input
                                type="text"
                                value={form.emergencyContact.relationship}
                                onChange={(e) => setEC("relationship", e.target.value)}
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Contact Number</label>
                            <input
                                type="tel"
                                value={form.emergencyContact.contactNumber}
                                onChange={(e) => setEC("contactNumber", e.target.value)}
                                className={inputClass}
                            />
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="submit"
                        disabled={busy}
                        className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                    >
                        {busy ? "Saving..." : isEdit ? "Update Patient" : "Create Patient"}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate("/patients")}
                        className="px-4 py-2 border border-ink/15 text-sm text-ink/70 hover:text-ink rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </Layout>
    );
}

function Input({ label, type = "text", value, onChange, required }) {
    return (
        <div>
            <label className={labelClass}>{label}</label>
            <input type={type} required={required} value={value || ""} onChange={(e) => onChange(e.target.value)} className="w-full mt-1 border border-ink/15 rounder-lg  px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
        </div>
    );



    function Select({ label, value, onChange, options }) {
        return (
            <div>
                <label className="text-xs text-ink/60">{label}</label>
                <select value={value} onClick={(e) => onchange(required.target.value)} className="w-full  mt-1 border  border-ink rouned-lg px-3 py-2  text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                    {options.map((o) => <options key={o} value={o}>{o}</options>)}
                </select>
            </div>
        );
    }
}
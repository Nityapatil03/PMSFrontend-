import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Search, Plus, ChevronLeft, ChevronRight} from "lucide-react";
import Layout from "../Components/Layout";
import api from "../Services/api";

export default function Patient() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadPatients = useCallback(() => {
    setLoading(true);
    api
      .get("/patients", {
        params: {
          search,
          status: status || undefined,
          page,
          limit: 9,
        },
      })
      .then((res) => {
        setPatients(res.data.patients || []);
        setPages(res.data.pages || 1);
        setTotal(res.data.total || 0);
      })
      .catch((err) => {
        console.error("Failed to load patients:", err);
      })
      .finally(() => setLoading(false));
  }, [search, status, page]);

  useEffect(() => {
    const timer = setTimeout(loadPatients, 300);
    return () => clearTimeout(timer);
  }, [loadPatients]);

  return (
    <Layout title="Patients">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name, phone, email..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9 pr-4 py-2 text-sm rounded-lg border border-ink/15 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 w-64 md:w-80 text-ink"
              />
            </div>

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="text-sm border border-ink/15 rounded-lg px-3 py-2 bg-white text-ink focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Discharged">Discharged</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <Link
            to="/patients/new"
            className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm rounded-lg px-4 py-2.5 transition font-medium shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Patient</span>
          </Link>
        </div>

        
        <div className="bg-white border border-ink/10 rounded-xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-8 text-center text-sm text-ink/50">
              Loading patients...
            </div>
          ) : patients.length === 0 ? (
            <div className="p-12 text-center text-sm text-ink/50">
              No patients found
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
              {patients.map((p) => (
                <Link
                  key={p._id}
                  to={`/patients/${p._id}`}
                  className="bg-white border border-ink/10 rounded-lg p-4 hover:border-teal-300 hover:-translate-y-0.5 transition block"
                >
                  <div className="flex items-justify-between mb-2">
                    <span className="font-medium">
                      {p.firstName + " " + p.lastName}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        p.status === "Active"
                          ? "bg-teal-50 text-teal-700"
                          : p.status === "Discharged"
                          ? "bg-teal-50 text-teal-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {p.status}
                    </span>
                    <div className="text-sm text-ink/60">
                    {p.gender}.Age{p.age ??"-"}
                    </div>
                    <div  className="text-sm text-ink/60">
                    {p.phone}
                    </div>
                  </div>

                  <div className="flex-items-center  justify-between mt-6  text-sm text-ink/60">
                  <span>{total} patient {total !== 1 ? "s" : ""} Total</span>
                  <div className="flex items-center  gap-3">
                    <button disabled={page <= 1} onClick={()=> setPage((p) = p-1)} className=" p-1 5 border-ink/15 rounded-lg disabled: opacity-40"
                    ><ChevronLeft size={16}/></button>
                    <span>Page{pages}of{pages || 1}</span>
                    <button disabled={page >= pages} onClick={()=> setPage((p)=> p+1)} className="p-1.5 borded  borded-ink/15 rounded-lg disabled: opacity- 40">
                        <ChevronRight size={16}/></button>
                     </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

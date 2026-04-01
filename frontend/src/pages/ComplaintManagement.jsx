import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../components/AdminLayout";
import { getComplaints, updateComplaint, deleteComplaint } from "../services/api";

const ComplaintManagement = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const fetchComplaints = () => {
    getComplaints()
      .then((res) => setComplaints(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchComplaints(); }, []);

  const handleResolve = async (id) => {
    try {
      await updateComplaint(id, { status: "resolved" });
      fetchComplaints();
    } catch (err) {
      alert(err.response?.data?.message || "Error updating complaint");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this complaint?")) return;
    try {
      await deleteComplaint(id);
      fetchComplaints();
    } catch (err) {
      alert(err.response?.data?.message || "Error deleting complaint");
    }
  };

  const statusColor = {
    pending: "bg-yellow-100 text-yellow-700",
    resolved: "bg-green-100 text-green-700",
  };

  const pending = complaints.filter((c) => c.status === "pending").length;
  const resolved = complaints.filter((c) => c.status === "resolved").length;

  const filtered = complaints
    .filter((c) => filter === "all" || c.status === filter)
    .filter((c) =>
      c.user_name?.toLowerCase().includes(search.toLowerCase()) ||
      c.complaint_text?.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <AdminLayout>
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800">Complaints</h2>
        <div className="flex items-center gap-3">
          <div className="relative">
            <input type="text" placeholder="Search complaints..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 pr-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm w-56" />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          </div>
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
            {["all", "pending", "resolved"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  filter === f ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: "Total", value: complaints.length, border: "border-blue-500" },
          { label: "Pending", value: pending, border: "border-yellow-500", color: "text-yellow-600" },
          { label: "Resolved", value: resolved, border: "border-green-500", color: "text-green-600" },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={`bg-white rounded-2xl shadow-md p-5 border-l-4 ${s.border}`}>
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className={`text-2xl font-bold ${s.color || ""}`}>{s.value}</p>
          </motion.div>
        ))}
      </div>

      {/* LIST */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center text-gray-500">
          {complaints.length === 0 ? "No complaints found." : "No complaints match your filters."}
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {filtered.map((c) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                layout
                className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 flex justify-between items-start gap-4 hover:shadow-lg transition-shadow"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 text-white flex items-center justify-center text-xs font-bold shrink-0">
                      {c.user_name?.charAt(0)?.toUpperCase()}
                    </div>
                    <span className="font-semibold text-gray-800">{c.user_name}</span>
                    <span className="text-gray-400 text-xs">{c.user_email}</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor[c.status]}`}>
                      {c.status}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm ml-11">{c.complaint_text}</p>
                  <p className="text-xs text-gray-400 mt-2 ml-11">{new Date(c.created_at).toLocaleString()}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  {c.status === "pending" && (
                    <button
                      onClick={() => handleResolve(c.id)}
                      className="px-4 py-2 bg-green-100 text-green-700 rounded-xl text-sm font-semibold hover:bg-green-200 transition"
                    >
                      Resolve
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="px-4 py-2 bg-red-100 text-red-700 rounded-xl text-sm font-semibold hover:bg-red-200 transition"
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div className="text-xs text-gray-400 text-center pt-2">
            Showing {filtered.length} of {complaints.length} complaints
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default ComplaintManagement;

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../components/AdminLayout";
import { getMaintenanceRequests, updateMaintenanceRequest, deleteMaintenanceRequest } from "../services/api";

const statusColors = {
  pending: "bg-amber-100 text-amber-700",
  in_progress: "bg-blue-100 text-blue-700",
  resolved: "bg-green-100 text-green-700",
};
const prioColors = {
  low: "bg-gray-100 text-gray-600",
  medium: "bg-orange-100 text-orange-700",
  high: "bg-red-100 text-red-700",
};
const catIcons = { plumbing: "🔧", electrical: "⚡", furniture: "🪑", cleaning: "🧹", other: "📦" };

const MaintenanceAdmin = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [modal, setModal] = useState(null);
  const [updateForm, setUpdateForm] = useState({ status: "", priority: "", admin_notes: "" });

  const load = () => getMaintenanceRequests().then(r => { setRequests(r.data); setLoading(false); }).catch(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openUpdate = (r) => {
    setUpdateForm({ status: r.status, priority: r.priority, admin_notes: r.admin_notes || "" });
    setModal(r);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    await updateMaintenanceRequest(modal.id, updateForm);
    setModal(null); load();
  };

  const filtered = requests.filter(r => {
    if (filterStatus !== "all" && r.status !== filterStatus) return false;
    if (search && !r.description?.toLowerCase().includes(search.toLowerCase()) && !r.student_name?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <AdminLayout>
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Maintenance Requests</h2>
          <p className="text-sm text-gray-500 mt-1">Manage facility issues & repairs</p>
        </div>
        <div className="flex gap-2 text-sm">
          {["all", "pending", "in_progress", "resolved"].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)} className={`px-3 py-1.5 rounded-lg transition ${filterStatus === s ? "bg-indigo-100 text-indigo-700 font-medium" : "bg-gray-100 text-gray-600"}`}>
              {s === "all" ? "All" : s.replace("_", " ").replace(/\b\w/g, c => c.toUpperCase())}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search requests..." className="w-full max-w-md px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 outline-none" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Pending", count: requests.filter(r => r.status === "pending").length, color: "amber" },
          { label: "In Progress", count: requests.filter(r => r.status === "in_progress").length, color: "blue" },
          { label: "Resolved", count: requests.filter(r => r.status === "resolved").length, color: "green" },
        ].map(s => (
          <div key={s.label} className={`bg-white rounded-2xl border border-gray-100 shadow-md p-5 text-center`}>
            <p className={`text-2xl font-bold text-${s.color}-600`}>{s.count}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center h-64 items-center"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <p className="text-center py-20 text-gray-400">No maintenance requests found</p>
      ) : (
        <div className="space-y-4">
          {filtered.map((r, i) => (
            <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-md p-5">
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span className="text-lg">{catIcons[r.category] || "📦"}</span>
                    <p className="font-bold text-gray-800">{r.category?.replace(/\b\w/g, c => c.toUpperCase())}</p>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[r.status]}`}>{r.status?.replace("_", " ")}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${prioColors[r.priority]}`}>{r.priority}</span>
                  </div>
                  <p className="text-sm text-gray-600">{r.description}</p>
                  <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                    <span>👤 {r.student_name}</span>
                    <span>🚪 Room: {r.room_number || "N/A"}</span>
                    <span>📅 {new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                  {r.admin_notes && <p className="text-xs text-indigo-600 mt-2 bg-indigo-50 p-2 rounded-lg">Admin: {r.admin_notes}</p>}
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => openUpdate(r)} className="px-3 py-2 rounded-lg text-xs font-medium bg-indigo-100 text-indigo-700 hover:bg-indigo-200 transition">Update</button>
                  <button onClick={() => { if (window.confirm("Delete?")) deleteMaintenanceRequest(r.id).then(load); }} className="p-2 rounded-lg text-xs text-red-400 hover:bg-red-50 transition">🗑️</button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.form onSubmit={handleUpdate} initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Update Request</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Status</label>
                  <select value={updateForm.status} onChange={e => setUpdateForm({ ...updateForm, status: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 mt-1 text-sm">
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Priority</label>
                  <select value={updateForm.priority} onChange={e => setUpdateForm({ ...updateForm, priority: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 mt-1 text-sm">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Admin Notes</label>
                  <textarea value={updateForm.admin_notes} onChange={e => setUpdateForm({ ...updateForm, admin_notes: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 mt-1 text-sm h-24 resize-none" placeholder="Notes about this request..." />
                </div>
              </div>
              <div className="flex gap-3 mt-6 justify-end">
                <button type="button" onClick={() => setModal(null)} className="px-5 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-gray-100">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700">Update</button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default MaintenanceAdmin;

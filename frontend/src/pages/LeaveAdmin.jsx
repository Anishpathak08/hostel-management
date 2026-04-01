import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../components/AdminLayout";
import { getLeaveRequests, updateLeaveRequest, deleteLeaveRequest } from "../services/api";

const statusColors = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const LeaveAdmin = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [modal, setModal] = useState(null);
  const [notes, setNotes] = useState("");

  const load = () => getLeaveRequests().then(r => { setRequests(r.data); setLoading(false); }).catch(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleAction = async (status) => {
    await updateLeaveRequest(modal.id, { status, admin_notes: notes });
    setModal(null); setNotes(""); load();
  };

  const filtered = filterStatus === "all" ? requests : requests.filter(r => r.status === filterStatus);

  return (
    <AdminLayout>
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Leave & Outing Requests</h2>
          <p className="text-sm text-gray-500 mt-1">Approve or reject student passes</p>
        </div>
        <div className="flex gap-2 text-sm">
          {["all", "pending", "approved", "rejected"].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)} className={`px-3 py-1.5 rounded-lg transition ${filterStatus === s ? "bg-indigo-100 text-indigo-700 font-medium" : "bg-gray-100 text-gray-600"}`}>
              {s.charAt(0).toUpperCase() + s.slice(1)} {s !== "all" && `(${requests.filter(r => r.status === s).length})`}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center h-64 items-center"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-3">🎫</p>
          <p>No leave requests</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((r, i) => (
            <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-md p-6">
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span className="text-lg">{r.leave_type === "outing" ? "🚶" : "🏠"}</span>
                    <p className="font-bold text-gray-800">{r.student_name || `Student #${r.student_id}`}</p>
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">{r.leave_type}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[r.status]}`}>{r.status}</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{r.reason}</p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
                    <span>📅 {new Date(r.from_date).toLocaleDateString()} → {new Date(r.to_date).toLocaleDateString()}</span>
                    <span>🕐 {new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                  {r.pass_code && r.status === "approved" && (
                    <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-50 border border-green-200">
                      <span className="text-xs text-green-600 font-medium">Pass Code:</span>
                      <span className="text-sm font-bold text-green-700 font-mono">{r.pass_code}</span>
                    </div>
                  )}
                  {r.admin_notes && <p className="text-xs text-indigo-600 mt-2 bg-indigo-50 p-2 rounded-lg">Note: {r.admin_notes}</p>}
                </div>
                <div className="flex gap-1 shrink-0">
                  {r.status === "pending" ? (
                    <button onClick={() => { setModal(r); setNotes(""); }} className="px-3 py-2 rounded-lg text-xs font-medium bg-indigo-100 text-indigo-700 hover:bg-indigo-200 transition">Review</button>
                  ) : null}
                  <button onClick={() => { if (window.confirm("Delete?")) deleteLeaveRequest(r.id).then(load); }} className="p-2 rounded-lg text-xs text-red-400 hover:bg-red-50 transition">🗑️</button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
              <h3 className="text-xl font-bold text-gray-800 mb-2">Review Request</h3>
              <div className="bg-gray-50 rounded-xl p-4 mb-4 text-sm">
                <p className="font-medium text-gray-800">{modal.student_name}</p>
                <p className="text-gray-500 mt-1">{modal.leave_type === "outing" ? "🚶 Outing" : "🏠 Leave"}: {new Date(modal.from_date).toLocaleDateString()} → {new Date(modal.to_date).toLocaleDateString()}</p>
                <p className="text-gray-600 mt-2">{modal.reason}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Admin Notes</label>
                <textarea value={notes} onChange={e => setNotes(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 mt-1 text-sm h-24 resize-none" placeholder="Optional notes..." />
              </div>
              <div className="flex gap-3 mt-6 justify-end">
                <button onClick={() => setModal(null)} className="px-5 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-gray-100">Cancel</button>
                <button onClick={() => handleAction("rejected")} className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-500 hover:bg-red-600">Reject</button>
                <button onClick={() => handleAction("approved")} className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-green-600 hover:bg-green-700">Approve</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default LeaveAdmin;

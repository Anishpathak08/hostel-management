import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import StudentLayout from "../components/StudentLayout";
import { getMyLeaveRequests, createLeaveRequest } from "../services/api";

const statusColors = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const StudentLeave = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ leave_type: "outing", from_date: "", to_date: "", reason: "" });

  const load = () => getMyLeaveRequests().then(r => { setRequests(r.data); setLoading(false); }).catch(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.from_date || !form.to_date || !form.reason.trim()) return;
    await createLeaveRequest(form);
    setForm({ leave_type: "outing", from_date: "", to_date: "", reason: "" });
    setShowForm(false); load();
  };

  return (
    <StudentLayout>
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Leave & Outing</h2>
          <p className="text-sm text-gray-500 mt-1">Request a leave pass or outing permission</p>
        </div>
        <button onClick={() => setShowForm(true)} className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition">+ New Request</button>
      </div>

      {loading ? (
        <div className="flex justify-center h-64 items-center"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : requests.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-3">🎫</p>
          <p>No leave requests yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((r, i) => (
            <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className={`bg-white rounded-2xl border shadow-md p-5 ${r.status === "approved" ? "border-green-200" : "border-gray-100"}`}>
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span className="text-lg">{r.leave_type === "outing" ? "🚶" : "🏠"}</span>
                    <p className="font-bold text-gray-800">{r.leave_type === "outing" ? "Outing Pass" : "Leave"}</p>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[r.status]}`}>{r.status}</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{r.reason}</p>
                  <p className="text-xs text-gray-400">📅 {new Date(r.from_date).toLocaleDateString()} → {new Date(r.to_date).toLocaleDateString()}</p>

                  {r.status === "approved" && r.pass_code && (
                    <div className="mt-4 p-4 rounded-xl bg-green-50 border border-green-200 text-center">
                      <p className="text-xs text-green-600 font-medium mb-1">✅ APPROVED — Your Pass Code</p>
                      <p className="text-2xl font-bold text-green-700 font-mono tracking-wider">{r.pass_code}</p>
                      <p className="text-xs text-green-500 mt-1">Show this at the gate</p>
                    </div>
                  )}

                  {r.admin_notes && <p className="text-xs text-indigo-600 mt-2 bg-indigo-50 p-2 rounded-lg">Admin: {r.admin_notes}</p>}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.form onSubmit={handleSubmit} initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
              <h3 className="text-xl font-bold text-gray-800 mb-6">New Leave/Outing Request</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Type</label>
                  <select value={form.leave_type} onChange={e => setForm({ ...form, leave_type: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 mt-1 text-sm">
                    <option value="outing">🚶 Outing</option>
                    <option value="leave">🏠 Leave</option>
                  </select>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="text-sm font-medium text-gray-700">From</label>
                    <input type="date" value={form.from_date} onChange={e => setForm({ ...form, from_date: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 mt-1 text-sm" />
                  </div>
                  <div className="flex-1">
                    <label className="text-sm font-medium text-gray-700">To</label>
                    <input type="date" value={form.to_date} onChange={e => setForm({ ...form, to_date: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 mt-1 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Reason</label>
                  <textarea value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 mt-1 text-sm h-24 resize-none" placeholder="Why do you need leave?" />
                </div>
              </div>
              <div className="flex gap-3 mt-6 justify-end">
                <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-gray-100">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700">Submit</button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </StudentLayout>
  );
};

export default StudentLeave;

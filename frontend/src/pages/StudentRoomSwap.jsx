import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import StudentLayout from "../components/StudentLayout";
import { getMySwapRequests, createSwapRequest, deleteSwapRequest } from "../services/api";

const statusColors = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const StudentRoomSwap = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ current_room: "", requested_room: "", reason: "" });

  const load = () => getMySwapRequests().then(r => { setRequests(r.data); setLoading(false); }).catch(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.current_room || !form.reason.trim()) return;
    await createSwapRequest(form);
    setForm({ current_room: "", requested_room: "", reason: "" });
    setShowForm(false); load();
  };

  return (
    <StudentLayout>
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Room Swap</h2>
          <p className="text-sm text-gray-500 mt-1">Request a room change</p>
        </div>
        <button onClick={() => setShowForm(true)} className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition">+ New Request</button>
      </div>

      {loading ? (
        <div className="flex justify-center h-64 items-center"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : requests.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-3">🔄</p>
          <p>No swap requests yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((r, i) => (
            <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-md p-5">
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <p className="font-bold text-gray-800">Room {r.current_room} → {r.requested_room || "Any"}</p>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[r.status]}`}>{r.status}</span>
                  </div>
                  <p className="text-sm text-gray-600">{r.reason}</p>
                  <p className="text-xs text-gray-400 mt-2">📅 {new Date(r.created_at).toLocaleDateString()}</p>
                  {r.admin_notes && <p className="text-xs text-indigo-600 mt-2 bg-indigo-50 p-2 rounded-lg">Admin: {r.admin_notes}</p>}
                </div>
                {r.status === "pending" && (
                  <button onClick={() => { if (window.confirm("Cancel request?")) deleteSwapRequest(r.id).then(load); }} className="text-xs text-red-400 hover:text-red-600">Cancel</button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.form onSubmit={handleSubmit} initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Request Room Swap</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Current Room Number</label>
                  <input value={form.current_room} onChange={e => setForm({ ...form, current_room: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 mt-1 text-sm" placeholder="Your current room" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Preferred Room (optional)</label>
                  <input value={form.requested_room} onChange={e => setForm({ ...form, requested_room: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 mt-1 text-sm" placeholder="Leave empty for any" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Reason</label>
                  <textarea value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 mt-1 text-sm h-24 resize-none" placeholder="Why do you want to swap?" />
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

export default StudentRoomSwap;

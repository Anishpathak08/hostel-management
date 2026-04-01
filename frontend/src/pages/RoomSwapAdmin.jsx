import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../components/AdminLayout";
import { getSwapRequests, updateSwapRequest, deleteSwapRequest } from "../services/api";

const statusColors = { pending: "bg-yellow-100 text-yellow-700", approved: "bg-green-100 text-green-700", rejected: "bg-red-100 text-red-700" };

const RoomSwapAdmin = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [notes, setNotes] = useState("");
  const [search, setSearch] = useState("");

  const fetch = () => getSwapRequests().then(r => { setRequests(r.data); setLoading(false); }).catch(() => setLoading(false));
  useEffect(() => { fetch(); }, []);

  const handleAction = async (id, status) => {
    await updateSwapRequest(id, { status, admin_notes: notes });
    setModal(null); setNotes(""); fetch();
  };

  const filtered = requests.filter(r => r.requester_name?.toLowerCase().includes(search.toLowerCase()) || r.current_room?.includes(search));

  return (
    <AdminLayout>
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Room Swap Requests</h2>
          <p className="text-sm text-gray-500 mt-1">{requests.length} total requests</p>
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or room..." className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm w-64 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none" />
      </div>

      {loading ? (
        <div className="flex justify-center h-64 items-center"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">No swap requests found</div>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence>
            {filtered.map((r, i) => (
              <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-md p-6">
                <div className="flex flex-wrap justify-between items-start gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center text-lg font-bold">
                      {r.requester_name?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{r.requester_name}</p>
                      <p className="text-xs text-gray-500">{r.requester_email}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[r.status]}`}>{r.status}</span>
                </div>
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="p-3 rounded-xl bg-blue-50"><p className="text-xs text-blue-600 font-medium">Current Room</p><p className="font-bold text-blue-700">{r.current_room || "N/A"}</p></div>
                  <div className="p-3 rounded-xl bg-violet-50"><p className="text-xs text-violet-600 font-medium">Requested Room</p><p className="font-bold text-violet-700">{r.requested_room || "Any"}</p></div>
                  <div className="p-3 rounded-xl bg-gray-50 col-span-2"><p className="text-xs text-gray-500 font-medium">Reason</p><p className="text-gray-700">{r.reason}</p></div>
                </div>
                {r.admin_notes && <div className="mt-3 p-3 rounded-xl bg-amber-50 text-sm"><span className="text-amber-600 font-medium">Admin Notes:</span> <span className="text-amber-700">{r.admin_notes}</span></div>}
                {r.status === "pending" && (
                  <div className="mt-4 flex gap-2">
                    <button onClick={() => { setModal({ ...r, action: "approved" }); setNotes(""); }} className="px-4 py-2 rounded-lg text-sm font-medium bg-green-100 text-green-700 hover:bg-green-200 transition">✅ Approve</button>
                    <button onClick={() => { setModal({ ...r, action: "rejected" }); setNotes(""); }} className="px-4 py-2 rounded-lg text-sm font-medium bg-red-100 text-red-700 hover:bg-red-200 transition">❌ Reject</button>
                    <button onClick={() => { if (window.confirm("Delete this request?")) deleteSwapRequest(r.id).then(fetch); }} className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition ml-auto">🗑️</button>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Action Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
              <h3 className="text-xl font-bold text-gray-800 mb-4">{modal.action === "approved" ? "Approve" : "Reject"} Swap Request</h3>
              <p className="text-sm text-gray-500 mb-4">Request from <strong>{modal.requester_name}</strong> — Room {modal.current_room} → {modal.requested_room || "Any"}</p>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Admin notes (optional)..." className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none h-24 resize-none" />
              <div className="flex gap-3 mt-6 justify-end">
                <button onClick={() => setModal(null)} className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100">Cancel</button>
                <button onClick={() => handleAction(modal.id, modal.action)} className={`px-5 py-2.5 rounded-xl text-sm font-semibold text-white ${modal.action === "approved" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}`}>
                  {modal.action === "approved" ? "Approve" : "Reject"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default RoomSwapAdmin;

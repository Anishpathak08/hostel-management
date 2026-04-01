import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../components/AdminLayout";
import { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } from "../services/api";

const AnnouncementAdmin = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ title: "", content: "", priority: "normal", is_pinned: false });

  const load = () => getAnnouncements().then(r => { setItems(r.data); setLoading(false); }).catch(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const reset = () => { setForm({ title: "", content: "", priority: "normal", is_pinned: false }); setEditId(null); setShowForm(false); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return;
    const payload = { ...form, is_pinned: form.is_pinned ? 1 : 0 };
    if (editId) { await updateAnnouncement(editId, payload); }
    else { await createAnnouncement(payload); }
    reset(); load();
  };

  const openEdit = (a) => {
    setForm({ title: a.title, content: a.content, priority: a.priority, is_pinned: !!a.is_pinned });
    setEditId(a.id); setShowForm(true);
  };

  const prioColors = { urgent: "bg-red-100 text-red-700", normal: "bg-blue-100 text-blue-700" };

  return (
    <AdminLayout>
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Announcements</h2>
          <p className="text-sm text-gray-500 mt-1">Post updates for hostel residents</p>
        </div>
        <button onClick={() => { reset(); setShowForm(true); }} className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition">+ New Announcement</button>
      </div>

      {loading ? (
        <div className="flex justify-center h-64 items-center"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-3">📢</p>
          <p>No announcements yet. Create one!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((a, i) => (
            <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className={`bg-white rounded-2xl border shadow-md p-6 ${a.is_pinned ? "border-amber-200 ring-1 ring-amber-100" : "border-gray-100"}`}>
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    {a.is_pinned && <span className="text-amber-500 text-sm">📌</span>}
                    <h3 className="font-bold text-gray-800 text-lg">{a.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${prioColors[a.priority] || prioColors.normal}`}>{a.priority}</span>
                  </div>
                  <p className="text-gray-600 text-sm whitespace-pre-wrap">{a.content}</p>
                  <p className="text-xs text-gray-400 mt-3">By {a.admin_name || "Admin"} • {new Date(a.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => openEdit(a)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-indigo-600 transition text-sm">✏️</button>
                  <button onClick={() => { if (window.confirm("Delete this announcement?")) deleteAnnouncement(a.id).then(load); }} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-600 transition text-sm">🗑️</button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.form onSubmit={handleSubmit} initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg">
              <h3 className="text-xl font-bold text-gray-800 mb-6">{editId ? "Edit Announcement" : "New Announcement"}</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Title</label>
                  <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 mt-1 text-sm" placeholder="Announcement title" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Content</label>
                  <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 mt-1 text-sm h-32 resize-none" placeholder="Announcement details..." />
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="text-sm font-medium text-gray-700">Priority</label>
                    <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 mt-1 text-sm">
                      <option value="normal">Normal</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                  <div className="flex items-end pb-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={form.is_pinned} onChange={e => setForm({ ...form, is_pinned: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                      <span className="text-sm text-gray-700">📌 Pin</span>
                    </label>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-6 justify-end">
                <button type="button" onClick={reset} className="px-5 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-gray-100">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700">{editId ? "Update" : "Publish"}</button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default AnnouncementAdmin;

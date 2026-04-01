import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../components/AdminLayout";
import { getInspections, createInspection, updateInspection, deleteInspection } from "../services/api";

const CRITERIA = [
  { key: "cleanliness", label: "Cleanliness", icon: "🧹" },
  { key: "damage", label: "Damage", icon: "🔨" },
  { key: "furniture", label: "Furniture", icon: "🪑" },
  { key: "electrical", label: "Electrical", icon: "⚡" },
  { key: "overall_rating", label: "Overall", icon: "⭐" },
];

const RatingStars = ({ value, onChange }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map(n => (
      <button key={n} type="button" onClick={() => onChange?.(n)} className={`text-lg transition ${n <= value ? "text-amber-400" : "text-gray-200"} ${onChange ? "cursor-pointer hover:scale-110" : ""}`}>★</button>
    ))}
  </div>
);

const InspectionAdmin = () => {
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ room_number: "", inspection_date: new Date().toISOString().split("T")[0], cleanliness: 3, damage: 3, furniture: 3, electrical: 3, overall_rating: 3, notes: "" });
  const [search, setSearch] = useState("");

  const load = () => getInspections().then(r => { setInspections(r.data); setLoading(false); }).catch(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setForm({ room_number: "", inspection_date: new Date().toISOString().split("T")[0], cleanliness: 3, damage: 3, furniture: 3, electrical: 3, overall_rating: 3, notes: "" });
    setEditId(null); setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.room_number.trim()) return;
    if (editId) await updateInspection(editId, form);
    else await createInspection(form);
    resetForm(); load();
  };

  const openEdit = (ins) => {
    setForm({
      room_number: ins.room_number, inspection_date: ins.inspection_date?.split("T")[0] || "",
      cleanliness: ins.cleanliness, damage: ins.damage, furniture: ins.furniture, electrical: ins.electrical,
      overall_rating: ins.overall_rating, notes: ins.notes || "",
    });
    setEditId(ins.id); setShowForm(true);
  };

  const ratingColor = (r) => r >= 4 ? "text-green-600" : r >= 3 ? "text-amber-600" : "text-red-600";
  const filtered = inspections.filter(i => i.room_number?.toString().includes(search));

  return (
    <AdminLayout>
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Room Inspections</h2>
          <p className="text-sm text-gray-500 mt-1">Track room condition & quality</p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition">+ New Inspection</button>
      </div>

      <div className="mb-6">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by room number..." className="w-full max-w-md px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 outline-none" />
      </div>

      {loading ? (
        <div className="flex justify-center h-64 items-center"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-3">🔍</p>
          <p>No inspections recorded</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ins, i) => (
            <motion.div key={ins.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-md p-5">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="font-bold text-gray-800 text-lg">Room {ins.room_number}</p>
                  <p className="text-xs text-gray-400">📅 {new Date(ins.inspection_date).toLocaleDateString()}</p>
                  {ins.admin_name && <p className="text-xs text-gray-400">👤 {ins.admin_name}</p>}
                </div>
                <div className={`text-2xl font-bold ${ratingColor(ins.overall_rating)}`}>{ins.overall_rating}/5</div>
              </div>

              <div className="space-y-2">
                {CRITERIA.filter(c => c.key !== "overall_rating").map(c => (
                  <div key={c.key} className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">{c.icon} {c.label}</span>
                    <RatingStars value={ins[c.key]} />
                  </div>
                ))}
              </div>

              {ins.notes && <p className="text-xs text-gray-500 mt-3 bg-gray-50 p-2 rounded-lg">{ins.notes}</p>}

              <div className="flex gap-2 mt-4">
                <button onClick={() => openEdit(ins)} className="flex-1 py-2 rounded-lg text-xs font-medium bg-indigo-100 text-indigo-700 hover:bg-indigo-200 transition">Edit</button>
                <button onClick={() => { if (window.confirm("Delete?")) deleteInspection(ins.id).then(load); }} className="py-2 px-3 rounded-lg text-xs text-red-400 hover:bg-red-50 transition">🗑️</button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.form onSubmit={handleSubmit} initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
              <h3 className="text-xl font-bold text-gray-800 mb-6">{editId ? "Edit Inspection" : "New Inspection"}</h3>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="text-sm font-medium text-gray-700">Room Number</label>
                    <input value={form.room_number} onChange={e => setForm({ ...form, room_number: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 mt-1 text-sm" placeholder="e.g. 101" />
                  </div>
                  <div className="flex-1">
                    <label className="text-sm font-medium text-gray-700">Date</label>
                    <input type="date" value={form.inspection_date} onChange={e => setForm({ ...form, inspection_date: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 mt-1 text-sm" />
                  </div>
                </div>

                {CRITERIA.map(c => (
                  <div key={c.key} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">{c.icon} {c.label}</span>
                    <RatingStars value={form[c.key]} onChange={v => setForm({ ...form, [c.key]: v })} />
                  </div>
                ))}

                <div>
                  <label className="text-sm font-medium text-gray-700">Notes</label>
                  <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 mt-1 text-sm h-20 resize-none" placeholder="Additional observations..." />
                </div>
              </div>
              <div className="flex gap-3 mt-6 justify-end">
                <button type="button" onClick={resetForm} className="px-5 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-gray-100">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700">{editId ? "Update" : "Save"}</button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default InspectionAdmin;

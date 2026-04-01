import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../components/AdminLayout";
import { getMessMenu, addMessMenuItem, updateMessMenuItem, deleteMessMenuItem, getMealFeedback, getMealFeedbackStats } from "../services/api";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MEALS = ["breakfast", "lunch", "snacks", "dinner"];
const MEAL_ICONS = { breakfast: "🌅", lunch: "☀️", snacks: "🍪", dinner: "🌙" };

const MessMenuAdmin = () => {
  const [menu, setMenu] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [tab, setTab] = useState("menu");
  const [form, setForm] = useState({ day_of_week: 0, meal_type: "breakfast", items: "" });
  const [editId, setEditId] = useState(null);
  const [editItems, setEditItems] = useState("");

  const load = () => {
    Promise.all([getMessMenu(), getMealFeedbackStats()])
      .then(([m, s]) => { setMenu(m.data); setStats(s.data); setLoading(false); })
      .catch(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const loadFeedback = () => getMealFeedback().then(r => setFeedback(r.data)).catch(() => {});

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.items.trim()) return;
    await addMessMenuItem(form);
    setForm({ day_of_week: 0, meal_type: "breakfast", items: "" });
    setShowAdd(false); load();
  };

  const handleSaveEdit = async (id) => {
    await updateMessMenuItem(id, { items: editItems });
    setEditId(null); load();
  };

  const grouped = DAYS.map((day, idx) => ({
    day, items: menu.filter(m => m.day_of_week === idx),
  }));

  return (
    <AdminLayout>
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Mess Menu</h2>
          <p className="text-sm text-gray-500 mt-1">Manage weekly food menu & feedback</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setTab("menu"); }} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab === "menu" ? "bg-indigo-100 text-indigo-700" : "bg-gray-100 text-gray-600"}`}>📋 Menu</button>
          <button onClick={() => { setTab("feedback"); loadFeedback(); }} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab === "feedback" ? "bg-indigo-100 text-indigo-700" : "bg-gray-100 text-gray-600"}`}>⭐ Feedback</button>
          <button onClick={() => setShowAdd(true)} className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition">+ Add Item</button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center h-64 items-center"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : tab === "menu" ? (
        <>
          {/* Stats Row */}
          {stats.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {stats.map(s => (
                <div key={s.meal_type} className="bg-white rounded-2xl border border-gray-100 shadow-md p-5 text-center">
                  <p className="text-2xl mb-1">{MEAL_ICONS[s.meal_type]}</p>
                  <p className="text-xs text-gray-500 uppercase font-medium">{s.meal_type}</p>
                  <p className="text-xl font-bold text-gray-800 mt-1">⭐ {s.avg_rating}</p>
                  <p className="text-xs text-gray-400">{s.total} reviews</p>
                </div>
              ))}
            </div>
          )}

          {/* Weekly Menu Grid */}
          <div className="space-y-6">
            {grouped.map(({ day, items }, di) => (
              <motion.div key={day} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: di * 0.03 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">{day}</h3>
                {items.length === 0 ? (
                  <p className="text-sm text-gray-400">No menu items set</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    {MEALS.map(meal => {
                      const item = items.find(i => i.meal_type === meal);
                      return item ? (
                        <div key={meal} className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-xs text-gray-500 font-medium uppercase">{MEAL_ICONS[meal]} {meal}</p>
                            <div className="flex gap-1">
                              <button onClick={() => { setEditId(item.id); setEditItems(item.items); }} className="text-xs text-indigo-500 hover:text-indigo-700">✏️</button>
                              <button onClick={() => { if (window.confirm("Delete?")) deleteMessMenuItem(item.id).then(load); }} className="text-xs text-red-400 hover:text-red-600">🗑️</button>
                            </div>
                          </div>
                          {editId === item.id ? (
                            <div className="flex gap-1 mt-1">
                              <input value={editItems} onChange={e => setEditItems(e.target.value)} className="flex-1 px-2 py-1 text-xs rounded border border-gray-200" />
                              <button onClick={() => handleSaveEdit(item.id)} className="px-2 py-1 text-xs bg-indigo-600 text-white rounded">Save</button>
                            </div>
                          ) : (
                            <p className="text-sm text-gray-700">{item.items}</p>
                          )}
                        </div>
                      ) : null;
                    })}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </>
      ) : (
        /* Feedback Tab */
        <div className="space-y-3">
          {feedback.length === 0 ? <p className="text-center py-20 text-gray-400">No feedback yet</p> :
            feedback.map((f, i) => (
              <motion.div key={f.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-md p-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-lg">⭐</div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">{f.student_name}</p>
                      <p className="text-xs text-gray-400">{f.meal_type} — {new Date(f.meal_date).toLocaleDateString()}</p>
                    </div>
                    <div className="text-sm font-bold text-amber-600">{"⭐".repeat(f.rating)}</div>
                  </div>
                  {f.comment && <p className="text-sm text-gray-600 mt-2">{f.comment}</p>}
                </div>
              </motion.div>
            ))
          }
        </div>
      )}

      {/* Add Modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.form onSubmit={handleAdd} initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Add Menu Item</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Day</label>
                  <select value={form.day_of_week} onChange={e => setForm({ ...form, day_of_week: Number(e.target.value) })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 mt-1 text-sm">
                    {DAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Meal</label>
                  <select value={form.meal_type} onChange={e => setForm({ ...form, meal_type: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 mt-1 text-sm">
                    {MEALS.map(m => <option key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Items</label>
                  <textarea value={form.items} onChange={e => setForm({ ...form, items: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 mt-1 text-sm h-24 resize-none" placeholder="e.g. Rice, Dal, Paneer, Roti, Salad" />
                </div>
              </div>
              <div className="flex gap-3 mt-6 justify-end">
                <button type="button" onClick={() => setShowAdd(false)} className="px-5 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-gray-100">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700">Add Item</button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default MessMenuAdmin;

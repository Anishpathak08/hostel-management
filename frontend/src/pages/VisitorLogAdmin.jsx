import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../components/AdminLayout";
import { getVisitors, addVisitor, checkoutVisitor, deleteVisitorLog } from "../services/api";

const VisitorLogAdmin = () => {
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ student_id: "", visitor_name: "", visitor_phone: "", relationship: "", purpose: "" });

  const load = () => getVisitors().then(r => { setVisitors(r.data); setLoading(false); }).catch(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.visitor_name.trim() || !form.student_id) return;
    await addVisitor(form);
    setForm({ student_id: "", visitor_name: "", visitor_phone: "", relationship: "", purpose: "" });
    setShowAdd(false); load();
  };

  const filtered = visitors.filter(v =>
    v.visitor_name?.toLowerCase().includes(search.toLowerCase()) ||
    v.student_name?.toLowerCase().includes(search.toLowerCase()) ||
    v.purpose?.toLowerCase().includes(search.toLowerCase())
  );

  const active = filtered.filter(v => !v.check_out);
  const past = filtered.filter(v => v.check_out);

  return (
    <AdminLayout>
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Visitor Log</h2>
          <p className="text-sm text-gray-500 mt-1">Track hostel visitors</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition">+ Log Visitor</button>
      </div>

      <div className="mb-6">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search visitors..." className="w-full max-w-md px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 outline-none" />
      </div>

      {loading ? (
        <div className="flex justify-center h-64 items-center"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <>
          {/* Active Visitors */}
          <h3 className="text-lg font-bold text-gray-800 mb-4">🟢 Currently In ({active.length})</h3>
          {active.length === 0 ? <p className="text-gray-400 text-sm mb-8">No active visitors</p> : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
              {active.map((v, i) => (
                <motion.div key={v.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className="bg-white rounded-2xl border border-green-100 shadow-md p-5">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-bold text-gray-800">{v.visitor_name}</p>
                      <p className="text-xs text-gray-400">Visiting: {v.student_name || `Student #${v.student_id}`}</p>
                    </div>
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">Active</span>
                  </div>
                  <div className="space-y-1 text-sm text-gray-600">
                    {v.visitor_phone && <p>📞 {v.visitor_phone}</p>}
                    {v.relationship && <p>👤 {v.relationship}</p>}
                    {v.purpose && <p>📋 {v.purpose}</p>}
                    <p>🕐 In: {new Date(v.check_in).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button onClick={() => checkoutVisitor(v.id).then(load)} className="flex-1 py-2 rounded-lg text-xs font-semibold bg-amber-100 text-amber-700 hover:bg-amber-200 transition">Check Out</button>
                    <button onClick={() => { if (window.confirm("Delete?")) deleteVisitorLog(v.id).then(load); }} className="py-2 px-3 rounded-lg text-xs text-red-400 hover:bg-red-50 transition">🗑️</button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Past Visitors */}
          <h3 className="text-lg font-bold text-gray-800 mb-4">📋 Past Visitors ({past.length})</h3>
          {past.length === 0 ? <p className="text-gray-400 text-sm">No past records</p> : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="bg-gray-50 text-gray-500 text-xs uppercase">
                    <th className="text-left p-4">Visitor</th><th className="text-left p-4">Student</th><th className="text-left p-4">Purpose</th><th className="text-left p-4">Check In</th><th className="text-left p-4">Check Out</th>
                  </tr></thead>
                  <tbody>
                    {past.slice(0, 50).map(v => (
                      <tr key={v.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                        <td className="p-4">
                          <p className="font-medium text-gray-800">{v.visitor_name}</p>
                          <p className="text-xs text-gray-400">{v.visitor_phone}</p>
                        </td>
                        <td className="p-4 text-gray-600">{v.student_name || v.student_id}</td>
                        <td className="p-4 text-gray-600">{v.purpose}</td>
                        <td className="p-4 text-gray-500 text-xs">{new Date(v.check_in).toLocaleString()}</td>
                        <td className="p-4 text-gray-500 text-xs">{new Date(v.check_out).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.form onSubmit={handleAdd} initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Log New Visitor</h3>
              <div className="space-y-4">
                {[
                  { label: "Student ID", key: "student_id", type: "number", ph: "Enter student ID" },
                  { label: "Visitor Name", key: "visitor_name", ph: "Full name" },
                  { label: "Phone", key: "visitor_phone", ph: "Phone number" },
                  { label: "Relationship", key: "relationship", ph: "e.g. Parent, Friend" },
                  { label: "Purpose", key: "purpose", ph: "Purpose of visit" },
                ].map(f => (
                  <div key={f.key}>
                    <label className="text-sm font-medium text-gray-700">{f.label}</label>
                    <input type={f.type || "text"} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.ph} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 mt-1 text-sm" />
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-6 justify-end">
                <button type="button" onClick={() => setShowAdd(false)} className="px-5 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-gray-100">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700">Log Visitor</button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default VisitorLogAdmin;

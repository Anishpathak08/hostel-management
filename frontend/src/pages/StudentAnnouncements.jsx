import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import StudentLayout from "../components/StudentLayout";
import { getAnnouncements } from "../services/api";

const prioColors = { urgent: "bg-red-100 text-red-700 border-red-200", normal: "bg-blue-100 text-blue-700 border-blue-200" };

const StudentAnnouncements = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { getAnnouncements().then(r => { setItems(r.data); setLoading(false); }).catch(() => setLoading(false)); }, []);

  return (
    <StudentLayout>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800">Announcements</h2>
        <p className="text-sm text-gray-500 mt-1">Latest hostel updates & notices</p>
      </div>

      {loading ? (
        <div className="flex justify-center h-64 items-center"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-3">📢</p>
          <p>No announcements yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((a, i) => (
            <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className={`bg-white rounded-2xl border shadow-md p-6 ${a.is_pinned ? "border-amber-200 ring-1 ring-amber-100" : "border-gray-100"}`}>
              <div className="flex items-center gap-2 flex-wrap mb-2">
                {a.is_pinned && <span className="text-amber-500 text-sm">📌</span>}
                <h3 className="font-bold text-gray-800 text-lg">{a.title}</h3>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${prioColors[a.priority] || prioColors.normal}`}>{a.priority}</span>
              </div>
              <p className="text-gray-600 text-sm whitespace-pre-wrap">{a.content}</p>
              <p className="text-xs text-gray-400 mt-3">By {a.admin_name || "Admin"} • {new Date(a.created_at).toLocaleDateString()}</p>
            </motion.div>
          ))}
        </div>
      )}
    </StudentLayout>
  );
};

export default StudentAnnouncements;

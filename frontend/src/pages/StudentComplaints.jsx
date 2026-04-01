import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import StudentLayout from "../components/StudentLayout";
import { getMyComplaints, addComplaint } from "../services/api";

const StudentComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchComplaints = () => {
    getMyComplaints()
      .then((res) => setComplaints(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchComplaints(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await addComplaint({ complaint_text: text });
      setSuccess("Complaint submitted successfully!");
      setText("");
      setShowForm(false);
      fetchComplaints();
    } catch (err) {
      setError(err.response?.data?.message || "Error submitting complaint");
    }
  };

  const statusColor = {
    pending: "bg-yellow-100 text-yellow-700",
    resolved: "bg-green-100 text-green-700",
  };

  const statusIcon = { pending: "\u23f3", resolved: "\u2705" };

  return (
    <StudentLayout>
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800">My Complaints</h2>
        <button
          onClick={() => { setShowForm(!showForm); setSuccess(""); }}
          className="px-5 py-2.5 bg-violet-600 text-white rounded-xl font-semibold hover:bg-violet-700 transition shadow-md hover:shadow-lg"
        >
          {showForm ? "Cancel" : "+ New Complaint"}
        </button>
      </div>

      <AnimatePresence>
        {success && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-3 bg-green-100 text-green-700 rounded-xl text-sm mb-6">
            {success}
          </motion.div>
        )}
        {error && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-3 bg-red-100 text-red-700 rounded-xl text-sm mb-6">
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl shadow-lg p-6 mb-8 overflow-hidden"
          >
            <textarea
              placeholder="Describe your issue or complaint..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
              rows={4}
              className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-violet-500 outline-none resize-none transition"
            />
            <button type="submit" className="mt-4 px-8 py-3 bg-violet-600 text-white rounded-xl font-semibold hover:bg-violet-700 transition shadow-md">
              Submit Complaint
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center text-gray-500">
          No complaints submitted yet. Click &quot;+ New Complaint&quot; to file one.
        </div>
      ) : (
        <div className="space-y-3">
          {complaints.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              whileHover={{ x: 4 }}
              className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start gap-3">
                <span className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm shrink-0 mt-0.5 ${
                  c.status === 'pending' ? 'bg-yellow-100' : 'bg-green-100'
                }`}>
                  {statusIcon[c.status]}
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor[c.status]}`}>
                      {c.status}
                    </span>
                    <span className="text-gray-400 text-xs">{new Date(c.created_at).toLocaleString()}</span>
                  </div>
                  <p className="text-gray-700 text-sm">{c.complaint_text}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </StudentLayout>
  );
};

export default StudentComplaints;

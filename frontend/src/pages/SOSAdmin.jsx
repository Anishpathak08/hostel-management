import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import AdminLayout from "../components/AdminLayout";
import { getSOSAlerts, resolveSOS } from "../services/api";

const SOSAdmin = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const fetchAlerts = () => {
    getSOSAlerts()
      .then((res) => setAlerts(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAlerts(); }, []);

  // Auto-refresh every 10s
  useEffect(() => {
    const interval = setInterval(fetchAlerts, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleResolve = async (id) => {
    try {
      await resolveSOS(id);
      fetchAlerts();
    } catch {}
  };

  const activeCount = alerts.filter((a) => a.status === "active").length;
  const filtered = filter === "all" ? alerts : alerts.filter((a) => a.status === filter);

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-3xl font-bold text-gray-800">🚨 SOS Alerts</h2>
          {activeCount > 0 && (
            <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-bold animate-pulse">
              {activeCount} Active
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {["all", "active", "resolved"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                filter === f
                  ? "bg-red-600 text-white"
                  : "bg-white border text-gray-600 hover:bg-gray-50"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl shadow p-5 border-l-4 border-red-500">
          <p className="text-sm text-gray-500">Total Alerts</p>
          <p className="text-2xl font-bold">{alerts.length}</p>
        </div>
        <div className="bg-white rounded-2xl shadow p-5 border-l-4 border-orange-500">
          <p className="text-sm text-gray-500">Active</p>
          <p className="text-2xl font-bold text-red-600">{activeCount}</p>
        </div>
        <div className="bg-white rounded-2xl shadow p-5 border-l-4 border-green-500">
          <p className="text-sm text-gray-500">Resolved</p>
          <p className="text-2xl font-bold text-green-600">{alerts.filter((a) => a.status === "resolved").length}</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center text-gray-400">
          <span className="text-4xl block mb-3">✅</span>
          No {filter !== "all" ? filter : ""} SOS alerts
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((alert, i) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`bg-white rounded-2xl shadow-md border-l-4 p-6 ${
                alert.status === "active" ? "border-red-500" : "border-green-500"
              }`}
            >
              <div className="flex flex-wrap justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xl">{alert.status === "active" ? "🚨" : "✅"}</span>
                    <h3 className="text-lg font-bold text-gray-800">{alert.student_name}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      alert.status === "active"
                        ? "bg-red-100 text-red-700"
                        : "bg-green-100 text-green-700"
                    }`}>
                      {alert.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm mb-2">{alert.message}</p>
                  <div className="flex flex-wrap gap-4 text-xs text-gray-400">
                    <span>🏠 Room: <span className="font-semibold text-gray-600">{alert.room_number || "—"}</span></span>
                    <span>📧 {alert.student_email}</span>
                    <span>🕐 {new Date(alert.created_at).toLocaleString()}</span>
                    {alert.resolved_at && (
                      <span>✅ Resolved: {new Date(alert.resolved_at).toLocaleString()}</span>
                    )}
                  </div>
                </div>
                {alert.status === "active" && (
                  <button
                    onClick={() => handleResolve(alert.id)}
                    className="px-5 py-2.5 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 transition shadow-md"
                  >
                    ✅ Resolve
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
};

export default SOSAdmin;

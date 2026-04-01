import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import StudentLayout from "../components/StudentLayout";
import { getMyProfile, getMyComplaints, getMyPayments } from "../services/api";
import { useAuth } from "../context/AuthContext";

const StudentDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyProfile()
      .then((res) => {
        setProfile(res.data);
        // Fetch payments and complaints once profile is loaded
        return Promise.all([
          getMyPayments(res.data.id).catch(() => ({ data: [] })),
          getMyComplaints().catch(() => ({ data: [] })),
        ]);
      })
      .then(([payRes, compRes]) => {
        setPayments(payRes.data || []);
        setComplaints(compRes.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const pendingPayments = payments.filter((p) => p.status === "pending");
  const pendingComplaints = complaints.filter((c) => c.status === "pending");

  const quickStats = profile
    ? [
        { label: "Room", value: profile.room_number || "—", icon: "🏠", color: "from-blue-500 to-indigo-600" },
        { label: "Payments", value: payments.length, icon: "💳", color: "from-emerald-400 to-green-600" },
        { label: "Pending Dues", value: pendingPayments.length, icon: "⏳", color: "from-amber-400 to-orange-500" },
        { label: "Complaints", value: complaints.length, icon: "📝", color: "from-pink-500 to-rose-600" },
      ]
    : [];

  return (
    <StudentLayout>
      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white p-8 mb-8"
      >
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
        <div className="relative">
          <h2 className="text-3xl font-bold">Welcome back, {user?.name}! 👋</h2>
          <p className="text-white/70 mt-1 text-sm">Here&apos;s an overview of your hostel life</p>
        </div>
      </motion.div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !profile ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center text-gray-500">
          Your student profile has not been set up yet. Please contact your hostel admin.
        </div>
      ) : (
        <>
          {/* Quick Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {quickStats.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                whileHover={{ y: -2 }}
                className="relative overflow-hidden bg-white rounded-2xl shadow-md border border-gray-100 p-5"
              >
                <div className={`absolute -top-5 -right-5 w-16 h-16 rounded-full bg-gradient-to-br ${s.color} opacity-20 blur-2xl`} />
                <div className="relative">
                  <span className="text-2xl">{s.icon}</span>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mt-2">{s.label}</p>
                  <p className="text-2xl font-extrabold text-gray-900 mt-1">{s.value}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Profile Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl shadow-md border border-gray-100 p-6"
            >
              <h3 className="text-lg font-bold text-gray-800 mb-4">My Information</h3>
              <div className="space-y-4">
                {[
                  { k: "Name", v: profile.name },
                  { k: "Email", v: profile.email },
                  { k: "Student ID", v: `#${profile.id}` },
                  { k: "Room", v: profile.room_number ? `Room ${profile.room_number}` : "Not assigned" },
                  { k: "Room Status", v: profile.room_status || "—" },
                ].map((item) => (
                  <div key={item.k} className="flex justify-between items-center py-1 border-b border-gray-50 last:border-0">
                    <span className="text-sm text-gray-500">{item.k}</span>
                    <span className="text-sm font-semibold text-gray-800">{item.v}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl shadow-md border border-gray-100 p-6"
            >
              <h3 className="text-lg font-bold text-gray-800 mb-4">Activity</h3>
              <div className="space-y-3">
                {pendingComplaints.length > 0 && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-amber-50">
                    <span className="text-lg">⚠️</span>
                    <div>
                      <p className="text-sm font-semibold text-amber-800">
                        {pendingComplaints.length} pending complaint{pendingComplaints.length > 1 ? "s" : ""}
                      </p>
                      <p className="text-xs text-amber-600">Check your complaints page</p>
                    </div>
                  </div>
                )}
                {pendingPayments.length > 0 && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-red-50">
                    <span className="text-lg">💸</span>
                    <div>
                      <p className="text-sm font-semibold text-red-800">
                        {pendingPayments.length} pending payment{pendingPayments.length > 1 ? "s" : ""}
                      </p>
                      <p className="text-xs text-red-600">₹{pendingPayments.reduce((s, p) => s + Number(p.amount), 0)} total due</p>
                    </div>
                  </div>
                )}
                {pendingComplaints.length === 0 && pendingPayments.length === 0 && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-green-50">
                    <span className="text-lg">✅</span>
                    <p className="text-sm font-semibold text-green-800">All clear! No pending items.</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </StudentLayout>
  );
};

export default StudentDashboard;

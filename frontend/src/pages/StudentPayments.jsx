import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import StudentLayout from "../components/StudentLayout";
import { getMyPayments, getMyProfile } from "../services/api";

const StudentPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyProfile()
      .then((res) => getMyPayments(res.data.id))
      .then((res) => setPayments(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statusColor = {
    paid: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
  };

  return (
    <StudentLayout>
      <h2 className="text-3xl font-bold text-gray-800 mb-8">My Payments</h2>

      {loading ? (
        <p className="text-gray-500">Loading payments...</p>
      ) : payments.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center text-gray-500">
          No payment records found.
        </div>
      ) : (
        <div className="space-y-4">
          {payments.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="bg-white rounded-2xl shadow-lg p-6 flex justify-between items-center"
            >
              <div>
                <p className="font-semibold text-gray-800 text-lg">₹{p.amount}</p>
                <p className="text-gray-400 text-sm">{new Date(p.payment_date).toLocaleDateString()}</p>
              </div>
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${statusColor[p.status]}`}>
                {p.status}
              </span>
            </motion.div>
          ))}
        </div>
      )}
    </StudentLayout>
  );
};

export default StudentPayments;

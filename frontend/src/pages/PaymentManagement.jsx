import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../components/AdminLayout";
import { getPayments, addPayment, updatePayment, deletePayment, getStudents } from "../services/api";
import { exportPaymentsPDF } from "../services/pdfExport";

const PaymentManagement = () => {
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [form, setForm] = useState({ studentId: "", amount: "", status: "pending" });
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchData = () => {
    Promise.all([getPayments(), getStudents()])
      .then(([payRes, studRes]) => {
        setPayments(payRes.data);
        setStudents(studRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editingPayment) {
        await updatePayment(editingPayment.id, { amount: Number(form.amount), status: form.status });
      } else {
        await addPayment({ studentId: Number(form.studentId), amount: Number(form.amount), status: form.status });
      }
      setForm({ studentId: "", amount: "", status: "pending" });
      setShowForm(false);
      setEditingPayment(null);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Error saving payment");
    }
  };

  const handleEdit = (payment) => {
    setEditingPayment(payment);
    setForm({ studentId: payment.studentId, amount: payment.amount, status: payment.status });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this payment record?")) return;
    try {
      await deletePayment(id);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Error deleting payment");
    }
  };

  const statusColor = {
    paid: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
  };

  const totalPaid = payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + Number(p.amount), 0);
  const totalPending = payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + Number(p.amount), 0);

  const filtered = payments.filter((p) =>
    p.student_name?.toLowerCase().includes(search.toLowerCase()) ||
    p.status?.toLowerCase().includes(search.toLowerCase()) ||
    p.amount?.toString().includes(search)
  );

  return (
    <AdminLayout>
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800">Payment Management</h2>
        <div className="flex items-center gap-3">
          <div className="relative">
            <input type="text" placeholder="Search payments..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 pr-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm w-56" />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          </div>
          <button
            onClick={() => exportPaymentsPDF(payments)}
            disabled={payments.length === 0}
            className="px-4 py-2.5 bg-white border rounded-xl text-sm font-semibold hover:bg-gray-50 transition shadow-sm disabled:opacity-40"
            title="Export PDF"
          >
            📄 Export PDF
          </button>
          <button
            onClick={() => { setShowForm(!showForm); setEditingPayment(null); setForm({ studentId: "", amount: "", status: "pending" }); }}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition shadow-md hover:shadow-lg"
          >
            {showForm ? "Cancel" : "+ Add Payment"}
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: "Total Records", value: payments.length, border: "border-blue-500", color: "" },
          { label: "Collected", value: `₹${totalPaid.toLocaleString()}`, border: "border-green-500", color: "text-green-600" },
          { label: "Pending", value: `₹${totalPending.toLocaleString()}`, border: "border-yellow-500", color: "text-yellow-600" },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={`bg-white rounded-2xl shadow-md p-5 border-l-4 ${s.border}`}>
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl shadow-lg p-6 mb-8 grid md:grid-cols-4 gap-4 overflow-hidden"
          >
            {error && <div className="md:col-span-4 p-3 bg-red-100 text-red-700 rounded-xl text-sm">{error}</div>}
            {!editingPayment && (
              <select value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required className="px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition">
                <option value="">Select Student</option>
                {students.map((s) => (<option key={s.id} value={s.id}>{s.name} ({s.email})</option>))}
              </select>
            )}
            <input type="number" placeholder="Amount (₹)" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required min="1" className="px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition">
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
            </select>
            <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition shadow-md">
              {editingPayment ? "Update" : "Add"} Payment
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center text-gray-500">
          {payments.length === 0 ? "No payment records yet." : "No payments match your search."}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Student</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Date</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((p) => (
                <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} whileHover={{ backgroundColor: "rgba(249,250,251,1)" }} className="transition">
                  <td className="px-6 py-4 font-semibold">{p.student_name}</td>
                  <td className="px-6 py-4 font-mono">₹{Number(p.amount).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor[p.status]}`}>{p.status}</span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-sm">{new Date(p.payment_date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button onClick={() => handleEdit(p)} className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition">Edit</button>
                    <button onClick={() => handleDelete(p.id)} className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition">Delete</button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          <div className="px-6 py-3 border-t bg-gray-50 text-xs text-gray-500">
            Showing {filtered.length} of {payments.length} payments
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default PaymentManagement;

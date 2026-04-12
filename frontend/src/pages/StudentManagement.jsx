import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../components/AdminLayout";
import { getStudents, addStudent, updateStudent, deleteStudent, getRooms, exportStudentsData } from "../services/api";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", roomId: "" });
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchData = () => {
    Promise.all([getStudents(), getRooms()])
      .then(([studRes, roomRes]) => {
        setStudents(studRes.data);
        setRooms(roomRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, { roomId: form.roomId || null });
      } else {
        await addStudent({ name: form.name, email: form.email, password: form.password, roomId: form.roomId || null });
      }
      setForm({ name: "", email: "", password: "", roomId: "" });
      setShowForm(false);
      setEditingStudent(null);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Error saving student");
    }
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setForm({ name: student.name, email: student.email, password: "", roomId: student.roomId || "" });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student?")) return;
    try {
      await deleteStudent(id);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Error deleting student");
    }
  };

  const filtered = students.filter((s) =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.email?.toLowerCase().includes(search.toLowerCase()) ||
    s.room_number?.toString().toLowerCase().includes(search.toLowerCase())
  );

  const handleExportPDF = async () => {
    try {
      const res = await exportStudentsData();
      const data = res.data;
      const doc = new jsPDF();

      // Header with gradient-style bar
      doc.setFillColor(11, 30, 61);
      doc.rect(0, 0, 210, 35, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(20);
      doc.setFont("helvetica", "bold");
      doc.text("HostelMS", 14, 16);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text("Student Data Report", 14, 24);
      doc.setFontSize(8);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
      doc.text(`Total Students: ${data.length}`, 140, 30);

      // Table
      const tableData = data.map((s, i) => [
        i + 1,
        s.name || "-",
        s.email || "-",
        s.phone || "-",
        s.room_number || "N/A",
        new Date(s.created_at).toLocaleDateString(),
      ]);

      autoTable(doc, {
        startY: 42,
        head: [["#", "Name", "Email", "Phone", "Room", "Joined"]],
        body: tableData,
        theme: "grid",
        headStyles: {
          fillColor: [79, 70, 229],
          textColor: 255,
          fontStyle: "bold",
          fontSize: 8,
        },
        bodyStyles: { fontSize: 7.5 },
        alternateRowStyles: { fillColor: [245, 247, 255] },
        styles: { cellPadding: 3, lineColor: [220, 220, 230], lineWidth: 0.1 },
        margin: { left: 14, right: 14 },
      });

      // Footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(7);
        doc.setTextColor(150);
        doc.text(`Page ${i} of ${pageCount}`, 14, 290);
        doc.text("HostelMS — Hostel Management System", 105, 290, { align: "center" });
      }

      doc.save(`students-report-${Date.now()}.pdf`);
    } catch {
      alert("Failed to export PDF");
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800">Student Management</h2>
        <div className="flex items-center gap-3">
          <div className="relative">
            <input type="text" placeholder="Search students..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 pr-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm w-56" />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          </div>
          <button
            onClick={handleExportPDF}
            className="px-4 py-2.5 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition shadow-md hover:shadow-lg text-sm"
          >
            📄 Export PDF
          </button>
          <button
            onClick={() => { setShowForm(!showForm); setEditingStudent(null); setForm({ name: "", email: "", password: "", roomId: "" }); }}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition shadow-md hover:shadow-lg"
          >
            {showForm ? "Cancel" : "+ Add Student"}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl shadow-lg p-6 mb-8 overflow-hidden"
          >
            {error && <div className="p-3 bg-red-100 text-red-700 rounded-xl text-sm mb-4">{error}</div>}
            <div className="grid md:grid-cols-2 gap-4">
              {!editingStudent && (
                <>
                  <input type="text" placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" />
                  <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" />
                  <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required className="px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" />
                </>
              )}
              <select value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })} className="px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition">
                <option value="">No Room Assigned</option>
                {rooms.filter((r) => r.status === "available" || (editingStudent && r.id === editingStudent.roomId)).map((r) => (
                  <option key={r.id} value={r.id}>Room {r.room_number} (Cap: {r.capacity})</option>
                ))}
              </select>
            </div>
            <button type="submit" className="mt-4 px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition shadow-md">
              {editingStudent ? "Update Room Assignment" : "Add Student"}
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
          {students.length === 0 ? "No students added yet." : "No students match your search."}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Student</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Email</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Room</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((s) => (
                <motion.tr key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} whileHover={{ backgroundColor: "rgba(249,250,251,1)" }} className="transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {s.profilePic ? (
                        <img src={`${process.env.REACT_APP_API_URL ? process.env.REACT_APP_API_URL.replace('/api', '') : 'http://localhost:5000'}/uploads/avatars/${s.profilePic}`} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center text-sm font-bold shrink-0">
                          {s.name?.charAt(0)?.toUpperCase()}
                        </div>
                      )}
                      <span className="font-semibold">{s.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600 text-sm">{s.email}</td>
                  <td className="px-6 py-4">
                    {s.room_number ? (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">Room {s.room_number}</span>
                    ) : (
                      <span className="text-gray-400 text-sm">Unassigned</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button onClick={() => handleEdit(s)} className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition">Edit</button>
                    <button onClick={() => handleDelete(s.id)} className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition">Delete</button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          <div className="px-6 py-3 border-t bg-gray-50 text-xs text-gray-500">
            Showing {filtered.length} of {students.length} students
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default StudentManagement;

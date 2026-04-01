import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import AdminLayout from "../components/AdminLayout";
import { getStudents, markAttendance, getAttendanceByDate } from "../services/api";
import { exportAttendancePDF } from "../services/pdfExport";

const AttendanceManagement = () => {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [existingAttendance, setExistingAttendance] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getStudents()
      .then((res) => {
        setStudents(res.data);
        const initial = {};
        res.data.forEach((s) => { initial[s.id] = "present"; });
        setAttendance(initial);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (date) {
      getAttendanceByDate(date)
        .then((res) => {
          setExistingAttendance(res.data);
          if (res.data.length > 0) {
            const updated = { ...attendance };
            res.data.forEach((a) => { updated[a.studentId] = a.status; });
            setAttendance(updated);
          }
        })
        .catch(() => {});
    }
  }, [date]); // only re-fetch when date changes

  const handleToggle = (studentId) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: prev[studentId] === "present" ? "absent" : "present",
    }));
  };

  const handleSubmit = async () => {
    setSaving(true);
    setMessage("");
    try {
      const records = students.map((s) => ({
        studentId: s.id,
        status: attendance[s.id] || "present",
      }));
      await markAttendance({ records, date });
      setMessage("Attendance saved successfully!");
    } catch (err) {
      setMessage(err.response?.data?.message || "Error saving attendance");
    } finally {
      setSaving(false);
    }
  };

  const presentCount = Object.values(attendance).filter((v) => v === "present").length;
  const absentCount = Object.values(attendance).filter((v) => v === "absent").length;

  return (
    <AdminLayout>
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800">Attendance</h2>
        <div className="flex items-center gap-3">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <button
            onClick={() => exportAttendancePDF(students, attendance, date)}
            disabled={students.length === 0}
            className="px-4 py-2.5 bg-white border rounded-xl text-sm font-semibold hover:bg-gray-50 transition shadow-sm disabled:opacity-40"
            title="Export PDF"
          >
            📄 Export PDF
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl shadow p-5 border-l-4 border-blue-500">
          <p className="text-sm text-gray-500">Total Students</p>
          <p className="text-2xl font-bold">{students.length}</p>
        </div>
        <div className="bg-white rounded-2xl shadow p-5 border-l-4 border-green-500">
          <p className="text-sm text-gray-500">Present</p>
          <p className="text-2xl font-bold text-green-600">{presentCount}</p>
        </div>
        <div className="bg-white rounded-2xl shadow p-5 border-l-4 border-red-500">
          <p className="text-sm text-gray-500">Absent</p>
          <p className="text-2xl font-bold text-red-600">{absentCount}</p>
        </div>
      </div>

      {message && (
        <div className={`p-3 rounded-xl text-sm mb-6 ${message.includes("Error") ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
          {message}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500">Loading students...</p>
      ) : students.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center text-gray-500">
          No students found. Add students first.
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Student</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Room</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {students.map((s) => (
                  <motion.tr key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-gray-400 text-xs">{s.email}</p>
                    </td>
                    <td className="px-6 py-4 text-sm">{s.room_number || "Unassigned"}</td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleToggle(s.id)}
                        className={`px-5 py-2 rounded-full text-sm font-semibold transition ${
                          attendance[s.id] === "present"
                            ? "bg-green-100 text-green-700 hover:bg-green-200"
                            : "bg-red-100 text-red-700 hover:bg-red-200"
                        }`}
                      >
                        {attendance[s.id] === "present" ? "Present" : "Absent"}
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            onClick={handleSubmit}
            disabled={saving}
            className="px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Attendance"}
          </button>
        </>
      )}
    </AdminLayout>
  );
};

export default AttendanceManagement;

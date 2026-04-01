import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../components/AdminLayout";
import { getRooms, addRoom, updateRoom, deleteRoom } from "../services/api";

const RoomManagement = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [form, setForm] = useState({ room_number: "", capacity: "", status: "available" });
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchRooms = () => {
    getRooms()
      .then((res) => setRooms(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRooms(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editingRoom) {
        await updateRoom(editingRoom.id, form);
      } else {
        await addRoom({ ...form, capacity: Number(form.capacity) });
      }
      setForm({ room_number: "", capacity: "", status: "available" });
      setShowForm(false);
      setEditingRoom(null);
      fetchRooms();
    } catch (err) {
      setError(err.response?.data?.message || "Error saving room");
    }
  };

  const handleEdit = (room) => {
    setEditingRoom(room);
    setForm({ room_number: room.room_number, capacity: room.capacity, status: room.status });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this room?")) return;
    try {
      await deleteRoom(id);
      fetchRooms();
    } catch (err) {
      alert(err.response?.data?.message || "Error deleting room");
    }
  };

  const statusColor = {
    available: "bg-green-100 text-green-700",
    occupied: "bg-orange-100 text-orange-700",
    maintenance: "bg-red-100 text-red-700",
  };

  const filtered = rooms.filter((r) =>
    r.room_number?.toString().toLowerCase().includes(search.toLowerCase()) ||
    r.status?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800">Room Management</h2>
        <div className="flex items-center gap-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search rooms..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm w-56"
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          </div>
          <button
            onClick={() => { setShowForm(!showForm); setEditingRoom(null); setForm({ room_number: "", capacity: "", status: "available" }); }}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition shadow-md hover:shadow-lg"
          >
            {showForm ? "Cancel" : "+ Add Room"}
          </button>
        </div>
      </div>

      {/* FORM */}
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
            <input type="text" placeholder="Room Number" value={form.room_number} onChange={(e) => setForm({ ...form, room_number: e.target.value })} required className="px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" />
            <input type="number" placeholder="Capacity" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} required min="1" className="px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition">
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="maintenance">Maintenance</option>
            </select>
            <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition shadow-md">
              {editingRoom ? "Update" : "Add"} Room
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* TABLE */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center text-gray-500">
          {rooms.length === 0 ? "No rooms added yet. Click \"+Add Room\" to get started." : "No rooms match your search."}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Room #</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Capacity</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((room) => (
                <motion.tr key={room.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} whileHover={{ backgroundColor: "rgba(249,250,251,1)" }} className="transition">
                  <td className="px-6 py-4 font-semibold">{room.room_number}</td>
                  <td className="px-6 py-4">{room.capacity}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor[room.status]}`}>{room.status}</span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button onClick={() => handleEdit(room)} className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition">Edit</button>
                    <button onClick={() => handleDelete(room.id)} className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition">Delete</button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          <div className="px-6 py-3 border-t bg-gray-50 text-xs text-gray-500">
            Showing {filtered.length} of {rooms.length} rooms
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default RoomManagement;

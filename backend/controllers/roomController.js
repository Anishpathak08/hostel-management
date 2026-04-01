const RoomModel = require('../models/roomModel');

// Add a new room (tenant-scoped)
const addRoom = (req, res) => {
  const { room_number, capacity, status } = req.body;
  const tenantId = req.user.tenantId;

  if (!room_number || !capacity) {
    return res.status(400).json({ message: 'Room number and capacity are required' });
  }

  RoomModel.create(room_number, capacity, status || 'available', tenantId, (err) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Room number already exists for this hostel' });
      }
      console.error(err);
      return res.status(500).json({ message: 'Error adding room' });
    }
    res.status(201).json({ message: 'Room added successfully' });
  });
};

// Get all rooms for tenant
const getRooms = (req, res) => {
  const tenantId = req.user.tenantId;

  RoomModel.getByTenant(tenantId, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error fetching rooms' });
    }
    res.status(200).json(results);
  });
};

// Update room
const updateRoom = (req, res) => {
  const { id } = req.params;
  const tenantId = req.user.tenantId;

  RoomModel.update(id, tenantId, req.body, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error updating room' });
    }
    if (results.affectedRows === 0) {
      return res.status(404).json({ message: 'Room not found' });
    }
    res.status(200).json({ message: 'Room updated successfully' });
  });
};

// Delete room
const deleteRoom = (req, res) => {
  const { id } = req.params;
  const tenantId = req.user.tenantId;

  RoomModel.delete(id, tenantId, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error deleting room' });
    }
    if (results.affectedRows === 0) {
      return res.status(404).json({ message: 'Room not found' });
    }
    res.status(200).json({ message: 'Room deleted successfully' });
  });
};

module.exports = { addRoom, getRooms, updateRoom, deleteRoom };

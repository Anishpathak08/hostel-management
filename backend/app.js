// app.js
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const app = express();

// Import database connection (initializes on require)
require('./db');

// Middleware
app.use(cors({
  origin: [process.env.FRONTEND_URL, 'http://localhost:3000'].filter(Boolean),
  credentials: true,
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
const userRoutes = require('./routes/userRoutes');
const roomRoutes = require('./routes/roomRoutes');
const studentRoutes = require('./routes/studentRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const roomSwapRoutes = require('./routes/roomSwapRoutes');
const messMenuRoutes = require('./routes/messMenuRoutes');
const visitorLogRoutes = require('./routes/visitorLogRoutes');
const announcementRoutes = require('./routes/announcementRoutes');
const maintenanceRoutes = require('./routes/maintenanceRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const messageRoutes = require('./routes/messageRoutes');
const inspectionRoutes = require('./routes/inspectionRoutes');
const sosRoutes = require('./routes/sosRoutes');

app.use('/api', userRoutes);
app.use('/api', roomRoutes);
app.use('/api', studentRoutes);
app.use('/api', paymentRoutes);
app.use('/api', complaintRoutes);
app.use('/api', attendanceRoutes);
app.use('/api', dashboardRoutes);
app.use('/api', notificationRoutes);
app.use('/api', roomSwapRoutes);
app.use('/api', messMenuRoutes);
app.use('/api', visitorLogRoutes);
app.use('/api', announcementRoutes);
app.use('/api', maintenanceRoutes);
app.use('/api', leaveRoutes);
app.use('/api', messageRoutes);
app.use('/api', inspectionRoutes);
app.use('/api', sosRoutes);

// Health check
app.get('/', (req, res) => {
  res.send('Hostel Management System API');
});

// Start the server
const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});


import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import RoomManagement from "./pages/RoomManagement";
import StudentManagement from "./pages/StudentManagement";
import PaymentManagement from "./pages/PaymentManagement";
import ComplaintManagement from "./pages/ComplaintManagement";
import AttendanceManagement from "./pages/AttendanceManagement";
import StudentDashboard from "./pages/StudentDashboard";
import StudentPayments from "./pages/StudentPayments";
import StudentComplaints from "./pages/StudentComplaints";
import Settings from "./pages/Settings";

// New feature imports — Admin
import RoomSwapAdmin from "./pages/RoomSwapAdmin";
import MessMenuAdmin from "./pages/MessMenuAdmin";
import VisitorLogAdmin from "./pages/VisitorLogAdmin";
import AnnouncementAdmin from "./pages/AnnouncementAdmin";
import MaintenanceAdmin from "./pages/MaintenanceAdmin";
import LeaveAdmin from "./pages/LeaveAdmin";
import InspectionAdmin from "./pages/InspectionAdmin";
import ChatPage from "./pages/ChatPage";
import SOSAdmin from "./pages/SOSAdmin";

// New feature imports — Student
import StudentRoomSwap from "./pages/StudentRoomSwap";
import StudentMessMenu from "./pages/StudentMessMenu";
import StudentMaintenance from "./pages/StudentMaintenance";
import StudentLeave from "./pages/StudentLeave";
import StudentAnnouncements from "./pages/StudentAnnouncements";

import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import VerifyEmail from "./pages/VerifyEmail";

import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { CompactProvider } from "./context/CompactContext";
import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
        <CompactProvider>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />

          {/* Admin Routes */}
          <Route path="/dashboard" element={<ProtectedRoute allowedRoles={["admin"]}><Dashboard /></ProtectedRoute>} />
          <Route path="/dashboard/rooms" element={<ProtectedRoute allowedRoles={["admin"]}><RoomManagement /></ProtectedRoute>} />
          <Route path="/dashboard/students" element={<ProtectedRoute allowedRoles={["admin"]}><StudentManagement /></ProtectedRoute>} />
          <Route path="/dashboard/payments" element={<ProtectedRoute allowedRoles={["admin"]}><PaymentManagement /></ProtectedRoute>} />
          <Route path="/dashboard/complaints" element={<ProtectedRoute allowedRoles={["admin"]}><ComplaintManagement /></ProtectedRoute>} />
          <Route path="/dashboard/attendance" element={<ProtectedRoute allowedRoles={["admin"]}><AttendanceManagement /></ProtectedRoute>} />
          <Route path="/dashboard/announcements" element={<ProtectedRoute allowedRoles={["admin"]}><AnnouncementAdmin /></ProtectedRoute>} />
          <Route path="/dashboard/mess-menu" element={<ProtectedRoute allowedRoles={["admin"]}><MessMenuAdmin /></ProtectedRoute>} />
          <Route path="/dashboard/visitors" element={<ProtectedRoute allowedRoles={["admin"]}><VisitorLogAdmin /></ProtectedRoute>} />
          <Route path="/dashboard/maintenance" element={<ProtectedRoute allowedRoles={["admin"]}><MaintenanceAdmin /></ProtectedRoute>} />
          <Route path="/dashboard/inspections" element={<ProtectedRoute allowedRoles={["admin"]}><InspectionAdmin /></ProtectedRoute>} />
          <Route path="/dashboard/room-swaps" element={<ProtectedRoute allowedRoles={["admin"]}><RoomSwapAdmin /></ProtectedRoute>} />
          <Route path="/dashboard/leaves" element={<ProtectedRoute allowedRoles={["admin"]}><LeaveAdmin /></ProtectedRoute>} />
          <Route path="/dashboard/chat" element={<ProtectedRoute allowedRoles={["admin"]}><ChatPage /></ProtectedRoute>} />
          <Route path="/dashboard/sos" element={<ProtectedRoute allowedRoles={["admin"]}><SOSAdmin /></ProtectedRoute>} />
          <Route path="/dashboard/settings" element={<ProtectedRoute allowedRoles={["admin"]}><Settings /></ProtectedRoute>} />

          {/* Student Routes */}
          <Route path="/student" element={<ProtectedRoute allowedRoles={["student"]}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/payments" element={<ProtectedRoute allowedRoles={["student"]}><StudentPayments /></ProtectedRoute>} />
          <Route path="/student/complaints" element={<ProtectedRoute allowedRoles={["student"]}><StudentComplaints /></ProtectedRoute>} />
          <Route path="/student/announcements" element={<ProtectedRoute allowedRoles={["student"]}><StudentAnnouncements /></ProtectedRoute>} />
          <Route path="/student/mess-menu" element={<ProtectedRoute allowedRoles={["student"]}><StudentMessMenu /></ProtectedRoute>} />
          <Route path="/student/maintenance" element={<ProtectedRoute allowedRoles={["student"]}><StudentMaintenance /></ProtectedRoute>} />
          <Route path="/student/room-swap" element={<ProtectedRoute allowedRoles={["student"]}><StudentRoomSwap /></ProtectedRoute>} />
          <Route path="/student/leave" element={<ProtectedRoute allowedRoles={["student"]}><StudentLeave /></ProtectedRoute>} />
          <Route path="/student/chat" element={<ProtectedRoute allowedRoles={["student"]}><ChatPage /></ProtectedRoute>} />
          <Route path="/student/settings" element={<ProtectedRoute allowedRoles={["student"]}><Settings /></ProtectedRoute>} />
        </Routes>
        </CompactProvider>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

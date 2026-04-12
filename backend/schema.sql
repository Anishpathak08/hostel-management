
-- Create the database
CREATE DATABASE IF NOT EXISTS hostel_management;
USE hostel_management;

-- ============================================
-- USERS & AUTH
-- ============================================

-- Users table (admins and students)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'student') NOT NULL,
  tenantId INT NOT NULL,
  profilePic VARCHAR(255) DEFAULT NULL,
  phone VARCHAR(20) DEFAULT NULL,
  email_verified TINYINT(1) DEFAULT 0,
  is_first_login TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Email verification codes
CREATE TABLE IF NOT EXISTS email_verifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  code VARCHAR(6) NOT NULL,
  type ENUM('registration', 'first_login', 'email_change') NOT NULL,
  expires_at DATETIME NOT NULL,
  used TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Password reset tokens
CREATE TABLE IF NOT EXISTS password_resets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  token VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  used TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- ROOMS & STUDENTS
-- ============================================

-- Rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  room_number VARCHAR(10) NOT NULL,
  capacity INT NOT NULL,
  status ENUM('available', 'occupied', 'maintenance') DEFAULT 'available',
  tenantId INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_room_tenant (room_number, tenantId)
);

-- Students table (links user to a room)
CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  roomId INT,
  tenantId INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (roomId) REFERENCES rooms(id) ON DELETE SET NULL
);

-- ============================================
-- PAYMENTS & COMPLAINTS
-- ============================================

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  studentId INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  status ENUM('pending', 'paid') DEFAULT 'pending',
  tenantId INT NOT NULL,
  payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (studentId) REFERENCES students(id) ON DELETE CASCADE
);

-- Complaints table
CREATE TABLE IF NOT EXISTS complaints (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  complaint_text TEXT NOT NULL,
  status ENUM('pending', 'resolved') DEFAULT 'pending',
  tenantId INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- ATTENDANCE
-- ============================================

-- Attendance table
CREATE TABLE IF NOT EXISTS attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  studentId INT NOT NULL,
  status ENUM('present', 'absent') DEFAULT 'present',
  tenantId INT NOT NULL,
  attendance_date DATE NOT NULL,
  FOREIGN KEY (studentId) REFERENCES students(id) ON DELETE CASCADE,
  UNIQUE KEY unique_attendance (studentId, attendance_date)
);

-- ============================================
-- NOTIFICATIONS
-- ============================================

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT,
  tenantId INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type ENUM('info', 'warning', 'success', 'error') DEFAULT 'info',
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- ANNOUNCEMENTS
-- ============================================

-- Announcements table
CREATE TABLE IF NOT EXISTS announcements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admin_id INT,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  priority ENUM('normal', 'urgent') DEFAULT 'normal',
  is_pinned TINYINT(4) DEFAULT 0,
  tenantId INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- LEAVE & MAINTENANCE REQUESTS
-- ============================================

-- Leave requests table
CREATE TABLE IF NOT EXISTS leave_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT,
  leave_type ENUM('outing', 'leave') DEFAULT 'leave',
  from_date DATE,
  to_date DATE,
  reason TEXT,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  admin_notes TEXT,
  pass_code VARCHAR(20) DEFAULT NULL,
  tenantId INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Maintenance requests table
CREATE TABLE IF NOT EXISTS maintenance_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT,
  room_number VARCHAR(20),
  category ENUM('plumbing', 'electrical', 'furniture', 'cleaning', 'other') DEFAULT 'other',
  description TEXT,
  photo VARCHAR(255) DEFAULT NULL,
  priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
  status ENUM('pending', 'in_progress', 'resolved') DEFAULT 'pending',
  admin_notes TEXT,
  tenantId INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Room swap requests table
CREATE TABLE IF NOT EXISTS room_swap_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  requester_id INT,
  current_room VARCHAR(20),
  requested_room VARCHAR(20),
  reason TEXT,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  admin_notes TEXT,
  tenantId INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- MESS MENU & FEEDBACK
-- ============================================

-- Mess menu table
CREATE TABLE IF NOT EXISTS mess_menu (
  id INT AUTO_INCREMENT PRIMARY KEY,
  day_of_week TINYINT NOT NULL,
  meal_type ENUM('breakfast', 'lunch', 'snacks', 'dinner') NOT NULL,
  items TEXT,
  tenantId INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Meal feedback table
CREATE TABLE IF NOT EXISTS meal_feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT,
  meal_date DATE,
  meal_type ENUM('breakfast', 'lunch', 'snacks', 'dinner'),
  rating TINYINT,
  comment TEXT,
  tenantId INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- MESSAGES & CHAT
-- ============================================

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT,
  receiver_id INT,
  message TEXT,
  is_read TINYINT(4) DEFAULT 0,
  tenantId INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- INSPECTIONS & VISITORS
-- ============================================

-- Room inspections table
CREATE TABLE IF NOT EXISTS room_inspections (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admin_id INT,
  room_number VARCHAR(20),
  inspection_date DATE,
  cleanliness TINYINT DEFAULT 3,
  damage TINYINT DEFAULT 3,
  furniture TINYINT DEFAULT 3,
  electrical TINYINT DEFAULT 3,
  overall_rating TINYINT DEFAULT 3,
  notes TEXT,
  tenantId INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Visitor log table
CREATE TABLE IF NOT EXISTS visitor_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT,
  visitor_name VARCHAR(255),
  visitor_phone VARCHAR(20),
  relationship VARCHAR(100),
  purpose VARCHAR(255),
  check_in DATETIME,
  check_out DATETIME DEFAULT NULL,
  tenantId INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- SOS EMERGENCY ALERTS
-- ============================================

-- SOS alerts table
CREATE TABLE IF NOT EXISTS sos_alerts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT,
  room_number VARCHAR(10),
  message TEXT,
  status ENUM('active', 'resolved') DEFAULT 'active',
  resolvedBy INT DEFAULT NULL,
  resolved_at TIMESTAMP NULL DEFAULT NULL,
  tenantId INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);


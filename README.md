# 🏨 Hostel Management System

A full-stack multi-tenant Hostel Management System built with **React**, **Node.js**, **Express**, and **MySQL**. It provides separate dashboards for administrators and students to manage day-to-day hostel operations including room allocation, attendance, complaints, payments, mess menus, and more.

---

## 🛠 Tech Stack

### Backend
- **Node.js** + **Express** — REST API server
- **MySQL** — Relational database (via `mysql2`)
- **JWT** — Token-based authentication
- **Bcrypt** — Password hashing
- **Multer** — File uploads (avatars, photos)

### Frontend
- **React 18** — UI framework
- **React Router v6** — Client-side routing
- **Tailwind CSS** — Utility-first styling
- **Framer Motion** — Animations
- **Axios** — HTTP client
- **Recharts** — Dashboard charts & analytics
- **jsPDF** — PDF report generation

---

## ✨ Features

### Admin Modules
| Module | Description |
|---|---|
| **Dashboard** | Analytics overview with charts and stat cards |
| **Student Management** | Add, edit, and manage student records |
| **Room Management** | Create rooms, assign students, track vacancies |
| **Room Swap Requests** | Approve or reject student room change requests |
| **Attendance** | Mark and view daily attendance records |
| **Payment Management** | Track student fee payments and dues |
| **Complaint Management** | Review, assign, and resolve student complaints |
| **Maintenance Requests** | Manage facility repair and maintenance work |
| **Leave Management** | Approve/reject leave applications with pass codes |
| **Mess Menu** | Plan and publish weekly meal schedules |
| **Announcements** | Post pinned/priority hostel-wide announcements |
| **Room Inspections** | Schedule and record room inspections with ratings |
| **Visitor Log** | Track visitor check-in and check-out |
| **Messaging** | Direct communication with students |
| **Notifications** | System-wide alerts for users |

### Student Modules
| Module | Description |
|---|---|
| **Dashboard** | Personal overview with quick actions |
| **Complaints** | Submit and track complaint status |
| **Maintenance** | Request facility repairs |
| **Leave Applications** | Apply for leave with auto-generated pass codes |
| **Room Swap** | Request room changes |
| **Payments** | View fee payment status and history |
| **Mess Menu** | View weekly meal schedules and give feedback |
| **Announcements** | View hostel announcements |
| **Messaging** | Chat with hostel admins |
| **Settings** | Update profile and preferences |

### Other Highlights
- **Multi-tenant architecture** — Data isolation using `tenantId`
- **Role-based access control** — Separate admin and student routes
- **Dark / Light theme** toggle
- **PDF export** for reports
- **Responsive design** — Mobile-friendly UI with Tailwind CSS

---

## 📁 Project Structure

```
hostel-management/
├── backend/
│   ├── app.js                 # Express server entry point
│   ├── db.js                  # MySQL connection pool
│   ├── schema.sql             # Database schema (16 tables)
│   ├── middleware/
│   │   └── auth.js            # JWT authentication middleware
│   ├── models/                # Database query functions
│   ├── controllers/           # Request handlers
│   ├── routes/                # API route definitions
│   └── uploads/               # User-uploaded files
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx            # Root component with routing
│   │   ├── components/        # Reusable UI components
│   │   ├── context/           # Auth & Theme context providers
│   │   ├── pages/             # Page components (Admin + Student)
│   │   ├── services/          # API service layer (Axios)
│   │   └── assets/            # Static assets
│   └── tailwind.config.js
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites
- **Node.js** (v16 or above)
- **MySQL** (v8 or above)

### 1. Clone the repository
```bash
git clone https://github.com/Anishpathak08/hostel-management.git
cd hostel-management
```

### 2. Set up the database
- Create a MySQL database
- Run the schema file to create all tables:
```bash
mysql -u your_username -p your_database < backend/schema.sql
```

### 3. Configure environment variables
Create a `backend/.env` file:
```env
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=your_database_name
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

### 4. Install dependencies & start

**Backend:**
```bash
cd backend
npm install
npm start
```

**Frontend:**
```bash
cd frontend
npm install
npm start
```

The frontend runs on `http://localhost:3000` and the backend API on `http://localhost:5000`.

---

## 🗄 Database Schema

The system uses **16 MySQL tables**:

| Table | Purpose |
|---|---|
| `users` | Admin and student accounts |
| `students` | Student personal details |
| `rooms` | Room info and occupancy |
| `payments` | Fee payment records |
| `complaints` | Student complaints |
| `attendance` | Daily attendance |
| `notifications` | System notifications |
| `room_swap_requests` | Room change requests |
| `mess_menu` | Daily meal schedules |
| `meal_feedback` | Meal ratings and comments |
| `visitor_log` | Visitor entry records |
| `announcements` | Hostel announcements |
| `maintenance_requests` | Repair requests |
| `leave_requests` | Leave applications |
| `messages` | User-to-user messages |
| `room_inspections` | Inspection reports |

---

## 🔗 API Endpoints

All API routes are prefixed with `/api`:

| Route | Description |
|---|---|
| `/api/auth/register` | User registration |
| `/api/auth/login` | User login |
| `/api/rooms` | Room CRUD |
| `/api/students` | Student management |
| `/api/payments` | Payment tracking |
| `/api/complaints` | Complaint handling |
| `/api/attendance` | Attendance records |
| `/api/announcements` | Announcements CRUD |
| `/api/mess-menu` | Meal menu management |
| `/api/visitor-log` | Visitor tracking |
| `/api/maintenance` | Maintenance requests |
| `/api/inspections` | Room inspections |
| `/api/room-swaps` | Room swap requests |
| `/api/leave` | Leave management |
| `/api/messages` | Messaging |
| `/api/notifications` | Notifications |
| `/api/dashboard` | Dashboard analytics |

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

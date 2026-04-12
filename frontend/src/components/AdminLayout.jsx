import { motion } from "framer-motion";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import NotificationDropdown from "./NotificationDropdown";
import ThemeToggle from "./ThemeToggle";
import { useCompact } from "../context/CompactContext";

const sidebarLinks = [
  { label: "Dashboard", path: "/dashboard", icon: "📊" },
  { label: "Rooms", path: "/dashboard/rooms", icon: "🛏️" },
  { label: "Students", path: "/dashboard/students", icon: "🎓" },
  { label: "Attendance", path: "/dashboard/attendance", icon: "📋" },
  { label: "Payments", path: "/dashboard/payments", icon: "💳" },
  { label: "Complaints", path: "/dashboard/complaints", icon: "⚠️" },
  { section: "Management" },
  { label: "Announcements", path: "/dashboard/announcements", icon: "📢" },
  { label: "Mess Menu", path: "/dashboard/mess-menu", icon: "🍽️" },
  { label: "Visitor Log", path: "/dashboard/visitors", icon: "🚪" },
  { label: "Maintenance", path: "/dashboard/maintenance", icon: "🔧" },
  { label: "Inspections", path: "/dashboard/inspections", icon: "🔍" },
  { label: "Room Swaps", path: "/dashboard/room-swaps", icon: "🔄" },
  { label: "Leave Requests", path: "/dashboard/leaves", icon: "🎫" },
  { label: "Chat", path: "/dashboard/chat", icon: "💬" },
  { label: "SOS Alerts", path: "/dashboard/sos", icon: "🚨" },
  { section: "Account" },
  { label: "Settings", path: "/dashboard/settings", icon: "⚙️" },
];

const AdminLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const { isDark } = useTheme();
  const { isCompact } = useCompact();
  const navigate = useNavigate();

  return (
    <div className={`min-h-screen flex ${isDark ? "dark-theme" : ""}`}>
      {/* SIDEBAR */}
      <aside className={`${isCompact ? "w-52" : "w-64"} text-white flex flex-col fixed h-full z-20 ${
        isDark ? "bg-[#0a101e]" : "bg-[#0B1E3D]"
      }`}>
        <div
          className={`${isCompact ? "px-4 py-3" : "px-6 py-6"} text-2xl font-bold border-b border-white/10 cursor-pointer`}
          onClick={() => navigate("/dashboard")}
        >
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-violet-400">
            HostelMS
          </span>
        </div>

        <nav className={`flex-1 px-4 ${isCompact ? "py-3 space-y-0.5" : "py-6 space-y-1"} text-sm overflow-y-auto`}>
          {sidebarLinks.map((item, i) =>
            item.section ? (
              <p key={i} className="text-[10px] uppercase tracking-wider text-white/30 font-semibold px-4 pt-4 pb-1">{item.section}</p>
            ) : (
            <NavLink
              key={i}
              to={item.path}
              end={item.path === "/dashboard"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 ${isCompact ? "py-1.5" : "py-2.5"} rounded-lg transition ${
                  isActive
                    ? "bg-blue-600/30 text-white font-semibold"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </NavLink>
            )
          )}
        </nav>

        <div className={`px-4 ${isCompact ? "py-2" : "py-4"} border-t border-white/10`}>
          <button
            onClick={logout}
            className={`w-full px-4 ${isCompact ? "py-2" : "py-3"} rounded-lg text-sm text-white/70 hover:bg-red-500/20 hover:text-red-300 transition text-left`}
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <div className={`flex-1 ${isCompact ? "ml-52" : "ml-64"} ${isDark ? "bg-[#0e1420]" : "bg-gray-50"}`}>
        {/* TOP BAR */}
        <header className={`sticky top-0 z-10 backdrop-blur ${isCompact ? "px-4 py-2" : "px-8 py-4"} flex justify-between items-center border-b ${
          isDark
            ? "bg-[#151c2c]/80 border-white/[0.06]"
            : "bg-white/80 border-gray-200"
        }`}>
          <h1 className={`text-lg font-semibold ${isDark ? "text-gray-200" : "text-gray-700"}`}>
            Admin Panel
          </h1>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <NotificationDropdown />
            <div className="text-right text-sm">
              <p className={`font-semibold ${isDark ? "text-white" : "text-gray-800"}`}>{user?.name}</p>
              <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>{user?.email}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm overflow-hidden">
              {user?.profilePic ? (
                <img src={`${process.env.REACT_APP_API_URL ? process.env.REACT_APP_API_URL.replace('/api', '') : 'http://localhost:5000'}/uploads/avatars/${user.profilePic}`} alt="" className="w-full h-full object-cover" />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || "A"
              )}
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <motion.main
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className={isCompact ? "p-4" : "p-8"}
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
};

export default AdminLayout;

import { motion } from "framer-motion";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import NotificationDropdown from "./NotificationDropdown";
import ThemeToggle from "./ThemeToggle";
import { useCompact } from "../context/CompactContext";
import SOSButton from "./SOSButton";
import FAQChatbot from "./FAQChatbot";

const studentLinks = [
  { label: "My Dashboard", path: "/student", icon: "🏠" },
  { label: "My Payments", path: "/student/payments", icon: "💳" },
  { label: "My Complaints", path: "/student/complaints", icon: "📢" },
  { section: "Services" },
  { label: "Announcements", path: "/student/announcements", icon: "📢" },
  { label: "Mess Menu", path: "/student/mess-menu", icon: "🍽️" },
  { label: "Maintenance", path: "/student/maintenance", icon: "🔧" },
  { label: "Room Swap", path: "/student/room-swap", icon: "🔄" },
  { label: "Leave/Outing", path: "/student/leave", icon: "🎫" },
  { label: "Chat", path: "/student/chat", icon: "💬" },
  { section: "Account" },
  { label: "Settings", path: "/student/settings", icon: "⚙️" },
];

const StudentLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const { isDark } = useTheme();
  const { isCompact } = useCompact();
  const navigate = useNavigate();

  return (
    <div className={`min-h-screen flex ${isDark ? "dark-theme" : ""}`}>
      {/* SIDEBAR */}
      <aside className={`${isCompact ? "w-52" : "w-64"} text-white flex flex-col fixed h-full z-20 ${
        isDark ? "bg-[#0d0f1a]" : "bg-[#1a1a2e]"
      }`}>
        <div
          className={`${isCompact ? "px-4 py-3" : "px-6 py-6"} border-b border-white/10 cursor-pointer`}
          onClick={() => navigate("/student")}
        >
          <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-pink-400">
            HostelMS
          </span>
          <p className="text-xs text-white/50 mt-1">Student Portal</p>
        </div>

        <nav className={`flex-1 px-4 ${isCompact ? "py-3 space-y-0.5" : "py-6 space-y-1"} text-sm overflow-y-auto`}>
          {studentLinks.map((item, i) =>
            item.section ? (
              <p key={i} className="text-[10px] uppercase tracking-wider text-white/30 font-semibold px-4 pt-4 pb-1">{item.section}</p>
            ) : (
            <NavLink
              key={i}
              to={item.path}
              end={item.path === "/student"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 ${isCompact ? "py-1.5" : "py-2.5"} rounded-lg transition ${
                  isActive
                    ? "bg-violet-600/30 text-white font-semibold"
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
            Student Portal
          </h1>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <NotificationDropdown />
            <div className="text-right text-sm">
              <p className={`font-semibold ${isDark ? "text-white" : "text-gray-800"}`}>{user?.name}</p>
              <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>{user?.email}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-violet-600 text-white flex items-center justify-center font-bold text-sm overflow-hidden">
              {user?.profilePic ? (
                <img src={`${process.env.REACT_APP_API_URL ? process.env.REACT_APP_API_URL.replace('/api', '') : 'http://localhost:5000'}/uploads/avatars/${user.profilePic}`} alt="" className="w-full h-full object-cover" />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || "S"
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

      <SOSButton />
      <FAQChatbot />
    </div>
  );
};

export default StudentLayout;

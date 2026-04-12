import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useCompact } from "../context/CompactContext";
import AdminLayout from "../components/AdminLayout";
import StudentLayout from "../components/StudentLayout";
import { getProfile, updateProfile, changePassword, uploadAvatar, exportMyData } from "../services/api";

const AVATAR_BASE = `${process.env.REACT_APP_API_URL ? process.env.REACT_APP_API_URL.replace('/api', '') : 'http://localhost:5000'}/uploads/avatars/`;

const tabs = [
  { id: "profile", label: "Profile", icon: "👤" },
  { id: "security", label: "Security", icon: "🔒" },
  { id: "preferences", label: "Preferences", icon: "⚙️" },
];

const Settings = () => {
  const { user, updateUser } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { isCompact, setIsCompact } = useCompact();
  const fileRef = useRef(null);
  const isAdmin = user?.role === "admin";
  const Layout = isAdmin ? AdminLayout : StudentLayout;

  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);

  // Profile form
  const [form, setForm] = useState({ name: "", email: "", phone: "" });

  // Password form
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);

  // Preferences
  const [emailNotifs, setEmailNotifs] = useState(() => localStorage.getItem("hostelms-email-notifs") !== "false");
  const compactMode = isCompact;
  const setCompactMode = setIsCompact;

  useEffect(() => {
    getProfile()
      .then((res) => {
        const p = res.data;
        setForm({ name: p.name || "", email: p.email || "", phone: p.phone || "" });
        if (p.profilePic) setAvatarPreview(AVATAR_BASE + p.profilePic);
      })
      .catch(() => {
        // fallback to local user
        setForm({ name: user?.name || "", email: user?.email || "", phone: user?.phone || "" });
      })
      .finally(() => setLoading(false));
  }, [user]);

  const flash = (type, text) => {
    setMsg({ type, text });
    setTimeout(() => setMsg({ type: "", text: "" }), 4000);
  };

  // Handle avatar selection
  const onAvatarSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return flash("error", "Image must be under 5 MB");
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  // Save profile
  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return flash("error", "Name and email are required");
    setSaving(true);
    try {
      // Upload avatar first if changed
      if (avatarFile) {
        const fd = new FormData();
        fd.append("avatar", avatarFile);
        const avRes = await uploadAvatar(fd);
        updateUser({ profilePic: avRes.data.profilePic });
        setAvatarFile(null);
      }
      const res = await updateProfile(form);
      updateUser({ name: res.data.user.name, email: res.data.user.email, phone: res.data.user.phone });
      flash("success", "Profile updated successfully!");
    } catch (err) {
      flash("error", err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  // Change password
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) return flash("error", "New passwords don't match");
    if (pwForm.newPassword.length < 6) return flash("error", "Password must be at least 6 characters");
    setSaving(true);
    try {
      await changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      flash("success", "Password changed successfully!");
    } catch (err) {
      flash("error", err.response?.data?.message || "Failed to change password");
    } finally {
      setSaving(false);
    }
  };

  // Save preferences
  const handlePreferencesSave = () => {
    localStorage.setItem("hostelms-email-notifs", emailNotifs);
    localStorage.setItem("hostelms-compact", compactMode);
    flash("success", "Preferences saved!");
  };

  const getInitials = () => {
    const n = form.name || user?.name || "U";
    return n.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
  };

  const profileGradient = isAdmin
    ? "from-blue-500 to-indigo-600"
    : "from-violet-500 to-purple-600";

  const accentColor = isAdmin ? "indigo" : "violet";

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        {/* Page Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Settings</h2>
          <p className="text-sm text-gray-500 mt-1">Manage your account, security, and preferences</p>
        </motion.div>

        {/* Flash Message */}
        <AnimatePresence>
          {msg.text && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`mb-6 px-5 py-3 rounded-xl text-sm font-medium ${
                msg.type === "success"
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-red-50 text-red-700 border border-red-200"
              }`}
            >
              {msg.type === "success" ? "✅" : "❌"} {msg.text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 p-1 bg-gray-100 rounded-xl w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? `bg-white shadow-md text-${accentColor}-600 font-semibold`
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {/* ═══════ PROFILE TAB ═══════ */}
            {activeTab === "profile" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                {/* Avatar Card */}
                <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 mb-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-6">Profile Picture</h3>
                  <div className="flex items-center gap-6">
                    <div className="relative group">
                      {avatarPreview ? (
                        <img
                          src={avatarPreview}
                          alt="Profile"
                          className="w-24 h-24 rounded-2xl object-cover shadow-lg"
                        />
                      ) : (
                        <div className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${profileGradient} text-white flex items-center justify-center text-2xl font-bold shadow-lg`}>
                          {getInitials()}
                        </div>
                      )}
                      <button
                        onClick={() => fileRef.current?.click()}
                        className="absolute inset-0 bg-black/40 rounded-2xl opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-sm font-medium"
                      >
                        📷 Change
                      </button>
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/jpeg,image/png,image/gif,image/webp"
                        className="hidden"
                        onChange={onAvatarSelect}
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{form.name || "Your Name"}</p>
                      <p className="text-sm text-gray-500">{form.email}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        JPG, PNG, GIF or WebP. Max 5 MB.
                      </p>
                      <button
                        onClick={() => fileRef.current?.click()}
                        className={`mt-3 px-4 py-2 rounded-lg text-sm font-medium bg-${accentColor}-50 text-${accentColor}-600 hover:bg-${accentColor}-100 transition`}
                      >
                        Upload New Photo
                      </button>
                    </div>
                  </div>
                </div>

                {/* Profile Form */}
                <form onSubmit={handleProfileSave} className="bg-white rounded-2xl shadow-md border border-gray-100 p-8">
                  <h3 className="text-lg font-bold text-gray-800 mb-6">Personal Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition outline-none text-sm"
                        placeholder="Enter your name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition outline-none text-sm"
                        placeholder="your@email.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition outline-none text-sm"
                        placeholder="+91 98765 43210"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                      <input
                        type="text"
                        value={user?.role === "admin" ? "Administrator" : "Student"}
                        disabled
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 text-sm cursor-not-allowed"
                      />
                    </div>
                  </div>
                  <div className="mt-6 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setForm({ name: user?.name || "", email: user?.email || "", phone: user?.phone || "" });
                        setAvatarPreview(user?.profilePic ? AVATAR_BASE + user.profilePic : null);
                        setAvatarFile(null);
                      }}
                      className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 transition"
                    >
                      Reset
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className={`px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r ${profileGradient} hover:shadow-lg hover:shadow-indigo-500/25 transition disabled:opacity-50`}
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>

                {/* Account Info Card */}
                <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 mt-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Account Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                      <p className="text-xs text-blue-600 font-medium uppercase tracking-wider">Account ID</p>
                      <p className="text-lg font-bold text-blue-700 mt-1">#{user?.id}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-violet-50 border border-violet-100">
                      <p className="text-xs text-violet-600 font-medium uppercase tracking-wider">Tenant ID</p>
                      <p className="text-lg font-bold text-violet-700 mt-1">#{user?.tenantId}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
                      <p className="text-xs text-emerald-600 font-medium uppercase tracking-wider">Status</p>
                      <p className="text-lg font-bold text-emerald-700 mt-1">Active ✓</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ═══════ SECURITY TAB ═══════ */}
            {activeTab === "security" && (
              <motion.div
                key="security"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <form onSubmit={handlePasswordChange} className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 mb-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-2">Change Password</h3>
                  <p className="text-sm text-gray-500 mb-6">Ensure your account stays secure by using a strong password</p>
                  <div className="space-y-5 max-w-md">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                      <div className="relative">
                        <input
                          type={showCurrentPw ? "text" : "password"}
                          value={pwForm.currentPassword}
                          onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition outline-none text-sm pr-12"
                          placeholder="Enter current password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPw(!showCurrentPw)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm"
                        >
                          {showCurrentPw ? "🙈" : "👁️"}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                      <div className="relative">
                        <input
                          type={showNewPw ? "text" : "password"}
                          value={pwForm.newPassword}
                          onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition outline-none text-sm pr-12"
                          placeholder="Enter new password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPw(!showNewPw)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm"
                        >
                          {showNewPw ? "🙈" : "👁️"}
                        </button>
                      </div>
                      {pwForm.newPassword && (
                        <div className="mt-2">
                          <div className="flex gap-1">
                            {[1, 2, 3, 4].map((i) => (
                              <div
                                key={i}
                                className={`h-1.5 flex-1 rounded-full transition ${
                                  pwForm.newPassword.length >= i * 3
                                    ? i <= 1
                                      ? "bg-red-400"
                                      : i <= 2
                                      ? "bg-orange-400"
                                      : i <= 3
                                      ? "bg-yellow-400"
                                      : "bg-green-400"
                                    : "bg-gray-200"
                                }`}
                              />
                            ))}
                          </div>
                          <p className="text-xs text-gray-400 mt-1">
                            {pwForm.newPassword.length < 6
                              ? "Too short — minimum 6 characters"
                              : pwForm.newPassword.length < 9
                              ? "Fair"
                              : pwForm.newPassword.length < 12
                              ? "Good"
                              : "Strong 💪"}
                          </p>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                      <input
                        type="password"
                        value={pwForm.confirmPassword}
                        onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                        className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-indigo-500/20 transition outline-none text-sm ${
                          pwForm.confirmPassword && pwForm.confirmPassword !== pwForm.newPassword
                            ? "border-red-300 focus:border-red-400"
                            : "border-gray-200 focus:border-indigo-400"
                        }`}
                        placeholder="Confirm new password"
                      />
                      {pwForm.confirmPassword && pwForm.confirmPassword !== pwForm.newPassword && (
                        <p className="text-xs text-red-500 mt-1">Passwords don't match</p>
                      )}
                    </div>
                  </div>
                  <div className="mt-6">
                    <button
                      type="submit"
                      disabled={saving || !pwForm.currentPassword || !pwForm.newPassword || pwForm.newPassword !== pwForm.confirmPassword}
                      className={`px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r ${profileGradient} hover:shadow-lg hover:shadow-indigo-500/25 transition disabled:opacity-50`}
                    >
                      {saving ? "Updating..." : "Update Password"}
                    </button>
                  </div>
                </form>

                {/* Active Sessions */}
                <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8">
                  <h3 className="text-lg font-bold text-gray-800 mb-2">Login Sessions</h3>
                  <p className="text-sm text-gray-500 mb-4">Your current active session</p>
                  <div className="p-4 rounded-xl bg-green-50 border border-green-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center text-lg">🖥️</div>
                      <div>
                        <p className="text-sm font-semibold text-gray-800">Current Browser</p>
                        <p className="text-xs text-gray-500">Active now · This device</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">Active</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ═══════ PREFERENCES TAB ═══════ */}
            {activeTab === "preferences" && (
              <motion.div
                key="preferences"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 mb-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-6">Appearance</h3>
                  <div className="space-y-5">
                    {/* Theme Toggle */}
                    <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{isDark ? "🌙" : "☀️"}</span>
                        <div>
                          <p className="font-semibold text-gray-800 text-sm">Dark Mode</p>
                          <p className="text-xs text-gray-500">Switch between light and dark theme</p>
                        </div>
                      </div>
                      <button
                        onClick={toggleTheme}
                        className={`relative w-14 h-7 rounded-full transition-colors ${isDark ? "bg-indigo-600" : "bg-gray-300"}`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow-md transition-transform ${
                            isDark ? "translate-x-7" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Compact Mode */}
                    <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">📐</span>
                        <div>
                          <p className="font-semibold text-gray-800 text-sm">Compact Mode</p>
                          <p className="text-xs text-gray-500">Reduce spacing for more content</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setCompactMode(!compactMode)}
                        className={`relative w-14 h-7 rounded-full transition-colors ${compactMode ? "bg-indigo-600" : "bg-gray-300"}`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow-md transition-transform ${
                            compactMode ? "translate-x-7" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 mb-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-6">Notifications</h3>
                  <div className="space-y-5">
                    <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">🔔</span>
                        <div>
                          <p className="font-semibold text-gray-800 text-sm">Push Notifications</p>
                          <p className="text-xs text-gray-500">Receive in-app notifications</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setEmailNotifs(!emailNotifs)}
                        className={`relative w-14 h-7 rounded-full transition-colors ${emailNotifs ? "bg-indigo-600" : "bg-gray-300"}`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow-md transition-transform ${
                            emailNotifs ? "translate-x-7" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handlePreferencesSave}
                    className={`px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r ${profileGradient} hover:shadow-lg hover:shadow-indigo-500/25 transition`}
                  >
                    Save Preferences
                  </button>
                </div>

                {/* Danger Zone */}
                <div className="bg-white rounded-2xl shadow-md border border-red-100 p-8 mt-6">
                  <h3 className="text-lg font-bold text-red-600 mb-2">Danger Zone</h3>
                  <p className="text-sm text-gray-500 mb-4">Irreversible actions for your account</p>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-red-50 border border-red-100">
                    <div>
                      <p className="font-semibold text-red-700 text-sm">Export My Data</p>
                      <p className="text-xs text-gray-500">Download all your data as JSON</p>
                    </div>
                    <button
                      onClick={async () => {
                        try {
                          const res = await exportMyData();
                          const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: "application/json" });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = `my-data-${Date.now()}.json`;
                          a.click();
                          URL.revokeObjectURL(url);
                          flash("success", "Data exported successfully!");
                        } catch {
                          flash("error", "Failed to export data");
                        }
                      }}
                      className="px-4 py-2 rounded-lg text-sm font-medium text-red-600 border border-red-200 hover:bg-red-100 transition"
                    >
                      Export
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </Layout>
  );
};

export default Settings;

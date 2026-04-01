import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { triggerSOS } from "../services/api";

const SOSButton = () => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  const handleSend = async () => {
    setSending(true);
    try {
      await triggerSOS({ message: message || "Emergency! Need immediate help!" });
      setResult({ type: "success", text: "SOS sent! Help is on the way." });
      setMessage("");
      setTimeout(() => { setResult(null); setOpen(false); }, 3000);
    } catch (err) {
      setResult({ type: "error", text: err.response?.data?.message || "Failed to send SOS" });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Floating SOS Button */}
      <motion.button
        onClick={() => setOpen(true)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-6 z-50 w-16 h-16 rounded-full bg-red-600 text-white shadow-lg shadow-red-600/40 flex items-center justify-center text-xl font-extrabold hover:bg-red-700 transition"
        title="Emergency SOS"
      >
        <span className="absolute w-full h-full rounded-full bg-red-600 animate-ping opacity-30" />
        <span className="relative">SOS</span>
      </motion.button>

      {/* Modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={() => !sending && setOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden"
            >
              {/* Header */}
              <div className="bg-red-600 text-white px-6 py-5">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🚨</span>
                  <div>
                    <h3 className="text-xl font-bold">Emergency SOS</h3>
                    <p className="text-red-100 text-sm">Alert all admins immediately</p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                {result ? (
                  <div className={`p-4 rounded-xl text-center ${result.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                    <span className="text-2xl block mb-2">{result.type === "success" ? "✅" : "❌"}</span>
                    <p className="font-semibold">{result.text}</p>
                  </div>
                ) : (
                  <>
                    <p className="text-gray-600 text-sm mb-4">
                      This will send an emergency alert to all hostel administrators with your room number.
                      Use only for genuine emergencies.
                    </p>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Describe the emergency (optional)..."
                      rows={3}
                      className="w-full border rounded-xl p-3 text-sm focus:ring-2 focus:ring-red-500 outline-none resize-none"
                    />
                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={() => setOpen(false)}
                        disabled={sending}
                        className="flex-1 px-4 py-3 border rounded-xl text-sm font-semibold hover:bg-gray-50 transition"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSend}
                        disabled={sending}
                        className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 transition disabled:opacity-50"
                      >
                        {sending ? "Sending..." : "🚨 Send SOS Alert"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default SOSButton;

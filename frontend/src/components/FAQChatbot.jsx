import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ── FAQ Knowledge Base ──────────────────────────────
const FAQ_DATA = [
  {
    keywords: ["mess", "food", "meal", "breakfast", "lunch", "dinner", "canteen", "menu", "eating", "dining"],
    question: "What are the mess timings?",
    answer: "🍽️ **Mess Timings:**\n• Breakfast: 7:30 AM – 9:00 AM\n• Lunch: 12:30 PM – 2:00 PM\n• Snacks: 4:30 PM – 5:30 PM\n• Dinner: 7:30 PM – 9:00 PM\n\nCheck the **Mess Menu** page for today's menu.",
  },
  {
    keywords: ["leave", "outing", "go home", "permission", "gate pass", "absent", "vacation", "holiday"],
    question: "How do I apply for leave / outing?",
    answer: "🎫 Go to **Leave/Outing** in the sidebar → Click **Request Leave** → Fill in dates and reason → Submit.\n\nYour request will be reviewed by the admin. You'll get a notification once approved/rejected.",
  },
  {
    keywords: ["complaint", "issue", "problem", "report", "broken", "not working", "damage"],
    question: "How do I file a complaint?",
    answer: "⚠️ Go to **My Complaints** → Click **New Complaint** → Describe your issue in detail → Submit.\n\nAdmins will review and resolve it. You can track the status on the same page.",
  },
  {
    keywords: ["payment", "fee", "pay", "due", "amount", "money", "hostel fee", "pending", "receipt"],
    question: "How do I check my payment status?",
    answer: "💳 Go to **My Payments** to see all your payment records, including pending dues and paid amounts.\n\nFor payment receipts, contact the hostel office.",
  },
  {
    keywords: ["room", "swap", "change room", "roommate", "shift", "transfer", "room change"],
    question: "How do I request a room swap?",
    answer: "🔄 Go to **Room Swap** → Select the room you'd like to swap to → Add a reason → Submit.\n\nThe admin will review and approve/reject your request.",
  },
  {
    keywords: ["maintenance", "repair", "fix", "plumber", "electrician", "ac", "fan", "light", "water"],
    question: "How do I request maintenance?",
    answer: "🔧 Go to **Maintenance** → Click **New Request** → Describe what needs fixing (e.g., leaking tap, broken fan) → Submit.\n\nMaintenance staff will be assigned and you'll be notified of progress.",
  },
  {
    keywords: ["attendance", "present", "absent", "roll call", "mark"],
    question: "How is attendance tracked?",
    answer: "📋 Attendance is marked daily by the hostel admin. You can view your attendance record on your **Dashboard**.\n\nMake sure you're present during roll call times.",
  },
  {
    keywords: ["announcement", "notice", "news", "update", "important"],
    question: "Where do I see announcements?",
    answer: "📢 Go to **Announcements** in the sidebar to see all hostel notices and important updates from the admin.",
  },
  {
    keywords: ["visitor", "guest", "parents", "friend", "visit"],
    question: "What is the visitor policy?",
    answer: "🚪 Visitors are allowed during designated hours (usually 10 AM – 6 PM). All visitors must register at the gate.\n\nFor overnight stays of guests, prior permission from the warden is required.",
  },
  {
    keywords: ["sos", "emergency", "help", "urgent", "danger", "fire", "medical", "ambulance", "police"],
    question: "How do I use the SOS feature?",
    answer: "🚨 Click the **red SOS button** (bottom-right corner) → Describe the emergency → Send.\n\nAll admins will be instantly notified with your room number. Use only for genuine emergencies!",
  },
  {
    keywords: ["wifi", "internet", "network", "connection", "lan"],
    question: "How do I connect to hostel WiFi?",
    answer: "📶 Connect to the network **HostelWiFi** → Use your student ID as username and your registered password.\n\nIf you face issues, file a maintenance request or contact the IT helpdesk.",
  },
  {
    keywords: ["rule", "regulation", "curfew", "time", "policy", "guideline", "restriction"],
    question: "What are the hostel rules?",
    answer: "📜 Key rules:\n• Curfew: 10:00 PM (weekdays), 11:00 PM (weekends)\n• No loud music after 10 PM\n• Visitors only during designated hours\n• Keep your room clean — inspections happen regularly\n• Ragging is strictly prohibited\n\nFull rules are available at the hostel notice board.",
  },
  {
    keywords: ["contact", "warden", "admin", "call", "phone", "number", "office"],
    question: "How do I contact the warden/admin?",
    answer: "📞 You can reach the hostel admin through the **Chat** feature in the sidebar.\n\nFor urgent matters, use the **SOS button** or visit the hostel office during working hours (9 AM – 5 PM).",
  },
  {
    keywords: ["settings", "profile", "password", "change", "update", "photo", "avatar", "account"],
    question: "How do I update my profile/password?",
    answer: "⚙️ Go to **Settings** → **Profile** tab to update your name, email, and photo.\n\nUse the **Security** tab to change your password.",
  },
  {
    keywords: ["chat", "message", "talk", "communicate"],
    question: "How do I chat with the admin?",
    answer: "💬 Go to **Chat** in the sidebar → Select the admin from the contacts → Type your message and send.\n\nYou'll receive notifications for new messages.",
  },
];

const GREETING = "👋 Hi! I'm the HostelMS Assistant. Ask me anything about hostel life — mess timings, leave policy, complaints, payments, and more!";

const FALLBACK_RESPONSES = [
  "🤔 I'm not sure about that. Try asking about mess timings, payments, leave, complaints, or maintenance.",
  "❓ I don't have info on that yet. You can also use the **Chat** feature to message the admin directly.",
  "🤷 Sorry, I couldn't find an answer. Try rephrasing your question, or check the **Announcements** page for updates.",
];

// Simple fuzzy matching
const matchScore = (input, keywords) => {
  const words = input.toLowerCase().split(/\s+/);
  let score = 0;
  for (const kw of keywords) {
    for (const word of words) {
      if (word === kw) score += 3;
      else if (word.includes(kw) || kw.includes(word)) score += 1;
    }
  }
  return score;
};

const findAnswer = (input) => {
  let best = null;
  let bestScore = 0;
  for (const faq of FAQ_DATA) {
    const score = matchScore(input, faq.keywords);
    if (score > bestScore) {
      bestScore = score;
      best = faq;
    }
  }
  if (bestScore >= 2) return best.answer;
  return FALLBACK_RESPONSES[Math.floor(Math.random() * FALLBACK_RESPONSES.length)];
};

// ── Quick suggestion chips ──────────────────────────
const SUGGESTIONS = [
  "Mess timings",
  "Leave policy",
  "File complaint",
  "Payment status",
  "Room swap",
  "Hostel rules",
  "SOS help",
  "Contact warden",
];

// ── Component ───────────────────────────────────────
const FAQChatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: "bot", text: GREETING },
  ]);
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (text) => {
    const trimmed = (text || input).trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { from: "user", text: trimmed }]);
    setInput("");
    // Simulate slight delay for natural feel
    setTimeout(() => {
      const reply = findAnswer(trimmed);
      setMessages((prev) => [...prev, { from: "bot", text: reply }]);
    }, 400);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const renderText = (text) => {
    // Simple markdown-like rendering for bold
    return text.split("\n").map((line, i) => (
      <span key={i}>
        {line.split(/(\*\*.*?\*\*)/).map((part, j) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={j}>{part.slice(2, -2)}</strong>
          ) : (
            part
          )
        )}
        {i < text.split("\n").length - 1 && <br />}
      </span>
    ));
  };

  return (
    <>
      {/* Toggle Button */}
      <motion.button
        onClick={() => setOpen(!open)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-20 left-6 z-50 w-14 h-14 rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 flex items-center justify-center text-2xl hover:bg-indigo-700 transition"
        title="FAQ Assistant"
      >
        {open ? "✕" : "💬"}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-36 left-6 z-50 w-96 max-w-[calc(100vw-3rem)] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
            style={{ height: "500px" }}
          >
            {/* Header */}
            <div className="bg-indigo-600 text-white px-5 py-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-lg">🤖</div>
              <div>
                <h3 className="font-bold text-sm">HostelMS Assistant</h3>
                <p className="text-indigo-200 text-xs">Ask me anything about hostel life</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      msg.from === "user"
                        ? "bg-indigo-600 text-white rounded-br-md"
                        : "bg-white border border-gray-200 text-gray-700 rounded-bl-md shadow-sm"
                    }`}
                  >
                    {renderText(msg.text)}
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            {/* Suggestions */}
            {messages.length <= 2 && (
              <div className="px-4 py-2 flex flex-wrap gap-1.5 border-t bg-white">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium hover:bg-indigo-100 transition"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="px-4 py-3 border-t bg-white flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Type your question..."
                className="flex-1 px-4 py-2.5 bg-gray-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim()}
                className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-40"
              >
                Send
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FAQChatbot;

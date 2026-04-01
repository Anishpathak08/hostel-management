import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import StudentLayout from "../components/StudentLayout";
import { getMessMenu, submitMealFeedback } from "../services/api";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MEALS = ["breakfast", "lunch", "snacks", "dinner"];
const MEAL_ICONS = { breakfast: "🌅", lunch: "☀️", snacks: "🍪", dinner: "🌙" };

const StudentMessMenu = () => {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackItem, setFeedbackItem] = useState(null);
  const [rating, setRating] = useState(3);
  const [comment, setComment] = useState("");
  const [feedbackMsg, setFeedbackMsg] = useState("");

  useEffect(() => { getMessMenu().then(r => { setMenu(r.data); setLoading(false); }).catch(() => setLoading(false)); }, []);

  const today = new Date().getDay();
  const grouped = DAYS.map((day, idx) => ({ day, idx, items: menu.filter(m => m.day_of_week === idx) }));

  const submitFeedback = async () => {
    if (!feedbackItem) return;
    try {
      await submitMealFeedback({ meal_type: feedbackItem.meal_type, meal_date: new Date().toISOString().split("T")[0], rating, comment });
      setFeedbackMsg("Thanks for your feedback! ✅");
      setFeedbackItem(null); setComment(""); setRating(3);
      setTimeout(() => setFeedbackMsg(""), 3000);
    } catch { setFeedbackMsg("Failed to submit. Try again."); }
  };

  return (
    <StudentLayout>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800">Mess Menu</h2>
        <p className="text-sm text-gray-500 mt-1">Weekly food menu & leave feedback</p>
      </div>

      {feedbackMsg && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-4 p-3 rounded-xl bg-green-50 text-green-700 text-sm font-medium">{feedbackMsg}</motion.div>
      )}

      {loading ? (
        <div className="flex justify-center h-64 items-center"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="space-y-6">
          {grouped.map(({ day, idx, items }) => (
            <motion.div key={day} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }}
              className={`bg-white rounded-2xl border shadow-md p-6 ${idx === today ? "border-indigo-200 ring-1 ring-indigo-100" : "border-gray-100"}`}>
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-lg font-bold text-gray-800">{day}</h3>
                {idx === today && <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">Today</span>}
              </div>
              {items.length === 0 ? (
                <p className="text-sm text-gray-400">No menu set for this day</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {MEALS.map(meal => {
                    const item = items.find(i => i.meal_type === meal);
                    return item ? (
                      <div key={meal} className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                        <p className="text-xs text-gray-500 font-medium uppercase mb-1">{MEAL_ICONS[meal]} {meal}</p>
                        <p className="text-sm text-gray-700 mb-2">{item.items}</p>
                        {idx === today && (
                          <button onClick={() => { setFeedbackItem(item); setRating(3); setComment(""); }} className="text-xs text-indigo-600 hover:text-indigo-800 font-medium">⭐ Rate</button>
                        )}
                      </div>
                    ) : null;
                  })}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Feedback Modal */}
      {feedbackItem && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-2">Rate {feedbackItem.meal_type}</h3>
            <p className="text-sm text-gray-500 mb-4">{feedbackItem.items}</p>
            <div className="flex justify-center gap-2 mb-4">
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} onClick={() => setRating(n)} className={`text-3xl transition hover:scale-110 ${n <= rating ? "text-amber-400" : "text-gray-200"}`}>★</button>
              ))}
            </div>
            <textarea value={comment} onChange={e => setComment(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm h-20 resize-none" placeholder="Optional comment..." />
            <div className="flex gap-3 mt-4 justify-end">
              <button onClick={() => setFeedbackItem(null)} className="px-4 py-2 rounded-xl text-sm text-gray-600 hover:bg-gray-100">Cancel</button>
              <button onClick={submitFeedback} className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700">Submit</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </StudentLayout>
  );
};

export default StudentMessMenu;

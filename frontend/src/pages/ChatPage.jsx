import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import AdminLayout from "../components/AdminLayout";
import StudentLayout from "../components/StudentLayout";
import { getChatList, getConversation, getContacts, sendMessage } from "../services/api";

const ChatPage = () => {
  const { user } = useAuth();
  const Layout = user?.role === "admin" ? AdminLayout : StudentLayout;

  const [chats, setChats] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [showContacts, setShowContacts] = useState(false);
  const [searchContact, setSearchContact] = useState("");
  const messagesEnd = useRef(null);
  const pollRef = useRef(null);

  const loadChats = () => getChatList().then(r => setChats(r.data)).catch(() => {});

  const loadMessages = (userId) => {
    getConversation(userId).then(r => {
      setMessages(r.data);
      setTimeout(() => messagesEnd.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }).catch(() => {});
  };

  useEffect(() => { loadChats(); return () => clearInterval(pollRef.current); }, []);

  useEffect(() => {
    clearInterval(pollRef.current);
    if (activeChat) {
      loadMessages(activeChat);
      pollRef.current = setInterval(() => {
        loadMessages(activeChat);
        loadChats();
      }, 5000);
    }
    return () => clearInterval(pollRef.current);
  }, [activeChat]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeChat) return;
    await sendMessage({ receiver_id: activeChat, message: text });
    setText("");
    loadMessages(activeChat);
    loadChats();
  };

  const openContacts = () => {
    getContacts().then(r => { setContacts(r.data); setShowContacts(true); }).catch(() => {});
  };

  const startChat = (userId) => {
    setActiveChat(userId);
    setShowContacts(false);
    loadMessages(userId);
  };

  const activePerson = chats.find(c => c.id === activeChat) || contacts.find(c => c.id === activeChat);
  const filteredContacts = contacts.filter(c => c.name?.toLowerCase().includes(searchContact.toLowerCase()));

  return (
    <Layout>
      <div className="flex flex-col h-[calc(100vh-120px)]">
        <div className="flex flex-wrap justify-between items-center mb-4 gap-2">
          <h2 className="text-2xl font-bold text-gray-800">💬 Messages</h2>
          <button onClick={openContacts} className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition">+ New Chat</button>
        </div>

        <div className="flex flex-1 bg-white rounded-2xl border border-gray-100 shadow-md overflow-hidden min-h-0">
          {/* Chat List */}
          <div className="w-72 border-r border-gray-100 flex flex-col shrink-0">
            <div className="p-3 border-b border-gray-100">
              <p className="text-xs text-gray-400 font-medium">CONVERSATIONS</p>
            </div>
            <div className="flex-1 overflow-y-auto">
              {chats.length === 0 ? (
                <p className="text-center py-10 text-sm text-gray-400">No conversations yet</p>
              ) : chats.map(c => (
                <button key={c.id} onClick={() => { setActiveChat(c.id); }} className={`w-full text-left p-4 border-b border-gray-50 hover:bg-gray-50 transition flex items-start gap-3 ${activeChat === c.id ? "bg-indigo-50" : ""}`}>
                  <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-700 shrink-0">{c.name?.charAt(0)?.toUpperCase()}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <p className="font-medium text-gray-800 text-sm truncate">{c.name}</p>
                      {c.unread > 0 && <span className="bg-indigo-600 text-white text-xs rounded-full px-1.5 py-0.5 font-medium">{c.unread}</span>}
                    </div>
                    <p className="text-xs text-gray-400 truncate mt-0.5">{c.last_message}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Conversation Area */}
          <div className="flex-1 flex flex-col min-w-0">
            {activeChat ? (
              <>
                <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-700">{activePerson?.name?.charAt(0)?.toUpperCase() || "?"}</div>
                  <p className="font-medium text-gray-800 text-sm">{activePerson?.name || `User #${activeChat}`}</p>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.map((m, i) => {
                    const isMine = m.sender_id === user?.id;
                    return (
                      <motion.div key={m.id || i} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm ${isMine ? "bg-indigo-600 text-white rounded-br-md" : "bg-gray-100 text-gray-800 rounded-bl-md"}`}>
                          <p>{m.message}</p>
                          <p className={`text-[10px] mt-1 ${isMine ? "text-indigo-200" : "text-gray-400"}`}>{new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                        </div>
                      </motion.div>
                    );
                  })}
                  <div ref={messagesEnd} />
                </div>

                <form onSubmit={handleSend} className="p-4 border-t border-gray-100 flex gap-2">
                  <input value={text} onChange={e => setText(e.target.value)} placeholder="Type a message..." className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 outline-none" />
                  <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition">Send</button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
                <div className="text-center">
                  <p className="text-4xl mb-3">💬</p>
                  <p>Select a conversation or start a new chat</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Contacts Modal */}
      {showContacts && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Start New Chat</h3>
            <input value={searchContact} onChange={e => setSearchContact(e.target.value)} placeholder="Search contacts..." className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm mb-4" />
            <div className="max-h-64 overflow-y-auto space-y-1">
              {filteredContacts.length === 0 ? <p className="text-sm text-gray-400 text-center py-4">No contacts found</p> :
                filteredContacts.map(c => (
                  <button key={c.id} onClick={() => startChat(c.id)} className="w-full text-left p-3 rounded-xl hover:bg-gray-50 flex items-center gap-3 transition">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-700">{c.name?.charAt(0)?.toUpperCase()}</div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{c.name}</p>
                      <p className="text-xs text-gray-400">{c.role}</p>
                    </div>
                  </button>
                ))}
            </div>
            <button onClick={() => setShowContacts(false)} className="w-full mt-4 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-gray-100 transition">Cancel</button>
          </motion.div>
        </motion.div>
      )}
    </Layout>
  );
};

export default ChatPage;

import React, { useState, useEffect, useRef } from "react";
import { ForeignerProfile } from "../types";
import { db } from "../config/firebase";
import { useAuth } from "../contexts/useAuth";
import {
  collection,
  query,
  where,
  addDoc,
  getDocs,
  orderBy,
  onSnapshot,
  serverTimestamp
} from "firebase/firestore";

interface Message {
  id: string;
  sender: "user" | "foreigner";
  text: string;
  timestamp: Date;
}

interface ForeignerChatProps {
  foreigner: ForeignerProfile;
  foreignerId?: string; // Firestore doc ID for the foreigner profile
}

const ForeignerChat: React.FC<ForeignerChatProps> = ({ foreigner, foreignerId }) => {
  const { userProfile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [chatId, setChatId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Find or create chat session
  useEffect(() => {
    if (!userProfile || !foreignerId) return;
    const findOrCreateChat = async () => {
      // Find existing chat session
      const chatQuery = query(
        collection(db, "chats"),
        where("userId", "==", userProfile.id),
        where("foreignerId", "==", foreignerId)
      );
      const chatSnap = await getDocs(chatQuery);
      let chatDocId = null;
      if (!chatSnap.empty) {
        chatDocId = chatSnap.docs[0].id;
      } else {
        // Create new chat session
        const newChatRef = await addDoc(collection(db, "chats"), {
          foreignerId,
          userId: userProfile.id,
          userName: userProfile.name,
          startedAt: serverTimestamp(),
        });
        chatDocId = newChatRef.id;
      }
      setChatId(chatDocId);
    };
    findOrCreateChat();
  }, [userProfile, foreignerId]);

  // Listen for messages in chat session
  useEffect(() => {
    if (!chatId) return;
    const messagesRef = collection(db, "chats", chatId, "messages");
    const q = query(messagesRef, orderBy("timestamp"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs: Message[] = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          sender: data.sender,
          text: data.text,
          timestamp: data.timestamp?.toDate?.() || new Date(),
        };
      });
      setMessages(msgs);
    });
    return () => unsubscribe();
  }, [chatId]);

  const handleSend = async () => {
    if (!input.trim() || !chatId || !userProfile) return;
    const messagesRef = collection(db, "chats", chatId, "messages");
    await addDoc(messagesRef, {
      sender: "user",
      text: input,
      timestamp: serverTimestamp(),
    });
    setInput("");
  };

  return (
    <div className="max-w-lg mx-auto bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-5 border border-gray-200 dark:border-gray-800 flex flex-col h-[500px]">
      <div className="flex items-center mb-4">
        <img src={foreigner.avatarUrl} alt={foreigner.name} className="w-12 h-12 rounded-full object-cover mr-3 border-2 border-blue-500" />
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">{foreigner.name}</h3>
          <p className="text-xs text-blue-500 font-semibold">{foreigner.country}</p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto mb-4 bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
        {messages.map((msg) => (
          msg.sender === "user" ? (
            <div key={msg.id} className="mb-2 flex justify-end">
              <div className="flex items-center gap-2">
                <div className="px-4 py-2 rounded-xl max-w-xs bg-blue-600 text-white shadow">
                  {msg.text}
                </div>
                {/* Optionally show user's avatar here if available */}
              </div>
            </div>
          ) : (
            <div key={msg.id} className="mb-2 flex justify-start">
              <div className="flex items-center gap-2">
                <img src={foreigner.avatarUrl} alt={foreigner.name} className="w-8 h-8 rounded-full object-cover border-2 border-blue-500" />
                <div className="px-4 py-2 rounded-xl max-w-xs bg-gray-300 dark:bg-gray-700 text-gray-900 dark:text-white shadow">
                  {msg.text}
                </div>
              </div>
            </div>
          )
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="flex items-center">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none"
          placeholder="Type your message..."
        />
        <button
          onClick={handleSend}
          className="ml-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ForeignerChat;

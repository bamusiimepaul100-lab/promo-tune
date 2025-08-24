import React, { useState, useEffect, useRef } from 'react';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/useAuth';

interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  createdAt: Date;
}

const CustomerCareChat: React.FC = () => {
  const { userProfile } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!userProfile) return;
    const q = query(
      collection(db, 'chats', userProfile.id, 'messages'),
      orderBy('createdAt', 'asc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          senderId: doc.data().senderId,
          senderName: doc.data().senderName,
          message: doc.data().message,
          createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        }))
      );
    });
    return () => unsubscribe();
  }, [userProfile]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !userProfile) return;
    setSending(true);
    try {
      await addDoc(collection(db, 'chats', userProfile.id, 'messages'), {
        senderId: userProfile.id,
        senderName: userProfile.name,
        message: input.trim(),
        createdAt: serverTimestamp(),
      });
      setInput('');
    } catch {
      // Optionally handle error
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-gray-800 rounded-xl p-4 max-w-md mx-auto mt-8 flex flex-col h-96">
      <div className="flex-1 overflow-y-auto space-y-2 mb-4">
        {messages.length === 0 ? (
          <div className="text-gray-400 text-center mt-8">No messages yet. Start the conversation!</div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`p-2 rounded-lg max-w-xs text-sm ${msg.senderId === userProfile?.id ? 'bg-blue-600 text-white ml-auto' : 'bg-gray-700 text-gray-100 mr-auto'}`}
            >
              <div className="font-semibold mb-1">{msg.senderId === userProfile?.id ? 'You' : msg.senderName}</div>
              <div>{msg.message}</div>
              <div className="text-xs text-gray-300 mt-1">{msg.createdAt.toLocaleString()}</div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white"
          placeholder="Type your message..."
          disabled={sending}
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default CustomerCareChat;

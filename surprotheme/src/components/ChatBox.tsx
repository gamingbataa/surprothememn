import { useState, useEffect, useRef } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { useStore } from '../store/useStore';
import { MessageCircle, X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function ChatBox() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const { user } = useStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user || user.uid === 'admin-uid') return; // Do not load for generic unauthenticated or if it's admin role

    const q = query(collection(db, `users/${user.uid}/chats`), orderBy('createdAt', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      
      // Mark admin messages as read if opened
      if (isOpen) {
        snapshot.docs.forEach(docSnap => {
          const data = docSnap.data();
          if (data.sender === 'admin' && !data.isRead) {
            updateDoc(doc(db, `users/${user.uid}/chats`, docSnap.id), { isRead: true })
              .catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/chats`));
          }
        });
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}/chats`);
    });

    return () => unsubscribe();
  }, [user, isOpen]);

  const handleSend = async (e: any) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    try {
      await addDoc(collection(db, `users/${user.uid}/chats`), {
        text: newMessage,
        sender: 'user',
        isRead: false,
        createdAt: serverTimestamp()
      });
      setNewMessage('');

      // Auto-reply logic
      const isFirstMessage = messages.length === 0;
      setTimeout(async () => {
        try {
          await addDoc(collection(db, `users/${user.uid}/chats`), {
            text: isFirstMessage 
              ? "Сайн байна уу? Таньд юугаар туслах вэ? Бид тун удахгүй холбогдох болно."
              : "Бид таны зурвасыг хүлээн авлаа. Түр хүлээгээрэй.",
            sender: 'admin',
            isRead: false,
            createdAt: serverTimestamp()
          });
        } catch (err) {
          console.error("Auto reply failed", err);
        }
      }, 1500);

    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/chats`);
    }
  };

  const toggleOpen = () => setIsOpen(!isOpen);

  if (!user) return null; // Chat only for logged in users

  const unreadCount = messages.filter(m => m.sender === 'admin' && !m.isRead).length;

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={toggleOpen}
          className="bg-black text-white p-4 rounded-full shadow-lg hover:scale-105 transition-transform flex items-center justify-center relative"
        >
          {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
          {!isOpen && unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 w-80 bg-white border border-neutral-200 rounded-2xl shadow-xl flex flex-col overflow-hidden z-50"
            style={{ height: '400px' }}
          >
            <div className="bg-black p-4 text-white">
              <h3 className="font-semibold text-sm">Тусламжийн чат</h3>
              <p className="text-xs text-neutral-400">Бид танд туслахад хэзээд бэлэн.</p>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {messages.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center">
                  <p className="text-sm text-neutral-500">Танд юугаар туслах вэ?</p>
                </div>
              ) : (
                messages.map(msg => (
                  <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`px-4 py-2 rounded-2xl max-w-[85%] text-sm ${msg.sender === 'user' ? 'bg-black text-white rounded-tr-sm' : 'bg-neutral-100 text-neutral-900 rounded-tl-sm'}`}>
                      {msg.text}
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} className="p-3 border-t border-neutral-100 flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Бичих..."
                className="flex-1 px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-black"
              />
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="bg-black text-white p-2 rounded-lg disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

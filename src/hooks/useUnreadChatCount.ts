import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/useAuth';

export function useUnreadChatCount() {
  const { userProfile } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!userProfile) return;
    const q = query(
      collection(db, 'chats', userProfile.id, 'messages'),
      where('read', '==', false),
      where('senderId', '!=', userProfile.id)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUnreadCount(snapshot.size);
    });
    return () => unsubscribe();
  }, [userProfile]);

  return unreadCount;
}

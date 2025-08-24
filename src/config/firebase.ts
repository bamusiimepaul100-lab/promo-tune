import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getMessaging } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: "AIzaSyCVhg7gnAT_u1hbQhapH_gZSozqWEhTEUM",
  authDomain: "promotune-808d2.firebaseapp.com",
  projectId: "promotune-808d2",
  storageBucket: "promotune-808d2.firebasestorage.app",
  messagingSenderId: "747345615097",
  appId: "1:747345615097:web:1ca0e6b65fa7f3a3b36a28"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const messaging = getMessaging(app);
export const googleProvider = new GoogleAuthProvider();

export default app;
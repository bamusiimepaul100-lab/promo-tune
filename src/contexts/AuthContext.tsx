import React, { createContext, useEffect, useState } from 'react';
import { 
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from '../config/firebase';
import { User } from '../types';
import toast from 'react-hot-toast';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, referralCode?: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (updates: Partial<User>) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);


export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const generateReferralCode = (userId: string): string => {
    return userId.substring(0, 8).toUpperCase();
  };

  const createUserProfile = async (user: FirebaseUser, name: string, referralCode?: string) => {
    const userDoc = doc(db, 'users', user.uid);
    const userProfile: Omit<User, 'id'> = {
      name,
      email: user.email!,
      role: 'user',
      subscriptionStatus: 'none',
      coins: referralCode ? 50 : 10, // Bonus coins for referral
      referrals: [],
      accountStatus: 'active',
      createdAt: new Date(),
      lastActive: new Date(),
      referralCode: generateReferralCode(user.uid)
    };

    await setDoc(userDoc, userProfile);

    // Handle referral bonus
    if (referralCode) {
      // Find referrer and add bonus
      // This is a simplified implementation
      toast.success('Welcome! You received 50 bonus coins from your referral!');
    }

    return { id: user.uid, ...userProfile };
  };

  const fetchUserProfile = async (userId: string): Promise<User | null> => {
    try {
      const userDoc = doc(db, 'users', userId);
      const docSnap = await getDoc(userDoc);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        return {
          id: userId,
          ...data,
          createdAt: data.createdAt.toDate(),
          lastActive: data.lastActive.toDate()
        } as User;
      }
      return null;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
  };

  const updateUserProfile = async (updates: Partial<User>) => {
    if (!currentUser) return;
    
    try {
      const userDoc = doc(db, 'users', currentUser.uid);
      await updateDoc(userDoc, {
        ...updates,
        lastActive: new Date()
      });
      
      setUserProfile(prev => prev ? { ...prev, ...updates } : null);
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    }
  };

  const register = async (email: string, password: string, name: string, referralCode?: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      const profile = await createUserProfile(result.user, name, referralCode);
      setUserProfile(profile);
      toast.success('Account created successfully!');
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message);
        throw error;
      } else {
        toast.error('An unknown error occurred.');
        throw error;
      }
    }
  };

  const login = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success('Logged in successfully!');
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message);
        throw error;
      } else {
        toast.error('An unknown error occurred.');
        throw error;
      }
    }
  };

  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const existingProfile = await fetchUserProfile(result.user.uid);
      
      if (!existingProfile) {
        const profile = await createUserProfile(result.user, result.user.displayName || 'User');
        setUserProfile(profile);
      }
      
      toast.success('Logged in with Google!');
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message);
        throw error;
      } else {
        toast.error('An unknown error occurred.');
        throw error;
      }
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUserProfile(null);
      toast.success('Logged out successfully!');
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message);
        throw error;
      } else {
        toast.error('An unknown error occurred.');
        throw error;
      }
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        const profile = await fetchUserProfile(user.uid);
        setUserProfile(profile);
      } else {
        setCurrentUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    // Periodic refresh every 10 seconds
    let intervalId: NodeJS.Timeout | undefined;
    if (currentUser) {
      intervalId = setInterval(async () => {
        const refreshedProfile = await fetchUserProfile(currentUser.uid);
        setUserProfile(refreshedProfile);
      }, 10000); // 10 seconds
    }

    return () => {
      unsubscribe();
      if (intervalId) clearInterval(intervalId);
    };
  }, [currentUser]);

  const value = {
    currentUser,
    userProfile,
    loading,
    login,
    register,
    loginWithGoogle,
    logout,
    updateUserProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
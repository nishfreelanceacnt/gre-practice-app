'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  User,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { sendGAEvent } from '@next/third-parties/google';
import { auth, db, googleProvider } from './firebase-client';
import type { UserRecord, UserTier } from './types';

type AuthContextType = {
  user: User | null;
  userRecord: UserRecord | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUserRecord: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userRecord, setUserRecord] = useState<UserRecord | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadUserRecord(u: User) {
    const ref = doc(db, 'users', u.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      setUserRecord(snap.data() as UserRecord);
    } else {
      const newRecord: UserRecord = {
        uid: u.uid,
        email: u.email ?? '',
        displayName: u.displayName ?? '',
        tier: 'free',
        completedTestIds: [],
        createdAt: Date.now(),
      };
      await setDoc(ref, newRecord);
      setUserRecord(newRecord);
      sendGAEvent('event', 'sign_up', { method: 'firebase' });
    }
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        await loadUserRecord(u);
      } else {
        setUserRecord(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  async function refreshUserRecord() {
    if (user) await loadUserRecord(user);
  }

  async function signInWithGoogle() {
    const result = await signInWithPopup(auth, googleProvider);
    await loadUserRecord(result.user);
    sendGAEvent('event', 'login', { method: 'google' });
  }

  async function signInWithEmail(email: string, password: string) {
    await signInWithEmailAndPassword(auth, email, password);
    sendGAEvent('event', 'login', { method: 'email' });
  }

  async function signUpWithEmail(name: string, email: string, password: string) {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(result.user, { displayName: name });
    await loadUserRecord(result.user);
  }

  async function signOut() {
    await firebaseSignOut(auth);
    setUserRecord(null);
  }

  async function resetPassword(email: string) {
    await sendPasswordResetEmail(auth, email);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        userRecord,
        loading,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signOut,
        refreshUserRecord,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export function useTier(): UserTier {
  const { userRecord } = useAuth();
  return userRecord?.tier ?? 'free';
}

import { firebaseConfig } from './firebase-config';
import { auth } from './firebase';
import {
  signInWithEmailAndPassword as fbSignIn,
  createUserWithEmailAndPassword as fbCreateUser,
  signOut as fbSignOut,
  onAuthStateChanged as fbOnAuthStateChanged,
} from 'firebase/auth';

// If the firebaseConfig contains a demo apiKey, use an in-memory mock for development
const useMock = typeof firebaseConfig?.apiKey === 'string' && firebaseConfig.apiKey.includes('demo');

let signInWithEmailAndPassword: any;
let createUserWithEmailAndPassword: any;
let signOut: any;
let onAuthStateChanged: any;

if (!useMock) {
  // Delegate to Firebase SDK
  signInWithEmailAndPassword = fbSignIn;
  createUserWithEmailAndPassword = fbCreateUser;
  signOut = fbSignOut;
  onAuthStateChanged = fbOnAuthStateChanged;
} else {
  // Simple in-memory mock auth for local development
  type MockUser = { uid: string; email: string } | null;
  const users = new Map<string, { password: string; uid: string }>();
  let currentUser: MockUser = null;
  const listeners = new Set<(user: MockUser) => void>();

  function notify() {
    for (const l of listeners) l(currentUser);
  }

  signInWithEmailAndPassword = async (_auth: any, email: string, password: string) => {
    const entry = users.get(email.toLowerCase());
    if (!entry) {
      const err: any = new Error('User not found');
      err.code = 'auth/user-not-found';
      throw err;
    }
    if (entry.password !== password) {
      const err: any = new Error('Wrong password');
      err.code = 'auth/wrong-password';
      throw err;
    }
    currentUser = { uid: entry.uid, email };
    notify();
    return { user: currentUser } as any;
  };

  createUserWithEmailAndPassword = async (_auth: any, email: string, password: string) => {
    const key = email.toLowerCase();
    if (users.has(key)) {
      const err: any = new Error('Email already in use');
      err.code = 'auth/email-already-in-use';
      throw err;
    }
    const uid = `mock-${Date.now()}`;
    users.set(key, { password, uid });
    currentUser = { uid, email };
    notify();
    return { user: currentUser } as any;
  };

  signOut = async () => {
    currentUser = null;
    notify();
  };

  onAuthStateChanged = (_auth: any, next: (user: MockUser) => void, _error?: (e: any) => void) => {
    listeners.add(next);
    // call immediately
    next(currentUser);
    return () => listeners.delete(next);
  };
}

// Exports
export { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, useMock as __isMock };

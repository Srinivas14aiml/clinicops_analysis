'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import { auth } from './firebase';

// Add error handling interface
interface AuthError {
  code: string;
  message: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: AuthError | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  error: null,
  signIn: async () => {},
  signOut: async () => {},
  signUp: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<AuthError | null>(null);

  useEffect(() => {
    try {
      console.log('Initializing auth listener...');
      const unsubscribe = onAuthStateChanged(
        auth,
        (user) => {
          console.log('Auth state changed:', user ? 'User logged in' : 'No user');
          setUser(user);
          setLoading(false);
          setError(null);
        },
        (error) => {
          console.error('Auth error:', error);
          setError({
            code: (error as any)?.code || 'auth/unknown',
            message: (error as any)?.message || String(error)
          });
          setLoading(false);
        }
      );

      return () => {
        console.log('Cleaning up auth listener...');
        unsubscribe();
      };
    } catch (error: any) {
      console.error('Auth initialization error:', error);
      setError({
        code: (error as any)?.code || 'auth/initialization-error',
        message: (error as any)?.message || 'Failed to initialize authentication'
      });
      setLoading(false);
    }
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      setError(null);
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      setError({ code: (error as any)?.code || 'auth/unknown', message: (error as any)?.message || String(error) });
      throw error;
    }
  };

  const signOut = async () => {
    try {
      setError(null);
      await firebaseSignOut(auth);
    } catch (error: any) {
      setError({ code: (error as any)?.code || 'auth/unknown', message: (error as any)?.message || String(error) });
      throw error;
    }
  };

    const signUp = async (email: string, password: string) => {
    try {
      setError(null);
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      setError({ code: (error as any)?.code || 'auth/unknown', message: (error as any)?.message || String(error) });
      throw error;
    }
    };

  return (
      <AuthContext.Provider value={{ user, loading, error, signIn, signOut, signUp }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
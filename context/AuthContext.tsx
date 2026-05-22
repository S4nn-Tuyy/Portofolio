import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { Session, User } from '@supabase/supabase-js';
import { useRouter, useSegments } from 'expo-router';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ session: null, user: null, loading: true });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Ambil session saat pertama kali load
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Dengarkan perubahan status login (Login, Logout, Token Refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Proteksi Rute Otomatis
  useEffect(() => {
    if (loading) return;

    // Jangan lakukan pengalihan otomatis saat pengguna berada di splash screen (root index)
    const isRootIndex = segments.length === 0 || segments[0] === undefined || segments[0] === '';
    if (isRootIndex) return;

    // Cek apakah pengguna ada di halaman auth (landing, login, verification)
    const inAuthGroup = segments[0] === '(auth)' || segments[0] === 'landing';

    if (!session && !inAuthGroup) {
      // Jika belum login tapi mencoba akses halaman utama, lempar ke landing page
      router.replace('/landing');
    } else if (session && inAuthGroup) {
      // Jika sudah login tapi berada di halaman login/landing, lempar ke dashboard
      router.replace('/(tabs)/dashboard');
    }
  }, [session, loading, segments]);

  return (
    <AuthContext.Provider value={{ session, user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

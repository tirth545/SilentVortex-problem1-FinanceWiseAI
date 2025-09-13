"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, signUp as signUpService, logIn as logInService, logOut as logOutService } from '@/lib/auth-service';
import { useRouter, usePathname } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: typeof signUpService;
  logIn: typeof logInService;
  logOut: typeof logOutService;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
      
      const protectedRoutes = ['/dashboard', '/profile', '/home'];
      const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

      if (!user && isProtectedRoute) {
        router.push('/login');
      }
    });

    return () => unsubscribe();
  }, [pathname, router]);

  const value = {
    user,
    loading,
    signUp: signUpService,
    logIn: logInService,
    logOut: logOutService,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

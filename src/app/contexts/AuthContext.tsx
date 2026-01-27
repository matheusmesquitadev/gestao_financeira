import React, { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = async (email: string, password: string) => {
    // Mock login - em produção, seria uma chamada à API
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setUser({
      id: '1',
      name: 'João Silva',
      email: email,
      avatar: undefined
    });
  };

  const register = async (name: string, email: string, password: string) => {
    // Mock register - em produção, seria uma chamada à API
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setUser({
      id: '1',
      name: name,
      email: email,
      avatar: undefined
    });
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      register,
      logout,
      isAuthenticated: !!user
    }}>
      {children}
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

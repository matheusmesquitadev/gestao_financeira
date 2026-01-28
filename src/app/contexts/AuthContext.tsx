import React, { createContext, useContext, useState, ReactNode } from "react";
import {
  authService,
  AuthResponse,
  RegisterResponse,
} from "@/services/authService";
import { toast } from "sonner";

interface User {
  id: string;
  nome: string;
  email: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, senha: string) => Promise<void>;
  register: (nome: string, email: string, senha: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = async (email: string, senha: string) => {
    try {
      // Chama a API de login com email e password no body
      const response: AuthResponse = await authService.login({
        email,
        senha
      });

      // Armazena o token
      authService.setToken(response.access_token);

      // Armazena o usuário
      const userData: User = {
        id: response.usuario.id,
        nome: response.usuario.nome,
        email: response.usuario.email,
        avatar: response.usuario.avatar,
      };
      setUser(userData);
     
      toast.success("Login realizado com sucesso!");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Erro ao fazer login";
      toast.error(errorMessage);
      throw error;
    }
  };

  const register = async (nome: string, email: string, senha: string) => {
    try {
      // Chama a API de registro com name, email e password no body
      const response: RegisterResponse = await authService.register({
        nome,
        email,
        senha,
      });

      // // Armazena o token
      // authService.setToken(response.token);

      // // Armazena o usuário
      // const userData: User = {
      //   id: response.user.id,
      //   name: response.user.name,
      //   email: response.user.email,
      //   avatar: response.user.avatar
      // };
      // setUser(userData);

      toast.success("Conta criada com sucesso!");
      login(email, senha);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Erro ao criar conta";
      toast.error(errorMessage);
      throw error;
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    toast.success("Logout realizado");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

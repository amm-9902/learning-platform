import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";
import { type User } from "../types";

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, pass: string) => Promise<boolean>;
  register: (
    email: string,
    pass: string,
    fullName: string,
    role: "STUDENT" | "INSTRUCTOR",
  ) => Promise<boolean>;
  logout: () => void;
  updateUserCredits: (newCredits: number) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token"),
  );

  const refreshUser = async () => {
    if (!token) return;
    try {
      const res = await api.get("/auth/me");
      setUser(res.data);
    } catch {
      logout();
    }
  };

  useEffect(() => {
    refreshUser();
  }, [token]);

  const login = async (email: string, pass: string) => {
    try {
      const res = await api.post("/auth/login", { email, password: pass });
      console.log("res", res);
      setToken(res.data.token);
      setUser(res.data.user);
      localStorage.setItem("token", res.data.token);
      return true;
    } catch (e) {
      console.log("e", e);
      return false;
    }
  };

  const register = async (
    email: string,
    pass: string,
    fullName: string,
    role: "STUDENT" | "INSTRUCTOR",
  ) => {
    try {
      const res = await api.post("/auth/register", {
        email,
        password: pass,
        fullName,
        role,
      });
      setToken(res.data.token);
      setUser(res.data.user);
      localStorage.setItem("token", res.data.token);
      return true;
    } catch (err) {
      console.log(err);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
  };

  const updateUserCredits = (newCredits: number) => {
    if (user) {
      setUser({ ...user, credits: newCredits });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        logout,
        updateUserCredits,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

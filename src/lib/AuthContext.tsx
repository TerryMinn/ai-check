import React, { createContext, useContext } from "react";

const MOCK_USER = {
  id: "user_001",
  full_name: "Admin User",
  email: "admin@shwebali.com",
  role: "admin",
};

interface AuthContextType {
  user: typeof MOCK_USER;
  isAuthenticated: boolean;
  isLoadingAuth: boolean;
  isLoadingPublicSettings: boolean;
  authError: string | null;
  appPublicSettings: any;
  logout: () => void;
  navigateToLogin: () => void;
  checkAppState: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const value: AuthContextType = {
    user: MOCK_USER,
    isAuthenticated: true,
    isLoadingAuth: false,
    isLoadingPublicSettings: false,
    authError: null,
    appPublicSettings: null,
    logout: () => {},
    navigateToLogin: () => {},
    checkAppState: () => {},
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

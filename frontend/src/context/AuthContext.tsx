"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  facilityType: string;
  facilityName: string;
  district: string;
  state: string;
  preferredLanguage: string;
}

interface AuthContextType {
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  loading: boolean;
  token: string | null;
  login: (identity: string, passwordStr: string) => Promise<boolean>;
  logout: () => void;
  signup: (userData: Omit<UserProfile, "id"> & { passwordStr: string }) => Promise<boolean>;
  updateUser: (userData: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock Users Database for frontend prototype testing
const mockUsers: Record<string, UserProfile> = {
  "admin@upaj.in": {
    id: 1,
    name: "Dr. K. Raghavan",
    email: "admin@upaj.in",
    phone: "9876543210",
    role: "STATE_AUDITOR",
    facilityType: "Ministry",
    facilityName: "Andhra Pradesh Health Ministry",
    district: "Amaravathi",
    state: "Andhra Pradesh",
    preferredLanguage: "English"
  },
  "dmo@upaj.in": {
    id: 2,
    name: "Dr. Prasad Rao",
    email: "dmo@upaj.in",
    phone: "9876543211",
    role: "DMO",
    facilityType: "Depot",
    facilityName: "Guntur District Command Center",
    district: "Guntur",
    state: "Andhra Pradesh",
    preferredLanguage: "English"
  },
  "superintendent@upaj.in": {
    id: 3,
    name: "Dr. M. Koteswara Rao",
    email: "superintendent@upaj.in",
    phone: "9876543212",
    role: "SUPERINTENDENT",
    facilityType: "CHC",
    facilityName: "CHC Tenali",
    district: "Guntur",
    state: "Andhra Pradesh",
    preferredLanguage: "English"
  },
  "pharmacist@upaj.in": {
    id: 4,
    name: "S. Anusha",
    email: "pharmacist@upaj.in",
    phone: "9876543213",
    role: "PHARMACIST",
    facilityType: "PHC",
    facilityName: "PHC Amaravathi",
    district: "Guntur",
    state: "Andhra Pradesh",
    preferredLanguage: "English"
  },
  "doctor@upaj.in": {
    id: 5,
    name: "Dr. S. K. Naidu",
    email: "doctor@upaj.in",
    phone: "9876543214",
    role: "DOCTOR",
    facilityType: "PHC",
    facilityName: "PHC Amaravathi",
    district: "Guntur",
    state: "Andhra Pradesh",
    preferredLanguage: "English"
  },
  "nurse@upaj.in": {
    id: 6,
    name: "P. Sridevi",
    email: "nurse@upaj.in",
    phone: "9876543215",
    role: "NURSE",
    facilityType: "CHC",
    facilityName: "CHC Tenali",
    district: "Guntur",
    state: "Andhra Pradesh",
    preferredLanguage: "English"
  }
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Load persisted session on initial client mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedToken = localStorage.getItem("upaj_token");
      const savedUser = localStorage.getItem("upaj_user");

      if (savedToken && savedUser) {
        try {
          setToken(savedToken);
          setCurrentUser(JSON.parse(savedUser));
          setIsAuthenticated(true);
        } catch (e) {
          localStorage.removeItem("upaj_token");
          localStorage.removeItem("upaj_user");
        }
      }
      setLoading(false);
    }
  }, []);

  const login = async (identity: string, passwordStr: string): Promise<boolean> => {
    setLoading(true);
    // Simulate API latency
    await new Promise((resolve) => setTimeout(resolve, 800));

    const matchedUser = mockUsers[identity.toLowerCase()];
    if (matchedUser) {
      const generatedToken = "mock_jwt_token_payload_" + Math.random().toString(36).substring(7);
      
      setToken(generatedToken);
      setCurrentUser(matchedUser);
      setIsAuthenticated(true);
      
      if (typeof window !== "undefined") {
        localStorage.setItem("upaj_token", generatedToken);
        localStorage.setItem("upaj_user", JSON.stringify(matchedUser));
      }
      
      setLoading(false);
      return true;
    }

    // Default Fallback registration if not matched (for testing convenience)
    setLoading(false);
    return false;
  };

  const signup = async (userData: Omit<UserProfile, "id"> & { passwordStr: string }): Promise<boolean> => {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 800));

    const newProfile: UserProfile = {
      id: Math.floor(Math.random() * 1000) + 10,
      ...userData
    };

    // Store in mock db
    mockUsers[userData.email.toLowerCase()] = newProfile;
    setLoading(false);
    return true;
  };

  const logout = () => {
    setToken(null);
    setCurrentUser(null);
    setIsAuthenticated(false);
    
    if (typeof window !== "undefined") {
      localStorage.removeItem("upaj_token");
      localStorage.removeItem("upaj_user");
    }
    
    // Redirect to login page
    router.push("/");
  };

  const updateUser = (userData: Partial<UserProfile>) => {
    if (currentUser) {
      const updated = { ...currentUser, ...userData };
      setCurrentUser(updated);
      if (typeof window !== "undefined") {
        localStorage.setItem("upaj_user", JSON.stringify(updated));
      }
    }
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      isAuthenticated,
      loading,
      token,
      login,
      logout,
      signup,
      updateUser
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used inside an AuthProvider scope");
  }
  return context;
}

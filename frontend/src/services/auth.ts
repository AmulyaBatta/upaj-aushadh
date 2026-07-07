"use client";

import { api } from "./api";
import { UserProfile } from "../context/AuthContext";

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: UserProfile;
}

export interface SignupResponse {
  id: number;
  name: string;
  email: string;
  phone_number: string;
  role: string;
}

export async function login(
  identity: string,
  passwordStr: string,
  loginType: "email" | "phone" = "email"
): Promise<LoginResponse> {
  const payload = 
    loginType === "email" 
      ? { email: identity, password: passwordStr } 
      : { phone_number: identity, password: passwordStr };

  const response = await api.post<LoginResponse>("/api/auth/login", payload);
  
  if (response.data && response.data.access_token) {
    if (typeof window !== "undefined") {
      localStorage.setItem("upaj_token", response.data.access_token);
      localStorage.setItem("upaj_user", JSON.stringify(response.data.user));
    }
  }
  return response.data;
}

export async function signup(userData: {
  fullName: string;
  email: string;
  phone: string;
  role: string;
  facility?: string;
  designation?: string;
  passwordStr: string;
}): Promise<SignupResponse> {
  const payload = {
    name: userData.fullName,
    email: userData.email,
    phone_number: userData.phone,
    role: userData.role,
    password: userData.passwordStr,
    facility_id: userData.facility ? Number(userData.facility) : undefined
  };

  const response = await api.post<SignupResponse>("/api/auth/signup", payload);
  return response.data;
}

export async function logout(): Promise<{ message: string }> {
  try {
    const response = await api.post("/api/auth/logout");
    return response.data;
  } finally {
    if (typeof window !== "undefined") {
      localStorage.removeItem("upaj_token");
      localStorage.removeItem("upaj_user");
      window.location.href = "/";
    }
  }
}

export async function getCurrentUser(): Promise<UserProfile> {
  const response = await api.get<UserProfile>("/api/auth/me");
  return response.data;
}

export async function refreshProfile(): Promise<UserProfile> {
  const profile = await getCurrentUser();
  if (typeof window !== "undefined") {
    localStorage.setItem("upaj_user", JSON.stringify(profile));
  }
  return profile;
}

"use client";

import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

// Request Interceptor: Automatically attach JWT token from localStorage
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("upaj_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Global error handling & 401 Unauthorized handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const status = error.response.status;

      // Handle 401 Unauthorized: token expired or invalid
      if (status === 401) {
        console.warn("Session unauthorized. Clearing storage and redirecting to login.");
        if (typeof window !== "undefined") {
          localStorage.removeItem("upaj_token");
          localStorage.removeItem("upaj_user");
          // Safely redirect to login page
          window.location.href = "/";
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;

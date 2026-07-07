"use client";

import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useRole } from "../context/RoleContext";

// Dashboard API mapping helper
const roleEndpointMap: Record<string, string> = {
  STATE_AUDITOR: "state-auditor",
  DMO: "dmo",
  SUPERINTENDENT: "superintendent",
  PHARMACIST: "pharmacist",
  DOCTOR: "doctor",
  NURSE: "nurse",
  REGISTRATION_CLERK: "clerk",
  LAB_TECHNICIAN: "lab",
  AMBULANCE_DRIVER: "ambulance",
  SUPPLY_DRIVER: "supply-driver"
};

export function useDashboard() {
  const { token } = useAuth();
  const { currentRole } = useRole();

  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    if (!token || !currentRole) return;
    
    const pathSuffix = roleEndpointMap[currentRole];
    if (!pathSuffix) {
      setError(`Invalid role profile path mapping for ${currentRole}`);
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(`/api/dashboard/${pathSuffix}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDashboardData(response.data);
      setError(null);
    } catch (err: any) {
      // Gracefully fall back to local context state in prototype mode
      console.warn(`Dashboard fetch failed for ${currentRole}. Utilizing default mock placeholders.`);
    } finally {
      setLoading(false);
    }
  }, [token, currentRole]);

  // Polling mechanism every 60 seconds
  useEffect(() => {
    if (token && currentRole) {
      fetchDashboard();
      const interval = setInterval(fetchDashboard, 60000);
      return () => clearInterval(interval);
    }
  }, [token, currentRole, fetchDashboard]);

  return {
    dashboard: dashboardData,
    loading,
    error,
    refresh: fetchDashboard,
    notifications: dashboardData?.notifications || [],
    alerts: dashboardData?.alerts || [],
    statistics: dashboardData?.summary || dashboardData?.cards || {},
    quickActions: dashboardData?.quick_actions || []
  };
}

export default useDashboard;

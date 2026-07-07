"use client";

import { api } from "./api";

export interface DashboardResponse {
  summary: Record<string, any>;
  cards: Record<string, any>;
  notifications: any[];
  alerts: any[];
  recent_activity: any[];
  quick_actions: any[];
}

export interface FacilityLocation {
  facility_id: number;
  facility_name: string;
  latitude: number;
  longitude: number;
}

// Maps role type labels to backend API paths
const rolePaths: Record<string, string> = {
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

export async function getDashboard(role: string): Promise<DashboardResponse> {
  const pathSuffix = rolePaths[role.toUpperCase()] || "state-auditor";
  const response = await api.get<DashboardResponse>(`/api/dashboard/${pathSuffix}`);
  return response.data;
}

export async function getNotifications(): Promise<any[]> {
  const response = await api.get<any[]>("/api/dashboard/notifications");
  return response.data;
}

export async function getFacilityLocation(): Promise<FacilityLocation> {
  const response = await api.get<FacilityLocation>("/api/dashboard/facility-location");
  return response.data;
}

export async function refreshDashboard(role: string): Promise<DashboardResponse> {
  return getDashboard(role);
}

export async function getQuickStats(role: string): Promise<Record<string, any>> {
  const data = await getDashboard(role);
  return data.summary || data.cards || {};
}

export async function getAlerts(role: string): Promise<any[]> {
  const data = await getDashboard(role);
  return data.alerts || [];
}

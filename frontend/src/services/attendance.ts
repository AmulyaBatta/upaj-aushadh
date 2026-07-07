"use client";

import { api } from "./api";

export interface AttendanceResponse {
  id: number;
  attendance_date: string;
  check_in_time: string | null;
  check_out_time: string | null;
  attendance_status: string; // 'Present', 'Absent', 'Late'
  face_verified: boolean;
  gps_verified: boolean;
}

export interface VerificationResponse {
  success: boolean;
  message: string;
  timestamp: string;
  employeeName?: string;
  facilityName?: string;
}

export async function markAttendance(payload: {
  user_id: number;
  latitude: number;
  longitude: number;
  face_embedding?: string | null;
}): Promise<AttendanceResponse> {
  const response = await api.post<AttendanceResponse>("/api/attendance/mark", payload);
  return response.data;
}

export async function verifyFace(image: string): Promise<VerificationResponse> {
  const response = await api.post<VerificationResponse>("/api/attendance/verify-face", { image });
  return response.data;
}

export async function verifyLocation(payload: {
  latitude: number;
  longitude: number;
}): Promise<VerificationResponse> {
  const response = await api.post<VerificationResponse>("/api/attendance/verify-location", payload);
  return response.data;
}

export async function getTodayAttendance(): Promise<AttendanceResponse[]> {
  const response = await api.get<AttendanceResponse[]>("/api/attendance/today");
  return response.data;
}

export async function getAttendanceHistory(userId: number): Promise<AttendanceResponse[]> {
  const response = await api.get<AttendanceResponse[]>(`/api/attendance/history/${userId}`);
  return response.data;
}

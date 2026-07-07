"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthContext";

type RoleType = 
  | "STATE_AUDITOR"
  | "DMO"
  | "SUPERINTENDENT"
  | "PHARMACIST"
  | "DOCTOR"
  | "NURSE"
  | "REGISTRATION_CLERK"
  | "LAB_TECHNICIAN"
  | "AMBULANCE_DRIVER"
  | "SUPPLY_DRIVER";

interface RoleContextType {
  currentRole: RoleType | null;
  dashboardRoute: string | null;
  permissions: string[];
  setRole: (role: RoleType) => void;
  hasPermission: (permission: string) => boolean;
  redirectToDashboard: () => void;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

// Mappings for Dashboard Routes
const dashboardRoutes: Record<RoleType, string> = {
  STATE_AUDITOR: "/dashboard/state-auditor",
  DMO: "/dashboard/dmo",
  SUPERINTENDENT: "/dashboard/superintendent",
  PHARMACIST: "/dashboard/pharmacist",
  DOCTOR: "/dashboard/doctor",
  NURSE: "/dashboard/nurse",
  REGISTRATION_CLERK: "/dashboard/clerk",
  LAB_TECHNICIAN: "/dashboard/lab-technician",
  AMBULANCE_DRIVER: "/dashboard/ambulance-driver",
  SUPPLY_DRIVER: "/dashboard/supply-driver"
};

// Mappings for Role Permissions tags
const rolePermissions: Record<RoleType, string[]> = {
  STATE_AUDITOR: ["Reports", "Analytics", "Facility Monitoring", "Attendance", "Inventory", "Stock Request"],
  DMO: ["Facilities", "Reports", "Transfer Approval", "Attendance", "Inventory"],
  SUPERINTENDENT: ["Attendance", "Inventory", "Stock Request", "Reports", "Approve Requests"],
  PHARMACIST: ["Inventory", "Stock Request", "Reports", "Attendance"],
  DOCTOR: ["Attendance", "Patients", "Reports"],
  NURSE: ["Beds", "Footfall", "Reports", "Attendance"],
  REGISTRATION_CLERK: ["Registrations", "Footfall", "Reports", "Attendance"],
  LAB_TECHNICIAN: ["Tests", "Kits", "Reports", "Attendance"],
  AMBULANCE_DRIVER: ["Trips", "Navigation", "Reports"],
  SUPPLY_DRIVER: ["Deliveries", "Navigation", "Reports"]
};

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { currentUser } = useAuth();

  const [currentRole, setCurrentRole] = useState<RoleType | null>(null);
  const [dashboardRoute, setDashboardRoute] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);

  // Automatically determine roles and routes when currentUser profile updates
  useEffect(() => {
    if (currentUser && currentUser.role) {
      const userRole = currentUser.role.toUpperCase().replace(/\s+/g, "_") as RoleType;
      
      // Standard validation fallback
      if (dashboardRoutes[userRole]) {
        setCurrentRole(userRole);
        setDashboardRoute(dashboardRoutes[userRole]);
        setPermissions(rolePermissions[userRole] || []);
      }
    } else {
      setCurrentRole(null);
      setDashboardRoute(null);
      setPermissions([]);
    }
  }, [currentUser]);

  const setRole = (role: RoleType) => {
    if (dashboardRoutes[role]) {
      setCurrentRole(role);
      setDashboardRoute(dashboardRoutes[role]);
      setPermissions(rolePermissions[role] || []);
    }
  };

  const hasPermission = (permission: string): boolean => {
    return permissions.includes(permission);
  };

  const redirectToDashboard = () => {
    if (dashboardRoute) {
      router.push(dashboardRoute);
    } else {
      // General login fallback
      router.push("/");
    }
  };

  return (
    <RoleContext.Provider value={{
      currentRole,
      dashboardRoute,
      permissions,
      setRole,
      hasPermission,
      redirectToDashboard
    }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (context === undefined) {
    throw new Error("useRole must be used inside a RoleProvider scope");
  }
  return context;
}

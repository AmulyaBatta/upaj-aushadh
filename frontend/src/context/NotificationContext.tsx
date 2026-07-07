"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { useAuth } from "./AuthContext";

export interface NotificationModel {
  id: number;
  title: string;
  message: string;
  type: "Success" | "Warning" | "Critical" | "Information";
  role: string;
  time: string;
  read: boolean;
}

interface NotificationContextType {
  notifications: NotificationModel[];
  unreadCount: number;
  addNotification: (notif: Omit<NotificationModel, "id" | "read" | "time">) => void;
  markAsRead: (id: number) => void;
  clearNotifications: () => void;
  removeNotification: (id: number) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Initial mock database of role-specific notifications
const initialMockNotifications: NotificationModel[] = [
  {
    id: 1,
    title: "Welcome to UPAJ-AUSHADH",
    message: "Your profile session has been initialized. GPS check-in active.",
    type: "Information",
    role: "ALL",
    time: "Just Now",
    read: false
  },
  {
    id: 2,
    title: "Low Stock Warning",
    message: "Amoxicillin 250mg is below safety reorder threshold (40 units remaining).",
    type: "Warning",
    role: "PHARMACIST",
    time: "10 mins ago",
    read: false
  },
  {
    id: 3,
    title: "New Stock Request",
    message: "Pharmacist S. Anusha submitted a request for 500 units of ORS Salts.",
    type: "Information",
    role: "SUPERINTENDENT",
    time: "15 mins ago",
    read: false
  },
  {
    id: 4,
    title: "Transfer Awaiting Approval",
    message: "AI recommendation #42 requires DMO validation for Amoxicillin transfer.",
    type: "Critical",
    role: "DMO",
    time: "20 mins ago",
    read: false
  },
  {
    id: 5,
    title: "Critical District Alert",
    message: "Nellore district reporting general ward occupancy exceeding 95%.",
    type: "Critical",
    role: "STATE_AUDITOR",
    time: "30 mins ago",
    read: false
  }
];

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  
  const [notifications, setNotifications] = useState<NotificationModel[]>([]);
  const initialized = useRef(false);

  // Load from localStorage on client mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("upaj_notifications");
      if (saved) {
        try {
          setNotifications(JSON.parse(saved));
        } catch (e) {
          setNotifications(initialMockNotifications);
        }
      } else {
        setNotifications(initialMockNotifications);
      }
    }
  }, []);

  // Sync to localStorage on updates
  useEffect(() => {
    if (typeof window !== "undefined" && notifications.length > 0) {
      localStorage.setItem("upaj_notifications", JSON.stringify(notifications));
    }
  }, [notifications]);

  // Mock API Polling every 30 seconds to fetch role-appropriate alert warnings
  useEffect(() => {
    if (!currentUser) return;

    const pollInterval = setInterval(() => {
      const userRole = currentUser.role.toUpperCase();
      let generatedNotif: Omit<NotificationModel, "id" | "read" | "time"> | null = null;

      // Dynamic generator logic based on role config
      if (userRole === "PHARMACIST") {
        generatedNotif = {
          title: "Stock Request Update",
          message: "Your replenishment request for Paracetamol has been approved by Superintendent.",
          type: "Success",
          role: "PHARMACIST"
        };
      } else if (userRole === "SUPERINTENDENT") {
        generatedNotif = {
          title: "Attendance Alert",
          message: "Duty Nurse check-in rate has fallen to 65% for morning shift.",
          type: "Warning",
          role: "SUPERINTENDENT"
        };
      } else if (userRole === "DMO") {
        generatedNotif = {
          title: "Redistribution Advice",
          message: "New optimization voucher generated: Shift ORS kits to PHC Amaravathi.",
          type: "Information",
          role: "DMO"
        };
      } else if (userRole === "STATE_AUDITOR") {
        generatedNotif = {
          title: "Underperformance Warning",
          message: "CHC Sattenapalli reporting underperforming compliance indices (78%).",
          type: "Warning",
          role: "STATE_AUDITOR"
        };
      } else if (userRole === "AMBULANCE_DRIVER") {
        generatedNotif = {
          title: "New Emergency Dispatch",
          message: "Incoming emergency pickup call: Amaravathi Temple Road.",
          type: "Critical",
          role: "AMBULANCE_DRIVER"
        };
      } else if (userRole === "SUPPLY_DRIVER") {
        generatedNotif = {
          title: "New Consignment Run",
          message: "Voucher transfer #104 assigned: CHC Tenali to PHC Pedanandipadu.",
          type: "Information",
          role: "SUPPLY_DRIVER"
        };
      }

      if (generatedNotif) {
        addNotification(generatedNotif);
      }
    }, 30000);

    return () => clearInterval(pollInterval);
  }, [currentUser, notifications]);

  const addNotification = (notif: Omit<NotificationModel, "id" | "read" | "time">) => {
    const newNotif: NotificationModel = {
      id: Date.now(),
      time: "Just Now",
      read: false,
      ...notif
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const markAsRead = (id: number) => {
    setNotifications((prev) => 
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
    if (typeof window !== "undefined") {
      localStorage.removeItem("upaj_notifications");
    }
  };

  const removeNotification = (id: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Filter notifications visible to current user based on role match
  const visibleNotifications = notifications.filter((n) => {
    if (n.role === "ALL") return true;
    if (!currentUser) return false;
    return n.role === currentUser.role.toUpperCase();
  });

  const unreadCount = visibleNotifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider value={{
      notifications: visibleNotifications,
      unreadCount,
      addNotification,
      markAsRead,
      clearNotifications,
      removeNotification
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error("useNotifications must be used inside a NotificationProvider scope");
  }
  return context;
}
export { useNotifications as useNotification };

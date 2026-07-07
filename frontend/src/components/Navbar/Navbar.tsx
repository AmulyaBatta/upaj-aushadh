"use client";

import React, { useState, useEffect } from "react";
import { 
  Bell, 
  Globe, 
  User, 
  Calendar, 
  Clock, 
  ChevronDown, 
  LogOut,
  Building,
  Heart
} from "lucide-react";

// Safe contexts mock import logic
// If custom contexts are imported and unavailable, we gracefully fallback to mock hooks
let useLanguage: any = () => ({ language: "English", setLanguage: () => {} });
let useNotifications: any = () => ({ notifications: [], unreadCount: 2 });
let useAuth: any = () => ({ user: { name: "Dr. Prasad Rao", role: "DMO", facility: "Guntur Command Center" }, logout: () => {} });

try {
  const langModule = require("../../context/LanguageContext");
  if (langModule && langModule.useLanguage) useLanguage = langModule.useLanguage;
} catch (e) {}

try {
  const notifModule = require("../../context/NotificationContext");
  if (notifModule && notifModule.useNotifications) useNotifications = notifModule.useNotifications;
} catch (e) {}

try {
  const authModule = require("../../context/AuthContext");
  if (authModule && authModule.useAuth) useAuth = authModule.useAuth;
} catch (e) {}

export function Navbar() {
  const { language, setLanguage } = useLanguage();
  const { unreadCount = 2 } = useNotifications();
  const { user, logout } = useAuth();

  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");
  
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  // Set real-time clock updating
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setCurrentDate(now.toLocaleDateString([], { weekday: 'short', day: '2-digit', month: 'short' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <nav className="sticky top-0 z-45 w-full border-b border-slate-900 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* LOGO AREA */}
          <div className="flex items-center gap-3">
            <span className="text-xl">🩺</span>
            <div>
              <h1 className="text-xs font-black tracking-widest text-teal-400 uppercase">Upaj Aushadh</h1>
              <p className="text-[9px] text-slate-550 font-bold uppercase tracking-wider">Operational Registry</p>
            </div>
          </div>

          {/* FACILITY NAME (CENTER - DESKTOP ONLY) */}
          <div className="hidden lg:flex items-center gap-1.5 rounded-full border border-slate-900 bg-slate-900/40 px-4 py-1.5 text-xs text-slate-350">
            <Building className="h-3.5 w-3.5 text-teal-400" />
            <span className="font-semibold text-slate-300">Facility:</span>
            <span>{user?.facility || "Guntur District Command"}</span>
          </div>

          {/* RIGHT TOOLS AREA */}
          <div className="flex items-center gap-4">
            
            {/* REAL-TIME CLOCK */}
            <div className="hidden md:flex items-center gap-3.5 border-r border-slate-900 pr-4 text-xs font-semibold text-slate-400">
              <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-slate-500" /> {currentDate}</span>
              <span className="flex items-center gap-1 text-teal-400"><Clock className="h-3.5 w-3.5 text-slate-500" /> {currentTime}</span>
            </div>

            {/* LANGUAGE SELECT */}
            <div className="relative flex items-center gap-1.5 rounded-full border border-slate-900 bg-slate-900/50 px-3 py-1 text-xs text-slate-300">
              <Globe className="h-3.5 w-3.5 text-teal-400" />
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent outline-none cursor-pointer text-slate-300 font-medium"
              >
                <option value="English">English</option>
                <option value="Telugu">తెలుగు</option>
                <option value="Hindi">हिन्दी</option>
              </select>
            </div>

            {/* NOTIFICATION BELL */}
            <div className="relative">
              <button 
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="relative rounded-full border border-slate-900 bg-slate-900 p-2 text-slate-350 hover:text-slate-100 transition-colors"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-0 top-0 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-slate-950" />
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 mt-3 w-72 rounded-xl border border-slate-800 bg-slate-950 p-4 shadow-2xl ring-1 ring-slate-800">
                  <div className="mb-2 flex items-center justify-between border-b border-slate-900 pb-2">
                    <h3 className="text-xs font-black text-slate-200">Alerts Notifications</h3>
                    <span className="rounded bg-rose-950/50 px-1.5 py-0.5 text-[10px] font-bold text-rose-400">
                      {unreadCount} New
                    </span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="p-1 text-slate-400">
                      <p className="font-bold text-slate-300">Low Stock Alert</p>
                      <p className="text-[10px] text-slate-500">Amoxicillin stock level under 10%.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* PROFILE MENU DROPDOWN */}
            <div className="relative">
              <button 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 border-l border-slate-900 pl-4 focus:outline-none"
              >
                <div className="h-8 w-8 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-teal-400 font-bold">
                  <User className="h-4 w-4" />
                </div>
                <ChevronDown className="h-3 w-3 text-slate-500 hidden sm:block" />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-3 w-56 rounded-xl border border-slate-800 bg-slate-950 p-2 shadow-2xl ring-1 ring-slate-800 text-xs">
                  <div className="px-3 py-2 border-b border-slate-900">
                    <p className="font-bold text-slate-300">{user?.name || "Dr. Prasad Rao"}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{user?.role || "DMO"}</p>
                  </div>
                  <button 
                    onClick={() => {
                      logout();
                      setIsProfileOpen(false);
                    }}
                    className="w-full mt-1.5 flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-900 text-rose-400 hover:text-rose-350 transition-colors text-left font-semibold"
                  >
                    <LogOut className="h-4 w-4" /> Logout Session
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </nav>
  );
}

"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Bell, 
  Globe, 
  User, 
  Calendar, 
  Clock, 
  ChevronDown, 
  LogOut,
  Building,
  Mail,
  Phone,
  MapPin,
  Loader2
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useLanguage, LanguageType } from "../../context/LanguageContext";

export function Navbar() {
  const { currentLanguage, changeLanguage } = useLanguage();
  const { currentUser, user, logout } = useAuth();

  const activeUser = user || currentUser;

  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");
  
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [notifications, setNotifications] = useState<any[]>([]);

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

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

  // Sync notifications from localStorage dynamically (since Navbar is outside the context tree)
  useEffect(() => {
    const loadNotifs = () => {
      if (typeof window !== "undefined") {
        const saved = localStorage.getItem("upaj_notifications");
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            const visible = parsed.filter((n: any) => {
              if (n.role === "ALL") return true;
              if (!activeUser) return false;
              return n.role.toUpperCase() === activeUser.role.toUpperCase();
            });
            setNotifications(visible);
          } catch (e) {
            console.error(e);
          }
        }
      }
    };

    loadNotifs();
    const interval = setInterval(loadNotifs, 1000);
    return () => clearInterval(interval);
  }, [activeUser]);

  const unreadCount = notifications.filter((n: any) => !n.read).length;

  const markAsRead = (id: number) => {
    const saved = localStorage.getItem("upaj_notifications");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const updated = parsed.map((n: any) => n.id === id ? { ...n, read: true } : n);
        localStorage.setItem("upaj_notifications", JSON.stringify(updated));
        
        const visible = updated.filter((n: any) => {
          if (n.role === "ALL") return true;
          if (!activeUser) return false;
          return n.role.toUpperCase() === activeUser.role.toUpperCase();
        });
        setNotifications(visible);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const clearNotifications = () => {
    localStorage.removeItem("upaj_notifications");
    setNotifications([]);
  };

  // Close dropdowns on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsProfileOpen(false);
        setIsNotifOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (profileRef.current && !profileRef.current.contains(target)) {
        setIsProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setIsNotifOpen(false);
      }
    };
    window.addEventListener("mousedown", handleClickOutside);
    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const roleTitle = activeUser?.role 
    ? activeUser.role.charAt(0) + activeUser.role.slice(1).toLowerCase().replace(/_/g, ' ') 
    : "DMO";

  return (
    <nav className="sticky-navbar sticky top-0 z-45 w-full border-b border-slate-900 bg-slate-950/85 backdrop-blur-md">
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
            <span>{activeUser?.facilityName || "Guntur District Command"}</span>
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
                value={currentLanguage} 
                onChange={(e) => changeLanguage(e.target.value as LanguageType)}
                className="bg-transparent outline-none cursor-pointer text-slate-300 font-medium"
              >
                <option value="English">English 🇬🇧</option>
                <option value="Hindi">हिन्दी 🇮🇳</option>
                <option value="Telugu">తెలుగు 🇮🇳</option>
              </select>
            </div>

            {/* NOTIFICATION BELL */}
            <div className="relative" ref={notifRef}>
              <button 
                onClick={() => {
                  setIsNotifOpen(!isNotifOpen);
                  setIsProfileOpen(false);
                }}
                className="relative rounded-full border border-slate-900 bg-slate-900 p-2 text-slate-350 hover:text-slate-100 transition-colors cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-0 top-0 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-slate-955" />
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 mt-3 w-80 rounded-xl border border-slate-800 bg-slate-950 p-4 shadow-2xl ring-1 ring-slate-800 z-50 text-left">
                  <div className="mb-2 flex items-center justify-between border-b border-slate-900 pb-2">
                    <h3 className="text-xs font-black text-slate-200 uppercase tracking-wider">Alerts & Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="rounded bg-rose-955/50 border border-rose-800 px-1.5 py-0.5 text-[10px] font-bold text-rose-455">
                        {unreadCount} New
                      </span>
                    )}
                  </div>
                  <div className="space-y-2 text-xs max-h-60 overflow-y-auto pr-1">
                    {notifications.length === 0 ? (
                      <p className="text-slate-500 text-center py-4">No notifications found.</p>
                    ) : (
                      notifications.map((notif: any) => (
                        <div 
                          key={notif.id} 
                          onClick={() => markAsRead(notif.id)}
                          className={`p-1.5 rounded border transition-all cursor-pointer ${
                            notif.read 
                              ? "bg-slate-900/10 border-slate-800/40 opacity-60" 
                              : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                          }`}
                        >
                          <div className="flex items-center justify-between font-bold text-slate-200">
                            <span>{notif.title}</span>
                            <span className="text-[9px] text-slate-505">{notif.time}</span>
                          </div>
                          <p className="text-[10px] text-slate-450 mt-0.5 leading-relaxed">{notif.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                  {notifications.length > 0 && (
                    <button 
                      onClick={() => {
                        clearNotifications();
                        setIsNotifOpen(false);
                      }}
                      className="w-full mt-2.5 rounded border border-slate-800 hover:bg-slate-900 py-1.5 text-[9px] font-bold text-slate-400 hover:text-slate-200 transition-all text-center uppercase tracking-wider cursor-pointer"
                    >
                      Clear All
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* PROFILE MENU DROPDOWN */}
            <div className="relative" ref={profileRef}>
              <button 
                onClick={() => {
                  setIsProfileOpen(!isProfileOpen);
                  setIsNotifOpen(false);
                }}
                className="flex items-center gap-2 border-l border-slate-900 pl-4 focus:outline-none cursor-pointer"
              >
                <div className="h-8 w-8 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-teal-400 font-bold uppercase text-xs">
                  {activeUser?.name ? activeUser.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2) : "UR"}
                </div>
                <ChevronDown className="h-3 w-3 text-slate-500 hidden sm:block" />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-3 w-72 rounded-xl border border-slate-800 bg-slate-950 p-4 shadow-2xl ring-1 ring-slate-800 z-50 text-left text-xs">
                  <div className="px-1 pb-3 border-b border-slate-900 flex items-center gap-2.5">
                    <div className="h-10 w-10 rounded-full bg-teal-500/25 border border-teal-500 flex items-center justify-center text-teal-400 font-black text-sm uppercase">
                      {activeUser?.name ? activeUser.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2) : "UR"}
                    </div>
                    <div>
                      <p className="font-extrabold text-slate-200 text-sm leading-tight">{activeUser?.name || "Dr. Prasad Rao"}</p>
                      <p className="text-[10px] text-slate-505 font-semibold">{roleTitle.toUpperCase()}</p>
                    </div>
                  </div>

                  <div className="py-3 space-y-2.5 border-b border-slate-900">
                    <div className="flex items-start gap-2">
                      <Mail className="h-3.5 w-3.5 text-slate-505 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-[10px] text-slate-505 font-bold uppercase tracking-wider">Email Address</p>
                        <p className="text-slate-300 text-xs mt-0.5">{activeUser?.email || "pharmacist@upaj.in"}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Phone className="h-3.5 w-3.5 text-slate-550 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-[10px] text-slate-550 font-bold uppercase tracking-wider">Mobile Number</p>
                        <p className="text-slate-300 text-xs mt-0.5">{activeUser?.phone || "+91 9876543213"}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Building className="h-3.5 w-3.5 text-slate-550 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-[10px] text-slate-550 font-bold uppercase tracking-wider">Facility Depot</p>
                        <p className="text-slate-300 text-xs mt-0.5">{activeUser?.facilityName || "PHC Amaravathi"}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <MapPin className="h-3.5 w-3.5 text-slate-550 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-[10px] text-slate-550 font-bold uppercase tracking-wider">District Location</p>
                        <p className="text-slate-300 text-xs mt-0.5">{activeUser?.district || "Guntur"}</p>
                      </div>
                    </div>

                    {/* Language Selector inside Dropdown */}
                    <div className="flex items-center justify-between pt-1 border-t border-slate-900/60 mt-1">
                      <span className="text-slate-505 font-bold flex items-center gap-1">
                        <Globe className="h-3 w-3 text-teal-400" /> Language Selector
                      </span>
                      <select 
                        value={currentLanguage} 
                        onChange={(e) => changeLanguage(e.target.value as LanguageType)}
                        className="bg-slate-900 border border-slate-800 text-slate-300 rounded px-1.5 py-0.5 text-[10px] focus:outline-none cursor-pointer"
                      >
                        <option value="English">English 🇬🇧</option>
                        <option value="Hindi">हिन्दी 🇮🇳</option>
                        <option value="Telugu">తెలుగు 🇮🇳</option>
                      </select>
                    </div>
                  </div>

                  <button 
                    disabled={isLoggingOut}
                    onClick={() => {
                      setIsLoggingOut(true);
                      setTimeout(() => {
                        logout();
                        setIsProfileOpen(false);
                        setIsLoggingOut(false);
                      }, 1000);
                    }}
                    className="w-full mt-3 flex items-center justify-center gap-2 rounded-xl bg-red-600 border-2 border-red-500 hover:bg-red-500 hover:scale-[1.02] active:bg-red-700 active:scale-[0.98] py-3 px-4 text-white transition-all duration-200 ease-in-out font-bold uppercase tracking-wider text-[15px] shadow-lg shadow-red-950/20 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 focus:ring-offset-slate-900"
                  >
                    {isLoggingOut ? (
                      <>
                        <Loader2 className="h-5 w-5 text-white animate-spin" />
                        Logging out...
                      </>
                    ) : (
                      <>
                        <LogOut className="h-5 w-5 text-white" />
                        Logout Session
                      </>
                    )}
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

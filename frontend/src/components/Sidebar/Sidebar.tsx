"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Building2, 
  Map, 
  AlertTriangle, 
  FileText, 
  Calendar, 
  Package, 
  Truck, 
  ClipboardList, 
  Activity, 
  ShieldAlert, 
  Menu, 
  X,
  LayoutDashboard,
  Users,
  User,
  Stethoscope,
  Heart,
  Beaker,
  Navigation,
  Compass
} from "lucide-react";

interface SidebarProps {
  currentRole: string;
}

interface MenuItem {
  name: string;
  path: string;
  icon: React.ComponentType<any>;
}

// Config maps mapping each role profile to its allowed menu items
const roleMenus: Record<string, MenuItem[]> = {
  STATE_AUDITOR: [
    { name: "Dashboard", path: "/dashboard/state-auditor", icon: LayoutDashboard },
    { name: "Inventory", path: "/inventory", icon: Package },
    { name: "Stock Requests", path: "/stock-request", icon: ClipboardList },
    { name: "Reports Center", path: "/reports", icon: FileText },
    { name: "Attendance Log", path: "/attendance", icon: Calendar }
  ],
  DMO: [
    { name: "Dashboard", path: "/dashboard/dmo", icon: LayoutDashboard },
    { name: "Inventory", path: "/inventory", icon: Package },
    { name: "Reports Center", path: "/reports", icon: FileText },
    { name: "Attendance Log", path: "/attendance", icon: Calendar }
  ],
  SUPERINTENDENT: [
    { name: "Dashboard", path: "/dashboard/superintendent", icon: LayoutDashboard },
    { name: "Inventory", path: "/inventory", icon: Package },
    { name: "Stock Requests", path: "/stock-request", icon: ClipboardList },
    { name: "Reports Center", path: "/reports", icon: FileText },
    { name: "Attendance Log", path: "/attendance", icon: Calendar }
  ],
  PHARMACIST: [
    { name: "Dashboard", path: "/dashboard/pharmacist", icon: LayoutDashboard },
    { name: "Inventory", path: "/inventory", icon: Package },
    { name: "Stock Requests", path: "/stock-request", icon: ClipboardList },
    { name: "Reports Center", path: "/reports", icon: FileText },
    { name: "Attendance Log", path: "/attendance", icon: Calendar }
  ],
  DOCTOR: [
    { name: "Dashboard", path: "/dashboard/doctor", icon: LayoutDashboard },
    { name: "Reports Center", path: "/reports", icon: FileText },
    { name: "Attendance Log", path: "/attendance", icon: Calendar }
  ],
  NURSE: [
    { name: "Dashboard", path: "/dashboard/nurse", icon: LayoutDashboard },
    { name: "Reports Center", path: "/reports", icon: FileText },
    { name: "Attendance Log", path: "/attendance", icon: Calendar }
  ],
  REGISTRATION_CLERK: [
    { name: "Dashboard", path: "/dashboard/clerk", icon: LayoutDashboard },
    { name: "Reports Center", path: "/reports", icon: FileText },
    { name: "Attendance Log", path: "/attendance", icon: Calendar }
  ],
  LAB_TECHNICIAN: [
    { name: "Dashboard", path: "/dashboard/lab-technician", icon: LayoutDashboard },
    { name: "Reports Center", path: "/reports", icon: FileText },
    { name: "Attendance Log", path: "/attendance", icon: Calendar }
  ],
  AMBULANCE_DRIVER: [
    { name: "Dashboard", path: "/dashboard/ambulance-driver", icon: LayoutDashboard },
    { name: "Reports Center", path: "/reports", icon: FileText }
  ],
  SUPPLY_DRIVER: [
    { name: "Dashboard", path: "/dashboard/supply-driver", icon: LayoutDashboard },
    { name: "Reports Center", path: "/reports", icon: FileText }
  ]
};

export function Sidebar({ currentRole }: SidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Normalize role string to match config key
  const normalizedRole = currentRole ? currentRole.toUpperCase().replace(/\s+/g, "_") : "STATE_AUDITOR";
  const menuItems = roleMenus[normalizedRole] || roleMenus["STATE_AUDITOR"];

  return (
    <>
      {/* MOBILE TRIGGER BUTTON */}
      <div className="lg:hidden fixed top-3 left-4 z-50">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg bg-slate-950 border border-slate-800 p-2 text-slate-350 hover:text-slate-100 focus:outline-none"
        >
          {isOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* MOBILE SIDEBAR BACKGROUND OVERLAY */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)} 
          className="lg:hidden fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm"
        />
      )}

      {/* SIDEBAR CONTAINER */}
      <aside className={`fixed inset-y-0 left-0 z-45 flex w-64 flex-col border-r border-slate-900 bg-slate-950 transition-all duration-300 ${
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      }`}>
        {/* LOGO */}
        <div className="flex h-16 items-center gap-3 px-6 border-b border-slate-900 bg-slate-950">
          <span className="text-xl">🛡️</span>
          <div>
            <h1 className="text-xs font-black tracking-widest text-teal-400 uppercase">Upaj Aushadh</h1>
            <p className="text-[9px] text-slate-550 font-bold uppercase tracking-wider">Health Command</p>
          </div>
        </div>

        {/* NAVIGATION LIST */}
        <nav className="flex-1 space-y-1.5 px-4 py-6 overflow-y-auto">
          <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest px-3 mb-3">Main Navigation</p>
          
          {menuItems.map((item, idx) => {
            const isActive = pathname === item.path;
            const Icon = item.icon;

            return (
              <Link 
                key={idx}
                href={item.path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-semibold tracking-wide transition-all border ${
                  isActive 
                    ? "bg-teal-500/10 border-teal-500/20 text-teal-400 font-extrabold" 
                    : "bg-transparent border-transparent text-slate-400 hover:text-slate-205 hover:bg-slate-900/50"
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? "text-teal-400" : "text-slate-500"}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* ROLE PROFILE CARD BASE */}
        <div className="border-t border-slate-900 p-4 bg-slate-950">
          <div className="flex items-center gap-3 rounded-xl bg-slate-900/40 p-3 border border-slate-900">
            <div className="h-8 w-8 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-teal-400 font-bold">
              <User className="h-4 w-4" />
            </div>
            <div className="truncate text-left">
              <p className="text-xs font-bold text-slate-350 capitalize">{currentRole?.toLowerCase().replace(/_/g, " ")}</p>
              <p className="text-[9px] text-slate-500 uppercase tracking-wider mt-0.5">Role Authorization</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

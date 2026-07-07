"use client";

import React from "react";
import { CheckCircle, AlertTriangle, AlertCircle } from "lucide-react";

interface StatusCardProps {
  status: "Green" | "Yellow" | "Red"; // Status indicators
  label: string;
  value: string | number;
  description: string;
  icon?: React.ComponentType<any>;
}

export function StatusCard({ status = "Green", label, value, description, icon: CustomIcon }: StatusCardProps) {
  
  // Custom status indicators matching theme configs
  const statusThemes = {
    Green: {
      border: "border-emerald-900/50 hover:border-emerald-500/30",
      glow: "from-emerald-500/5 to-transparent",
      badge: "bg-emerald-950/60 text-emerald-400 border border-emerald-800",
      pulse: "bg-emerald-400",
      icon: CheckCircle,
      iconColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
    },
    Yellow: {
      border: "border-amber-900/50 hover:border-amber-500/30",
      glow: "from-amber-500/5 to-transparent",
      badge: "bg-amber-950/60 text-amber-400 border border-amber-800",
      pulse: "bg-amber-400",
      icon: AlertTriangle,
      iconColor: "text-amber-400 bg-amber-500/10 border-amber-500/20"
    },
    Red: {
      border: "border-rose-900/50 hover:border-rose-500/30",
      glow: "from-rose-500/5 to-transparent",
      badge: "bg-rose-950/60 text-rose-455 border border-rose-800",
      pulse: "bg-rose-400",
      icon: AlertCircle,
      iconColor: "text-rose-400 bg-rose-500/10 border-rose-500/20"
    }
  };

  const theme = statusThemes[status] || statusThemes.Green;
  const DisplayIcon = CustomIcon || theme.icon;

  return (
    <div className={`relative overflow-hidden rounded-2xl border bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300 ${theme.border}`}>
      {/* Background glow highlights */}
      <div className={`absolute inset-0 bg-gradient-to-br ${theme.glow} pointer-events-none`} />

      <div className="relative flex items-start justify-between gap-3 z-10 text-xs">
        <div className="text-left flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            {/* Status Pulse */}
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${theme.pulse}`} />
              <span className={`relative inline-flex rounded-full h-2 w-2 ${theme.pulse}`} />
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{label}</span>
          </div>

          <h3 className="text-2xl font-extrabold text-slate-100 tracking-tight">{value}</h3>
          <p className="text-slate-450 text-[11px] leading-relaxed mt-1 font-semibold">{description}</p>
        </div>

        {/* Dynamic Badge & Icon */}
        <div className="flex flex-col items-end gap-2.5 flex-shrink-0">
          <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-black tracking-wider uppercase ${theme.badge}`}>
            {status}
          </span>
          <div className={`rounded-xl border p-2 ${theme.iconColor}`}>
            <DisplayIcon className="h-4.5 w-4.5" />
          </div>
        </div>
      </div>
    </div>
  );
}
export default StatusCard;

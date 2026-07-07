"use client";

import React from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface SummaryCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<any>;
  color?: string; // 'teal', 'rose', 'amber', 'blue' (default: 'teal')
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export function SummaryCard({ title, value, icon: Icon, color = "teal", trend }: SummaryCardProps) {
  
  // Custom theme highlights based on color theme config
  const themeClasses = {
    teal: {
      border: "border-teal-900/50 hover:border-teal-500/30",
      icon: "text-teal-400 bg-teal-500/10 border-teal-500/20",
      glow: "from-teal-500/5 to-transparent"
    },
    rose: {
      border: "border-rose-900/50 hover:border-rose-500/30",
      icon: "text-rose-400 bg-rose-500/10 border-rose-500/20",
      glow: "from-rose-500/5 to-transparent"
    },
    amber: {
      border: "border-amber-900/50 hover:border-amber-500/30",
      icon: "text-amber-400 bg-amber-500/10 border-amber-500/20",
      glow: "from-amber-500/5 to-transparent"
    },
    blue: {
      border: "border-blue-900/50 hover:border-blue-500/30",
      icon: "text-blue-400 bg-blue-500/10 border-blue-500/20",
      glow: "from-blue-500/5 to-transparent"
    }
  };

  const activeTheme = themeClasses[color as keyof typeof themeClasses] || themeClasses.teal;

  return (
    <div className={`relative overflow-hidden rounded-2xl border bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300 ${activeTheme.border}`}>
      
      {/* Background glow highlights */}
      <div className={`absolute inset-0 bg-gradient-to-br ${activeTheme.glow} pointer-events-none`} />

      <div className="relative flex justify-between items-start z-10">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-slate-500">{title}</p>
          <h3 className="text-3xl font-extrabold text-slate-100 mt-2 tracking-tight">{value}</h3>
          
          {/* Trend indicators */}
          {trend && (
            <div className="flex items-center gap-1 mt-2 text-[10px] font-bold">
              {trend.isPositive ? (
                <span className="text-emerald-450 flex items-center gap-0.5"><ArrowUpRight className="h-3 w-3" /> {trend.value}</span>
              ) : (
                <span className="text-rose-455 flex items-center gap-0.5"><ArrowDownRight className="h-3 w-3" /> {trend.value}</span>
              )}
              <span className="text-slate-600 font-semibold uppercase tracking-wider">vs last week</span>
            </div>
          )}
        </div>

        {/* Icon container */}
        <div className={`rounded-xl border p-2.5 ${activeTheme.icon}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
export default SummaryCard;

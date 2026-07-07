"use client";

import React from "react";
import { 
  AlertTriangle, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  Clock
} from "lucide-react";

interface AlertCardProps {
  title: string;
  description: string;
  severity: "Green" | "Yellow" | "Red"; // Status indicators
  time?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function AlertCard({ title, description, severity = "Yellow", time, actionLabel, onAction }: AlertCardProps) {
  
  // Dynamic card colors matching severity levels
  const severityThemes = {
    Green: {
      border: "border-emerald-950/60 bg-emerald-950/10 hover:border-emerald-500/30",
      text: "text-emerald-450",
      iconColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      icon: CheckCircle2,
      btn: "text-emerald-400 hover:text-emerald-350"
    },
    Yellow: {
      border: "border-amber-950/60 bg-amber-950/10 hover:border-amber-500/30",
      text: "text-amber-450",
      iconColor: "text-amber-400 bg-amber-500/10 border-amber-500/20",
      icon: AlertTriangle,
      btn: "text-amber-400 hover:text-amber-350"
    },
    Red: {
      border: "border-rose-950/60 bg-rose-950/10 hover:border-rose-500/30",
      text: "text-rose-455",
      iconColor: "text-rose-400 bg-rose-500/10 border-rose-500/20",
      icon: AlertCircle,
      btn: "text-rose-400 hover:text-rose-350"
    }
  };

  const theme = severityThemes[severity] || severityThemes.Yellow;
  const SeverityIcon = theme.icon;

  return (
    <div className={`rounded-xl border p-4.5 transition-all duration-300 ${theme.border}`}>
      <div className="flex items-start justify-between gap-3 text-xs">
        
        {/* Left section: Severity icon */}
        <div className={`rounded-lg border p-1.5 flex-shrink-0 ${theme.iconColor}`}>
          <SeverityIcon className="h-4.5 w-4.5" />
        </div>

        {/* Center section: Details */}
        <div className="flex-1 min-w-0 text-left">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className={`font-black uppercase tracking-widest text-[9px] ${theme.text}`}>{severity} Warning</span>
            {time && (
              <span className="text-[9px] text-slate-550 flex items-center gap-1 font-semibold">
                <Clock className="h-3 w-3 text-slate-600" /> {time}
              </span>
            )}
          </div>
          <h4 className="font-extrabold text-slate-200 text-sm tracking-wide leading-tight">{title}</h4>
          <p className="text-slate-450 text-[11px] leading-relaxed mt-1 font-semibold">{description}</p>
          
          {actionLabel && (
            <button 
              onClick={onAction}
              className={`flex items-center gap-1 font-bold text-[10px] mt-3 uppercase tracking-wider transition-all outline-none ${theme.btn}`}
            >
              {actionLabel} <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
export default AlertCard;

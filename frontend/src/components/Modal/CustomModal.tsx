"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface CustomModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}

export function CustomModal({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  footer, 
  size = "md" 
}: CustomModalProps) {
  
  // Close modal when Escape key is pressed
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl"
  };

  const activeSize = sizeClasses[size] || sizeClasses.md;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      
      {/* Click outside to close backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Dialog */}
      <div 
        role="dialog"
        aria-modal="true"
        className={`relative w-full rounded-2xl border border-slate-800 bg-slate-950 p-6 md:p-8 shadow-2xl ring-1 ring-slate-850 transform transition-all duration-300 animate-in zoom-in-95 ${activeSize}`}
      >
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-full border border-slate-850 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Modal Header */}
        <div className="mb-6 pr-6 text-left">
          {typeof title === "string" ? (
            <h3 className="text-base font-bold text-teal-400 uppercase tracking-wider">{title}</h3>
          ) : (
            title
          )}
        </div>

        {/* Modal Content body */}
        <div className="max-h-[60vh] overflow-y-auto pr-1 text-xs text-slate-350 leading-relaxed text-left">
          {children}
        </div>

        {/* Modal Footer */}
        {footer && (
          <div className="mt-8 pt-4 border-t border-slate-900 flex justify-end gap-2 text-xs font-bold">
            {footer}
          </div>
        )}

      </div>

    </div>
  );
}
export default CustomModal;

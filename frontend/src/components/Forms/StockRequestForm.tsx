"use client";

import React, { useState } from "react";
import { 
  Send, 
  CheckCircle, 
  ArrowRight, 
  User, 
  Building, 
  Package, 
  AlertTriangle,
  RotateCcw,
  ClipboardList
} from "lucide-react";

interface StockRequestFormProps {
  initialValues?: {
    medicine_name: string;
    stock_available: number;
    requested_quantity: number;
    priority: string;
    reason: string;
  };
  onSave?: (values: any) => void;
}

export function StockRequestForm({ initialValues, onSave }: StockRequestFormProps) {
  
  // Input fields states
  const [medName, setMedName] = useState(initialValues?.medicine_name || "Amoxicillin 250mg");
  const [stock, setStock] = useState<number>(initialValues?.stock_available || 40);
  const [reqQty, setReqQty] = useState<number>(initialValues?.requested_quantity || 100);
  const [priority, setPriority] = useState(initialValues?.priority || "MEDIUM");
  const [reason, setReason] = useState(initialValues?.reason || "");

  const [bannerMsg, setBannerMsg] = useState("");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName || !reason) {
      setBannerMsg("Please enter justification reason.");
      setTimeout(() => setBannerMsg(""), 4000);
      return;
    }

    const payload = {
      medicine_name: medName,
      stock_available: stock,
      requested_quantity: reqQty,
      priority,
      reason
    };

    setBannerMsg("Request Sent Successfully! Forwarded to Superintendent.");
    if (onSave) onSave(payload);

    // Reset justification
    setReason("");
    setTimeout(() => setBannerMsg(""), 4500);
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 max-w-md mx-auto text-xs text-slate-350">
      
      {/* STATUS BANNER */}
      {bannerMsg && (
        <div className="mb-4 rounded-xl border border-teal-850 bg-teal-950/30 p-3.5 text-teal-400 flex items-start gap-2 shadow-lg animate-in fade-in slide-in-from-top-4 duration-300">
          <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <p className="text-[11px] leading-tight font-semibold">{bannerMsg}</p>
        </div>
      )}

      <div className="mb-6 text-left">
        <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider mb-1 flex items-center gap-1.5">
          <ClipboardList className="h-4.5 w-4.5 text-teal-400" /> Stock Requisition
        </h3>
        <p className="text-[10px] text-slate-500 font-bold">Initiate replenishment inter-facility transfer requests</p>
      </div>

      {/* WORKFLOW TRACK COMPONENT CUES */}
      <div className="mb-6 rounded-xl bg-slate-900/30 p-3 border border-slate-900/60 text-[10px] flex items-center justify-between text-slate-500">
        <div className="flex items-center gap-1 font-bold text-teal-400">
          <span className="h-4 w-4 rounded-full bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-[8px]">1</span> Pharmacist
        </div>
        <ArrowRight className="h-3 w-3" />
        <div className="flex items-center gap-1 font-semibold">
          <span className="h-4 w-4 rounded-full bg-slate-800 flex items-center justify-center text-[8px]">2</span> Superintendent
        </div>
        <ArrowRight className="h-3 w-3" />
        <div className="flex items-center gap-1 font-semibold">
          <span className="h-4 w-4 rounded-full bg-slate-800 flex items-center justify-center text-[8px]">3</span> Supply Chain
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        
        {/* Medicine Name */}
        <div>
          <label className="block text-slate-400 font-bold mb-1.5">Select Medicine</label>
          <select
            value={medName}
            onChange={(e) => {
              setMedName(e.target.value);
              // Set mock stock level based on medicine selection
              if (e.target.value === "Amoxicillin 250mg") setStock(40);
              else if (e.target.value === "ORS Packets") setStock(30);
              else if (e.target.value === "Insulin Regular") setStock(5);
              else setStock(800);
            }}
            className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none cursor-pointer"
          >
            <option value="Amoxicillin 250mg">Amoxicillin 250mg</option>
            <option value="ORS Packets">ORS Packets</option>
            <option value="Insulin Regular">Insulin Regular</option>
            <option value="Paracetamol 500mg">Paracetamol 500mg</option>
          </select>
        </div>

        {/* Current Stock & Required Quantity */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-slate-400 font-bold mb-1.5">Current Stock Depot</label>
            <input 
              type="number" 
              value={stock}
              disabled
              className="w-full rounded-xl border border-slate-850 bg-slate-900/60 px-4 py-2.5 text-slate-500 font-bold cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-slate-400 font-bold mb-1.5">Required Quantity</label>
            <input 
              type="number" 
              value={reqQty}
              onChange={(e) => setReqQty(Math.max(1, parseInt(e.target.value) || 0))}
              required
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Priority */}
        <div>
          <label className="block text-slate-400 font-bold mb-1.5">Transfer Priority</label>
          <select 
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-300 focus:border-teal-500 focus:outline-none cursor-pointer"
          >
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH (Urgent)</option>
          </select>
        </div>

        {/* Justification Reason */}
        <div>
          <label className="block text-slate-400 font-bold mb-1.5">Reason for Request</label>
          <textarea 
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
            rows={3}
            placeholder="Provide context details for the Superintendent..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none resize-none"
          />
        </div>

        {/* Submit controls */}
        <div className="pt-4 flex gap-2 font-bold">
          <button
            type="submit"
            className="w-full rounded-xl bg-teal-500 hover:bg-teal-600 py-3.5 text-slate-950 transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-teal-500/10"
          >
            <Send className="h-4 w-4" /> Submit Stock Request
          </button>
        </div>

      </form>
    </div>
  );
}
export default StockRequestForm;

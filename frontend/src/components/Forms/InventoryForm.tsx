"use client";

import React, { useState } from "react";
import { 
  Save, 
  RotateCcw, 
  Maximize, 
  Package, 
  Layers, 
  Calendar, 
  CheckCircle,
  FileSpreadsheet
} from "lucide-react";

interface InventoryFormProps {
  initialValues?: {
    medicine_name: string;
    batch_number: string;
    stock_available: number;
    expiry_date: string;
    category: string;
  };
  onSave?: (values: any) => void;
  onReset?: () => void;
}

export function InventoryForm({ initialValues, onSave, onReset }: InventoryFormProps) {
  
  // Input fields states
  const [medName, setMedName] = useState(initialValues?.medicine_name || "");
  const [batchNum, setBatchNum] = useState(initialValues?.batch_number || "");
  const [stock, setStock] = useState<number>(initialValues?.stock_available || 100);
  const [expiry, setExpiry] = useState(initialValues?.expiry_date || "2027-12-31");
  const [category, setCategory] = useState(initialValues?.category || "Analgesic");

  const [bannerMsg, setBannerMsg] = useState("");

  const handleBarcodeScan = () => {
    setBannerMsg("Scanning Barcode... Mocking catalog fetch...");
    
    setTimeout(() => {
      // Auto populate fields
      setMedName("Amoxicillin 250mg");
      setBatchNum("B_AMX_09");
      setStock(500);
      setExpiry("2027-06-30");
      setCategory("Antibiotic");
      setBannerMsg("Barcode Scanned: Amoxicillin 250mg details populated.");
      
      setTimeout(() => setBannerMsg(""), 4000);
    }, 1200);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName || !batchNum || !expiry) {
      setBannerMsg("Please fill in all mandatory fields.");
      setTimeout(() => setBannerMsg(""), 4000);
      return;
    }

    const payload = {
      medicine_name: medName,
      batch_number: batchNum,
      stock_available: stock,
      expiry_date: expiry,
      category
    };

    setBannerMsg(`Saved successfully! Registered ${medName} batch.`);
    if (onSave) onSave(payload);

    setTimeout(() => setBannerMsg(""), 4000);
  };

  const handleReset = () => {
    setMedName(initialValues?.medicine_name || "");
    setBatchNum(initialValues?.batch_number || "");
    setStock(initialValues?.stock_available || 100);
    setExpiry(initialValues?.expiry_date || "2027-12-31");
    setCategory(initialValues?.category || "Analgesic");
    setBannerMsg("Form fields reset to default values.");
    if (onReset) onReset();
    setTimeout(() => setBannerMsg(""), 3500);
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 max-w-md mx-auto text-xs text-slate-350">
      
      {/* STATUS ACTION BANNER */}
      {bannerMsg && (
        <div className="mb-4 rounded-xl border border-teal-850 bg-teal-950/30 p-3 text-teal-400 flex items-start gap-2 shadow-lg animate-in fade-in slide-in-from-top-4 duration-300">
          <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <p className="text-[11px] leading-tight font-semibold">{bannerMsg}</p>
        </div>
      )}

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <Package className="h-4.5 w-4.5 text-teal-400" /> Medicine Batch Entry
          </h3>
          <p className="text-[10px] text-slate-500 font-bold">Register stock inputs into pharmacy records</p>
        </div>
        <button
          type="button"
          onClick={handleBarcodeScan}
          className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-[10px] font-bold text-slate-300 hover:text-slate-100 flex items-center gap-1.5 transition-colors"
        >
          <Maximize className="h-3 w-3 text-teal-400 animate-pulse" /> Scan Barcode
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        
        {/* Medicine Name */}
        <div>
          <label className="block text-slate-400 font-bold mb-1.5">Medicine Name</label>
          <input 
            type="text" 
            placeholder="e.g. Paracetamol 500mg"
            value={medName}
            onChange={(e) => setMedName(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none font-semibold"
          />
        </div>

        {/* Batch Number & Expiry */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-slate-400 font-bold mb-1.5">Batch Number</label>
            <input 
              type="text" 
              placeholder="B_PCM_01"
              value={batchNum}
              onChange={(e) => setBatchNum(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-slate-400 font-bold mb-1.5 flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-slate-500" /> Expiry Date</label>
            <input 
              type="date" 
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-300 focus:border-teal-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Current Stock & Category */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-slate-400 font-bold mb-1.5">Current Stock Qty</label>
            <input 
              type="number" 
              value={stock}
              onChange={(e) => setStock(Math.max(0, parseInt(e.target.value) || 0))}
              required
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-slate-400 font-bold mb-1.5 flex items-center gap-1"><Layers className="h-3.5 w-3.5 text-slate-500" /> Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-300 focus:border-teal-500 focus:outline-none cursor-pointer"
            >
              <option value="Analgesic">Analgesic</option>
              <option value="Antibiotic">Antibiotic</option>
              <option value="Rehydration">Rehydration</option>
              <option value="Hormone">Hormone</option>
              <option value="Antihistamine">Antihistamine</option>
            </select>
          </div>
        </div>

        {/* Controls Footer */}
        <div className="pt-4 flex gap-2 font-bold">
          <button
            type="button"
            onClick={handleReset}
            className="flex-1 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 py-3 text-slate-350 hover:text-slate-200 transition-colors flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="h-4 w-4" /> Reset Form
          </button>
          <button
            type="submit"
            className="flex-1 rounded-xl bg-teal-500 hover:bg-teal-600 py-3 text-slate-950 transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-teal-500/10"
          >
            <Save className="h-4 w-4" /> Save Batch Info
          </button>
        </div>

      </form>
    </div>
  );
}
export default InventoryForm;

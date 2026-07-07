"use client";

import React, { useState } from "react";
import { 
  User, 
  Bell, 
  CheckCircle, 
  Search, 
  Filter, 
  Maximize, 
  Plus, 
  RefreshCw, 
  Send, 
  X, 
  PlusCircle, 
  Clock, 
  Sparkles,
  Package,
  AlertTriangle,
  FileText
} from "lucide-react";

interface MedicineItem {
  id: number;
  medicine_name: string;
  category: string;
  batch_number: string;
  stock_available: number;
  reorder_level: number;
  expiry_date: string;
}

interface RecentUpdateLog {
  id: number;
  medicine: string;
  updated_by: string;
  time: string;
  status: string; // 'Restocked', 'Low Stock Warning', 'Expired'
}

const initialInventory: MedicineItem[] = [
  { id: 1, medicine_name: "Paracetamol 500mg", category: "Analgesic", batch_number: "B_PCM_01", stock_available: 800, reorder_level: 1000, expiry_date: "2027-12-31" },
  { id: 2, medicine_name: "Amoxicillin 250mg", category: "Antibiotic", batch_number: "B_AMX_01", stock_available: 40, reorder_level: 100, expiry_date: "2027-06-30" },
  { id: 3, medicine_name: "ORS Salts", category: "Rehydration", batch_number: "B_ORS_01", stock_available: 30, reorder_level: 200, expiry_date: "2027-03-31" },
  { id: 4, medicine_name: "Insulin Regular", category: "Hormone", batch_number: "B_INS_01", stock_available: 5, reorder_level: 30, expiry_date: "2026-12-15" },
  { id: 5, medicine_name: "Cetirizine 10mg", category: "Antihistamine", batch_number: "B_CET_01", stock_available: 550, reorder_level: 200, expiry_date: "2028-01-31" }
];

const initialUpdates: RecentUpdateLog[] = [
  { id: 1, medicine: "Amoxicillin 250mg", updated_by: "S. Anusha (Pharmacist)", time: "10 mins ago", status: "Low Stock Warning" },
  { id: 2, medicine: "Cetirizine 10mg", updated_by: "S. Anusha (Pharmacist)", time: "2 hours ago", status: "Restocked" },
  { id: 3, medicine: "Insulin Regular", updated_by: "System Cron", time: "1 day ago", status: "Expired" }
];

export default function InventoryPage() {
  const [inventory, setInventory] = useState<MedicineItem[]>(initialInventory);
  const [updates, setUpdates] = useState<RecentUpdateLog[]>(initialUpdates);
  const [search, setSearch] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");

  // Modal forms trigger states
  const [isRequestModalOpen, setIsRequestModalOpen] = useState<boolean>(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState<boolean>(false);

  const [selectedMedName, setSelectedMedName] = useState<string>("");
  const [updateInvId, setUpdateInvId] = useState<number | null>(null);

  // Form Fields state
  const [reqQty, setReqQty] = useState<number>(100);
  const [reqPriority, setReqPriority] = useState<string>("MEDIUM");
  const [reqReason, setReqReason] = useState<string>("");

  const [newMedName, setNewMedName] = useState<string>("");
  const [newCategory, setNewCategory] = useState<string>("Analgesic");
  const [newBatch, setNewBatch] = useState<string>("");
  const [newStock, setNewStock] = useState<number>(100);
  const [newReorder, setNewReorder] = useState<number>(200);
  const [newExpiry, setNewExpiry] = useState<string>("2027-12-31");

  const [updateStockQty, setUpdateStockQty] = useState<number>(0);

  // Status Alerts
  const [bannerMsg, setBannerMsg] = useState<string>("");

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsRequestModalOpen(false);
    setBannerMsg(`Stock request sent to Superintendent: ${selectedMedName} | Qty: ${reqQty}`);
    
    // Add to recent updates log
    const newLog: RecentUpdateLog = {
      id: updates.length + 1,
      medicine: selectedMedName,
      updated_by: "S. Anusha (Pharmacist)",
      time: "Just Now",
      status: "Request Sent"
    };
    setUpdates([newLog, ...updates]);

    // Reset forms
    setReqReason("");
    setReqQty(100);

    setTimeout(() => setBannerMsg(""), 4500);
  };

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem: MedicineItem = {
      id: inventory.length + 1,
      medicine_name: newMedName,
      category: newCategory,
      batch_number: newBatch || `B_NEW_${inventory.length + 1}`,
      stock_available: newStock,
      reorder_level: newReorder,
      expiry_date: newExpiry
    };

    setInventory([...inventory, newItem]);
    setIsAddModalOpen(false);
    setBannerMsg(`Saved successfully! ${newMedName} added to inventory catalog.`);

    const newLog: RecentUpdateLog = {
      id: updates.length + 1,
      medicine: newMedName,
      updated_by: "S. Anusha (Pharmacist)",
      time: "Just Now",
      status: "Restocked"
    };
    setUpdates([newLog, ...updates]);

    // Reset forms
    setNewMedName("");
    setNewBatch("");
    setNewStock(100);

    setTimeout(() => setBannerMsg(""), 4000);
  };

  const handleUpdateStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (updateInvId !== null) {
      const targetName = inventory.find(i => i.id === updateInvId)?.medicine_name || "Medicine";
      setInventory(inventory.map(item => {
        if (item.id === updateInvId) {
          return { ...item, stock_available: updateStockQty };
        }
        return item;
      }));
      setIsUpdateModalOpen(false);
      setBannerMsg(`Stock level updated successfully for ${targetName}.`);

      const newLog: RecentUpdateLog = {
        id: updates.length + 1,
        medicine: targetName,
        updated_by: "S. Anusha (Pharmacist)",
        time: "Just Now",
        status: "Stock Updated"
      };
      setUpdates([newLog, ...updates]);

      setTimeout(() => setBannerMsg(""), 4000);
    }
  };

  const triggerBarcodeScan = () => {
    setBannerMsg("Scanning Barcode... Please hold medicine box under camera...");
    setTimeout(() => {
      setBannerMsg("Barcode Scanned: [Amoxicillin 250mg | B_AMX_01 | 2027-06-30]. Catalog updated.");
      setSearch("Amoxicillin");
    }, 1500);
  };

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.medicine_name.toLowerCase().includes(search.toLowerCase()) || 
                          item.batch_number.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === "All" || item.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const lowStockCount = inventory.filter(item => item.stock_available <= item.reorder_level).length;
  const expiredCount = inventory.filter(item => new Date(item.expiry_date) < new Date()).length;

  return (
    <div className="min-h-screen bg-slate-905 text-slate-100 font-sans antialiased pb-12">
      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-xl">📦</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                Inventory Management
              </h1>
              <p className="text-sm font-extrabold text-slate-200">
                PHC Amaravathi Store Room
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={triggerBarcodeScan}
              className="rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-slate-100 flex items-center gap-1.5 transition-colors"
            >
              <Maximize className="h-3.5 w-3.5 text-teal-400 animate-pulse" /> Scan Barcode
            </button>
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="rounded-lg bg-teal-500 hover:bg-teal-600 px-3.5 py-2 text-xs font-bold text-slate-955 flex items-center gap-1.5 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" /> Add Medicine
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* ACTION STATUS BANNER */}
        {bannerMsg && (
          <div className="mb-6 rounded-xl border border-teal-850 bg-teal-950/30 p-4 text-teal-400 flex items-start gap-3 shadow-lg transition-all animate-in fade-in slide-in-from-top-4 duration-300">
            <CheckCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-teal-200">System Notification</p>
              <p className="text-xs mt-0.5">{bannerMsg}</p>
            </div>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Medicines</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{inventory.length}</h3>
            <p className="text-xs text-slate-500 mt-1">Cataloged inside store room</p>
          </div>

          <div className="rounded-2xl border border-rose-900/40 bg-rose-950/10 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-450">Low Stock</p>
            <h3 className="text-3xl font-extrabold text-rose-500 mt-2">{lowStockCount}</h3>
            <p className="text-xs text-rose-400 mt-1">Below critical reorder levels</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Expired Medicines</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{expiredCount}</h3>
            <p className="text-xs text-slate-500 mt-1">Requiring disposal clearance</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Critical Medicines</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">
              {inventory.filter(i => i.stock_available < i.reorder_level * 0.2).length}
            </h3>
            <p className="text-xs text-teal-400 mt-1">Less than 20% safety stock left</p>
          </div>
        </section>

        {/* SEARCH AND FILTERS */}
        <div className="mb-6 grid gap-2 sm:grid-cols-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
          <div className="relative col-span-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search medicine name, batch number..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-900 pl-10 pr-4 py-2 text-xs text-slate-200 focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-900 pl-10 pr-4 py-2 text-xs text-slate-350 focus:border-teal-500 focus:outline-none appearance-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              <option value="Analgesic">Analgesics</option>
              <option value="Antibiotic">Antibiotics</option>
              <option value="Rehydration">Rehydration</option>
              <option value="Hormone">Hormones</option>
              <option value="Antihistamine">Antihistamines</option>
            </select>
          </div>
        </div>

        {/* MAIN DESK LAYOUT */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* MEDICINE TABLE */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-6">
              <h2 className="text-base font-bold text-slate-100 uppercase tracking-wider text-slate-450">Medicine Registry Log</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase font-bold">
                    <th className="py-3 px-4">Medicine</th>
                    <th className="py-3 px-4">Current Stock</th>
                    <th className="py-3 px-4">Expiry Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-xs">
                  {filteredInventory.map((item) => {
                    const isLow = item.stock_available <= item.reorder_level;
                    return (
                      <tr key={item.id} className="hover:bg-slate-900/20 transition-all">
                        <td className="py-3.5 px-4 font-bold text-slate-200">
                          {item.medicine_name}
                          <span className="block text-[10px] text-slate-500 font-normal">{item.category} | Batch: {item.batch_number}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`font-bold ${isLow ? "text-rose-450" : "text-slate-350"}`}>
                            {item.stock_available}
                          </span>
                          <span className="text-[10px] text-slate-550 font-normal ml-1">/ {item.reorder_level}</span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-450">{item.expiry_date}</td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            !isLow 
                              ? "bg-emerald-950/40 text-emerald-450 border border-emerald-800" 
                              : "bg-rose-950/40 text-rose-455 border border-rose-800"
                          }`}>
                            {isLow ? "Low Stock" : "Normal"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button 
                              onClick={() => {
                                setUpdateInvId(item.id);
                                setUpdateStockQty(item.stock_available);
                                setIsUpdateModalOpen(true);
                              }}
                              className="rounded border border-slate-800 bg-slate-900 hover:bg-slate-850 px-2 py-1 text-[10px] font-bold text-slate-300 transition-all"
                            >
                              Update
                            </button>
                            {isLow && (
                              <button 
                                onClick={() => {
                                  setSelectedMedName(item.medicine_name);
                                  setIsRequestModalOpen(true);
                                }}
                                className="rounded bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/50 px-2 py-1 text-[10px] font-bold text-rose-400 transition-all flex items-center gap-1"
                              >
                                <AlertTriangle className="h-2.5 w-2.5" /> Request Stock
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* RECENT UPDATES SECTION */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            <div>
              <div className="mb-6 flex items-center gap-1.5">
                <Clock className="h-5 w-5 text-teal-400" />
                <div>
                  <h2 className="text-base font-bold text-slate-100 uppercase tracking-wider text-slate-450">Recent updates</h2>
                  <p className="text-xs text-slate-400">Inventory transactions and warnings log</p>
                </div>
              </div>

              <div className="space-y-3">
                {updates.map((up) => (
                  <div key={up.id} className="rounded-xl border border-slate-890 bg-slate-900/30 p-3.5 text-xs">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-slate-300">{up.medicine}</span>
                      <span className={`text-[9px] font-bold ${
                        up.status === "Restocked" || up.status === "Stock Updated"
                          ? "text-emerald-450" 
                          : up.status === "Expired" || up.status === "Low Stock Warning"
                            ? "text-rose-455"
                            : "text-teal-400"
                      }`}>{up.status}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1">
                      <span>By: {up.updated_by}</span>
                      <span>{up.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Demand advisory */}
            <div className="mt-8 pt-6 border-t border-slate-900 text-xs">
              <div className="flex items-center gap-1 text-teal-450 font-bold uppercase mb-2">
                <Sparkles className="h-4 w-4 text-teal-400" /> AI Supply Planner Advice
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Linear regression models expect a <b>2.5x surge</b> in rehydration salts (ORS) usage over the next 10 days based on rain forecast variables. Forwarding requests to Superintendent is recommended.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* REQUEST STOCK MODAL */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl ring-1 ring-slate-800 animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setIsRequestModalOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>

            <form onSubmit={handleRequestSubmit}>
              <h3 className="text-sm font-bold text-teal-400 uppercase mb-4 flex items-center gap-1.5"><Send className="h-4 w-4" /> Request Replenishment Stock</h3>
              
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Medicine Name</label>
                  <input 
                    type="text" 
                    value={selectedMedName} 
                    disabled 
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-2.5 text-slate-500 font-bold cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Required Quantity</label>
                  <input 
                    type="number" 
                    value={reqQty}
                    onChange={(e) => setReqQty(parseInt(e.target.value) || 0)}
                    required
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Priority</label>
                  <select 
                    value={reqPriority}
                    onChange={(e) => setReqPriority(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-350 focus:border-teal-500 focus:outline-none cursor-pointer"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Reason for Request</label>
                  <textarea 
                    value={reqReason}
                    onChange={(e) => setReqReason(e.target.value)}
                    required
                    rows={3}
                    placeholder="Enter context details for Superintendent..."
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none resize-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 text-xs font-bold">
                <button 
                  type="button"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-slate-305 hover:text-slate-100"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="rounded-xl bg-teal-500 hover:bg-teal-600 px-5 py-2.5 text-slate-955 flex items-center gap-1.5"
                >
                  <Send className="h-3.5 w-3.5" /> Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD MEDICINE MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl ring-1 ring-slate-800 animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setIsAddModalOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>

            <form onSubmit={handleAddMedicine}>
              <h3 className="text-sm font-bold text-teal-400 uppercase mb-4 flex items-center gap-1.5"><PlusCircle className="h-4 w-4" /> Register New Medicine Batch</h3>
              
              <div className="space-y-4 text-xs">
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1.5">Medicine Name</label>
                    <input 
                      type="text" 
                      value={newMedName}
                      onChange={(e) => setNewMedName(e.target.value)}
                      required
                      placeholder="e.g. Paracetamol"
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1.5">Category</label>
                    <select 
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-350 focus:border-teal-500 focus:outline-none cursor-pointer"
                    >
                      <option value="Analgesic">Analgesic</option>
                      <option value="Antibiotic">Antibiotic</option>
                      <option value="Rehydration">Rehydration</option>
                      <option value="Hormone">Hormone</option>
                      <option value="Antihistamine">Antihistamine</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1.5">Batch ID</label>
                    <input 
                      type="text" 
                      value={newBatch}
                      onChange={(e) => setNewBatch(e.target.value)}
                      placeholder="e.g. B_PCM_02"
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1.5">Expiry Date</label>
                    <input 
                      type="date" 
                      value={newExpiry}
                      onChange={(e) => setNewExpiry(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-350 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1.5">Initial Stock</label>
                    <input 
                      type="number" 
                      value={newStock}
                      onChange={(e) => setNewStock(parseInt(e.target.value) || 0)}
                      required
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1.5">Reorder Level</label>
                    <input 
                      type="number" 
                      value={newReorder}
                      onChange={(e) => setNewReorder(parseInt(e.target.value) || 0)}
                      required
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 text-xs font-bold">
                <button 
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-slate-305 hover:text-slate-100"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="rounded-xl bg-teal-500 hover:bg-teal-600 px-5 py-2.5 text-slate-955 flex items-center gap-1.5"
                >
                  <PlusCircle className="h-3.5 w-3.5" /> Register Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UPDATE QUANTITY MODAL */}
      {isUpdateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl ring-1 ring-slate-800 animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setIsUpdateModalOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>

            <form onSubmit={handleUpdateStock}>
              <h3 className="text-sm font-bold text-teal-400 uppercase mb-4 flex items-center gap-1.5"><RefreshCw className="h-4 w-4" /> Update Stock Level</h3>
              
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">New Stock Level Available</label>
                  <input 
                    type="number" 
                    value={updateStockQty}
                    onChange={(e) => setUpdateStockQty(parseInt(e.target.value) || 0)}
                    required
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 text-xs font-bold">
                <button 
                  type="button"
                  onClick={() => setIsUpdateModalOpen(false)}
                  className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-slate-305 hover:text-slate-100"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="rounded-xl bg-teal-500 hover:bg-teal-600 px-5 py-2.5 text-slate-955 flex items-center gap-1.5"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Save Qty
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { 
  Building2, 
  AlertTriangle, 
  FileText, 
  User, 
  Bell, 
  CheckCircle, 
  Activity, 
  Package, 
  Search,
  Filter,
  Maximize,
  Plus,
  RefreshCw,
  Send,
  X,
  PlusCircle,
  Clock,
  Sparkles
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

interface StockRequestLog {
  id: number;
  medicine: string;
  quantity: number;
  reason: string;
  status: string; // 'Pending', 'Approved', 'Rejected'
  date: string;
}

const initialInventory: MedicineItem[] = [
  { id: 1, medicine_name: "Paracetamol 500mg", category: "Analgesic", batch_number: "B_PCM_01", stock_available: 800, reorder_level: 1000, expiry_date: "2027-12-31" },
  { id: 2, medicine_name: "Amoxicillin 250mg", category: "Antibiotic", batch_number: "B_AMX_01", stock_available: 40, reorder_level: 100, expiry_date: "2027-06-30" },
  { id: 3, medicine_name: "ORS Salts", category: "Rehydration", batch_number: "B_ORS_01", stock_available: 30, reorder_level: 200, expiry_date: "2027-03-31" },
  { id: 4, medicine_name: "Insulin Regular", category: "Hormone", batch_number: "B_INS_01", stock_available: 5, reorder_level: 30, expiry_date: "2026-12-15" },
  { id: 5, medicine_name: "Cetirizine 10mg", category: "Antihistamine", batch_number: "B_CET_01", stock_available: 550, reorder_level: 200, expiry_date: "2028-01-31" }
];

const initialRequests: StockRequestLog[] = [
  { id: 1, medicine: "Amoxicillin 250mg", quantity: 500, reason: "Severe shortage due to respiratory spike", status: "Pending", date: "Today" },
  { id: 2, medicine: "Insulin Regular", quantity: 50, reason: "Cold chain logistics replenishment", status: "Approved", date: "Yesterday" },
  { id: 3, medicine: "Paracetamol 500mg", quantity: 300, reason: "Standard stock adjustment", status: "Rejected", date: "3 days ago" }
];

export default function PharmacistDashboard() {
  const [inventory, setInventory] = useState<MedicineItem[]>(initialInventory);
  const [requests, setRequests] = useState<StockRequestLog[]>(initialRequests);
  const [search, setSearch] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  
  // Modal states
  const [isRequestModalOpen, setIsRequestModalOpen] = useState<boolean>(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState<boolean>(false);
  
  // Active selected items for forms
  const [selectedMedName, setSelectedMedName] = useState<string>("");
  const [updateInvId, setUpdateInvId] = useState<number | null>(null);
  
  // Form fields
  const [reqQty, setReqQty] = useState<number>(100);
  const [reqReason, setReqReason] = useState<string>("");
  const [reqPriority, setReqPriority] = useState<string>("MEDIUM");
  
  const [newMedName, setNewMedName] = useState<string>("");
  const [newCategory, setNewCategory] = useState<string>("Analgesic");
  const [newBatch, setNewBatch] = useState<string>("");
  const [newStock, setNewStock] = useState<number>(100);
  const [newReorder, setNewReorder] = useState<number>(200);
  const [newExpiry, setNewExpiry] = useState<string>("2027-12-31");
  
  const [updateStockQty, setUpdateStockQty] = useState<number>(0);

  // Success Messages
  const [bannerMsg, setBannerMsg] = useState<string>("");

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newReq: StockRequestLog = {
      id: requests.length + 1,
      medicine: selectedMedName,
      quantity: reqQty,
      reason: reqReason,
      status: "Pending",
      date: "Just Now"
    };
    setRequests([newReq, ...requests]);
    setIsRequestModalOpen(false);
    setBannerMsg(`Request for ${selectedMedName} submitted: Request sent to Superintendent.`);
    
    // Clear forms
    setReqReason("");
    setReqQty(100);

    setTimeout(() => {
      setBannerMsg("");
    }, 4500);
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
    setBannerMsg(`Medicine ${newMedName} added successfully.`);

    // Clear forms
    setNewMedName("");
    setNewBatch("");
    setNewStock(100);

    setTimeout(() => {
      setBannerMsg("");
    }, 4000);
  };

  const handleUpdateStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (updateInvId !== null) {
      setInventory(inventory.map(item => {
        if (item.id === updateInvId) {
          return { ...item, stock_available: updateStockQty };
        }
        return item;
      }));
      setIsUpdateModalOpen(false);
      setBannerMsg(`Stock levels updated successfully.`);
      setTimeout(() => {
        setBannerMsg("");
      }, 4000);
    }
  };

  const triggerBarcodeScan = () => {
    setBannerMsg("Scanning Barcode... Mocking camera input...");
    setTimeout(() => {
      // Simulate scanning ORS Salts
      setBannerMsg("Barcode Scanned: [ORS Salts | B_ORS_01 | 2027-03-31]. Details populated below.");
      setSearch("ORS Salts");
    }, 1500);
  };

  // Filter & Search logic
  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.medicine_name.toLowerCase().includes(search.toLowerCase()) || 
                          item.batch_number.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === "All" || item.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const lowStockCount = inventory.filter(item => item.stock_available <= item.reorder_level).length;
  const expiredCount = inventory.filter(item => new Date(item.expiry_date) < new Date()).length;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-2xl">💊</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                Facility Pharmacy command center
              </h1>
              <p className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-300">
                PHC Amaravathi Pharmacy Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <button className="relative rounded-full border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:text-slate-100 focus:outline-none transition-colors">
              <Bell className="h-4 w-4" />
              {lowStockCount > 0 && (
                <span className="absolute right-0 top-0 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-slate-950" />
              )}
            </button>

            {/* Profile */}
            <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
              <div className="h-8 w-8 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-teal-400 font-bold">
                <User className="h-4 w-4" />
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-300">S. Anusha</p>
                <p className="text-[10px] text-slate-500">Chief Pharmacist</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        {/* BANNER NOTIFICATION */}
        {bannerMsg && (
          <div className="mb-6 rounded-xl border border-teal-800 bg-teal-950/40 p-4 text-teal-400 flex items-start gap-3 shadow-lg transition-all animate-in fade-in slide-in-from-top-4 duration-300">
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
            <p className="text-xs text-slate-500 mt-1">Cataloged inside pharmacy</p>
          </div>

          <div className="rounded-2xl border border-rose-900/40 bg-rose-950/10 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-400">Low Stock</p>
            <h3 className="text-3xl font-extrabold text-rose-500 mt-2">{lowStockCount}</h3>
            <p className="text-xs text-rose-400 mt-1">Below critical reorder levels</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Expired Medicines</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{expiredCount}</h3>
            <p className="text-xs text-slate-500 mt-1">Requiring disposal vouchers</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Requests</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">
              {requests.filter(r => r.status === "Pending").length}
            </h3>
            <p className="text-xs text-teal-400 mt-1">Forwarded to Superintendent</p>
          </div>
        </section>

        {/* INVENTORY TABLE & ACTIONS */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* MAIN INVENTORY TABLE */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-100">Medicine Inventory Table</h2>
                <p className="text-xs text-slate-400">Real-time stock logs and batch reorder statuses</p>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={triggerBarcodeScan}
                  className="rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-850 px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-slate-100 flex items-center gap-1.5 transition-colors"
                >
                  <Maximize className="h-3.5 w-3.5 text-teal-400 animate-pulse" /> Barcode Scan
                </button>
                <button 
                  onClick={() => setIsAddModalOpen(true)}
                  className="rounded-lg bg-teal-500 hover:bg-teal-600 px-3.5 py-2 text-xs font-bold text-slate-950 flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Medicine
                </button>
              </div>
            </div>

            {/* SEARCH AND FILTERS */}
            <div className="mb-6 grid gap-2 sm:grid-cols-3">
              <div className="relative col-span-2">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input 
                  type="text" 
                  placeholder="Search medicine name or batch number..." 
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
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 pl-10 pr-4 py-2 text-xs text-slate-300 focus:border-teal-500 focus:outline-none appearance-none cursor-pointer"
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

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase font-bold">
                    <th className="py-3 px-4">Medicine</th>
                    <th className="py-3 px-4">Batch ID</th>
                    <th className="py-3 px-4">Stock</th>
                    <th className="py-3 px-4">Expiry</th>
                    <th className="py-3 px-4 text-center">Operation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-xs">
                  {filteredInventory.map((item) => {
                    const isLow = item.stock_available <= item.reorder_level;
                    return (
                      <tr key={item.id} className="hover:bg-slate-900/20 transition-all">
                        <td className="py-3.5 px-4 font-bold text-slate-200">
                          {item.medicine_name}
                          <span className="block text-[10px] text-slate-500 font-normal">{item.category}</span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 font-semibold">{item.batch_number}</td>
                        <td className="py-3.5 px-4">
                          <span className={`font-bold ${isLow ? "text-rose-500" : "text-slate-300"}`}>
                            {item.stock_available}
                          </span>
                          <span className="text-[10px] text-slate-500 font-normal ml-1">/ {item.reorder_level} reorder</span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-500">{item.expiry_date}</td>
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
                              Update Qty
                            </button>
                            {isLow && (
                              <button 
                                onClick={() => {
                                  setSelectedMedName(item.medicine_name);
                                  setIsRequestModalOpen(true);
                                }}
                                className="rounded bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/50 px-2 py-1 text-[10px] font-bold text-rose-400 transition-all flex items-center gap-1"
                              >
                                <Send className="h-2.5 w-2.5" /> Request Stock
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

          {/* RECENT REQUESTS SECTION */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            <div>
              <div className="mb-6 flex items-center gap-1.5">
                <Clock className="h-5 w-5 text-teal-400" />
                <div>
                  <h2 className="text-lg font-bold text-slate-100">Recent Requests</h2>
                  <p className="text-xs text-slate-400">Replenishment requests state tracker</p>
                </div>
              </div>

              <div className="space-y-3">
                {requests.map((req) => (
                  <div key={req.id} className="rounded-xl border border-slate-800 bg-slate-900/30 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] text-slate-500 font-bold">{req.date}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                        req.status === "Approved" 
                          ? "bg-emerald-950/50 text-emerald-400 border border-emerald-800" 
                          : req.status === "Pending"
                            ? "bg-amber-950/50 text-amber-400 border border-amber-800"
                            : "bg-rose-950/50 text-rose-400 border border-rose-800"
                      }`}>
                        {req.status}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-200">{req.medicine}</p>
                    <p className="text-[11px] text-slate-400 mt-1">Requested Qty: {req.quantity} units</p>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Demands Forecasting Indicator */}
            <div className="mt-8 pt-6 border-t border-slate-800">
              <div className="flex items-center gap-1 text-xs text-teal-400 font-bold uppercase mb-2">
                <Sparkles className="h-4 w-4 animate-pulse" /> AI Demand Advisory
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Flu trends forecast a <b>40% rise</b> in Analgesic consumption over the next 14 days. Pre-emptive stock request is advised.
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
              <h3 className="text-sm font-bold text-teal-400 uppercase mb-4">Request Replenishment Stock</h3>
              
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
                  <label className="block text-slate-400 font-bold mb-1.5">Reason details</label>
                  <textarea 
                    value={reqReason}
                    onChange={(e) => setReqReason(e.target.value)}
                    required
                    rows={3}
                    placeholder="Enter justification for stock request..."
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Priority</label>
                  <select 
                    value={reqPriority}
                    onChange={(e) => setReqPriority(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-300 focus:border-teal-500 focus:outline-none"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 text-xs font-bold">
                <button 
                  type="button"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-slate-300 hover:text-slate-100"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="rounded-xl bg-teal-500 hover:bg-teal-600 px-5 py-2.5 text-slate-950 flex items-center gap-1.5"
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
              <h3 className="text-sm font-bold text-teal-400 uppercase mb-4">Add New Medicine Batch</h3>
              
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
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-300 focus:border-teal-500 focus:outline-none"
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
                      placeholder="B_PCM_01"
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
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-300 focus:border-teal-500 focus:outline-none"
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
                    <label className="block text-slate-400 font-bold mb-1.5">Reorder Threshold</label>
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
                  className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-slate-300 hover:text-slate-100"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="rounded-xl bg-teal-500 hover:bg-teal-600 px-5 py-2.5 text-slate-950 flex items-center gap-1.5"
                >
                  <PlusCircle className="h-3.5 w-3.5" /> Save Batch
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
              <h3 className="text-sm font-bold text-teal-400 uppercase mb-4">Update Medicine Stock</h3>
              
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
                  className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-slate-300 hover:text-slate-100"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="rounded-xl bg-teal-500 hover:bg-teal-600 px-5 py-2.5 text-slate-950 flex items-center gap-1.5"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

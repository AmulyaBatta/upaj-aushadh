"use client";

import React, { useState } from "react";
import { 
  Send, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  ArrowRight, 
  PlusCircle, 
  ListFilter, 
  FileText,
  User,
  Truck,
  Building,
  Package,
  X,
  FileCheck
} from "lucide-react";

interface RequestItem {
  id: number;
  medicine: string;
  current_stock: number;
  quantity: number;
  priority: string;
  reason: string;
  date: string;
  status: string; // 'Pending Superintendent Approval', 'Approved by Superintendent', 'Sent to Supply Chain', 'Driver Assigned', 'Delivered', 'Completed', 'Rejected'
  timeline_step: number; // 1 to 5 corresponding to timeline nodes
}

const initialRequests: RequestItem[] = [
  { 
    id: 1, 
    medicine: "Amoxicillin 250mg", 
    current_stock: 40, 
    quantity: 500, 
    priority: "HIGH", 
    reason: "Critical shortage due to local respiratory case spike", 
    date: "07 July 2026", 
    status: "Pending Superintendent Approval",
    timeline_step: 1
  },
  { 
    id: 2, 
    medicine: "ORS Packets", 
    current_stock: 30, 
    quantity: 1000, 
    priority: "HIGH", 
    reason: "Dehydration case surge in monsoon season", 
    date: "06 July 2026", 
    status: "Sent to Supply Chain",
    timeline_step: 3
  },
  { 
    id: 3, 
    medicine: "Insulin Regular", 
    current_stock: 5, 
    quantity: 50, 
    priority: "MEDIUM", 
    reason: "Monthly replenishment", 
    date: "05 July 2026", 
    status: "Driver Assigned",
    timeline_step: 4
  },
  { 
    id: 4, 
    medicine: "Paracetamol 500mg", 
    current_stock: 800, 
    quantity: 200, 
    priority: "LOW", 
    reason: "Replenish buffer safety level", 
    date: "03 July 2026", 
    status: "Completed",
    timeline_step: 5
  }
];

export default function StockRequestPage() {
  const [activeTab, setActiveTab] = useState<string>("Create Request");
  const [requests, setRequests] = useState<RequestItem[]>(initialRequests);
  
  // Selected request for the timeline visualizer
  const [selectedReqId, setSelectedReqId] = useState<number>(1);

  // Form states
  const [medName, setMedName] = useState<string>("Amoxicillin 250mg");
  const [currentStock, setCurrentStock] = useState<number>(40);
  const [reqQty, setReqQty] = useState<number>(100);
  const [priority, setPriority] = useState<string>("MEDIUM");
  const [reason, setReason] = useState<string>("");

  const [bannerMsg, setBannerMsg] = useState<string>("");

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const dateStr = now.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' });

    const newReq: RequestItem = {
      id: requests.length + 1,
      medicine: medName,
      current_stock: currentStock,
      quantity: reqQty,
      priority,
      reason,
      date: dateStr,
      status: "Pending Superintendent Approval",
      timeline_step: 1
    };

    setRequests([newReq, ...requests]);
    setBannerMsg("Request successfully sent to Superintendent");
    setSelectedReqId(newReq.id);
    
    // Switch to Pending tab to see it
    setActiveTab("Pending");

    // Clear forms
    setReason("");
    setReqQty(100);

    setTimeout(() => setBannerMsg(""), 4500);
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "Pending Superintendent Approval":
        return "bg-amber-950/60 text-amber-400 border border-amber-800";
      case "Approved by Superintendent":
        return "bg-teal-950/60 text-teal-400 border border-teal-800";
      case "Sent to Supply Chain":
        return "bg-blue-950/60 text-blue-400 border border-blue-800";
      case "Driver Assigned":
        return "bg-indigo-950/60 text-indigo-400 border border-indigo-800";
      case "Delivered":
        return "bg-purple-950/60 text-purple-400 border border-purple-800";
      case "Completed":
        return "bg-emerald-950/60 text-emerald-450 border border-emerald-800";
      case "Rejected":
        return "bg-rose-950/60 text-rose-455 border border-rose-800";
      default:
        return "bg-slate-900 text-slate-400 border border-slate-800";
    }
  };

  const selectedReq = requests.find(r => r.id === selectedReqId) || requests[0];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-xl">🩺</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                Stock Request Desk
              </h1>
              <p className="text-sm font-extrabold text-slate-200">
                Inter-Facility Logistics Workflow
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* ACTION BANNER NOTIFICATION */}
        {bannerMsg && (
          <div className="mb-6 rounded-xl border border-teal-850 bg-teal-950/30 p-4 text-teal-400 flex items-start gap-3 shadow-lg transition-all animate-in fade-in slide-in-from-top-4 duration-300">
            <CheckCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-teal-200">System Notification</p>
              <p className="text-xs mt-0.5">{bannerMsg}</p>
            </div>
          </div>
        )}

        {/* WORKFLOW TIMELINE COMPONENT */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950 p-6 mb-8">
          <div className="mb-6 text-center md:text-left">
            <h2 className="text-base font-bold text-slate-100 uppercase tracking-wider text-slate-450">Active Request Progress Track</h2>
            <p className="text-xs text-slate-400">Current tracking flow for request medicine: <b className="text-teal-400">{selectedReq?.medicine} ({selectedReq?.quantity} units)</b></p>
          </div>

          {/* Timeline Nodes */}
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-6 md:gap-2">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-850 transform -translate-y-1/2 hidden md:block z-0" />

            {/* Step 1: Pharmacist */}
            <div className={`relative z-10 flex flex-col items-center p-3 rounded-xl transition-all ${
              selectedReq?.timeline_step >= 1 ? "bg-slate-900 border border-teal-500/30" : "bg-transparent text-slate-500"
            }`}>
              <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-xs ${
                selectedReq?.timeline_step >= 1 ? "bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20" : "bg-slate-800 text-slate-500"
              }`}>
                <Package className="h-5 w-5" />
              </div>
              <p className="text-[11px] font-black mt-2">Pharmacist</p>
              <p className="text-[9px] text-slate-500 mt-0.5">Created</p>
            </div>

            <ArrowRight className="h-4 w-4 text-slate-700 hidden md:block" />

            {/* Step 2: Superintendent */}
            <div className={`relative z-10 flex flex-col items-center p-3 rounded-xl transition-all ${
              selectedReq?.timeline_step >= 2 ? "bg-slate-900 border border-teal-500/30" : "bg-transparent text-slate-500"
            }`}>
              <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-xs ${
                selectedReq?.timeline_step >= 2 ? "bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20" : "bg-slate-800 text-slate-500"
              }`}>
                <User className="h-5 w-5" />
              </div>
              <p className="text-[11px] font-black mt-2">Superintendent</p>
              <p className="text-[9px] text-slate-500 mt-0.5">Approved</p>
            </div>

            <ArrowRight className="h-4 w-4 text-slate-700 hidden md:block" />

            {/* Step 3: Supply Chain */}
            <div className={`relative z-10 flex flex-col items-center p-3 rounded-xl transition-all ${
              selectedReq?.timeline_step >= 3 ? "bg-slate-900 border border-teal-500/30" : "bg-transparent text-slate-500"
            }`}>
              <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-xs ${
                selectedReq?.timeline_step >= 3 ? "bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20" : "bg-slate-800 text-slate-500"
              }`}>
                <FileCheck className="h-5 w-5" />
              </div>
              <p className="text-[11px] font-black mt-2">Supply Chain</p>
              <p className="text-[9px] text-slate-500 mt-0.5">Vouched</p>
            </div>

            <ArrowRight className="h-4 w-4 text-slate-700 hidden md:block" />

            {/* Step 4: Supply Driver */}
            <div className={`relative z-10 flex flex-col items-center p-3 rounded-xl transition-all ${
              selectedReq?.timeline_step >= 4 ? "bg-slate-900 border border-teal-500/30" : "bg-transparent text-slate-500"
            }`}>
              <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-xs ${
                selectedReq?.timeline_step >= 4 ? "bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20" : "bg-slate-800 text-slate-500"
              }`}>
                <Truck className="h-5 w-5" />
              </div>
              <p className="text-[11px] font-black mt-2">Supply Driver</p>
              <p className="text-[9px] text-slate-500 mt-0.5">Dispatched</p>
            </div>

            <ArrowRight className="h-4 w-4 text-slate-700 hidden md:block" />

            {/* Step 5: Facility */}
            <div className={`relative z-10 flex flex-col items-center p-3 rounded-xl transition-all ${
              selectedReq?.timeline_step >= 5 ? "bg-slate-900 border border-teal-500/30" : "bg-transparent text-slate-500"
            }`}>
              <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-xs ${
                selectedReq?.timeline_step >= 5 ? "bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20" : "bg-slate-800 text-slate-500"
              }`}>
                <Building className="h-5 w-5" />
              </div>
              <p className="text-[11px] font-black mt-2">Facility Depot</p>
              <p className="text-[9px] text-slate-500 mt-0.5">Received</p>
            </div>
          </div>
        </section>

        {/* TAB FILTERS PANEL */}
        <section className="mb-6 flex flex-wrap gap-2 border-b border-slate-800 pb-4">
          {["Create Request", "Pending", "Approved", "Rejected", "Completed"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all border ${
                activeTab === tab 
                  ? "bg-teal-500 text-slate-950 border-teal-500 shadow-md shadow-teal-500/10" 
                  : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </section>

        {/* TAB WORKSPACES CONTAINER */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* TAB AREA: CREATE REQUEST FORM */}
          {activeTab === "Create Request" && (
            <div className="lg:col-span-3 rounded-2xl border border-slate-800 bg-slate-950 p-6 max-w-2xl mx-auto w-full">
              <div className="mb-6">
                <h2 className="text-base font-bold text-slate-100 uppercase tracking-wider text-slate-450">Create Replenishment Request</h2>
                <p className="text-xs text-slate-400">Initiate stock requisition process for pharmacist reviews</p>
              </div>

              <form onSubmit={handleCreateRequest}>
                <div className="grid gap-4 sm:grid-cols-2 text-xs mb-6">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1.5">Medicine Name</label>
                    <select 
                      value={medName}
                      onChange={(e) => setMedName(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none cursor-pointer"
                    >
                      <option value="Amoxicillin 250mg">Amoxicillin 250mg</option>
                      <option value="ORS Packets">ORS Packets</option>
                      <option value="Insulin Regular">Insulin Regular</option>
                      <option value="Paracetamol 500mg">Paracetamol 500mg</option>
                      <option value="Cetirizine 10mg">Cetirizine 10mg</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-400 font-bold mb-1.5">Current Stock</label>
                      <input 
                        type="number" 
                        value={currentStock}
                        onChange={(e) => setCurrentStock(parseInt(e.target.value) || 0)}
                        required
                        className="w-full rounded-xl border border-slate-850 bg-slate-900/60 px-4 py-2.5 text-slate-450 focus:outline-none cursor-not-allowed"
                        disabled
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
                  </div>

                  <div>
                    <label className="block text-slate-400 font-bold mb-1.5">Priority</label>
                    <select 
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-350 focus:border-teal-500 focus:outline-none cursor-pointer"
                    >
                      <option value="LOW">LOW</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="HIGH">HIGH</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-slate-400 font-bold mb-1.5">Shortage Justification Reason</label>
                    <textarea 
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      required
                      rows={3}
                      placeholder="Explain details of stock depletion..."
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none resize-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button 
                    type="submit"
                    className="rounded-xl bg-teal-500 hover:bg-teal-600 px-6 py-3 text-xs font-bold text-slate-950 flex items-center gap-1.5 transition-colors shadow-md shadow-teal-500/10"
                  >
                    <Send className="h-4 w-4" /> Submit Stock Request
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB AREA: PENDING TABLE LIST */}
          {activeTab !== "Create Request" && (
            <div className="lg:col-span-3 rounded-2xl border border-slate-800 bg-slate-950 p-6">
              <div className="mb-6">
                <h2 className="text-base font-bold text-slate-100 uppercase tracking-wider text-slate-450">{activeTab} Requests Registry</h2>
                <p className="text-xs text-slate-400">Review request statuses. Select row to view tracking timeline above.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase font-bold">
                      <th className="py-3 px-4">Medicine</th>
                      <th className="py-3 px-4">Requested Volume</th>
                      <th className="py-3 px-4">Priority</th>
                      <th className="py-3 px-4">Requested Date</th>
                      <th className="py-3 px-4">Current Status</th>
                      <th className="py-3 px-4 text-center">Track</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-xs">
                    {requests
                      .filter(r => {
                        if (activeTab === "Pending") return r.status === "Pending Superintendent Approval" || r.status === "Approved by Superintendent" || r.status === "Sent to Supply Chain" || r.status === "Driver Assigned";
                        if (activeTab === "Approved") return r.status === "Approved by Superintendent" || r.status === "Sent to Supply Chain" || r.status === "Driver Assigned" || r.status === "Completed";
                        if (activeTab === "Rejected") return r.status === "Rejected";
                        if (activeTab === "Completed") return r.status === "Completed";
                        return true;
                      })
                      .map((r) => (
                        <tr 
                          key={r.id} 
                          onClick={() => setSelectedReqId(r.id)}
                          className={`cursor-pointer transition-all hover:bg-slate-900/40 ${
                            selectedReqId === r.id ? "bg-slate-900/60 border-l-2 border-teal-500" : ""
                          }`}
                        >
                          <td className="py-3.5 px-4 font-bold text-slate-200">
                            {r.medicine}
                            <span className="block text-[10px] text-slate-550 font-normal mt-0.5">Depot: {r.reason}</span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-350 font-semibold">{r.quantity}</td>
                          <td className="py-3.5 px-4">
                            <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                              r.priority === "HIGH" ? "bg-rose-950/60 text-rose-400" : "bg-amber-950/60 text-amber-400"
                            }`}>
                              {r.priority}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-500">{r.date}</td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${getStatusBadgeClass(r.status)}`}>
                              {r.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <button 
                              className={`rounded p-1 text-xs font-bold transition-all ${
                                selectedReqId === r.id ? "text-teal-400 font-black" : "text-slate-600 hover:text-slate-400"
                              }`}
                            >
                              Active
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

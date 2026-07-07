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
  Calendar, 
  Clipboard,
  Check,
  X,
  Users,
  Stethoscope,
  Sparkles,
  ClipboardList
} from "lucide-react";

interface StockRequest {
  id: number;
  medicine: string;
  quantity: number;
  reason: string;
  priority: string;
  requested_by: string;
}

const initialRequests: StockRequest[] = [
  { id: 1, medicine: "Amoxicillin 250mg", quantity: 500, reason: "Severe shortage due to respiratory spike", priority: "HIGH", requested_by: "S. Anusha (Pharmacist)" },
  { id: 2, medicine: "ORS Packets", quantity: 1000, reason: "Dehydration case surge in monsoon season", priority: "HIGH", requested_by: "S. Anusha (Pharmacist)" },
  { id: 3, medicine: "Paracetamol 500mg", quantity: 200, reason: "Standard replenishment", priority: "MEDIUM", requested_by: "S. Anusha (Pharmacist)" }
];

const mockAttendance = [
  { role: "Doctors", present: 2, total: 2, status: "Normal" },
  { role: "Nurses", present: 5, total: 6, status: "Normal" },
  { role: "Lab Technicians", present: 1, total: 2, status: "Attention Required" },
  { role: "Clerks", present: 1, total: 1, status: "Normal" },
  { role: "Pharmacists", present: 1, total: 1, status: "Normal" }
];

const mockAIAlerts = [
  { type: "Medicine", item: "Amoxicillin stock runway < 3 days", severity: "CRITICAL" },
  { type: "Doctor", item: "Lab test delays forecast due to technician shortage", severity: "MEDIUM" },
  { type: "Bed", item: "General ward occupancy at 85%", severity: "LOW" },
  { type: "Lab", item: "CBC reagent kits expiring in 12 days", severity: "HIGH" }
];

export default function SuperintendentDashboard() {
  const [facilityName, setFacilityName] = useState<string>("CHC Tenali");
  const [requests, setRequests] = useState<StockRequest[]>(initialRequests);
  const [notificationMsg, setNotificationMsg] = useState<string>("");
  const [notificationsCount, setNotificationsCount] = useState<number>(3);

  const handleApprove = (id: number, med: string) => {
    // Remove request from the list
    setRequests(requests.filter(r => r.id !== id));
    setNotificationMsg(`Request for ${med} sent successfully to District Supply Chain.`);
    setNotificationsCount(prev => Math.max(0, prev - 1));
    // Clear message after 4 seconds
    setTimeout(() => {
      setNotificationMsg("");
    }, 4000);
  };

  const handleReject = (id: number, med: string) => {
    setRequests(requests.filter(r => r.id !== id));
    setNotificationMsg(`Request for ${med} was rejected.`);
    setTimeout(() => {
      setNotificationMsg("");
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🏥</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                Facility Command Center
              </h1>
              <p className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                {facilityName} Administrator Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <button className="relative rounded-full border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:text-slate-100 focus:outline-none transition-colors">
              <Bell className="h-4 w-4" />
              {notificationsCount > 0 && (
                <span className="absolute right-0 top-0 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-slate-950" />
              )}
            </button>

            {/* Profile */}
            <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
              <div className="h-8 w-8 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-teal-400 font-bold">
                <User className="h-4 w-4" />
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-300">Dr. M. Koteswara Rao</p>
                <p className="text-[10px] text-slate-500">Superintendent</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* ACTION BANNER NOTIFICATION */}
        {notificationMsg && (
          <div className="mb-6 rounded-xl border border-teal-800 bg-teal-950/40 p-4 text-teal-400 flex items-start gap-3 shadow-lg transition-all animate-in fade-in slide-in-from-top-4 duration-300">
            <CheckCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-teal-200">Action Complete</p>
              <p className="text-xs mt-0.5">{notificationMsg}</p>
            </div>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Today's Patients</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">48</h3>
            <p className="text-xs text-slate-500 mt-1">Registrations & Footfall logs</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Medicine Requests</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{requests.length}</h3>
            <p className="text-xs text-teal-400 mt-1">Submitted by Pharmacist</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Approvals</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{requests.length}</h3>
            <p className="text-xs text-slate-500 mt-1">Vouchers requiring signature</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Staff Attendance</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">10 / 12</h3>
            <p className="text-xs text-emerald-400 mt-1">83.3% check-in rate today</p>
          </div>
        </section>

        {/* MAIN ANALYSIS BLOCKS */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* PENDING STOCK REQUESTS (PHARMACIST ONLY) */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-teal-400" /> Pending Stock Requests
                </h2>
                <p className="text-xs text-slate-400">Replenishment requests from Pharmacy registry</p>
              </div>
            </div>

            {requests.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900/20 p-8 text-center text-slate-500">
                <CheckCircle className="h-12 w-12 text-slate-650 mx-auto mb-3" />
                <p className="text-sm font-bold">All Requests Cleared</p>
                <p className="text-xs mt-1">No pending stock requests found for {facilityName}.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase font-bold">
                      <th className="py-3 px-4">Medicine</th>
                      <th className="py-3 px-4">Quantity</th>
                      <th className="py-3 px-4">Reason / Details</th>
                      <th className="py-3 px-4">Priority</th>
                      <th className="py-3 px-4">Requested By</th>
                      <th className="py-3 px-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-xs">
                    {requests.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-900/20 transition-all">
                        <td className="py-3.5 px-4 font-bold text-slate-200">{r.medicine}</td>
                        <td className="py-3.5 px-4 text-slate-300 font-semibold">{r.quantity}</td>
                        <td className="py-3.5 px-4 text-slate-400 max-w-xs truncate">{r.reason}</td>
                        <td className="py-3.5 px-4">
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            r.priority === "HIGH" ? "bg-rose-950/60 text-rose-400 border border-rose-800" : "bg-amber-950/60 text-amber-400 border border-amber-800"
                          }`}>
                            {r.priority}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-500">{r.requested_by}</td>
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button 
                              onClick={() => handleApprove(r.id, r.medicine)}
                              className="rounded-lg bg-teal-500 hover:bg-teal-600 p-1.5 text-slate-950 transition-colors"
                              title="Approve & Forward to Supply Chain"
                            >
                              <Check className="h-3.5 w-3.5 font-bold" />
                            </button>
                            <button 
                              onClick={() => handleReject(r.id, r.medicine)}
                              className="rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-850 p-1.5 text-slate-400 hover:text-slate-200 transition-colors"
                              title="Reject Request"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* QUICK ACTIONS */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase mb-4">Quick Auditing Actions</h3>
              <div className="grid gap-2">
                <button className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors">
                  <ClipboardList className="h-4 w-4 text-teal-400" /> Approve Vouchers Requests
                </button>
                <button className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors">
                  <Calendar className="h-4 w-4 text-teal-400" /> Print Staff Attendance Report
                </button>
                <button className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors">
                  <Package className="h-4 w-4 text-teal-400" /> View Inventory Summary
                </button>
                <button className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-3.5 text-xs font-bold text-slate-950 hover:opacity-95 transition-all shadow-md">
                  <FileText className="h-4 w-4" /> Generate Facility Audit Report
                </button>
              </div>
            </div>

            {/* AI ALERTS (Medicine/Doctor Shortages) */}
            <div className="mt-8 pt-6 border-t border-slate-800">
              <div className="mb-4 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-teal-400" />
                <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">AI Predictive Alerts</h3>
              </div>
              <div className="space-y-2">
                {mockAIAlerts.slice(0, 3).map((a, idx) => (
                  <div key={idx} className="rounded-lg bg-slate-900/50 p-2.5 text-xs border border-slate-800">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-300">{a.type} Alert</span>
                      <span className={`text-[9px] font-bold ${
                        a.severity === "CRITICAL" ? "text-rose-400" : "text-amber-400"
                      }`}>{a.severity}</span>
                    </div>
                    <p className="text-slate-400 text-[11px]">{a.item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* STAFF ATTENDANCE OVERVIEW */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
          <div className="mb-6 flex items-center gap-2">
            <Users className="h-5 w-5 text-teal-400" />
            <div>
              <h2 className="text-lg font-bold text-slate-100">Staff Attendance Overview</h2>
              <p className="text-xs text-slate-400">Shift logs for active clinical staff at {facilityName} today</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 text-xs">
            {mockAttendance.map((a, idx) => (
              <div key={idx} className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 hover:border-slate-700 transition-all">
                <p className="font-bold text-slate-400">{a.role}</p>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-2xl font-extrabold text-slate-100">{a.present}</span>
                  <span className="text-slate-500">/ {a.total}</span>
                </div>
                <span className={`inline-block mt-2 rounded-full px-2 py-0.5 text-[9px] font-bold ${
                  a.status === "Normal" ? "bg-emerald-950/40 text-emerald-400" : "bg-amber-950/40 text-amber-400"
                }`}>
                  {a.status}
                </span>
              </div>
            ))}
          </div>
        </section>

      </main>
    </div>
  );
}

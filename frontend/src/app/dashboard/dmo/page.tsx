"use client";

import React, { useEffect, useState } from "react";
import { 
  Building2, 
  AlertTriangle, 
  FileText, 
  MapPin, 
  User, 
  Bell, 
  FileCheck, 
  Truck, 
  CheckCircle, 
  X, 
  Activity, 
  Package, 
  Calendar, 
  Clipboard,
  Shield,
  Clock
} from "lucide-react";

// DMO Dashboard Data Schema
interface FacilityItem {
  facility_name: string;
  type: string;
  status: string;
  issue: string;
}

interface AIAlert {
  type: string;
  facility: string;
  item: string;
  severity: string;
}

interface RedistributionRecommendation {
  id: number;
  deficit_facility: string;
  surplus_facility: string;
  medicine: string;
  deficit_stock: number;
  forecast_demand: number;
  hours_remaining: number;
  surplus_stock: number;
  surplus_runway: number;
  driver_name: string;
  vehicle_number: string;
  eta: string;
  cold_chain: string;
}

const mockFacilities: FacilityItem[] = [
  { facility_name: "PHC Pedanandipadu", type: "PHC", status: "RED", issue: "Amoxicillin stockout & Nurse absenteeism" },
  { facility_name: "CHC Tenali", type: "CHC", status: "GREEN", issue: "Normal" },
  { facility_name: "PHC Mangalagiri", type: "PHC", status: "GREEN", issue: "Normal" },
  { facility_name: "PHC Amaravathi", type: "PHC", status: "YELLOW", issue: "Low stock of ORS kits" },
  { facility_name: "CHC Narasaraopet", type: "CHC", status: "RED", issue: "Critical shortage of general beds" }
];

const mockAIAlerts: AIAlert[] = [
  { type: "Medicine", facility: "PHC Pedanandipadu", item: "Amoxicillin 250mg", severity: "CRITICAL" },
  { type: "Doctor", facility: "PHC Amaravathi", item: "General Duty Doctor absent", severity: "HIGH" },
  { type: "Bed", facility: "CHC Narasaraopet", item: "Available Beds < 5%", severity: "CRITICAL" },
  { type: "Lab", facility: "PHC Tadikonda", item: "CBC reagents low stock", severity: "MEDIUM" }
];

const mockRecommendation: RedistributionRecommendation = {
  id: 42,
  deficit_facility: "PHC Pedanandipadu",
  surplus_facility: "CHC Tenali",
  medicine: "Amoxicillin 250mg",
  deficit_stock: 40,
  forecast_demand: 500,
  hours_remaining: 48,
  surplus_stock: 2500,
  surplus_runway: 45,
  driver_name: "K. Srinivasa Rao",
  vehicle_number: "AP-07-AMB-108",
  eta: "25 mins",
  cold_chain: "Keep between 2°C and 8°C. Do not freeze."
};

export default function DMODashboard() {
  const [district, setDistrict] = useState<string>("Guntur");
  const [recommendation, setRecommendation] = useState<RedistributionRecommendation>(mockRecommendation);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isApproved, setIsApproved] = useState<boolean>(false);
  const [showSuccess, setShowSuccess] = useState<boolean>(false);

  const handleApprove = () => {
    setIsApproved(true);
    setIsModalOpen(false);
    setShowSuccess(true);
    // Automatically close success alert after 5 seconds
    setTimeout(() => {
      setShowSuccess(false);
    }, 5000);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🩺</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                District Medical Office
              </h1>
              <p className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300">
                {district} District Command Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <button className="relative rounded-full border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:text-slate-100 focus:outline-none transition-colors">
              <Bell className="h-4 w-4" />
              <span className="absolute right-0 top-0 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-slate-950" />
            </button>

            {/* Profile */}
            <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
              <div className="h-8 w-8 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-teal-400 font-bold">
                <User className="h-4 w-4" />
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-300">Dr. A. Prasad Rao</p>
                <p className="text-[10px] text-slate-500">District Medical Officer</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        {/* SUCCESS MESSAGE */}
        {showSuccess && (
          <div className="mb-6 rounded-xl border border-emerald-800 bg-emerald-950/30 p-4 text-emerald-400 flex items-start gap-3 shadow-lg transition-all animate-in fade-in slide-in-from-top-4 duration-300">
            <CheckCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-emerald-200">Transfer Approved Successfully</p>
              <p className="text-xs mt-0.5">The digital voucher letter has been signed, DMO ledger codes recorded, and Supply Driver <b>{recommendation.driver_name}</b> has been dispatched.</p>
            </div>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">PHCs Monitored</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">4</h3>
            <p className="text-xs text-slate-500 mt-1">Primary Health Centers</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">CHCs Monitored</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">2</h3>
            <p className="text-xs text-slate-500 mt-1">Community Health Centers</p>
          </div>

          <div className="rounded-2xl border border-rose-900/40 bg-rose-950/10 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-400">Critical Facilities</p>
            <h3 className="text-3xl font-extrabold text-rose-500 mt-2">2</h3>
            <p className="text-xs text-rose-400 mt-1">RED alerts triggered today</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Requests</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{isApproved ? "0" : "1"}</h3>
            <p className="text-xs text-teal-400 mt-1">Redistribution transfer pending</p>
          </div>
        </section>

        {/* FACILITY STATUS LIST & AI ALERTS */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          {/* FACILITY LIST */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-100">District Facility List</h2>
              <p className="text-xs text-slate-400">Guntur district center logs and compliance tracking</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase font-bold">
                    <th className="py-3 px-4">Facility</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Current Issue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-xs">
                  {mockFacilities.map((f, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/20 transition-all">
                      <td className="py-3.5 px-4 font-bold text-slate-200">
                        {f.facility_name} <span className="text-[10px] text-slate-500 font-normal">({f.type})</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          f.status === "GREEN" 
                            ? "bg-emerald-950/40 text-emerald-400 border border-emerald-800" 
                            : f.status === "YELLOW"
                              ? "bg-amber-950/40 text-amber-400 border border-amber-800"
                              : "bg-rose-950/40 text-rose-400 border border-rose-800"
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${
                            f.status === "GREEN" ? "bg-emerald-400" : f.status === "YELLOW" ? "bg-amber-400" : "bg-rose-400"
                          }`} />
                          {f.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">{f.issue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI ALERTS CARD */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-1.5">
                <Activity className="h-5 w-5 text-teal-400" /> AI Resource Alerts
              </h2>
              <p className="text-xs text-slate-400">Predictive forecasting shortage triggers</p>
            </div>

            <div className="space-y-3">
              {mockAIAlerts.map((alert, idx) => (
                <div key={idx} className="rounded-xl border border-slate-800 bg-slate-900/30 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-300">{alert.type} Alert</span>
                    <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                      alert.severity === "CRITICAL" ? "bg-rose-950/50 text-rose-400" : "bg-amber-950/50 text-amber-400"
                    }`}>
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-200">{alert.item}</p>
                  <p className="text-[11px] text-slate-500 mt-1">Facility: {alert.facility}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* REDISTRIBUTION SECTION */}
        <section className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* RESOURCE REDISTRIBUTION RECOMMENDATION */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <Package className="h-5 w-5 text-teal-400" /> AI Redistribution Recommender
                </h2>
                <p className="text-xs text-slate-400">Optimal surplus stock shifting recommendations</p>
              </div>
            </div>

            {isApproved ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900/20 p-8 text-center text-slate-500">
                <CheckCircle className="h-12 w-12 text-slate-600 mx-auto mb-3" />
                <p className="text-sm font-bold">No Pending Redistribution Proposals</p>
                <p className="text-xs mt-1">All proposed inter-facility voucher transfers have been authorized.</p>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 flex flex-col justify-between h-80">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="rounded-full bg-teal-950/50 border border-teal-800 px-3 py-1 text-xs font-bold text-teal-400">
                      Transfer Recommendation Code: #{recommendation.id}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-400"><Clock className="h-3.5 w-3.5 text-slate-500" /> ETA: {recommendation.eta}</span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 mb-6">
                    <div className="rounded-lg bg-slate-950/50 p-4">
                      <p className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">Deficit Facility</p>
                      <h4 className="text-sm font-extrabold text-slate-200 mt-1">{recommendation.deficit_facility}</h4>
                      <p className="text-xs text-slate-400 mt-1">Medicine: {recommendation.medicine}</p>
                      <p className="text-xs text-slate-500 mt-0.5">Stock Remaining: {recommendation.deficit_stock} units</p>
                    </div>

                    <div className="rounded-lg bg-slate-950/50 p-4">
                      <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Surplus Facility</p>
                      <h4 className="text-sm font-extrabold text-slate-200 mt-1">{recommendation.surplus_facility}</h4>
                      <p className="text-xs text-slate-400 mt-1">Runway Remaining: {recommendation.surplus_runway} days</p>
                      <p className="text-xs text-slate-500 mt-0.5">Stock Available: {recommendation.surplus_stock} units</p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button 
                    onClick={() => setIsModalOpen(true)}
                    className="rounded-xl bg-teal-500 hover:bg-teal-600 px-6 py-3 text-xs font-bold text-slate-950 transition-colors shadow-md shadow-teal-500/10 flex items-center gap-2"
                  >
                    <FileText className="h-4 w-4" /> Generate Digital Voucher
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* QUICK ACTIONS CARD */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase mb-4">Quick Auditing Actions</h3>
            <div className="grid gap-2">
              <button className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors">
                <Building2 className="h-4 w-4 text-teal-400" /> Monitor Facilities Status
              </button>
              <button className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors">
                <Calendar className="h-4 w-4 text-teal-400" /> Audit Daily Staff Attendance
              </button>
              <button className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors">
                <Package className="h-4 w-4 text-teal-400" /> View District Medicine Inventory
              </button>
              <button className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors">
                <Clipboard className="h-4 w-4 text-teal-400" /> Compile District Reports Summary
              </button>
              <button className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 px-4 py-3.5 text-xs font-bold text-slate-950 hover:opacity-95 transition-all shadow-md">
                <FileText className="h-4 w-4" /> Generate New Custom Report
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* VOUCHER MODAL OVERLAY */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-3xl rounded-2xl border border-slate-800 bg-slate-950 p-6 md:p-8 shadow-2xl ring-1 ring-slate-800 animate-in zoom-in-95 duration-200">
            {/* Close Button */}
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Modal Content */}
            <div className="max-h-[75vh] overflow-y-auto pr-2">
              <div className="text-center mb-6">
                <h3 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">Government of Andhra Pradesh</h3>
                <h2 className="text-md font-extrabold text-slate-200">DEPARTMENT OF HEALTH, MEDICAL & FAMILY WELFARE</h2>
                <div className="h-px bg-slate-800 my-3" />
                <h1 className="text-lg font-black text-teal-400 tracking-wide uppercase">Inter Facility Resource Transfer Request</h1>
                <p className="text-xs text-slate-500 mt-0.5">Authorization Voucher Code: #BT-RED-2026-00{recommendation.id}</p>
              </div>

              {/* Section 1: Real Time Stock Audit */}
              <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900/30 p-4">
                <h4 className="text-xs font-bold text-teal-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Shield className="h-4 w-4" /> 1. Real-Time Stock Audit Verification
                </h4>
                
                <div className="grid gap-4 sm:grid-cols-2 text-xs">
                  <div className="space-y-2 border-r border-slate-800 pr-4">
                    <p className="font-bold text-rose-400 uppercase text-[10px]">Deficit Facility Details</p>
                    <p className="text-slate-300"><b>Center:</b> {recommendation.deficit_facility}</p>
                    <p className="text-slate-300"><b>Medicine:</b> {recommendation.medicine}</p>
                    <p className="text-slate-300"><b>Current Stock:</b> {recommendation.deficit_stock} units</p>
                    <p className="text-slate-300"><b>Forecasted 7-Day Demand:</b> {recommendation.forecast_demand} units</p>
                    <p className="text-slate-300"><b>Remaining Stock Runway:</b> <span className="font-bold text-rose-400">{recommendation.hours_remaining} Hours</span></p>
                  </div>

                  <div className="space-y-2 pl-2">
                    <p className="font-bold text-emerald-400 uppercase text-[10px]">Surplus Facility Details</p>
                    <p className="text-slate-300"><b>Center:</b> {recommendation.surplus_facility}</p>
                    <p className="text-slate-300"><b>Current Stock:</b> {recommendation.surplus_stock} units</p>
                    <p className="text-slate-300"><b>Safety Margin Runway:</b> <span className="font-bold text-emerald-400">{recommendation.surplus_runway} Days</span></p>
                    <p className="text-slate-300"><b>Proposed Transfer Volume:</b> 250 units</p>
                  </div>
                </div>
              </div>

              {/* Section 2: Administrative Clearance */}
              <div className="mb-6">
                <h4 className="text-xs font-bold text-teal-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <FileText className="h-4 w-4" /> 2. Administrative Clearance & Regulatory Authorization
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed bg-slate-900/10 p-3 rounded-lg border border-slate-900">
                  By executing this digital signature, authorization is hereby granted for cross-block ledger accounting routing under the <b>National Health Mission (NHM) Emergency Clause</b>. 
                  Book transfer codes will be dispatched to both facilities to ensure balance sheet alignment, bypass standard regional delay protocols, and route gate passes automatically through the logistics registry.
                </p>
              </div>

              {/* Section 3: Transport Details */}
              <div className="mb-8 rounded-xl border border-slate-800 bg-slate-900/30 p-4">
                <h4 className="text-xs font-bold text-teal-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Truck className="h-4 w-4" /> 3. Dispatch Logistics & Transport Details
                </h4>

                <div className="grid gap-3 sm:grid-cols-3 text-xs text-slate-300">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">Assigned Driver</p>
                    <p className="font-bold mt-0.5">{recommendation.driver_name}</p>
                    <p className="text-[10px] text-slate-500">ID: DRV-AP-09</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">Vehicle Logistics</p>
                    <p className="font-bold mt-0.5">{recommendation.vehicle_number}</p>
                    <p className="text-[10px] text-slate-500">Ambulance Dispatch Route</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">Estimated Route ETA</p>
                    <p className="font-bold mt-0.5">{recommendation.eta}</p>
                    <p className="text-[10px] text-slate-500">Distance: 15.4 km</p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 text-xs">
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Cold Chain Instructions</p>
                  <p className="text-slate-400 mt-0.5 font-semibold">{recommendation.cold_chain}</p>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex flex-col sm:flex-row gap-2 justify-end">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 px-6 py-3 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors"
                >
                  Cancel Request
                </button>
                <button 
                  onClick={handleApprove}
                  className="rounded-xl bg-teal-500 hover:bg-teal-600 px-6 py-3 text-xs font-bold text-slate-950 transition-colors shadow-md shadow-teal-500/10 flex items-center justify-center gap-1.5"
                >
                  <FileCheck className="h-4 w-4" /> Approve & Digitally Sign
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}

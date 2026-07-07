"use client";

import React, { useState } from "react";
import { 
  Bell, 
  CheckCircle, 
  MapPin, 
  Navigation, 
  Package, 
  Clock, 
  User, 
  Activity, 
  Globe, 
  Truck, 
  Check, 
  ArrowRight,
  ClipboardList
} from "lucide-react";

interface DeliveryItem {
  id: number;
  pickup_facility: string;
  destination_facility: string;
  medicine: string;
  quantity: number;
  eta: string;
  status: string; // 'Pending', 'Dispatched', 'At Pickup', 'Loaded', 'At Destination', 'Completed'
}

const mockDelivery: DeliveryItem = {
  id: 104,
  pickup_facility: "CHC Tenali (Surplus Depot)",
  destination_facility: "PHC Pedanandipadu (Deficit Center)",
  medicine: "Amoxicillin 250mg",
  quantity: 500,
  eta: "25 mins",
  status: "Pending"
};

export default function SupplyDriverDashboard() {
  const [language, setLanguage] = useState<string>("English");
  const [delivery, setDelivery] = useState<DeliveryItem>(mockDelivery);
  const [completedCount, setCompletedCount] = useState<number>(2);
  const [notificationsCount, setNotificationsCount] = useState<number>(1);
  const [bannerMsg, setBannerMsg] = useState<string>("");

  const handleUpdateStatus = (newStatus: string, message: string) => {
    setDelivery(prev => ({ ...prev, status: newStatus }));
    setBannerMsg(message);
    setTimeout(() => setBannerMsg(""), 5000);
  };

  const handleComplete = () => {
    setCompletedCount(prev => prev + 1);
    setDelivery(prev => ({ ...prev, status: "Completed" }));
    setBannerMsg("Delivery Completed! Notifications automatically dispatched to Receiving Pharmacist (S. Anusha), Superintendent (Dr. Koteswara Rao), and District Medical Officer (Dr. Prasad Rao).");
    setTimeout(() => setBannerMsg(""), 8000);
  };

  return (
    <div className="min-h-screen bg-slate-905 text-slate-100 font-sans antialiased pb-12 flex flex-col items-center">
      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full max-w-md border-b border-slate-900 bg-slate-950/90 backdrop-blur-md px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2">
          <span className="text-xl">🚚</span>
          <div>
            <h1 className="text-xs font-black tracking-widest text-teal-400 uppercase">Supply Chain</h1>
            <p className="text-[9px] text-slate-500 font-semibold">Driver: B. Prasad (ID: LOG-45)</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <button className="relative rounded-full border border-slate-900 bg-slate-900 p-1.5 text-slate-400">
              <Bell className="h-3.5 w-3.5" />
              {notificationsCount > 0 && (
                <span className="absolute right-0 top-0 flex h-1.5 w-1.5 rounded-full bg-rose-500" />
              )}
            </button>
          </div>
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-black tracking-wider ${
            delivery.status === "Completed" ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800" : "bg-teal-950/60 text-teal-400 border border-teal-800"
          }`}>
            {delivery.status.toUpperCase()}
          </span>
        </div>
      </header>

      {/* BODY */}
      <main className="w-full max-w-md px-4 mt-6 flex-1 flex flex-col justify-between">
        
        {/* DYNAMIC SYSTEM BANNER NOTIFICATION */}
        {bannerMsg && (
          <div className="mb-4 rounded-xl border border-teal-850 bg-teal-950/30 p-3.5 text-teal-400 flex items-start gap-2 shadow-lg animate-in fade-in slide-in-from-top-4 duration-300">
            <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <p className="text-[11px] leading-relaxed font-semibold">{bannerMsg}</p>
          </div>
        )}

        {/* METRICS CARDS */}
        <section className="grid grid-cols-3 gap-2 mb-6">
          <div className="rounded-xl border border-slate-900 bg-slate-900/40 p-3 text-center">
            <p className="text-[8px] font-bold uppercase tracking-wider text-slate-500">Today's Runs</p>
            <h3 className="text-lg font-black text-slate-100 mt-1">{completedCount + (delivery.status === "Completed" ? 0 : 1)}</h3>
          </div>
          <div className="rounded-xl border border-slate-900 bg-slate-900/40 p-3 text-center">
            <p className="text-[8px] font-bold uppercase tracking-wider text-slate-500">Pending</p>
            <h3 className="text-lg font-black text-slate-100 mt-1">{delivery.status === "Completed" ? 0 : 1}</h3>
          </div>
          <div className="rounded-xl border border-slate-900 bg-slate-900/40 p-3 text-center">
            <p className="text-[8px] font-bold uppercase tracking-wider text-slate-500">Completed</p>
            <h3 className="text-lg font-black text-emerald-400 mt-1">{completedCount}</h3>
          </div>
        </section>

        {/* MAIN ASSIGNED DELIVERY CARD */}
        <div className="flex-1 flex flex-col justify-center">
          
          {delivery.status === "Completed" ? (
            <div className="rounded-2xl border border-slate-900 bg-slate-900/10 p-8 text-center text-slate-500 mb-6">
              <CheckCircle className="h-12 w-12 text-slate-650 mx-auto mb-3" />
              <p className="text-sm font-bold">No Active Consignments</p>
              <p className="text-[10px] mt-1">All assigned medical transfer runs have been dispatched and completed.</p>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-900 bg-slate-900/20 p-4 mb-6">
              
              {/* Routing Map Placeholder */}
              <div className="relative h-32 rounded-xl bg-slate-900 overflow-hidden border border-slate-800 mb-4">
                <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center opacity-70">
                  <div className="h-24 w-24 rounded-full border border-teal-500/10 flex items-center justify-center animate-ping duration-[60s]" />
                  <div className="absolute text-[8px] text-teal-400 font-bold uppercase tracking-widest bottom-2 font-mono flex items-center gap-1">
                    <Navigation className="h-2.5 w-2.5 animate-bounce" /> Route GPS Lock Active
                  </div>
                </div>
              </div>

              {/* Delivery info */}
              <div className="rounded-xl bg-slate-950 p-4 border border-slate-900 text-xs space-y-3 mb-4 text-left">
                <div className="flex items-center gap-2 border-b border-slate-900 pb-2">
                  <Package className="h-4 w-4 text-teal-400" />
                  <div>
                    <p className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">Item Cargo</p>
                    <p className="font-extrabold text-slate-200">{delivery.medicine} ({delivery.quantity} units)</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <p className="text-[10px] text-slate-400"><b>From:</b> {delivery.pickup_facility}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-450" />
                    <p className="text-[10px] text-slate-400"><b>To:</b> {delivery.destination_facility}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-900 flex justify-between items-center text-[10px]">
                  <span className="text-slate-500 font-bold uppercase">Estimated ETA:</span>
                  <span className="font-bold text-teal-400 flex items-center gap-1"><Clock className="h-3 w-3" /> {delivery.eta}</span>
                </div>
              </div>

              {/* Action Workflow Buttons */}
              <div className="space-y-2">
                {delivery.status === "Pending" && (
                  <button 
                    onClick={() => handleUpdateStatus("Dispatched", "Journey started. Route GPS tracking active.")}
                    className="w-full rounded-2xl bg-teal-500 hover:bg-teal-600 py-4 text-xs font-black text-slate-950 tracking-wider uppercase transition-colors"
                  >
                    Start Journey
                  </button>
                )}

                {delivery.status === "Dispatched" && (
                  <button 
                    onClick={() => handleUpdateStatus("At Pickup", "Arrived at pickup facility. Requesting stock verification.")}
                    className="w-full rounded-2xl bg-teal-500 hover:bg-teal-600 py-4 text-xs font-black text-slate-950 tracking-wider uppercase transition-colors"
                  >
                    Reached Pickup Depot
                  </button>
                )}

                {delivery.status === "At Pickup" && (
                  <button 
                    onClick={() => handleUpdateStatus("Loaded", "Medicine verified and loaded into secure vehicle cargo.")}
                    className="w-full rounded-2xl bg-teal-500 hover:bg-teal-600 py-4 text-xs font-black text-slate-950 tracking-wider uppercase transition-colors"
                  >
                    Medicine Loaded (Verification complete)
                  </button>
                )}

                {delivery.status === "Loaded" && (
                  <button 
                    onClick={() => handleUpdateStatus("At Destination", "Arrived at destination facility. Processing handover.")}
                    className="w-full rounded-2xl bg-teal-500 hover:bg-teal-600 py-4 text-xs font-black text-slate-950 tracking-wider uppercase transition-colors"
                  >
                    Reached Destination
                  </button>
                )}

                {delivery.status === "At Destination" && (
                  <button 
                    onClick={handleComplete}
                    className="w-full rounded-2xl bg-emerald-500 hover:bg-emerald-600 py-4 text-xs font-black text-slate-950 tracking-wider uppercase transition-colors"
                  >
                    Handover & Complete Delivery
                  </button>
                )}
              </div>

            </div>
          )}

        </div>

        {/* LOGISTICS SHORTCUTS */}
        <section className="rounded-2xl border border-slate-900 bg-slate-950 p-4">
          <p className="text-[8px] font-bold tracking-wider text-slate-500 uppercase mb-3">Supply chain hotline</p>
          <div className="flex gap-2">
            <button className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-slate-900 bg-slate-900/60 py-3 text-[10px] font-bold text-slate-300 hover:text-slate-100 transition-colors">
              <ClipboardList className="h-3.5 w-3.5 text-teal-400" /> View Delivery Log
            </button>
            <button className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-slate-900 bg-slate-900/60 py-3 text-[10px] font-bold text-slate-300 hover:text-slate-100 transition-colors">
              <Navigation className="h-3.5 w-3.5 text-teal-400 animate-pulse" /> Dispatch Navigation
            </button>
          </div>
        </section>

      </main>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { 
  Bell, 
  CheckCircle, 
  MapPin, 
  Navigation, 
  Phone, 
  AlertOctagon, 
  ShieldAlert, 
  TrendingUp, 
  Clock, 
  User, 
  ChevronRight,
  Activity,
  Heart
} from "lucide-react";

export default function AmbulanceDriverDashboard() {
  // Trip workflow state: 'idle' -> 'incoming' -> 'accepted' -> 'reached_patient' -> 'reached_hospital' -> 'completed'
  const [tripState, setTripState] = useState<string>("incoming");
  const [driverStatus, setDriverStatus] = useState<string>("AVAILABLE");
  const [tripsCompleted, setTripsCompleted] = useState<number>(3);
  const [notificationsCount, setNotificationsCount] = useState<number>(1);
  const [bannerMsg, setBannerMsg] = useState<string>("");

  // Mock patient coordinates
  const patientPickup = "Amaravathi Center, Near Temple Road (Coordinates: 16.573, 80.358)";
  
  // Destination matching logic (hidden capacity variables)
  const destinationName = "CHC Tenali (108 Emergency Center)";
  const eta = "18 mins";

  const handleAccept = () => {
    setTripState("accepted");
    setDriverStatus("DISPATCHED");
    setBannerMsg("Trip accepted. Capturing driver GPS coordinates. Initializing routing map.");
    setTimeout(() => setBannerMsg(""), 4500);
  };

  const handleReachedPatient = () => {
    setTripState("reached_patient");
    setDriverStatus("PATIENT_BOARDED");
    setBannerMsg("Status updated: Patient boarded. Proceeding to destination.");
    setTimeout(() => setBannerMsg(""), 4500);
  };

  const handleReachedHospital = () => {
    setTripState("reached_hospital");
    setDriverStatus("HOSPITAL_ARRIVAL");
    setBannerMsg("Status updated: Arrived at destination facility.");
    setTimeout(() => setBannerMsg(""), 4550);
  };

  const handleComplete = () => {
    setTripState("incoming");
    setDriverStatus("AVAILABLE");
    setTripsCompleted(prev => prev + 1);
    setBannerMsg("Trip marked complete. Ready for next emergency call dispatch.");
    setTimeout(() => setBannerMsg(""), 4500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased pb-12 flex flex-col items-center">
      {/* MOBILE HEADER */}
      <header className="sticky top-0 z-40 w-full max-w-md border-b border-slate-900 bg-slate-950/90 backdrop-blur-md px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2">
          <span className="text-xl">🚑</span>
          <div>
            <h1 className="text-xs font-black tracking-widest text-teal-400 uppercase">108 Emergency</h1>
            <p className="text-[9px] text-slate-500 font-semibold">Driver: R. Kumar (ID: 108)</p>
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
            driverStatus === "AVAILABLE" ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800" : "bg-rose-950/60 text-rose-400 border border-rose-800"
          }`}>
            {driverStatus}
          </span>
        </div>
      </header>

      {/* MOBILE-FIRST BODY */}
      <main className="w-full max-w-md px-4 mt-6 flex-1 flex flex-col justify-between">
        
        {/* BANNER STATUS NOTIFICATIONS */}
        {bannerMsg && (
          <div className="mb-4 rounded-xl border border-teal-850 bg-teal-950/30 p-3 text-teal-400 flex items-start gap-2 shadow-lg animate-in fade-in slide-in-from-top-4 duration-300">
            <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <p className="text-[11px] leading-tight font-semibold">{bannerMsg}</p>
          </div>
        )}

        {/* STATS CARDS */}
        <section className="grid grid-cols-3 gap-2 mb-6">
          <div className="rounded-xl border border-slate-900 bg-slate-900/40 p-3 text-center">
            <p className="text-[8px] font-bold uppercase tracking-wider text-slate-500">Today's Runs</p>
            <h3 className="text-lg font-black text-slate-100 mt-1">{tripsCompleted}</h3>
          </div>
          <div className="rounded-xl border border-slate-900 bg-slate-900/40 p-3 text-center">
            <p className="text-[8px] font-bold uppercase tracking-wider text-slate-500">My Status</p>
            <h3 className="text-[9px] font-black text-teal-400 mt-2.5 truncate">{driverStatus}</h3>
          </div>
          <div className="rounded-xl border border-slate-900 bg-slate-900/40 p-3 text-center">
            <p className="text-[8px] font-bold uppercase tracking-wider text-slate-500">System Logs</p>
            <h3 className="text-[9px] font-black text-slate-400 mt-2.5">Connected</h3>
          </div>
        </section>

        {/* WORKFLOW DISPATCH CARD */}
        <div className="flex-1 flex flex-col justify-center">
          
          {/* STATE: INCOMING EMERGENCY CALL */}
          {tripState === "incoming" && (
            <div className="rounded-2xl border border-rose-900/50 bg-rose-950/10 p-5 shadow-xl text-center border-dashed animate-pulse mb-6">
              <div className="flex justify-center mb-3">
                <ShieldAlert className="h-10 w-10 text-rose-500" />
              </div>
              <h2 className="text-sm font-black text-rose-400 uppercase tracking-widest">Incoming Emergency Call</h2>
              <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                Emergency dispatch requested. Review pickup coordinates below.
              </p>
              
              <div className="mt-4 rounded-xl bg-slate-900/80 p-3.5 text-xs text-left border border-slate-800">
                <p className="font-bold text-slate-400 flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-rose-500" /> Pickup Location</p>
                <p className="text-slate-200 mt-1 text-[11px] leading-relaxed font-semibold">{patientPickup}</p>
              </div>

              <button 
                onClick={handleAccept}
                className="w-full mt-5 rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 hover:opacity-90 py-4 text-xs font-black text-white tracking-widest uppercase shadow-lg shadow-rose-950/50 transition-all flex items-center justify-center gap-2"
              >
                <Activity className="h-4 w-4 text-white" /> Accept & Start Emergency Dispatch
              </button>
            </div>
          )}

          {/* STATE: ACCEPTED & ROUTING MAPS VIEW */}
          {tripState !== "incoming" && (
            <div className="rounded-2xl border border-slate-900 bg-slate-900/20 p-4 mb-6">
              
              {/* Routing Maps Mock */}
              <div className="relative h-44 rounded-xl bg-slate-900 overflow-hidden border border-slate-800 mb-4">
                {/* Mock Map graphics */}
                <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center opacity-70">
                  <div className="h-32 w-32 rounded-full border border-teal-500/10 flex items-center justify-center animate-ping duration-[60s]" />
                  <div className="absolute h-10 w-1 bg-slate-800 rotate-45 transform" />
                  <div className="absolute h-1 w-20 bg-slate-800 -rotate-45 transform" />
                  <div className="absolute h-2.5 w-2.5 rounded-full bg-rose-500" style={{ top: "30%", left: "40%" }} />
                  <div className="absolute h-2.5 w-2.5 rounded-full bg-teal-400" style={{ bottom: "25%", right: "35%" }} />
                  <div className="absolute text-[8px] text-teal-400 font-bold uppercase tracking-widest bottom-2 font-mono flex items-center gap-1">
                    <Navigation className="h-2 w-2 animate-bounce" /> Mock Map View GPS Active
                  </div>
                </div>
              </div>

              {/* Navigation Data (Hiding capacity logs completely) */}
              <div className="rounded-xl bg-slate-950 p-4 border border-slate-900 text-xs mb-4">
                <div className="grid grid-cols-2 gap-3 text-left">
                  <div>
                    <p className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">Destination Facility</p>
                    <p className="font-bold text-teal-300 mt-0.5 text-[11px] leading-tight">{destinationName}</p>
                  </div>
                  <div>
                    <p className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">Estimated Travel Time</p>
                    <p className="font-bold text-slate-100 mt-0.5 flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-teal-400" /> {eta}</p>
                  </div>
                </div>
              </div>

              {/* Workflow controls */}
              <div className="space-y-2">
                {tripState === "accepted" && (
                  <button 
                    onClick={handleReachedPatient}
                    className="w-full rounded-2xl bg-teal-500 hover:bg-teal-600 py-4 text-xs font-black text-slate-950 tracking-wider uppercase transition-colors"
                  >
                    Reached Patient Location
                  </button>
                )}

                {tripState === "reached_patient" && (
                  <button 
                    onClick={handleReachedHospital}
                    className="w-full rounded-2xl bg-teal-500 hover:bg-teal-600 py-4 text-xs font-black text-slate-950 tracking-wider uppercase transition-colors"
                  >
                    Reached Hospital Destination
                  </button>
                )}

                {tripState === "reached_hospital" && (
                  <button 
                    onClick={handleComplete}
                    className="w-full rounded-2xl bg-emerald-500 hover:bg-emerald-600 py-4 text-xs font-black text-slate-950 tracking-wider uppercase transition-colors"
                  >
                    Complete Emergency Run
                  </button>
                )}
              </div>
            </div>
          )}

        </div>

        {/* LOGISTICS SHORTCUTS */}
        <section className="rounded-2xl border border-slate-900 bg-slate-950 p-4">
          <p className="text-[8px] font-bold tracking-wider text-slate-500 uppercase mb-3">108 Hotline Dispatch</p>
          <div className="flex gap-2">
            <button className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-slate-900 bg-slate-900/60 py-3 text-[10px] font-bold text-slate-300 hover:text-slate-100 transition-colors">
              <Phone className="h-3.5 w-3.5 text-teal-400" /> Call Control Room
            </button>
            <button className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-slate-900 bg-slate-900/60 py-3 text-[10px] font-bold text-slate-300 hover:text-slate-100 transition-colors">
              <Navigation className="h-3.5 w-3.5 text-teal-400 animate-pulse" /> Launch GPS Nav
            </button>
          </div>
        </section>

      </main>
    </div>
  );
}

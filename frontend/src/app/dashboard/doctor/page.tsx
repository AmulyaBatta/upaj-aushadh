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
  Maximize2, 
  Camera, 
  MapPin, 
  X,
  Stethoscope,
  ChevronRight,
  TrendingUp,
  Clock,
  Sparkles,
  Heart
} from "lucide-react";

interface PatientCase {
  id: number;
  name: string;
  age: number;
  symptoms: string;
  status: string;
}

const mockPatients: PatientCase[] = [
  { id: 1, name: "K. Appa Rao", age: 54, symptoms: "High fever, joint pain (suspected Dengue)", status: "Pending" },
  { id: 2, name: "P. Lakshmi", age: 32, symptoms: "Acute diarrhea & dehydration", status: "In Treatment" },
  { id: 3, name: "G. Venkatesh", age: 41, symptoms: "Severe respiratory congestion", status: "Completed" }
];

export default function DoctorDashboard() {
  const [attendanceStatus, setAttendanceStatus] = useState<string>("Absent");
  const [attendanceTime, setAttendanceTime] = useState<string>("-");
  
  // Modal states
  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);
  const [attendanceAlert, setAttendanceAlert] = useState<{ type: string; msg: string } | null>(null);
  
  // Stats
  const [opdCount, setOpdCount] = useState<number>(14);
  const [emergencies, setEmergencies] = useState<number>(1);
  const [notificationsCount, setNotificationsCount] = useState<number>(2);

  const simulateAttendance = (insideFacility: boolean) => {
    if (insideFacility) {
      setAttendanceStatus("Present");
      const now = new Date();
      setAttendanceTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setAttendanceAlert({ type: "SUCCESS", msg: "Attendance Marked! GPS inside facility bounds. Face verification complete." });
      setNotificationsCount(prev => Math.max(0, prev - 1));
      setIsCameraModalOpen(false);
    } else {
      setAttendanceAlert({ type: "ERROR", msg: "Attendance Failed! GPS outside facility boundary limits (> 100 meters)." });
      setIsCameraModalOpen(false);
    }

    // Clear alert after 5 seconds
    setTimeout(() => {
      setAttendanceAlert(null);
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
                Medical Officer Desk
              </h1>
              <p className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300">
                PHC Amaravathi Command command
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
                <p className="text-xs font-bold text-slate-300">Dr. S. K. Naidu</p>
                <p className="text-[10px] text-slate-500">Medical Officer</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* ATTENDANCE ACTION ALERTS */}
        {attendanceAlert && (
          <div className={`mb-6 rounded-xl border p-4 flex items-start gap-3 shadow-lg transition-all animate-in fade-in slide-in-from-top-4 duration-300 ${
            attendanceAlert.type === "SUCCESS" 
              ? "border-emerald-800 bg-emerald-950/30 text-emerald-400" 
              : "border-rose-800 bg-rose-950/30 text-rose-400"
          }`}>
            {attendanceAlert.type === "SUCCESS" ? (
              <CheckCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            ) : (
              <AlertTriangle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            )}
            <div>
              <p className="font-bold">{attendanceAlert.type === "SUCCESS" ? "Success" : "Failed"}</p>
              <p className="text-xs mt-0.5">{attendanceAlert.msg}</p>
            </div>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Today's Attendance</p>
            <h3 className={`text-2xl font-extrabold mt-2 ${attendanceStatus === "Present" ? "text-emerald-400" : "text-rose-500"}`}>
              {attendanceStatus}
            </h3>
            <p className="text-xs text-slate-500 mt-1">Check-in time: {attendanceTime}</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Today's OPD</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{opdCount}</h3>
            <p className="text-xs text-slate-500 mt-1">Active outpatients registered</p>
          </div>

          <div className="rounded-2xl border border-rose-900/40 bg-rose-950/10 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-400">Emergency Cases</p>
            <h3 className="text-3xl font-extrabold text-rose-500 mt-2">{emergencies}</h3>
            <p className="text-xs text-rose-400 mt-1">Ambulance dispatch incoming</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Notifications</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{notificationsCount}</h3>
            <p className="text-xs text-teal-400 mt-1">Unread administrative alerts</p>
          </div>
        </section>

        {/* MAIN DASHBOARD CONTAINER GRID */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* ATTENDANCE CARD (LARGE) */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between h-80">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="h-5 w-5 text-teal-400" />
                <h2 className="text-lg font-bold text-slate-100">Location Check-in</h2>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Auditors require biometric verification to mark attendance. Ensure camera and GPS coordinates accesses are enabled in browser settings before initiating.
              </p>
              
              <div className="mt-4 rounded-xl bg-slate-900/40 p-4 border border-slate-800/80 text-xs">
                <p className="text-slate-400"><b>Current Status:</b> {attendanceStatus}</p>
                <p className="text-slate-400"><b>Verification:</b> GPS (100m geofence) & Face Recognition</p>
              </div>
            </div>

            {attendanceStatus === "Absent" ? (
              <button 
                onClick={() => setIsCameraModalOpen(true)}
                className="w-full rounded-xl bg-teal-500 hover:bg-teal-600 px-4 py-3 text-xs font-bold text-slate-950 flex items-center justify-center gap-2 transition-all shadow-md shadow-teal-500/10"
              >
                <Camera className="h-4 w-4" /> Mark Attendance
              </button>
            ) : (
              <div className="rounded-xl border border-emerald-950/60 bg-emerald-950/10 p-3 text-center text-xs font-bold text-emerald-400 border-dashed">
                ✓ Checked in at {attendanceTime}
              </div>
            )}
          </div>

          {/* MAIN OPD REGISTRY STATUS */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            <div>
              <div className="mb-6 flex items-center gap-2">
                <Heart className="h-5 w-5 text-rose-500 animate-pulse" />
                <div>
                  <h2 className="text-lg font-bold text-slate-100">Today's Patient Cases</h2>
                  <p className="text-xs text-slate-400">Outpatient caseload registrations</p>
                </div>
              </div>

              <div className="space-y-3">
                {mockPatients.map((p) => (
                  <div key={p.id} className="rounded-xl border border-slate-800 bg-slate-900/30 p-3.5 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-200">{p.name} <span className="text-[10px] text-slate-500">({p.age} Yrs)</span></p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{p.symptoms}</p>
                    </div>
                    <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                      p.status === "Completed" ? "bg-emerald-950/50 text-emerald-400" : p.status === "In Treatment" ? "bg-teal-950/50 text-teal-400" : "bg-amber-950/50 text-amber-400"
                    }`}>
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button className="w-full mt-4 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors">
              <span>Go to Patient Register</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* AI DISEASE TRENDS & MEDICINE STATUS */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            <div>
              <div className="mb-6 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-teal-400" />
                <div>
                  <h2 className="text-lg font-bold text-slate-100">Clinical Forecasts</h2>
                  <p className="text-xs text-slate-400">Outbreak forecasts and stock levels warnings</p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Disease Trend */}
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5"><TrendingUp className="h-3.5 w-3.5" /> Seasonal Disease Trend</p>
                  <div className="rounded-xl bg-slate-900/40 p-3 text-xs border border-slate-800">
                    <p className="text-rose-400 font-bold">Dengue cases up +45% in district</p>
                    <p className="text-slate-400 text-[10px] mt-0.5">High fever cases expected to surge over next 7 days.</p>
                  </div>
                </div>

                {/* Medicine Availability */}
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5"><Package className="h-3.5 w-3.5" /> Pharmacy Stock Levels Warning</p>
                  <div className="rounded-xl bg-slate-900/40 p-3 text-xs border border-slate-800">
                    <p className="text-amber-400 font-bold">Paracetamol stocks below reorder level</p>
                    <p className="text-slate-400 text-[10px] mt-0.5">Current stock: 800 tablets (reorder threshold: 1000).</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="mt-8 pt-6 border-t border-slate-800">
              <h3 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase mb-3">Quick Shortcuts</h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 py-2.5 font-bold text-slate-300 hover:text-slate-100">
                  <FileText className="h-3.5 w-3.5 text-teal-400" /> Patient Report
                </button>
                <button className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 py-2.5 font-bold text-slate-300 hover:text-slate-100">
                  <Bell className="h-3.5 w-3.5 text-teal-400" /> View Alerts
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* CAMERA SCAN SIMULATOR MODAL */}
      {isCameraModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl ring-1 ring-slate-800 animate-in zoom-in-95 duration-200">
            {/* Close */}
            <button 
              onClick={() => setIsCameraModalOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-sm font-bold text-teal-400 uppercase mb-4 flex items-center gap-2">
              <Camera className="h-4 w-4" /> Face Verification Scanner
            </h3>

            {/* Viewfinder Simulator */}
            <div className="relative h-60 rounded-xl bg-slate-900/60 overflow-hidden flex items-center justify-center border border-slate-800 mb-6">
              <div className="absolute inset-0 bg-gradient-to-t from-teal-500/10 to-transparent animate-pulse" />
              
              {/* Scan Reticle */}
              <div className="absolute h-40 w-40 rounded-3xl border-2 border-teal-500 border-dashed animate-spin duration-[15s] opacity-60" />
              <div className="absolute h-36 w-36 rounded-2xl border border-teal-500/30 flex items-center justify-center">
                <User className="h-16 w-16 text-slate-650" />
              </div>

              <span className="absolute bottom-3 text-[10px] text-slate-500 uppercase tracking-widest font-mono">Camera Viewfinder Active</span>
            </div>

            <div className="space-y-2">
              <button 
                onClick={() => simulateAttendance(true)}
                className="w-full rounded-xl bg-teal-500 hover:bg-teal-600 px-4 py-3 text-xs font-bold text-slate-950 flex items-center justify-center gap-1.5"
              >
                <MapPin className="h-4 w-4" /> Capture Face & Verify inside Facility
              </button>
              <button 
                onClick={() => simulateAttendance(false)}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 px-4 py-3 text-xs font-bold text-slate-400 hover:text-slate-200 flex items-center justify-center gap-1.5"
              >
                <AlertTriangle className="h-4 w-4 text-rose-500" /> Capture Face & Verify outside Facility
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

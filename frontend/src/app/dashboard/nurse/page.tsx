"use client";

import React, { useState } from "react";
import { 
  Building2, 
  AlertTriangle, 
  FileText, 
  User, 
  Bell, 
  CheckCircle, 
  Maximize2, 
  Camera, 
  MapPin, 
  X,
  Heart,
  ChevronRight,
  TrendingUp,
  Clock,
  Sparkles,
  Layers,
  Save,
  Bed
} from "lucide-react";

export default function NurseDashboard() {
  // Attendance state
  const [attendanceStatus, setAttendanceStatus] = useState<string>("Absent");
  const [attendanceTime, setAttendanceTime] = useState<string>("-");

  // Bed status state (dynamic)
  const [emergencyBeds, setEmergencyBeds] = useState<number>(4);
  const [generalBeds, setGeneralBeds] = useState<number>(10);
  const [maternityBeds, setMaternityBeds] = useState<number>(6);
  const [occupiedBedsCount, setOccupiedBedsCount] = useState<number>(12);

  // Patient entry input states
  const [adultCount, setAdultCount] = useState<number>(5);
  const [childrenCount, setChildrenCount] = useState<number>(2);
  const [emergencyCount, setEmergencyCount] = useState<number>(1);

  // Notification banners
  const [bannerMsg, setBannerMsg] = useState<string>("");
  const [notificationsCount, setNotificationsCount] = useState<number>(1);

  const handleAttendanceCheckIn = () => {
    setAttendanceStatus("Present");
    const now = new Date();
    setAttendanceTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setBannerMsg("Attendance Marked! Face verified & GPS location inside CHC Tenali bounds.");
    setNotificationsCount(0);
    setTimeout(() => {
      setBannerMsg("");
    }, 4000);
  };

  const handleSaveBeds = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate updating beds allocation
    const totalBeds = emergencyBeds + generalBeds + maternityBeds;
    // Keep occupied within logical bounds
    const newOccupied = Math.min(occupiedBedsCount, totalBeds);
    setOccupiedBedsCount(newOccupied);
    setBannerMsg("Bed availability updated successfully inside database status ledger.");
    setTimeout(() => {
      setBannerMsg("");
    }, 4000);
  };

  const handleSaveFootfall = (e: React.FormEvent) => {
    e.preventDefault();
    const totalRegistered = adultCount + childrenCount + emergencyCount;
    setBannerMsg(`Registered patient entry: ${totalRegistered} cases added to footfall logs.`);
    
    // Clear forms
    setAdultCount(0);
    setChildrenCount(0);
    setEmergencyCount(0);

    setTimeout(() => {
      setBannerMsg("");
    }, 4000);
  };

  const totalBedsAvailable = (emergencyBeds + generalBeds + maternityBeds) - occupiedBedsCount;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🩺</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                Nursing Station Desk
              </h1>
              <p className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-300">
                CHC Tenali Duty Nurse Command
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
                <p className="text-xs font-bold text-slate-300">P. Sridevi</p>
                <p className="text-[10px] text-slate-500">Duty Nurse</p>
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
              <p className="font-bold text-teal-200">Action Complete</p>
              <p className="text-xs mt-0.5">{bannerMsg}</p>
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

          <div className="rounded-2xl border border-rose-900/40 bg-rose-950/10 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-400">Occupied Beds</p>
            <h3 className="text-3xl font-extrabold text-rose-500 mt-2">{occupiedBedsCount}</h3>
            <p className="text-xs text-rose-400 mt-1">Wards beds currently filled</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Available Beds</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{totalBedsAvailable}</h3>
            <p className="text-xs text-slate-500 mt-1">Empty patient slots ready</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Notifications</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{notificationsCount}</h3>
            <p className="text-xs text-teal-400 mt-1">Pending shift logs alerts</p>
          </div>
        </section>

        {/* CONTAINER GRID */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* MAIN BED AVAILABILITY FORM */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            <form onSubmit={handleSaveBeds} className="h-full flex flex-col justify-between">
              <div>
                <div className="mb-4 flex items-center gap-2">
                  <Bed className="h-5 w-5 text-teal-400" />
                  <h2 className="text-lg font-bold text-slate-100">Bed Availability Form</h2>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed mb-6">
                  Update active beds allocation levels across CHC wards.
                </p>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1.5">General Beds</label>
                    <input 
                      type="number" 
                      value={generalBeds} 
                      onChange={(e) => setGeneralBeds(parseInt(e.target.value) || 0)}
                      required
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-450 font-bold mb-1.5">Emergency Beds</label>
                    <input 
                      type="number" 
                      value={emergencyBeds} 
                      onChange={(e) => setEmergencyBeds(parseInt(e.target.value) || 0)}
                      required
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-450 font-bold mb-1.5">Maternity Beds</label>
                    <input 
                      type="number" 
                      value={maternityBeds} 
                      onChange={(e) => setMaternityBeds(parseInt(e.target.value) || 0)}
                      required
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full mt-6 rounded-xl bg-teal-500 hover:bg-teal-600 px-4 py-3 text-xs font-bold text-slate-950 flex items-center justify-center gap-1.5 transition-all shadow-md shadow-teal-500/10"
              >
                <Save className="h-4 w-4" /> Save Wards Beds Status
              </button>
            </form>
          </div>

          {/* MAIN PATIENT FOOTFALL FORM */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            <form onSubmit={handleSaveFootfall} className="h-full flex flex-col justify-between">
              <div>
                <div className="mb-4 flex items-center gap-2">
                  <Heart className="h-5 w-5 text-rose-500 animate-pulse" />
                  <h2 className="text-lg font-bold text-slate-100">Patient Footfall Form</h2>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed mb-6">
                  Add patient entry registers from nursing diagnostics checkups.
                </p>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1.5">Adult Cases</label>
                    <input 
                      type="number" 
                      value={adultCount} 
                      onChange={(e) => setAdultCount(parseInt(e.target.value) || 0)}
                      required
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-450 font-bold mb-1.5">Children Cases</label>
                    <input 
                      type="number" 
                      value={childrenCount} 
                      onChange={(e) => setChildrenCount(parseInt(e.target.value) || 0)}
                      required
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-450 font-bold mb-1.5">Emergency Admissions</label>
                    <input 
                      type="number" 
                      value={emergencyCount} 
                      onChange={(e) => setEmergencyCount(parseInt(e.target.value) || 0)}
                      required
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full mt-6 rounded-xl bg-teal-500 hover:bg-teal-600 px-4 py-3 text-xs font-bold text-slate-950 flex items-center justify-center gap-1.5 transition-all shadow-md shadow-teal-500/10"
              >
                <Save className="h-4 w-4" /> Save Patient Registry Entry
              </button>
            </form>
          </div>

          {/* ATTENDANCE MARK CARD & QUICK ACTIONS */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            {/* Attendance Checkin */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="h-4.5 w-4.5 text-teal-400" />
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Attendance Verification</h3>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
                Biometric face scanning and GPS checks inside boundary parameters.
              </p>
              
              {attendanceStatus === "Absent" ? (
                <button 
                  onClick={handleAttendanceCheckIn}
                  className="w-full rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 py-3 text-xs font-bold text-teal-400 hover:text-teal-300 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Camera className="h-3.5 w-3.5" /> Mark Shift Attendance
                </button>
              ) : (
                <div className="rounded-xl border border-emerald-950/60 bg-emerald-950/10 p-3 text-center text-xs font-bold text-emerald-400 border-dashed">
                  ✓ Present check-in at {attendanceTime}
                </div>
              )}
            </div>

            {/* Quick Actions Panel */}
            <div className="pt-6 border-t border-slate-800">
              <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase mb-3">Quick Shortcuts</h3>
              <div className="grid gap-2">
                <button className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors">
                  <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-teal-400" /> Mark Shift Attendance</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors">
                  <span className="flex items-center gap-2"><Layers className="h-4 w-4 text-teal-400" /> Update Wards Bed Availability</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors">
                  <span className="flex items-center gap-2"><FileText className="h-4 w-4 text-teal-400" /> Patient Registrations Entry</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

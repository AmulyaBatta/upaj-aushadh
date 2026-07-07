"use client";

import React, { useState } from "react";
import { 
  User, 
  Bell, 
  CheckCircle, 
  MapPin, 
  Camera, 
  Users, 
  FileText, 
  Plus, 
  Save, 
  Clock, 
  Activity, 
  Globe
} from "lucide-react";

interface FootfallEntry {
  id: number;
  time: string;
  male: number;
  female: number;
  children: number;
  senior_citizens: number;
  emergency: number;
  total: number;
}

const initialEntries: FootfallEntry[] = [
  { id: 1, time: "11:30 AM", male: 4, female: 3, children: 2, senior_citizens: 1, emergency: 0, total: 10 },
  { id: 2, time: "10:15 AM", male: 2, female: 5, children: 1, senior_citizens: 2, emergency: 1, total: 11 },
  { id: 3, time: "09:00 AM", male: 6, female: 4, children: 0, senior_citizens: 3, emergency: 0, total: 13 }
];

export default function ClerkDashboard() {
  const [language, setLanguage] = useState<string>("English");
  const [attendanceStatus, setAttendanceStatus] = useState<string>("Absent");
  const [attendanceTime, setAttendanceTime] = useState<string>("-");
  const [bannerMsg, setBannerMsg] = useState<string>("");

  // Form states
  const [male, setMale] = useState<number>(0);
  const [female, setFemale] = useState<number>(0);
  const [children, setChildren] = useState<number>(0);
  const [senior, setSenior] = useState<number>(0);
  const [emergency, setEmergency] = useState<number>(0);

  const [entries, setEntries] = useState<FootfallEntry[]>(initialEntries);

  const handleAttendance = () => {
    setAttendanceStatus("Present");
    const now = new Date();
    setAttendanceTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setBannerMsg("Attendance verified successfully! Face matched and GPS checked inside bounds.");
    setTimeout(() => setBannerMsg(""), 4000);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const total = male + female + children + senior + emergency;
    if (total === 0) {
      setBannerMsg("Please enter at least one patient record.");
      setTimeout(() => setBannerMsg(""), 4000);
      return;
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const newEntry: FootfallEntry = {
      id: entries.length + 1,
      time: timeStr,
      male,
      female,
      children,
      senior_citizens: senior,
      emergency,
      total
    };

    setEntries([newEntry, ...entries]);
    setBannerMsg(`Saved successfully! ${total} patients registered.`);
    
    // Reset form
    setMale(0);
    setFemale(0);
    setChildren(0);
    setSenior(0);
    setEmergency(0);

    setTimeout(() => setBannerMsg(""), 4000);
  };

  // Calculate totals
  const totalRegistrations = entries.reduce((acc, entry) => acc + entry.total, 0);
  const totalOPD = totalRegistrations - entries.reduce((acc, entry) => acc + entry.emergency, 0);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📝</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                Patient Registration Desk
              </h1>
              <p className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-300">
                PHC Amaravathi Registration Center
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Language Switch */}
            <div className="relative flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs font-semibold text-slate-300">
              <Globe className="h-3.5 w-3.5 text-teal-400" />
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent outline-none cursor-pointer text-slate-300"
              >
                <option value="English">English</option>
                <option value="Telugu">తెలుగు (Telugu)</option>
                <option value="Hindi">हिन्दी (Hindi)</option>
              </select>
            </div>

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
                <p className="text-xs font-bold text-slate-300">G. Venkat</p>
                <p className="text-[10px] text-slate-500">Registration Clerk</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* BANNER NOTIFICATION */}
        {bannerMsg && (
          <div className="mb-6 rounded-xl border border-teal-850 bg-teal-950/30 p-4 text-teal-400 flex items-start gap-3 shadow-lg transition-all animate-in fade-in slide-in-from-top-4 duration-300">
            <CheckCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-teal-200">System Update</p>
              <p className="text-xs mt-0.5">{bannerMsg}</p>
            </div>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Attendance Status</p>
            <h3 className={`text-2xl font-extrabold mt-2 ${attendanceStatus === "Present" ? "text-emerald-400" : "text-rose-500"}`}>
              {attendanceStatus}
            </h3>
            <p className="text-xs text-slate-500 mt-1">Checked in at: {attendanceTime}</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Today's Registrations</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{totalRegistrations}</h3>
            <p className="text-xs text-slate-500 mt-1">Total active entries registered</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">OPD Count</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{totalOPD}</h3>
            <p className="text-xs text-slate-500 mt-1">Non-emergency outpatients</p>
          </div>

          <div className="rounded-2xl border border-rose-900/40 bg-rose-950/10 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-400">Emergency Cases</p>
            <h3 className="text-3xl font-extrabold text-rose-500 mt-2">
              {entries.reduce((acc, entry) => acc + entry.emergency, 0)}
            </h3>
            <p className="text-xs text-rose-400 mt-1">Immediate medical attention</p>
          </div>
        </section>

        {/* WORKSPACE CONTENT GRID */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* PATIENT FOOTFALL ENTRY FORM */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <Plus className="h-5 w-5 text-teal-400" /> Patient Footfall Entry Form
                </h2>
                <p className="text-xs text-slate-400">Batch-register incoming patient demographics</p>
              </div>
            </div>

            <form onSubmit={handleSave}>
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 text-xs mb-6">
                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Male Patients</label>
                  <input 
                    type="number" 
                    value={male} 
                    onChange={(e) => setMale(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Female Patients</label>
                  <input 
                    type="number" 
                    value={female} 
                    onChange={(e) => setFemale(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Children Cases</label>
                  <input 
                    type="number" 
                    value={children} 
                    onChange={(e) => setChildren(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Senior Citizens</label>
                  <input 
                    type="number" 
                    value={senior} 
                    onChange={(e) => setSenior(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Emergency Cases</label>
                  <input 
                    type="number" 
                    value={emergency} 
                    onChange={(e) => setEmergency(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full rounded-xl border border-rose-950 bg-slate-900 px-4 py-2.5 text-rose-300 focus:border-rose-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button 
                  type="submit"
                  className="rounded-xl bg-teal-500 hover:bg-teal-600 px-6 py-3 text-xs font-bold text-slate-950 flex items-center gap-1.5 transition-colors shadow-md shadow-teal-500/10"
                >
                  <Save className="h-4 w-4" /> Save Entry logs
                </button>
              </div>
            </form>
          </div>

          {/* ATTENDANCE AND QUICK ACTIONS */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            {/* Biometric Attendance Marking */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="h-4.5 w-4.5 text-teal-400" />
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Attendance Verification</h3>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
                Biometric face recognition and geolocational verification check-in.
              </p>

              {attendanceStatus === "Absent" ? (
                <button 
                  onClick={handleAttendance}
                  className="w-full rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-850 py-3 text-xs font-bold text-teal-400 hover:text-teal-300 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Camera className="h-3.5 w-3.5" /> Face Recognition & GPS Check-in
                </button>
              ) : (
                <div className="rounded-xl border border-emerald-950/60 bg-emerald-950/10 p-3 text-center text-xs font-bold text-emerald-400 border-dashed">
                  ✓ Verified Present at {attendanceTime}
                </div>
              )}
            </div>

            {/* Quick Actions List */}
            <div className="pt-6 border-t border-slate-800 mt-6">
              <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase mb-3">Quick Actions</h3>
              <div className="grid gap-2">
                <button 
                  onClick={handleAttendance}
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors text-left"
                >
                  <Clock className="h-4 w-4 text-teal-400" /> Mark Shift Attendance
                </button>
                <button 
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors text-left"
                >
                  <Users className="h-4 w-4 text-teal-400" /> Batch-Register Outpatients
                </button>
                <button 
                  className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 px-4 py-3.5 text-xs font-bold text-slate-950 hover:opacity-95 transition-all text-left flex justify-between items-center shadow-md"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="h-4 w-4" /> Generate Daily Footfall Report
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RECENT ENTRIES TABLE */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Activity className="h-5 w-5 text-teal-400" /> Recent Patient Entries Log
            </h2>
            <p className="text-xs text-slate-400">Chronological history of registered batches recorded today</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase font-bold">
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-4">Male</th>
                  <th className="py-3 px-4">Female</th>
                  <th className="py-3 px-4">Children</th>
                  <th className="py-3 px-4">Senior Citizens</th>
                  <th className="py-3 px-4 text-rose-450">Emergency</th>
                  <th className="py-3 px-4 text-teal-400 font-bold">Batch Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-xs">
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-900/20 transition-all">
                    <td className="py-3.5 px-4 font-bold text-slate-200 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-500" /> {entry.time}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">{entry.male}</td>
                    <td className="py-3.5 px-4 text-slate-300">{entry.female}</td>
                    <td className="py-3.5 px-4 text-slate-300">{entry.children}</td>
                    <td className="py-3.5 px-4 text-slate-300">{entry.senior_citizens}</td>
                    <td className="py-3.5 px-4 font-semibold text-rose-400">{entry.emergency}</td>
                    <td className="py-3.5 px-4 font-bold text-teal-300 bg-teal-950/10">{entry.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </div>
  );
}

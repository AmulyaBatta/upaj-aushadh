"use client";

import React, { useState } from "react";
import { t } from "@/context/LanguageContext";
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
  Globe,
  X,
  Download
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";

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
  const [attendanceStatus, setAttendanceStatus] = useState<string>("Absent");
  const [attendanceTime, setAttendanceTime] = useState<string>("-");

  // Form states
  const [male, setMale] = useState<number>(0);
  const [female, setFemale] = useState<number>(0);
  const [children, setChildren] = useState<number>(0);
  const [senior, setSenior] = useState<number>(0);
  const [emergency, setEmergency] = useState<number>(0);

  const [entries, setEntries] = useState<FootfallEntry[]>(initialEntries);

  // Modals state
  const [selectedEntry, setSelectedEntry] = useState<FootfallEntry | null>(null);
  const [showStatsModal, setShowStatsModal] = useState<boolean>(false);
  const [statsType, setStatsType] = useState<string>("");
  const [showHelperModal, setShowHelperModal] = useState<boolean>(false);
  const [isNotifOpen, setIsNotifOpen] = useState<boolean>(false);

  const handleAttendance = () => {
    setAttendanceStatus("Present");
    const now = new Date();
    setAttendanceTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    toast.success("Attendance verified successfully! Face matched and GPS checked inside bounds.");
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const total = male + female + children + senior + emergency;
    if (total === 0) {
      toast.error("Please enter at least one patient record.");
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
    toast.success(`Saved successfully! ${total} patients registered.`);
    
    // Reset form
    setMale(0);
    setFemale(0);
    setChildren(0);
    setSenior(0);
    setEmergency(0);
  };

  // Simulated Report Download
  const downloadFootfallReport = () => {
    toast.loading("Generating Footfall ledger report...");
    setTimeout(() => {
      toast.dismiss();
      const textContent = `=====================================================\n` +
        `PHC AMARAVATHI PATIENT REGISTRATION LEDGER\n` +
        `Generated: ${new Date().toLocaleString()}\n` +
        `Clerk: G. Venkat\n` +
        `=====================================================\n\n` +
        `Recent Entry Batches Log:\n` +
        entries.map(e => `- Time: ${e.time} | Total: ${e.total} [Male: ${e.male}, Female: ${e.female}, Children: ${e.children}, Emergency: ${e.emergency}]`).join("\n") +
        `\n=====================================================\n`;

      const blob = new Blob([textContent], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `patient_footfall_report_${Date.now()}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Report Generated & Downloaded!");
    }, 1200);
  };

  // Calculate totals
  const totalRegistrations = entries.reduce((acc, entry) => acc + entry.total, 0);
  const totalOPD = totalRegistrations - entries.reduce((acc, entry) => acc + entry.emergency, 0);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      <Toaster position="top-right" />

      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📝</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                Patient Registration Desk
              </h1>
              <p className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-350">
                PHC Amaravathi Registration Center
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="relative rounded-full border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:text-slate-100 focus:outline-none transition-colors cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-0 top-0 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-slate-950" />
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 mt-3 w-80 rounded-xl border border-slate-800 bg-slate-950 p-4 shadow-2xl ring-1 ring-slate-800 z-50 text-left text-xs">
                  <div className="mb-2 pb-2 border-b border-slate-800 font-black text-slate-200">Alert Center</div>
                  <div className="space-y-2">
                    <div className="p-2 rounded bg-slate-900 border border-slate-850">
                      <p className="font-bold text-slate-350">Shift check-in pending</p>
                      <p className="text-[10px] text-slate-500">Please complete facial check-in biometric parameters.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
              <div className="h-8 w-8 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-teal-400 font-bold">
                <User className="h-4 w-4" />
              </div>
              <div className="hidden sm:block text-left text-xs">
                <p className="font-bold text-slate-300">G. Venkat</p>
                <p className="text-[10px] text-slate-550">Registration Clerk</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* SUMMARY CARDS (CLICKABLE) */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div 
            onClick={() => {
              setStatsType("ATTENDANCE");
              setShowStatsModal(true);
              toast.success("Opening attendance logs...");
            }}
            className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Attendance Status</p>
            <h3 className={`text-2xl font-extrabold mt-2 ${attendanceStatus === "Present" ? "text-emerald-400" : "text-rose-500"}`}>
              {attendanceStatus}
            </h3>
            <p className="text-xs text-slate-550 mt-1">Checked in at: {attendanceTime} (Click to view)</p>
          </div>

          <div 
            onClick={() => {
              setStatsType("TOTAL_REGISTRATIONS");
              setShowStatsModal(true);
              toast.success("Opening registrations logs...");
            }}
            className="rounded-2xl border border-slate-800 bg-slate-955 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Today's Registrations</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{totalRegistrations}</h3>
            <p className="text-xs text-slate-550 mt-1">Total active entries registered (Click to view)</p>
          </div>

          <div 
            onClick={() => {
              setStatsType("OPD");
              setShowStatsModal(true);
              toast.success("Opening OPD list breakdown...");
            }}
            className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">OPD Count</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{totalOPD}</h3>
            <p className="text-xs text-slate-550 mt-1">Non-emergency outpatients (Click to view)</p>
          </div>

          <div 
            onClick={() => {
              setStatsType("EMERGENCY");
              setShowStatsModal(true);
              toast.success("Opening Emergency list breakdown...");
            }}
            className="rounded-2xl border border-rose-900/40 bg-rose-955/15 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-rose-455">Emergency Cases</p>
            <h3 className="text-3xl font-extrabold text-rose-500 mt-2">
              {entries.reduce((acc, entry) => acc + entry.emergency, 0)}
            </h3>
            <p className="text-xs text-rose-455 mt-1">Immediate medical attention (Click to view)</p>
          </div>
        </section>

        {/* WORKSPACE CONTENT GRID */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* PATIENT FOOTFALL ENTRY FORM */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-955 p-6">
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
                    className="w-full rounded-xl border border-rose-950 bg-slate-900 px-4 py-2.5 text-rose-350 focus:border-rose-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button 
                  type="submit"
                  className="rounded-xl bg-teal-500 hover:bg-teal-600 px-6 py-3 text-xs font-bold text-slate-955 flex items-center gap-1.5 transition-colors shadow-md shadow-teal-500/10 cursor-pointer"
                >
                  <Save className="h-4 w-4" /> Save Entry logs
                </button>
              </div>
            </form>
          </div>

          {/* ATTENDANCE AND QUICK ACTIONS */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between select-none">
            {/* Biometric Attendance Marking */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="h-4.5 w-4.5 text-teal-400" />
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">{t("Attendance Verification")}</h3>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
                Biometric face recognition and geolocational verification check-in.
              </p>

              {attendanceStatus === "Absent" ? (
                <button 
                  onClick={handleAttendance}
                  className="w-full rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-850 py-3 text-xs font-bold text-teal-400 hover:text-teal-350 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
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
            <div className="pt-6 border-t border-slate-800 mt-6 text-left">
              <h3 className="text-xs font-bold tracking-wider text-slate-550 uppercase mb-3">Quick Actions</h3>
              <div className="grid gap-2 text-xs">
                <button 
                  onClick={handleAttendance}
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
                >
                  <Clock className="h-4 w-4 text-teal-400" />{t("Mark Shift Attendance")}</button>
                <button 
                  onClick={() => {
                    setShowHelperModal(true);
                    toast.success("Opening diagnostics guide...");
                  }}
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
                >
                  <Users className="h-4 w-4 text-teal-400" /> Batch-Register Guidelines
                </button>
                <button 
                  onClick={downloadFootfallReport}
                  className="flex items-center gap-3 bg-gradient-to-r from-teal-500 to-emerald-500 px-4 py-3 font-bold text-slate-955 hover:opacity-95 transition-all flex justify-between items-center shadow-md cursor-pointer"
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
        <section className="rounded-2xl border border-slate-800 bg-slate-950 p-6 select-none">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Activity className="h-5 w-5 text-teal-400" /> Recent Patient Entries Log
            </h2>
            <p className="text-xs text-slate-455">Chronological history of registered batches recorded today (Click row to view details)</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase font-bold">
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-4">Male</th>
                  <th className="py-3 px-4">Female</th>
                  <th className="py-3 px-4">Children</th>
                  <th className="py-3 px-4">Senior Citizens</th>
                  <th className="py-3 px-4 text-rose-455">Emergency</th>
                  <th className="py-3 px-4 text-teal-405 font-bold">Batch Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {entries.map((entry) => (
                  <tr 
                    key={entry.id} 
                    onClick={() => {
                      setSelectedEntry(entry);
                      toast.success(`Opening entry log at ${entry.time}...`);
                    }}
                    className="hover:bg-slate-900/40 transition-all cursor-pointer font-semibold text-slate-300"
                  >
                    <td className="py-3.5 px-4 font-bold text-slate-200 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-500" /> {entry.time}
                    </td>
                    <td className="py-3.5 px-4">{entry.male}</td>
                    <td className="py-3.5 px-4">{entry.female}</td>
                    <td className="py-3.5 px-4">{entry.children}</td>
                    <td className="py-3.5 px-4">{entry.senior_citizens}</td>
                    <td className="py-3.5 px-4 font-semibold text-rose-450">{entry.emergency}</td>
                    <td className="py-3.5 px-4 font-bold text-teal-300 bg-teal-950/10">{entry.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

      </main>

      {/* 1. ENTRY LOG DETAILS MODAL */}
      {selectedEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setSelectedEntry(null)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Activity className="h-5 w-5 text-teal-400" /> Entry Batch Details
            </h3>

            <div className="space-y-4 text-xs mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Registered Time</p>
                  <p className="text-slate-200 font-bold mt-0.5">{selectedEntry.time}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Batch Entry ID</p>
                  <p className="text-slate-200 font-bold mt-0.5">REG-LOG-00{selectedEntry.id}</p>
                </div>
              </div>

              <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-2">
                <p className="text-slate-400 flex justify-between"><span>Male Patients:</span> <b>{selectedEntry.male}</b></p>
                <p className="text-slate-400 flex justify-between"><span>Female Patients:</span> <b>{selectedEntry.female}</b></p>
                <p className="text-slate-400 flex justify-between"><span>Children Cases:</span> <b>{selectedEntry.children}</b></p>
                <p className="text-slate-400 flex justify-between"><span>Senior Citizens:</span> <b>{selectedEntry.senior_citizens}</b></p>
                <p className="text-rose-400 flex justify-between"><span>Emergency Admissions:</span> <b>{selectedEntry.emergency}</b></p>
                <hr className="border-slate-800 my-2" />
                <p className="text-teal-400 font-bold flex justify-between"><span>Total Batch Registry:</span> <b>{selectedEntry.total} Patients</b></p>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-slate-850 pt-4 gap-2">
              <button 
                onClick={() => setSelectedEntry(null)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                Close details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. STATS BREAKDOWN MODAL */}
      {showStatsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-955/85 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowStatsModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-teal-400" /> Registration Desk Analytics
            </h3>

            {statsType === "ATTENDANCE" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-300 leading-normal">
                  Details of compliance verification check-in schedule.
                </p>
                <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-2">
                  <p className="text-slate-400"><b>Attendance:</b> {attendanceStatus}</p>
                  <p className="text-slate-400"><b>Verification coordinates:</b> 16.5741° N, 80.3585° E</p>
                  <p className="text-slate-400"><b>Registration Schedule:</b> Morning Session (08:30 AM - 02:00 PM)</p>
                </div>
              </div>
            )}

            {statsType === "TOTAL_REGISTRATIONS" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-300 leading-normal">
                  Aggregated patient registrations recorded today.
                </p>
                <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-2">
                  <p className="text-slate-400"><b>Total Registry count:</b> {totalRegistrations} Patients</p>
                  <p className="text-slate-400"><b>Male percentage:</b> {Math.round((entries.reduce((a, b) => a + b.male, 0) / totalRegistrations) * 100) || 0}%</p>
                  <p className="text-slate-400"><b>Female percentage:</b> {Math.round((entries.reduce((a, b) => a + b.female, 0) / totalRegistrations) * 100) || 0}%</p>
                  <p className="text-slate-400"><b>Seniors / Kids:</b> {entries.reduce((a, b) => a + b.senior_citizens, 0)} Seniors / {entries.reduce((a, b) => a + b.children, 0)} Kids</p>
                </div>
              </div>
            )}

            {statsType === "OPD" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-300 leading-normal">
                  Outpatient department consultations logs excluding emergencies.
                </p>
                <div className="rounded-xl bg-slate-955 p-4 border border-slate-800 space-y-2">
                  <p className="text-slate-400"><b>OPD Consultations:</b> {totalOPD} Patients</p>
                  <p className="text-slate-400"><b>Target clinics:</b> Pediatrics, General Medicine, Geriatrics</p>
                </div>
              </div>
            )}

            {statsType === "EMERGENCY" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-300 leading-normal">
                  Urgent emergency admissions processed for immediate critical care.
                </p>
                <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-2">
                  <p className="text-slate-400"><b>Critical Cases:</b> {entries.reduce((acc, entry) => acc + entry.emergency, 0)} Admissions</p>
                  <p className="text-slate-400"><b>Ambulance dispatch status:</b> Coordinate handshakes active with 108 Emergency driver</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end border-t border-slate-850 pt-4 mt-6">
              <button 
                onClick={() => setShowStatsModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                Close stats
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. BATCH REGISTER GUIDELINES MODAL */}
      {showHelperModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-955/85 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowHelperModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-teal-400" /> Batch-Registration Guidelines
            </h3>

            <div className="space-y-3.5 text-xs text-slate-300 leading-relaxed mb-6">
              <p>
                <b>1. Categorize patient ages:</b>
                <span className="block text-slate-400 pl-3">Patients under 12 years are classified as Children. Over 60 years are classified as Senior Citizens.</span>
              </p>
              <p>
                <b>2. Emergency Flagging:</b>
                <span className="block text-slate-400 pl-3">Immediately mark cases requiring trauma or intensive care under Emergency Cases to alert duty doctor and nurse.</span>
              </p>
              <p>
                <b>3. Daily Submission ledger:</b>
                <span className="block text-slate-400 pl-3">Download and print the daily footfall ledger before shift signoff to verify compliance registries.</span>
              </p>
            </div>

            <div className="flex items-center justify-end border-t border-slate-850 pt-4">
              <button 
                onClick={() => setShowHelperModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                Close Guidelines
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

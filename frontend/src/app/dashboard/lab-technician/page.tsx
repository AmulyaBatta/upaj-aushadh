"use client";

import React, { useState } from "react";
import { 
  User, 
  Bell, 
  CheckCircle, 
  MapPin, 
  Camera, 
  FileText, 
  Save, 
  Clock, 
  Activity, 
  Globe,
  Settings,
  AlertTriangle,
  Beaker
} from "lucide-react";

interface TestItem {
  id: number;
  test_name: string;
  is_available: boolean;
  kits_remaining: number;
  equipment_status: string; // 'Working', 'Maintenance', 'Faulty'
}

const initialTests: TestItem[] = [
  { id: 1, test_name: "Complete Blood Count (CBC)", is_available: true, kits_remaining: 150, equipment_status: "Working" },
  { id: 2, test_name: "Widal Test (Typhoid)", is_available: true, kits_remaining: 80, equipment_status: "Working" },
  { id: 3, test_name: "Dengue NS1 Antigen", is_available: false, kits_remaining: 0, equipment_status: "Working" },
  { id: 4, test_name: "RTPCR (Influenza)", is_available: true, kits_remaining: 45, equipment_status: "Maintenance" },
  { id: 5, test_name: "Malaria Smear", is_available: true, kits_remaining: 120, equipment_status: "Working" }
];

export default function LabTechnicianDashboard() {
  const [language, setLanguage] = useState<string>("English");
  const [attendanceStatus, setAttendanceStatus] = useState<string>("Absent");
  const [attendanceTime, setAttendanceTime] = useState<string>("-");
  const [bannerMsg, setBannerMsg] = useState<string>("");

  const [tests, setTests] = useState<TestItem[]>(initialTests);

  // Form states
  const [selectedTestId, setSelectedTestId] = useState<number>(1);
  const [isAvailable, setIsAvailable] = useState<boolean>(true);
  const [kits, setKits] = useState<number>(100);
  const [equipStatus, setEquipStatus] = useState<string>("Working");

  const handleAttendance = () => {
    setAttendanceStatus("Present");
    const now = new Date();
    setAttendanceTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setBannerMsg("Attendance verified successfully! Lab technician registered inside geofence.");
    setTimeout(() => setBannerMsg(""), 4000);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    
    setTests(tests.map(t => {
      if (t.id === selectedTestId) {
        return {
          ...t,
          is_available: isAvailable,
          kits_remaining: kits,
          equipment_status: equipStatus
        };
      }
      return t;
    }));

    const testName = tests.find(t => t.id === selectedTestId)?.test_name || "Test";
    setBannerMsg(`Saved successfully! Updated status for ${testName}.`);
    setTimeout(() => setBannerMsg(""), 4000);
  };

  const handleTestSelectChange = (id: number) => {
    setSelectedTestId(id);
    const target = tests.find(t => t.id === id);
    if (target) {
      setIsAvailable(target.is_available);
      setKits(target.kits_remaining);
      setEquipStatus(target.equipment_status);
    }
  };

  const availableCount = tests.filter(t => t.is_available).length;
  const unavailableCount = tests.filter(t => !t.is_available).length;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔬</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                Laboratory Operations
              </h1>
              <p className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-300">
                PHC Amaravathi Pathology Lab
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
                <p className="text-xs font-bold text-slate-300">M. Rajesh</p>
                <p className="text-[10px] text-slate-500">Lab Technician</p>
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
              <p className="font-bold text-teal-200">Lab Registry Update</p>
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
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Available Tests</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{availableCount}</h3>
            <p className="text-xs text-slate-500 mt-1">Active reagents & equipment ready</p>
          </div>

          <div className="rounded-2xl border border-rose-900/40 bg-rose-950/10 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-400">Unavailable Tests</p>
            <h3 className="text-3xl font-extrabold text-rose-500 mt-2">{unavailableCount}</h3>
            <p className="text-xs text-rose-450 mt-1">Reagents depleted / down</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Reports</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">4</h3>
            <p className="text-xs text-teal-400 mt-1">Patient samples in queue</p>
          </div>
        </section>

        {/* MAIN DESK GRID */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* LAB AUDIT FORM */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <Beaker className="h-5 w-5 text-teal-400" /> Lab Audit Form
                </h2>
                <p className="text-xs text-slate-400">Perform periodic checks on diagnostic availability</p>
              </div>
            </div>

            <form onSubmit={handleSave}>
              <div className="grid gap-4 sm:grid-cols-2 text-xs mb-6">
                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Select Test Name</label>
                  <select 
                    value={selectedTestId}
                    onChange={(e) => handleTestSelectChange(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none cursor-pointer"
                  >
                    {tests.map(t => (
                      <option key={t.id} value={t.id}>{t.test_name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Availability State</label>
                  <div className="flex gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => setIsAvailable(true)}
                      className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all border ${
                        isAvailable 
                          ? "bg-emerald-950/40 text-emerald-400 border-emerald-800" 
                          : "bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-400"
                      }`}
                    >
                      Available
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAvailable(false)}
                      className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all border ${
                        !isAvailable 
                          ? "bg-rose-950/40 text-rose-450 border-rose-800" 
                          : "bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-400"
                      }`}
                    >
                      Unavailable
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Kits Remaining</label>
                  <input 
                    type="number" 
                    value={kits} 
                    onChange={(e) => setKits(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Equipment status</label>
                  <select 
                    value={equipStatus}
                    onChange={(e) => setEquipStatus(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-350 focus:border-teal-500 focus:outline-none cursor-pointer"
                  >
                    <option value="Working">Working</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Faulty">Faulty</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button 
                  type="submit"
                  className="rounded-xl bg-teal-500 hover:bg-teal-600 px-6 py-3 text-xs font-bold text-slate-950 flex items-center gap-1.5 transition-colors shadow-md shadow-teal-500/10"
                >
                  <Save className="h-4 w-4" /> Save Lab Audit Status
                </button>
              </div>
            </form>
          </div>

          {/* ATTENDANCE AND QUICK ACTIONS */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            {/* Biometric Check */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="h-4.5 w-4.5 text-teal-400" />
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Attendance Verification</h3>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
                Verify geofencing and capture biometric parameters for daily check-in.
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

            {/* Quick Actions Panel */}
            <div className="pt-6 border-t border-slate-800 mt-6">
              <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase mb-3">Quick Actions</h3>
              <div className="grid gap-2">
                <button 
                  onClick={handleAttendance}
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors text-left font-bold"
                >
                  <Clock className="h-4 w-4 text-teal-400" /> Mark Shift Attendance
                </button>
                <button 
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors text-left"
                >
                  <Settings className="h-4 w-4 text-teal-400" /> Configure Laboratory Catalog
                </button>
                <button 
                  className="flex items-center gap-3 bg-gradient-to-r from-teal-500 to-emerald-500 px-4 py-3.5 text-xs font-bold text-slate-950 hover:opacity-95 transition-all text-left flex justify-between items-center shadow-md"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="h-4 w-4" /> Generate Lab Status Report
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* LAB TEST CATALOG LIST */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Activity className="h-5 w-5 text-teal-400" /> Lab Test Inventory Catalog
            </h2>
            <p className="text-xs text-slate-400">Current state catalog of Pathology Lab diagnostics capabilities</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase font-bold">
                  <th className="py-3 px-4">Test Name</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 px-4">Kits Remaining</th>
                  <th className="py-3 px-4">Equipment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-xs">
                {tests.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-900/20 transition-all">
                    <td className="py-3.5 px-4 font-bold text-slate-200">{t.test_name}</td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        t.is_available 
                          ? "bg-emerald-950/40 text-emerald-400 border border-emerald-800" 
                          : "bg-rose-950/40 text-rose-450 border border-rose-800"
                      }`}>
                        {t.is_available ? "Available" : "Unavailable"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`font-bold ${t.kits_remaining < 50 ? "text-rose-400" : "text-slate-300"}`}>
                        {t.kits_remaining}
                      </span>
                      <span className="text-[10px] text-slate-500 font-normal ml-1">kits left</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        t.equipment_status === "Working" 
                          ? "bg-emerald-950/40 text-emerald-400 border border-emerald-800" 
                          : t.equipment_status === "Maintenance"
                            ? "bg-amber-950/40 text-amber-400 border border-amber-800"
                            : "bg-rose-950/40 text-rose-400 border border-rose-800"
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          t.equipment_status === "Working" ? "bg-emerald-400" : t.equipment_status === "Maintenance" ? "bg-amber-400" : "bg-rose-400"
                        }`} />
                        {t.equipment_status}
                      </span>
                    </td>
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

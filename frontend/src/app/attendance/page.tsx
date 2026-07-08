"use client";

import React, { useState, useEffect } from "react";
import { t } from "@/context/LanguageContext";
import { 
  MapPin, 
  Camera, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  ChevronRight, 
  X, 
  User, 
  Activity, 
  AlertTriangle 
} from "lucide-react";

interface AttendanceRecord {
  id: number;
  date: string;
  check_in: string;
  check_out: string;
  status: string; // 'Present', 'Absent', 'Late'
}

const initialHistory: AttendanceRecord[] = [
  { id: 1, date: "06 July 2026", check_in: "09:02 AM", check_out: "05:00 PM", status: "Present" },
  { id: 2, date: "05 July 2026", check_in: "08:58 AM", check_out: "05:05 PM", status: "Present" },
  { id: 3, date: "04 July 2026", check_in: "-", check_out: "-", status: "Absent" },
  { id: 4, date: "03 July 2026", check_in: "09:15 AM", check_out: "05:00 PM", status: "Present" }
];

export default function AttendancePage() {
  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");
  
  // User Profile Role selection mock
  const [selectedRole, setSelectedRole] = useState<string>("Medical Officer");
  const [facilityName] = useState<string>("PHC Amaravathi Center");

  // Attendance Check-in State
  const [todayStatus, setTodayStatus] = useState<string>("Absent");
  const [checkInTime, setCheckInTime] = useState<string>("-");
  const [checkOutTime, setCheckOutTime] = useState<string>("-");
  const [gpsStatus, setGpsStatus] = useState<string>("Inactive");
  const [history, setHistory] = useState<AttendanceRecord[]>(initialHistory);

  // Modal & Simulation states
  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);
  const [verificationResult, setVerificationResult] = useState<{ success: boolean; msg: string; details?: string } | null>(null);

  // Set real-time clock updating
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setCurrentDate(now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAttendance = (simulationMode: string) => {
    // simulationMode can be 'success', 'outside_gps', 'face_fail'
    setGpsStatus("Locating...");
    
    setTimeout(() => {
      if (simulationMode === "success") {
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const dateStr = now.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' });
        
        setTodayStatus("Present");
        setCheckInTime(timeStr);
        setGpsStatus("Inside Facility Bounds (Verified)");
        
        // Add record to history
        const newRecord: AttendanceRecord = {
          id: history.length + 1,
          date: dateStr,
          check_in: timeStr,
          check_out: "-",
          status: "Present"
        };
        setHistory([newRecord, ...history]);
        setVerificationResult({
          success: true,
          msg: "✅ Attendance Marked Successfully",
          details: `Logged: Present | Check-in: ${timeStr} | Location Verified`
        });
      } else if (simulationMode === "outside_gps") {
        setGpsStatus("Outside Facility Boundary");
        setVerificationResult({
          success: false,
          msg: "❌ Attendance Failed",
          details: "Reason: Location Outside Facility (> 100 meters geofence radius limit)"
        });
      } else {
        setGpsStatus("Active");
        setVerificationResult({
          success: false,
          msg: "❌ Attendance Failed",
          details: "Reason: Face Not Recognized (Mismatch in neural biometric encoding vector signature)"
        });
      }
      setIsCameraModalOpen(false);
    }, 1500);
  };

  const handleResetStatus = () => {
    setTodayStatus("Absent");
    setCheckInTime("-");
    setCheckOutTime("-");
    setGpsStatus("Inactive");
    setVerificationResult(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-xl">📍</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                Attendance Management
              </h1>
              <p className="text-sm font-extrabold text-slate-200">
                {facilityName}
              </p>
            </div>
          </div>

          <div className="hidden md:flex flex-col items-end text-right">
            <p className="text-xs font-semibold text-slate-400 flex items-center gap-1">
              <Calendar className="h-3 w-3 text-teal-400" /> {currentDate}
            </p>
            <p className="text-sm font-black text-teal-300 mt-0.5 flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-teal-400" /> {currentTime}
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* MOBILE TIME/DATE CARD */}
        <div className="md:hidden mb-6 rounded-2xl border border-slate-800 bg-slate-950 p-4 text-center">
          <p className="text-xs font-bold text-slate-400 flex justify-center items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-teal-400" /> {currentDate}</p>
          <p className="text-2xl font-black text-teal-300 mt-1 flex justify-center items-center gap-2"><Clock className="h-5 w-5 text-teal-400" /> {currentTime}</p>
        </div>

        {/* VERIFICATION ALERT BANNER */}
        {verificationResult && (
          <div className={`mb-6 rounded-xl border p-4 flex items-start gap-3 shadow-lg transition-all animate-in fade-in slide-in-from-top-4 duration-300 ${
            verificationResult.success 
              ? "border-emerald-800 bg-emerald-950/30 text-emerald-400" 
              : "border-rose-800 bg-rose-950/30 text-rose-400"
          }`}>
            {verificationResult.success ? (
              <CheckCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            ) : (
              <XCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            )}
            <div>
              <p className="font-extrabold text-sm">{verificationResult.msg}</p>
              <p className="text-xs mt-1 leading-relaxed">{verificationResult.details}</p>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* TODAY'S ATTENDANCE STATUS CARD */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-100 mb-4 uppercase tracking-wider text-slate-450">Today's Status</h2>
              <div className="space-y-3.5 text-xs">
                <div className="flex justify-between items-center pb-2.5 border-b border-slate-900">
                  <span className="text-slate-500 font-semibold">Attendance Log State:</span>
                  <span className={`rounded-full px-3 py-0.5 font-black text-[10px] ${
                    todayStatus === "Present" ? "bg-emerald-950/65 text-emerald-400" : "bg-rose-950/65 text-rose-400"
                  }`}>
                    {todayStatus}
                  </span>
                </div>
                <div className="flex justify-between items-center pb-2.5 border-b border-slate-900">
                  <span className="text-slate-500 font-semibold">Check In Timestamp:</span>
                  <span className="font-bold text-slate-200">{checkInTime}</span>
                </div>
                <div className="flex justify-between items-center pb-2.5 border-b border-slate-900">
                  <span className="text-slate-500 font-semibold">Check Out Timestamp:</span>
                  <span className="font-bold text-slate-200">{checkOutTime}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-semibold">GPS Geolocational Status:</span>
                  <span className="font-bold text-teal-400 flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {gpsStatus}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-2">
              <button 
                onClick={handleResetStatus}
                className="flex-1 rounded-xl border border-slate-900 hover:bg-slate-850 px-4 py-2.5 text-xs font-bold text-slate-400 hover:text-slate-200 transition-colors"
              >
                Reset State
              </button>
            </div>
          </div>

          {/* MAIN ATTENDANCE CARD (LARGE ACTION) */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between h-80">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Activity className="h-5 w-5 text-teal-400" />
                <h2 className="text-lg font-bold text-slate-100">Duty Check-In Portal</h2>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Verify geofencing bounds and biometric face encodings to mark daily check-in. Selecting role profile mock below before scanning.
              </p>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Verify Role</label>
                  <select 
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-slate-350 focus:outline-none cursor-pointer"
                  >
                    <option value="Superintendent">Superintendent</option>
                    <option value="Pharmacist">Pharmacist</option>
                    <option value="Medical Officer">Medical Officer</option>
                    <option value="Duty Nurse">Duty Nurse</option>
                    <option value="Registration Clerk">Registration Clerk</option>
                    <option value="Lab Technician">Lab Technician</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Status Checked</label>
                  <div className="rounded-xl border border-slate-850 bg-slate-900/50 px-3 py-2 font-bold text-slate-400 text-center truncate">
                    {selectedRole}
                  </div>
                </div>
              </div>
            </div>

            {todayStatus === "Absent" ? (
              <button 
                onClick={() => setIsCameraModalOpen(true)}
                className="w-full rounded-xl bg-teal-500 hover:bg-teal-600 py-3.5 text-xs font-black text-slate-950 flex items-center justify-center gap-2 transition-all shadow-md shadow-teal-500/10"
              >
                <Camera className="h-4 w-4" />{t("Mark Attendance")}</button>
            ) : (
              <div className="rounded-xl border border-emerald-950/60 bg-emerald-950/10 p-3.5 text-center text-xs font-bold text-emerald-400 border-dashed">
                ✓ Check-In Confirmed
              </div>
            )}
          </div>

          {/* ATTENDANCE WORKFLOW CONTROLS */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-100 mb-4 uppercase tracking-wider text-slate-450">Shortcuts & Reporting</h2>
              <div className="grid gap-2">
                <button 
                  onClick={() => window.location.reload()}
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3.5 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors text-left"
                >
                  <RefreshCw className="h-4 w-4 text-teal-400" /> Refresh Connection Log
                </button>
                <button className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3.5 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors text-left">
                  <span>View Monthly Attendance History</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900/40 p-4 border border-slate-800/80 text-[11px] text-slate-500 leading-relaxed">
              <span className="font-bold text-slate-400 flex items-center gap-1.5 mb-1.5"><AlertTriangle className="h-3.5 w-3.5 text-teal-400" /> System Note:</span>
              Attendance records are audited by District Medical Officers (DMO) and State Auditing Departments daily. Compliance is computed using geofenced tracking coordinates.
            </div>
          </div>
        </div>

        {/* RECENT ATTENDANCE HISTORY LIST */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
          <div className="mb-6">
            <h2 className="text-base font-bold text-slate-100 uppercase tracking-wider text-slate-450">Attendance History Logs</h2>
            <p className="text-xs text-slate-400">Past logs for selected check-in profile records</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase font-bold">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Check In</th>
                  <th className="py-3 px-4">Check Out</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-xs">
                {history.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-900/20 transition-all">
                    <td className="py-3.5 px-4 font-bold text-slate-200">{record.date}</td>
                    <td className="py-3.5 px-4 text-slate-355">{record.check_in}</td>
                    <td className="py-3.5 px-4 text-slate-355">{record.check_out}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        record.status === "Present" 
                          ? "bg-emerald-950/40 text-emerald-400 border border-emerald-800" 
                          : "bg-rose-950/40 text-rose-450 border border-rose-800"
                      }`}>
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

      </main>

      {/* CAMERA VIEWFINDER OVERLAY SIMULATOR MODAL */}
      {isCameraModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl ring-1 ring-slate-800 animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setIsCameraModalOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-sm font-bold text-teal-400 uppercase mb-4 flex items-center gap-2">
              <Camera className="h-4 w-4" /> Biometric Capture Verification
            </h3>

            {/* Viewfinder graphics */}
            <div className="relative h-60 rounded-xl bg-slate-900/60 overflow-hidden flex items-center justify-center border border-slate-800 mb-6">
              <div className="absolute inset-0 bg-gradient-to-t from-teal-500/10 to-transparent animate-pulse" />
              
              {/* Scan Reticle */}
              <div className="absolute h-40 w-40 rounded-3xl border-2 border-teal-500 border-dashed animate-spin duration-[20s] opacity-50" />
              <div className="absolute h-36 w-36 rounded-2xl border border-teal-500/20 flex items-center justify-center">
                <User className="h-16 w-16 text-slate-700" />
              </div>

              <span className="absolute bottom-3 text-[10px] text-slate-500 uppercase tracking-widest font-mono">Viewfinder Ready</span>
            </div>

            <div className="space-y-2 text-xs font-bold">
              <button 
                onClick={() => handleMarkAttendance("success")}
                className="w-full rounded-xl bg-teal-500 hover:bg-teal-600 px-4 py-3 text-slate-950 flex items-center justify-center gap-1.5"
              >
                <MapPin className="h-4 w-4" /> Capture Face & GPS (Success test)
              </button>
              <button 
                onClick={() => handleMarkAttendance("outside_gps")}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 px-4 py-3 text-slate-400 hover:text-slate-200 flex items-center justify-center gap-1.5"
              >
                <AlertTriangle className="h-4 w-4 text-rose-500" /> Capture Face & GPS (Fail GPS check)
              </button>
              <button 
                onClick={() => handleMarkAttendance("face_fail")}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 px-4 py-3 text-slate-400 hover:text-slate-200 flex items-center justify-center gap-1.5"
              >
                <User className="h-4 w-4 text-rose-500" /> Capture Face & GPS (Fail Face Match check)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

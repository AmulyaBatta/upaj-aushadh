"use client";

import React, { useState } from "react";
import { t } from "@/context/LanguageContext";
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
  Heart,
  Calendar,
  Download,
  AlertCircle,
  Search
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";

interface PatientCase {
  id: number;
  name: string;
  age: number;
  gender: string;
  symptoms: string;
  diagnosis: string;
  treatment: string;
  doctor_assigned: string;
  visit_history: string;
  status: string;
  date: string;
}

const mockPatients: PatientCase[] = [
  { 
    id: 1, 
    name: "K. Appa Rao", 
    age: 54, 
    gender: "Male",
    symptoms: "High fever, joint pain (suspected Dengue)", 
    diagnosis: "Suspected Dengue Fever (Awaiting lab results)",
    treatment: "Hydration therapy, Paracetamol 500mg, monitor platelet counts.",
    doctor_assigned: "Dr. S. K. Naidu",
    visit_history: "Initial presentation today. Nil prior visits this season.",
    status: "Pending",
    date: "Today, 10:15 AM"
  },
  { 
    id: 2, 
    name: "P. Lakshmi", 
    age: 32, 
    gender: "Female",
    symptoms: "Acute diarrhea & dehydration", 
    diagnosis: "Gastroenteritis",
    treatment: "ORS Salts, IV fluids replenishment, Zinc supplementation.",
    doctor_assigned: "Dr. S. K. Naidu",
    visit_history: "History of seasonal amoebiasis. Last visit May 2026.",
    status: "In Treatment",
    date: "Today, 08:30 AM"
  },
  { 
    id: 3, 
    name: "G. Venkatesh", 
    age: 41, 
    gender: "Male",
    symptoms: "Severe respiratory congestion", 
    diagnosis: "Acute Bronchitis",
    treatment: "Amoxicillin 250mg course (5 days), steam inhalations.",
    doctor_assigned: "Dr. S. K. Naidu",
    visit_history: "Allergic asthma patient. Regulated check-ins.",
    status: "Completed",
    date: "Yesterday, 04:15 PM"
  }
];

export default function DoctorDashboard() {
  const [attendanceStatus, setAttendanceStatus] = useState<string>("Absent");
  const [attendanceTime, setAttendanceTime] = useState<string>("-");
  
  // Modal states
  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientCase | null>(null);
  const [showPatientList, setShowPatientList] = useState<boolean>(false);
  const [showDiseaseAlert, setShowDiseaseAlert] = useState<boolean>(false);
  const [showStockAlert, setShowStockAlert] = useState<boolean>(false);
  const [showStatsModal, setShowStatsModal] = useState<boolean>(false);
  const [statsModalType, setStatsModalType] = useState<string>("");
  const [isNotifOpen, setIsNotifOpen] = useState<boolean>(false);
  
  // Stats
  const [opdCount, setOpdCount] = useState<number>(14);
  const [emergencies, setEmergencies] = useState<number>(1);
  const [notificationsCount, setNotificationsCount] = useState<number>(2);

  // Search in patient list
  const [searchQuery, setSearchQuery] = useState<string>("");

  const simulateAttendance = (insideFacility: boolean) => {
    if (insideFacility) {
      setAttendanceStatus("Present");
      const now = new Date();
      setAttendanceTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      toast.success("Attendance Marked Successfully! GPS inside facility bounds.");
      setNotificationsCount(prev => Math.max(0, prev - 1));
      setIsCameraModalOpen(false);
    } else {
      toast.error("Attendance Failed! GPS outside facility boundary limits (> 100 meters).");
      setIsCameraModalOpen(false);
    }
  };

  // Simulated Report Download
  const downloadReport = (reportType: string) => {
    toast.loading(`Compiling ${reportType}...`);
    setTimeout(() => {
      toast.dismiss();
      const textContent = `=====================================================\n` +
        `PHC AMARAVATHI MEDICAL OUTPATIENT REPORT (${reportType})\n` +
        `Generated: ${new Date().toLocaleString()}\n` +
        `Medical Officer: Dr. S. K. Naidu\n` +
        `=====================================================\n\n` +
        `OPD Case Load Summary:\n` +
        `- Today's Total OPD Registrations: ${opdCount}\n` +
        `- Emergency Admissions: ${emergencies}\n` +
        `=====================================================\n`;

      const blob = new Blob([textContent], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `medical_opd_report_${Date.now()}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Report Generated & Downloaded!");
    }, 1200);
  };

  // Filtered patients list
  const filteredPatients = mockPatients.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.symptoms.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.diagnosis.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      <Toaster position="top-right" />

      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🩺</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                {t("Medical Officer Desk")}
              </h1>
              <p className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300">
                PHC Amaravathi Command center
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
                {notificationsCount > 0 && (
                  <span className="absolute right-0 top-0 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-slate-950" />
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 mt-3 w-80 rounded-xl border border-slate-800 bg-slate-950 p-4 shadow-2xl ring-1 ring-slate-800 z-50 text-left text-xs">
                  <div className="mb-2 pb-2 border-b border-slate-800 font-black text-slate-200 uppercase">Alert Notifications</div>
                  <div className="space-y-2">
                    <div className="p-2 rounded bg-slate-900 border border-slate-850">
                      <p className="font-bold text-slate-300">Biometric Attendance Checkin Required</p>
                      <p className="text-[10px] text-slate-500">10:00 AM Roster Compliance check outstanding.</p>
                    </div>
                    <div className="p-2 rounded bg-slate-900 border border-slate-850">
                      <p className="font-bold text-rose-400">Critical Epidemic Stock Shortage</p>
                      <p className="text-[10px] text-slate-500">Paracetamol levels below local threshold warning.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setNotificationsCount(0);
                      setIsNotifOpen(false);
                      toast.success("Notifications marked read");
                    }}
                    className="w-full mt-3 rounded bg-slate-900 border border-slate-800 hover:bg-slate-850 py-1.5 text-center text-[10px] uppercase font-bold text-slate-400 cursor-pointer"
                  >
                    Clear All Alerts
                  </button>
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
              <div className="h-8 w-8 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-teal-400 font-bold">
                <User className="h-4 w-4" />
              </div>
              <div className="hidden sm:block text-left text-xs">
                <p className="font-bold text-slate-300">Dr. S. K. Naidu</p>
                <p className="text-[10px] text-slate-505">Medical Officer</p>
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
              setStatsModalType("ATTENDANCE");
              setShowStatsModal(true);
              toast.success("Opening Attendance Logs...");
            }}
            className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("Today's Attendance")}</p>
            <h3 className={`text-2xl font-extrabold mt-2 ${attendanceStatus === "Present" ? "text-emerald-400" : "text-rose-500"}`}>
              {attendanceStatus}
            </h3>
            <p className="text-xs text-slate-550 mt-1">Check-in time: {attendanceTime} (Click to view)</p>
          </div>

          <div 
            onClick={() => {
              setStatsModalType("OPD");
              setShowStatsModal(true);
              toast.success("Opening OPD caseload summary...");
            }}
            className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Today's OPD</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{opdCount}</h3>
            <p className="text-xs text-slate-550 mt-1">Active outpatients registered (Click to view)</p>
          </div>

          <div 
            onClick={() => {
              setStatsModalType("EMERGENCY");
              setShowStatsModal(true);
              toast.success("Opening Emergency cases log...");
            }}
            className="rounded-2xl border border-rose-900/40 bg-rose-955/15 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-rose-400">Emergency Cases</p>
            <h3 className="text-3xl font-extrabold text-rose-500 mt-2">{emergencies}</h3>
            <p className="text-xs text-rose-455 mt-1">Ambulance dispatch incoming (Click to view)</p>
          </div>

          <div 
            onClick={() => setIsNotifOpen(true)}
            className="rounded-2xl border border-slate-800 bg-slate-955 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Notifications</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{notificationsCount}</h3>
            <p className="text-xs text-teal-400 mt-1">Unread administrative alerts (Click to view)</p>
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
                className="w-full rounded-xl bg-teal-500 hover:bg-teal-600 px-4 py-3 text-xs font-bold text-slate-955 flex items-center justify-center gap-2 transition-all shadow-md shadow-teal-500/10 cursor-pointer"
              >
                <Camera className="h-4 w-4" />{t("Mark Attendance")}</button>
            ) : (
              <div className="rounded-xl border border-emerald-950/60 bg-emerald-950/10 p-3 text-center text-xs font-bold text-emerald-400 border-dashed">
                ✓ Checked in at {attendanceTime}
              </div>
            )}
          </div>

          {/* MAIN OPD REGISTRY STATUS */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between select-none">
            <div>
              <div className="mb-6 flex items-center gap-2">
                <Heart className="h-5 w-5 text-rose-500 animate-pulse" />
                <div>
                  <h2 className="text-lg font-bold text-slate-100">Today's Patient Cases</h2>
                  <p className="text-xs text-slate-400">Outpatient caseload registrations (Click row to inspect)</p>
                </div>
              </div>

              <div className="space-y-3">
                {mockPatients.map((p) => (
                  <div 
                    key={p.id} 
                    onClick={() => {
                      setSelectedPatient(p);
                      toast.success(`Opening ${p.name}'s profile...`);
                    }}
                    className="rounded-xl border border-slate-850 bg-slate-900/30 p-3.5 flex items-center justify-between hover:border-teal-500/55 hover:bg-slate-900/60 transition-all cursor-pointer text-left"
                  >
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

            <button 
              onClick={() => setShowPatientList(true)}
              className="w-full mt-4 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 px-4 py-2.5 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
            >
              <span>Go to Patient Register</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* AI DISEASE TRENDS & MEDICINE STATUS */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between select-none">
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
                <div 
                  onClick={() => {
                    setShowDiseaseAlert(true);
                    toast.success("Opening epidemic forecasts report...");
                  }}
                  className="cursor-pointer hover:scale-[1.01] transition-all text-left"
                >
                  <p className="text-[10px] font-bold text-slate-505 uppercase tracking-wider mb-2 flex items-center gap-1.5"><TrendingUp className="h-3.5 w-3.5" /> Seasonal Disease Trend</p>
                  <div className="rounded-xl bg-slate-900/40 p-3 text-xs border border-slate-800">
                    <p className="text-rose-400 font-bold">Dengue cases up +45% in district</p>
                    <p className="text-slate-400 text-[10px] mt-0.5 font-normal">High fever cases expected to surge over next 7 days. Click to view recommended action.</p>
                  </div>
                </div>

                {/* Medicine Availability */}
                <div 
                  onClick={() => {
                    setShowStockAlert(true);
                    toast.success("Opening drug stock alerts...");
                  }}
                  className="cursor-pointer hover:scale-[1.01] transition-all text-left"
                >
                  <p className="text-[10px] font-bold text-slate-505 uppercase tracking-wider mb-2 flex items-center gap-1.5"><Package className="h-3.5 w-3.5" /> Pharmacy Stock Levels Warning</p>
                  <div className="rounded-xl bg-slate-900/40 p-3 text-xs border border-slate-800">
                    <p className="text-amber-400 font-bold">Paracetamol stocks below reorder level</p>
                    <p className="text-slate-400 text-[10px] mt-0.5 font-normal">Current stock: 800 tablets (reorder threshold: 1000). Click to view details.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="mt-8 pt-6 border-t border-slate-800">
              <h3 className="text-[10px] font-bold tracking-wider text-slate-505 uppercase mb-3">{t("Quick Shortcuts")}</h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button 
                  onClick={() => downloadReport("TODAY_OPD")}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-850 py-2.5 font-bold text-slate-300 hover:text-slate-100 transition-all cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5 text-teal-400" /> Patient Report
                </button>
                <button 
                  onClick={() => {
                    setShowDiseaseAlert(true);
                    toast.success("Opening alerts logs...");
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-850 py-2.5 font-bold text-slate-300 hover:text-slate-100 transition-all cursor-pointer"
                >
                  <Bell className="h-3.5 w-3.5 text-teal-400" /> View Alerts
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 1. PATIENT CASE PROFILE DETAILS MODAL */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setSelectedPatient(null)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-teal-400" /> Patient Profile Case File
            </h3>

            <div className="space-y-3.5 text-xs mb-6 max-h-[60vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Patient Name</p>
                  <p className="text-slate-250 font-bold mt-0.5">{selectedPatient.name}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Age / Gender</p>
                  <p className="text-slate-250 font-bold mt-0.5">{selectedPatient.age} Yrs / {selectedPatient.gender}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Registered Time</p>
                  <p className="text-slate-300 mt-0.5">{selectedPatient.date}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Treatment Status</p>
                  <span className={`inline-block rounded px-1.5 py-0.5 text-[9px] font-bold mt-0.5 ${
                    selectedPatient.status === "Completed" ? "bg-emerald-950/50 text-emerald-400" : selectedPatient.status === "In Treatment" ? "bg-teal-950/50 text-teal-400" : "bg-amber-950/50 text-amber-400"
                  }`}>
                    {selectedPatient.status}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Symptoms Reported</p>
                <p className="text-slate-300 mt-0.5 leading-relaxed bg-slate-950/40 p-2.5 rounded-xl border border-slate-800">{selectedPatient.symptoms}</p>
              </div>

              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Primary Diagnosis</p>
                <p className="text-slate-300 mt-0.5 leading-relaxed bg-slate-950/40 p-2.5 rounded-xl border border-slate-800">{selectedPatient.diagnosis}</p>
              </div>

              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Prescribed Treatment & Medicines</p>
                <p className="text-slate-300 mt-0.5 leading-relaxed bg-slate-950/40 p-2.5 rounded-xl border border-slate-800 font-semibold text-teal-400">{selectedPatient.treatment}</p>
              </div>

              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Assigned Doctor</p>
                <p className="text-slate-300 mt-0.5">{selectedPatient.doctor_assigned}</p>
              </div>

              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Visit History Remarks</p>
                <p className="text-slate-400 mt-0.5 leading-relaxed">{selectedPatient.visit_history}</p>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-slate-850 pt-4 gap-2">
              <button 
                onClick={() => {
                  toast.success(`Action Complete: Updated status for ${selectedPatient.name}`);
                  setSelectedPatient(null);
                }}
                className="rounded-lg bg-teal-500 hover:bg-teal-600 text-slate-950 px-4 py-2 text-xs font-bold transition-all cursor-pointer"
              >
                Sign & Complete Case
              </button>
              <button 
                onClick={() => setSelectedPatient(null)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. PATIENT REGISTER LIST MODAL */}
      {showPatientList && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowPatientList(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Heart className="h-5 w-5 text-rose-500" /> Patient Registry Ledger
            </h3>

            {/* Search Box */}
            <div className="mb-4 relative text-xs">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search patient registry by name, symptoms, or diagnoses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 pl-10 pr-4 py-2 text-slate-200 focus:outline-none"
              />
            </div>

            <div className="overflow-x-auto max-h-72 mb-6">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase font-bold">
                    <th className="py-2.5 px-3">Patient Name</th>
                    <th className="py-2.5 px-3">Symptoms</th>
                    <th className="py-2.5 px-3">Diagnosis</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {filteredPatients.map(p => (
                    <tr 
                      key={p.id} 
                      onClick={() => {
                        setSelectedPatient(p);
                        setShowPatientList(false);
                      }}
                      className="hover:bg-slate-950/40 transition-all cursor-pointer"
                    >
                      <td className="py-3 px-3 font-bold text-slate-250">{p.name} ({p.age} Yrs)</td>
                      <td className="py-3 px-3 text-slate-400">{p.symptoms}</td>
                      <td className="py-3 px-3 text-slate-400">{p.diagnosis}</td>
                      <td className="py-3 px-3">
                        <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                          p.status === "Completed" ? "bg-emerald-950/50 text-emerald-400" : p.status === "In Treatment" ? "bg-teal-950/50 text-teal-400" : "bg-amber-950/50 text-amber-400"
                        }`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end border-t border-slate-850 pt-4 gap-2 text-xs">
              <button 
                onClick={() => downloadReport("PATIENT_LEDGER")}
                className="rounded-lg bg-teal-500 hover:bg-teal-655 text-slate-950 px-4 py-2 font-bold transition-all cursor-pointer flex items-center gap-1"
              >
                <Download className="h-4.5 w-4.5" /> Download Full Roster
              </button>
              <button 
                onClick={() => setShowPatientList(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                Close Register
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. SEASONAL OUTBREAK ANALYSIS MODAL */}
      {showDiseaseAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-955/85 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowDiseaseAlert(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-rose-455 mb-4 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-rose-500 animate-bounce" /> Seasonal Epidemic Alerts
            </h3>

            <div className="space-y-4 text-xs mb-6">
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Predicted Disease Spike</p>
                <p className="text-rose-400 font-extrabold text-sm mt-0.5">Dengue Outbreak Risk (+45% Surge)</p>
              </div>

              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">Outbreak Evidence & Vectors</p>
                <p className="text-slate-350 mt-1 leading-normal">
                  Heavy regional rainfalls and logging water logs have increased vector mosquito density levels in Guntur district by 2.5x. Secondary transmission models predict peak cases caseload within 10 days.
                </p>
              </div>

              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">Required Action Plan</p>
                <p className="text-slate-300 leading-normal">
                  1. Pre-emptively request bulk replenishment stocks of ORS salts and antipyretics.<br/>
                  2. Ensure local community awareness sheets for mosquito control are distributed.<br/>
                  3. Escalate high fever outpatients presenting joint pain directly to NS1 diagnostics.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-slate-850 pt-4 gap-2">
              <button 
                onClick={() => {
                  toast.success("Epidemic action checklist logged.");
                  setShowDiseaseAlert(false);
                }}
                className="rounded-lg bg-teal-500 hover:bg-teal-655 text-slate-950 px-4 py-2 font-bold transition-all cursor-pointer"
              >
                Acknowledge Alert
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. PHARMACY STOCK LEVEL ALERT DETAIL MODAL */}
      {showStockAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-955/85 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowStockAlert(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-amber-455 mb-4 flex items-center gap-2">
              <Package className="h-5 w-5 text-amber-400 animate-pulse" /> Medicine Stock Shortage Warning
            </h3>

            <div className="space-y-4 text-xs mb-6">
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Deficient Drug Item</p>
                <p className="text-amber-400 font-extrabold text-sm mt-0.5">Paracetamol 500mg Tablets</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">Current Stock Available</p>
                  <p className="text-rose-400 font-bold mt-0.5">800 Tablets</p>
                </div>
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">Reorder Threshold</p>
                  <p className="text-slate-300 font-semibold mt-0.5">1000 Tablets</p>
                </div>
              </div>

              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">AI Advisory Mitigation Order</p>
                <p className="text-slate-350 mt-1 leading-normal font-semibold text-teal-400">
                  Recommended order of 500 units from Guntur Central Medical Distributors advised immediately. Expected stock exhaustion date if untreated: 6 days.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-slate-850 pt-4 gap-2">
              <button 
                onClick={() => {
                  toast.success("Stock requisition warning escalated to chief pharmacist S. Anusha.");
                  setShowStockAlert(false);
                }}
                className="rounded-lg bg-teal-500 hover:bg-teal-655 text-slate-950 px-4 py-2 font-bold transition-all cursor-pointer"
              >
                Forward to Pharmacist
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. STATS DETAIL MODAL */}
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
              <Activity className="h-5 w-5 text-teal-400" /> Stats Analytics Detail
            </h3>

            {statsModalType === "ATTENDANCE" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-300 leading-normal">
                  Biometric attendance logs capture checks to ensure Doctor presence on-desk.
                </p>
                <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-2">
                  <p className="text-slate-400"><b>Roster Status:</b> {attendanceStatus}</p>
                  <p className="text-slate-400"><b>Check-in Coordinate:</b> 16.5735° N, 80.3582° E</p>
                  <p className="text-slate-400"><b>Geofencing Match:</b> Verified (Inside geofence boundary)</p>
                  <p className="text-slate-400"><b>Shift Schedule:</b> General Day (09:00 AM - 04:00 PM)</p>
                </div>
              </div>
            )}

            {statsModalType === "OPD" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-300 leading-normal">
                  OPD registers outpatients registered during today's general clinic session.
                </p>
                <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-2">
                  <p className="text-slate-400"><b>Active outpatients today:</b> {opdCount}</p>
                  <p className="text-slate-400"><b>Average waiting time:</b> 14 mins</p>
                  <p className="text-slate-400"><b>Male / Female ratio:</b> 6m / 8f</p>
                  <p className="text-slate-400"><b>Peak hour surge:</b> 10:00 AM - 11:30 AM</p>
                </div>
              </div>
            )}

            {statsModalType === "EMERGENCY" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-300 leading-normal">
                  Real-time GPS dispatch locator for ambulance emergency incoming runs.
                </p>
                <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-2">
                  <p className="text-slate-400"><b>Active ambulance dispatches:</b> {emergencies}</p>
                  <p className="text-slate-400"><b>Ambulance Registration ID:</b> AP-07-EM-108</p>
                  <p className="text-slate-400"><b>Pickup Area:</b> Guntur Highway (10.5 km away)</p>
                  <p className="text-slate-400"><b>Estimated Time of Arrival:</b> 12 mins</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end border-t border-slate-850 pt-4 mt-6 gap-2">
              <button 
                onClick={() => setShowStatsModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                Close Stats
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CAMERA SCAN SIMULATOR MODAL */}
      {isCameraModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl ring-1 ring-slate-800 animate-in zoom-in-95 duration-200 text-left">
            {/* Close */}
            <button 
              onClick={() => setIsCameraModalOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-sm font-bold text-teal-400 uppercase mb-4 flex items-center gap-2">
              <Camera className="h-4 w-4" /> Face Verification Scanner
            </h3>

            {/* Viewfinder Simulator */}
            <div className="relative h-60 rounded-xl bg-slate-950 overflow-hidden flex items-center justify-center border border-slate-800 mb-6 shadow-inner">
              <div className="absolute inset-0 bg-gradient-to-t from-teal-500/10 to-transparent animate-pulse" />
              
              {/* Scan Reticle */}
              <div className="absolute h-40 w-40 rounded-3xl border-2 border-teal-500 border-dashed animate-spin duration-[15s] opacity-60" />
              <div className="absolute h-36 w-36 rounded-2xl border border-teal-500/30 flex items-center justify-center">
                <User className="h-16 w-16 text-slate-600" />
              </div>

              <span className="absolute bottom-3 text-[10px] text-slate-500 uppercase tracking-widest font-mono">Camera Viewfinder Active</span>
            </div>

            <div className="space-y-2 text-xs">
              <button 
                onClick={() => simulateAttendance(true)}
                className="w-full rounded-xl bg-teal-500 hover:bg-teal-600 px-4 py-3 font-bold text-slate-955 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MapPin className="h-4 w-4" /> Capture Face & Verify inside Facility
              </button>
              <button 
                onClick={() => simulateAttendance(false)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-850 px-4 py-3 font-bold text-slate-400 hover:text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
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

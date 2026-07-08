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
  Bed,
  Download,
  AlertOctagon,
  Search,
  Check,
  RotateCcw,
  Loader2
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";

interface WardOccupancy {
  name: string;
  occupied: number;
  total: number;
}

interface NotificationItem {
  id: number;
  title: string;
  msg: string;
  time: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  read: boolean;
}

const initialWards: WardOccupancy[] = [
  { name: "Male General Ward", occupied: 8, total: 10 },
  { name: "Female General Ward", occupied: 6, total: 8 },
  { name: "Emergency Trauma Unit", occupied: 3, total: 4 },
  { name: "ICU (Critical Care)", occupied: 2, total: 5 },
  { name: "Maternity & Neonatal", occupied: 4, total: 6 },
  { name: "Pediatric Ward", occupied: 3, total: 6 }
];

const initialNotifications: NotificationItem[] = [
  { id: 1, title: "Shift check-in outstanding", msg: "Biometric face verification schedule checks pending.", time: "10 mins ago", priority: "HIGH", read: false },
  { id: 2, title: "Platelet depletion warning", msg: "CHC Tenali lab reports dengue critical shortages.", time: "1 hour ago", priority: "HIGH", read: false },
  { id: 3, title: "Scheduled Ward Clean Audit", msg: "Standard cleanliness verification checks scheduled at 4 PM.", time: "3 hours ago", priority: "LOW", read: true }
];

export default function NurseDashboard() {
  // Attendance verification states
  const [attendanceStatus, setAttendanceStatus] = useState<string>("Absent");
  const [attendanceTime, setAttendanceTime] = useState<string>("-");
  const [attendanceCount, setAttendanceCount] = useState<number>(0);

  // Bed status state (dynamic)
  const [generalBeds, setGeneralBeds] = useState<number>(10);
  const [emergencyBeds, setEmergencyBeds] = useState<number>(4);
  const [maternityBeds, setMaternityBeds] = useState<number>(6);
  const [occupiedBedsCount, setOccupiedBedsCount] = useState<number>(12);
  const [reservedBedsCount, setReservedBedsCount] = useState<number>(3);
  const [maintenanceBedsCount, setMaintenanceBedsCount] = useState<number>(1);
  const [expectedDischargesCount, setExpectedDischargesCount] = useState<number>(2);

  // Patient entry input states
  const [adultCount, setAdultCount] = useState<number>(5);
  const [childrenCount, setChildrenCount] = useState<number>(2);
  const [emergencyCount, setEmergencyCount] = useState<number>(1);

  // Notifications state
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [notifSearch, setNotifSearch] = useState<string>("");
  const [notifPriorityFilter, setNotifPriorityFilter] = useState<string>("ALL");

  // Editable Ward Guidelines states
  const [guidelinesText, setGuidelinesText] = useState<string>(
    "1. Emergency Triage priority: Patients showing cardiac, severe respiratory distress or trauma signs must be admitted into Emergency Beds instantly.\n" +
    "2. Maternity checks: Maternity beds are reserved exclusively for maternal and post-natal care.\n" +
    "3. Capacity checks: If CHC Tenali capacity drops below 10%, immediately escalate to Superintendent Dr. Koteswara Rao to authorize transfer vouchers."
  );
  const [originalGuidelines] = useState<string>(
    "1. Emergency Triage priority: Patients showing cardiac, severe respiratory distress or trauma signs must be admitted into Emergency Beds instantly.\n" +
    "2. Maternity checks: Maternity beds are reserved exclusively for maternal and post-natal care.\n" +
    "3. Capacity checks: If CHC Tenali capacity drops below 10%, immediately escalate to Superintendent Dr. Koteswara Rao to authorize transfer vouchers."
  );
  const [guidelinesHistory, setGuidelinesHistory] = useState<string[]>([
    "Initial Revision (05 July 2026)",
    "Roster compliance updates (07 July 2026)"
  ]);

  // Loading States
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [loadingMsg, setLoadingMsg] = useState<string>("");

  // Modals state
  const [showStatsModal, setShowStatsModal] = useState<boolean>(false);
  const [statsType, setStatsType] = useState<string>("");
  const [showGuidelinesModal, setShowGuidelinesModal] = useState<boolean>(false);
  const [isNotifOpen, setIsNotifOpen] = useState<boolean>(false);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);

  // Total beds calculations
  const totalBeds = generalBeds + emergencyBeds + maternityBeds;
  const totalBedsAvailable = Math.max(0, totalBeds - occupiedBedsCount);

  // Attendance marking with duplicate verification checks
  const handleAttendanceCheckIn = (insideFacility: boolean) => {
    if (attendanceStatus === "Present") {
      toast.error("Duplicate Attendance Blocked! Shift attendance already recorded today.");
      setIsCameraModalOpen(false);
      return;
    }

    setActionLoading(true);
    setLoadingMsg("Verifying Facial Biometrics & Geofence Coordinates...");
    setTimeout(() => {
      setActionLoading(false);
      if (insideFacility) {
        setAttendanceStatus("Present");
        const now = new Date();
        setAttendanceTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        toast.success("Attendance marked successfully! GPS geofence matching check complete.");
        setNotifications(prev => prev.filter(n => n.id !== 1));
      } else {
        toast.error("Geofence Verification Failed! Device outside facility bounds.");
      }
      setIsCameraModalOpen(false);
    }, 1200);
  };

  // Bed Availability Form Submission
  const handleSaveBeds = (e: React.FormEvent) => {
    e.preventDefault();
    if (generalBeds < 0 || emergencyBeds < 0 || maternityBeds < 0) {
      toast.error("Values cannot be negative.");
      return;
    }

    setActionLoading(true);
    setLoadingMsg("Saving Bed Allocation parameters...");
    setTimeout(() => {
      setActionLoading(false);
      const totalCapacity = generalBeds + emergencyBeds + maternityBeds;
      if (occupiedBedsCount > totalCapacity) {
        setOccupiedBedsCount(totalCapacity);
      }
      toast.success("Bed availability updated successfully!");
    }, 1000);
  };

  // Patient Footfall Form Submission
  const handleSaveFootfall = (e: React.FormEvent) => {
    e.preventDefault();
    if (adultCount < 0 || childrenCount < 0 || emergencyCount < 0) {
      toast.error("Counts cannot be negative.");
      return;
    }

    setActionLoading(true);
    setLoadingMsg("Saving Outpatient Demographics Log...");
    setTimeout(() => {
      setActionLoading(false);
      const totalRegistered = adultCount + childrenCount + emergencyCount;
      toast.success(`Patient registry updated! ${totalRegistered} cases cataloged.`);
      
      // Update occupied beds if emergency admissions added
      if (emergencyCount > 0) {
        setOccupiedBedsCount(prev => Math.min(totalBeds, prev + emergencyCount));
      }

      // Reset Form fields
      setAdultCount(0);
      setChildrenCount(0);
      setEmergencyCount(0);
    }, 1000);
  };

  // Edit Ward Guidelines
  const handleSaveGuidelines = (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setLoadingMsg("Updating Wards Guidelines...");
    setTimeout(() => {
      setActionLoading(false);
      const now = new Date();
      const timestamp = now.toLocaleString();
      setGuidelinesHistory([`Edited on ${timestamp}`, ...guidelinesHistory]);
      setShowGuidelinesModal(false);
      toast.success("Ward guidelines updated successfully!");
    }, 800);
  };

  const handleResetGuidelines = () => {
    setGuidelinesText(originalGuidelines);
    toast.success("Guidelines reset to default version.");
  };

  // Capacity Report compilation & download
  const downloadBedsReport = () => {
    setActionLoading(true);
    setLoadingMsg("Generating Capacity Report PDF...");
    setTimeout(() => {
      setActionLoading(false);
      const timestamp = new Date().toLocaleString();
      const textContent = `=====================================================\n` +
        `CHC TENALI CAPACITY UTILIZATION REPORT\n` +
        `Generated: ${timestamp}\n` +
        `Duty Nurse: P. Sridevi (ID: NS-245)\n` +
        `=====================================================\n\n` +
        `Summary Metrics:\n` +
        `- General Beds Capacity: ${generalBeds}\n` +
        `- Emergency Beds Capacity: ${emergencyBeds}\n` +
        `- Maternity Beds Capacity: ${maternityBeds}\n` +
        `- Total Ward Capacity: ${totalBeds} Beds\n` +
        `- Wards Occupied: ${occupiedBedsCount} Beds\n` +
        `- Available Wards Slots: ${totalBedsAvailable} Beds\n` +
        `- Wards Occupancy Rate: ${Math.round((occupiedBedsCount / totalBeds) * 100)}%\n\n` +
        `Clinical Outpatients Entries:\n` +
        `- Expected Wards Discharges today: ${expectedDischargesCount}\n` +
        `- Reserved Beds: ${reservedBedsCount}\n` +
        `- Wards Maintenance Queue: ${maintenanceBedsCount}\n` +
        `=====================================================\n`;

      const blob = new Blob([textContent], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `chc_tenali_capacity_report_${Date.now()}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Capacity report generated successfully!");
    }, 1200);
  };

  // Notifications filtering & search logic
  const filteredNotifications = notifications.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(notifSearch.toLowerCase()) || 
                          n.msg.toLowerCase().includes(notifSearch.toLowerCase());
    const matchesPriority = notifPriorityFilter === "ALL" || n.priority === notifPriorityFilter;
    return matchesSearch && matchesPriority;
  });

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      <Toaster position="top-right" />

      {/* LOADING SPINNER */}
      {actionLoading && (
        <div className="fixed inset-0 z-55 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm">
          <Loader2 className="h-10 w-10 text-teal-400 animate-spin mb-4" />
          <p className="text-sm font-bold text-slate-300 uppercase tracking-widest">{loadingMsg}</p>
        </div>
      )}

      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-left">
            <span className="text-2xl">🩺</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                Nursing Station Desk
              </h1>
              <p className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-350">
                CHC Tenali Duty Nurse Command
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setIsNotifOpen(true)}
                className="relative rounded-full border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:text-slate-100 focus:outline-none transition-colors cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {notifications.some(n => !n.read) && (
                  <span className="absolute right-0 top-0 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-slate-950 animate-pulse" />
                )}
              </button>
            </div>

            {/* Profile */}
            <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
              <div className="h-8 w-8 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-teal-400 font-bold uppercase text-xs">
                PS
              </div>
              <div className="hidden sm:block text-left text-xs">
                <p className="font-bold text-slate-300">P. Sridevi</p>
                <p className="text-[10px] text-slate-550">Duty Nurse</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* SUMMARY CARDS (CLICKABLE) */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8 select-none">
          <div 
            onClick={() => {
              setStatsType("ATTENDANCE");
              setShowStatsModal(true);
              toast.success("Opening attendance register...");
            }}
            className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("Today's Attendance")}</p>
            <h3 className={`text-2xl font-extrabold mt-2 ${attendanceStatus === "Present" ? "text-emerald-400" : "text-rose-500"}`}>
              {attendanceStatus}
            </h3>
            <p className="text-xs text-slate-550 mt-1">Check-in time: {attendanceTime} (Click to inspect)</p>
          </div>

          <div 
            onClick={() => {
              setStatsType("OCCUPIED_BEDS");
              setShowStatsModal(true);
              toast.success("Opening wards occupancy breakdown...");
            }}
            className="rounded-2xl border border-rose-900/40 bg-rose-955/15 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-rose-400">{t("Occupied Beds")}</p>
            <h3 className="text-3xl font-extrabold text-rose-500 mt-2">{occupiedBedsCount}</h3>
            <p className="text-xs text-rose-455 mt-1">Wards beds currently filled (Click to inspect)</p>
          </div>

          <div 
            onClick={() => {
              setStatsType("AVAILABLE_BEDS");
              setShowStatsModal(true);
              toast.success("Opening bed availability status...");
            }}
            className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Available Beds</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{totalBedsAvailable}</h3>
            <p className="text-xs text-slate-550 mt-1">{t("Empty patient slots ready (Click to inspect)")}</p>
          </div>

          <div 
            onClick={() => setIsNotifOpen(true)}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-550">Notifications</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">
              {notifications.filter(n => !n.read).length}
            </h3>
            <p className="text-xs text-teal-400 mt-1">Pending shift alerts (Click to view)</p>
          </div>
        </section>

        {/* CONTAINER GRID */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* BED AVAILABILITY FORM */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            <form onSubmit={handleSaveBeds} className="h-full flex flex-col justify-between">
              <div>
                <div className="mb-4 flex items-center gap-2">
                  <Bed className="h-5 w-5 text-teal-400" />
                  <h2 className="text-lg font-bold text-slate-100">{t("Bed Availability Form")}</h2>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed mb-6 text-left">
                  Update active beds capacity levels across CHC wards.
                </p>

                <div className="space-y-4 text-xs text-left">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1.5">General Beds</label>
                    <input 
                      type="number" 
                      value={generalBeds} 
                      onChange={(e) => setGeneralBeds(parseInt(e.target.value) || 0)}
                      required
                      min={0}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-455 font-bold mb-1.5">Emergency Beds</label>
                    <input 
                      type="number" 
                      value={emergencyBeds} 
                      onChange={(e) => setEmergencyBeds(parseInt(e.target.value) || 0)}
                      required
                      min={0}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-455 font-bold mb-1.5">Maternity Beds</label>
                    <input 
                      type="number" 
                      value={maternityBeds} 
                      onChange={(e) => setMaternityBeds(parseInt(e.target.value) || 0)}
                      required
                      min={0}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-455 font-bold mb-1.5">Occupied Wards Beds</label>
                    <input 
                      type="number" 
                      value={occupiedBedsCount} 
                      onChange={(e) => setOccupiedBedsCount(parseInt(e.target.value) || 0)}
                      required
                      min={0}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full mt-6 rounded-xl bg-teal-500 hover:bg-teal-650 px-4 py-3 text-xs font-bold text-slate-955 flex items-center justify-center gap-1.5 transition-all shadow-md shadow-teal-500/10 cursor-pointer"
              >
                <Save className="h-4 w-4" /> Save Wards Beds Status
              </button>
            </form>
          </div>

          {/* PATIENT FOOTFALL FORM */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            <form onSubmit={handleSaveFootfall} className="h-full flex flex-col justify-between">
              <div>
                <div className="mb-4 flex items-center gap-2">
                  <Heart className="h-5 w-5 text-rose-500 animate-pulse" />
                  <h2 className="text-lg font-bold text-slate-100">{t("Patient Footfall Form")}</h2>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed mb-6 text-left">
                  Add patient entry registers from nursing diagnostics checkups.
                </p>

                <div className="space-y-4 text-xs text-left">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1.5">Adult Cases</label>
                    <input 
                      type="number" 
                      value={adultCount} 
                      onChange={(e) => setAdultCount(parseInt(e.target.value) || 0)}
                      required
                      min={0}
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
                      min={0}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-455 font-bold mb-1.5">{t("Emergency Admissions")}</label>
                    <input 
                      type="number" 
                      value={emergencyCount} 
                      onChange={(e) => setEmergencyCount(parseInt(e.target.value) || 0)}
                      required
                      min={0}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-6">
                <button 
                  type="button"
                  onClick={() => {
                    setAdultCount(0);
                    setChildrenCount(0);
                    setEmergencyCount(0);
                    toast.success("Form fields reset successfully.");
                  }}
                  className="rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 px-4 py-3 text-xs font-bold text-slate-300 cursor-pointer"
                >
                  Reset
                </button>
                <button 
                  type="submit"
                  className="rounded-xl bg-teal-500 hover:bg-teal-650 px-4 py-3 text-xs font-bold text-slate-955 flex items-center justify-center gap-1.5 transition-all shadow-md shadow-teal-500/10 cursor-pointer"
                >
                  <Save className="h-4 w-4" />{t("Save Patient Entry")}</button>
              </div>
            </form>
          </div>

          {/* ATTENDANCE MARK CARD & QUICK ACTIONS */}
          <div className="rounded-2xl border border-slate-800 bg-slate-955 p-6 flex flex-col justify-between select-none">
            {/* Attendance Checkin */}
            <div 
              onClick={() => {
                setStatsType("ATTENDANCE");
                setShowStatsModal(true);
                toast.success("Opening attendance logs...");
              }}
              className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 cursor-pointer hover:border-slate-700 text-left"
            >
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="h-4.5 w-4.5 text-teal-400" />
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">{t("Attendance Verification")}</h3>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
                Biometric face scanning and GPS checks inside boundary parameters.
              </p>
              
              {attendanceStatus === "Absent" ? (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsCameraModalOpen(true);
                  }}
                  className="w-full rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 py-3 text-xs font-bold text-teal-400 hover:text-teal-350 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" />{t("Mark Shift Attendance")}</button>
              ) : (
                <div className="rounded-xl border border-emerald-950/60 bg-emerald-950/10 p-3 text-center text-xs font-bold text-emerald-400 border-dashed">
                  ✓ Present check-in at {attendanceTime}
                </div>
              )}
            </div>

            {/* Quick Actions Panel */}
            <div className="pt-6 border-t border-slate-800 text-left">
              <h3 className="text-xs font-bold tracking-wider text-slate-550 uppercase mb-3">{t("Quick Shortcuts")}</h3>
              <div className="grid gap-2 text-xs">
                <button 
                  onClick={() => setIsCameraModalOpen(true)}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-teal-400" />{t("Mark Shift Attendance")}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => {
                    setShowGuidelinesModal(true);
                    toast.success("Opening editable ward guidelines...");
                  }}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2"><Layers className="h-4 w-4 text-teal-400" /> Update Wards Guidelines</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button 
                  onClick={downloadBedsReport}
                  className="flex items-center justify-between rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 px-4 py-3 font-bold text-slate-955 hover:opacity-95 transition-all cursor-pointer shadow-md"
                >
                  <span className="flex items-center gap-2"><FileText className="h-4 w-4" /> Generate Capacity Report</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 1. STATS DETAIL MODAL */}
      {showStatsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowStatsModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-teal-400" /> Wards Registry Detail
            </h3>

            {statsType === "ATTENDANCE" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-350">Detailed shift schedule & verification status:</p>
                <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-2">
                  <p className="text-slate-400"><b>Staff Member:</b> P. Sridevi (Duty Nurse)</p>
                  <p className="text-slate-400"><b>Roster Status:</b> {attendanceStatus}</p>
                  <p className="text-slate-400"><b>Check-in Time:</b> {attendanceTime}</p>
                  <p className="text-slate-400"><b>Check-out Schedule:</b> 04:00 PM</p>
                  <p className="text-slate-400"><b>GPS geofence match:</b> Inside CHC Tenali bounds (100m geofence)</p>
                  <p className="text-slate-400"><b>Biometric face scan:</b> Completed match (98.4%)</p>
                  <p className="text-slate-400"><b>Roster attendance %:</b> 96.8% (This month)</p>
                  <p className="text-slate-400"><b>Device Authenticated:</b> Android Tablet Terminal-04</p>
                </div>
              </div>
            )}

            {statsType === "OCCUPIED_BEDS" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-350">Breakdown of general and emergency wards occupied beds.</p>
                <div className="rounded-xl bg-slate-955 p-4 border border-slate-800 space-y-2">
                  <p className="text-teal-400 font-extrabold flex justify-between"><span>Bed Utilization Rate:</span> <span>{Math.round((occupiedBedsCount / totalBeds) * 100)}%</span></p>
                  <hr className="border-slate-800 my-1" />
                  <p className="text-slate-400 flex justify-between"><span>Male General Ward:</span> <span>8 / 10 beds</span></p>
                  <p className="text-slate-400 flex justify-between"><span>Female General Ward:</span> <span>6 / 8 beds</span></p>
                  <p className="text-slate-400 flex justify-between"><span>Emergency Trauma Unit:</span> <span>3 / 4 beds</span></p>
                  <p className="text-slate-400 flex justify-between"><span>ICU (Critical Care):</span> <span>2 / 5 beds</span></p>
                  <p className="text-slate-400 flex justify-between"><span>Maternity & Neonatal Wards:</span> <span>4 / 6 beds</span></p>
                  <p className="text-slate-400 flex justify-between"><span>Pediatric Wards:</span> <span>3 / 6 beds</span></p>
                  <hr className="border-slate-800 my-1" />
                  <p className="text-slate-500 font-normal">Utilization trend: High occupancy warning in emergency trauma wards.</p>
                </div>
              </div>
            )}

            {statsType === "AVAILABLE_BEDS" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-350">Vacant slots ready for immediate patient admissions.</p>
                <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-2">
                  <p className="text-teal-400 font-extrabold flex justify-between"><span>Total Empty Beds:</span> <span>{totalBedsAvailable} Beds</span></p>
                  <hr className="border-slate-800 my-1" />
                  <p className="text-slate-400 flex justify-between"><span>Beds under maintenance:</span> <span>{maintenanceBedsCount} Beds</span></p>
                  <p className="text-slate-400 flex justify-between"><span>Reserved beds (deficit transfer):</span> <span>{reservedBedsCount} Beds</span></p>
                  <p className="text-slate-400 flex justify-between"><span>Expected discharges today:</span> <span>{expectedDischargesCount} Patients</span></p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end border-t border-slate-850 pt-4 mt-6">
              <button 
                onClick={() => setShowStatsModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-355 hover:bg-slate-705 transition-all cursor-pointer"
              >
                Close details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. ADMISSION EDITABLE GUIDELINES MODAL */}
      {showGuidelinesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowGuidelinesModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <form onSubmit={handleSaveGuidelines}>
              <h3 className="text-lg font-black text-teal-450 mb-4 flex items-center gap-2">
                <AlertOctagon className="h-5 w-5 text-teal-400 animate-pulse" /> Update Wards Guidelines
              </h3>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Edit Guidelines Text</label>
                  <textarea 
                    value={guidelinesText}
                    onChange={(e) => setGuidelinesText(e.target.value)}
                    required
                    rows={6}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none resize-none font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Previous Revisions</p>
                    <div className="max-h-20 overflow-y-auto space-y-1 mt-1 pr-1 font-semibold text-slate-450 text-[10px]">
                      {guidelinesHistory.map((h, i) => (
                        <p key={i}>- {h}</p>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-end justify-end gap-2">
                    <button 
                      type="button"
                      onClick={handleResetGuidelines}
                      className="rounded bg-slate-800 border border-slate-850 hover:bg-slate-750 px-3 py-2 text-[10px] font-bold text-slate-350 cursor-pointer"
                    >
                      Reset Default
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end border-t border-slate-850 pt-4 mt-6 gap-2">
                <button 
                  type="button"
                  onClick={() => setShowGuidelinesModal(false)}
                  className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="rounded-lg bg-teal-500 hover:bg-teal-600 text-slate-950 px-4 py-2 text-xs font-bold transition-all cursor-pointer"
                >
                  Save Wards guidelines
                </button>
              </div>
            </form>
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
                onClick={() => handleAttendanceCheckIn(true)}
                className="w-full rounded-xl bg-teal-500 hover:bg-teal-650 px-4 py-3 font-bold text-slate-955 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MapPin className="h-4 w-4" /> Capture Face & Verify inside Facility
              </button>
              <button 
                onClick={() => handleAttendanceCheckIn(false)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-850 px-4 py-3 font-bold text-slate-400 hover:text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <AlertTriangle className="h-4 w-4 text-rose-500" /> Capture Face & Verify outside Facility
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NOTIFICATION CENTER MODAL */}
      {isNotifOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-955/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setIsNotifOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Bell className="h-5 w-5 text-teal-400" /> Notification Center
            </h3>

            {/* Filters & Search */}
            <div className="grid grid-cols-3 gap-2 mb-4 text-xs">
              <div className="col-span-2 relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
                <input 
                  type="text" 
                  placeholder="Search alerts..." 
                  value={notifSearch}
                  onChange={(e) => setNotifSearch(e.target.value)}
                  className="w-full rounded-lg border border-slate-805 bg-slate-950 pl-8 pr-3 py-2 text-slate-200 focus:outline-none"
                />
              </div>
              <select
                value={notifPriorityFilter}
                onChange={(e) => setNotifPriorityFilter(e.target.value)}
                className="rounded-lg border border-slate-805 bg-slate-950 px-2 py-2 text-slate-350 focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Priorities</option>
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
            </div>

            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1 text-xs mb-6">
              {filteredNotifications.map(n => (
                <div key={n.id} className={`p-3 rounded-xl border flex justify-between items-start ${
                  n.read ? "bg-slate-950/20 border-slate-850 opacity-60" : "bg-slate-950/70 border-slate-800 hover:border-slate-705 transition-all"
                }`}>
                  <div className="space-y-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-205">{n.title}</span>
                      <span className={`text-[8px] px-1.5 py-0.5 rounded font-black ${
                        n.priority === "HIGH" ? "bg-rose-950/40 text-rose-455 border border-rose-800" : n.priority === "MEDIUM" ? "bg-amber-955/40 text-amber-455" : "bg-slate-900 text-slate-500"
                      }`}>{n.priority}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-normal leading-relaxed">{n.msg}</p>
                    <span className="text-[9px] text-slate-500 block font-normal">{n.time}</span>
                  </div>

                  <div className="flex gap-1">
                    {!n.read && (
                      <button 
                        onClick={() => {
                          setNotifications(notifications.map(item => item.id === n.id ? { ...item, read: true } : item));
                          toast.success("Notification marked read");
                        }}
                        className="p-1 rounded bg-teal-500/20 hover:bg-teal-500/30 text-teal-400 cursor-pointer"
                        title="Mark as Read"
                      >
                        <Check className="h-3 w-3" />
                      </button>
                    )}
                    <button 
                      onClick={() => {
                        setNotifications(notifications.filter(item => item.id !== n.id));
                        toast.success("Notification removed");
                      }}
                      className="p-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 cursor-pointer"
                      title="Archive Alert"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
              {filteredNotifications.length === 0 && (
                <p className="text-slate-500 text-center py-6">No matching alerts found in registry queue.</p>
              )}
            </div>

            <div className="flex justify-between border-t border-slate-850 pt-4 text-xs font-bold">
              <button 
                onClick={() => {
                  setNotifications(notifications.map(n => ({ ...n, read: true })));
                  toast.success("All alerts marked read.");
                }}
                className="rounded bg-slate-900 border border-slate-800 hover:bg-slate-850 px-3 py-2 text-slate-350 cursor-pointer"
              >
                Mark All Read
              </button>
              <button 
                onClick={() => setShowStatsModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-slate-355 hover:bg-slate-705 transition-all cursor-pointer"
              >
                Close Center
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

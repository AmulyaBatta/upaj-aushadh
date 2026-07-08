"use client";

import React, { useState } from "react";
import { t } from "@/context/LanguageContext";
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
  Beaker,
  X,
  Download,
  Plus,
  Trash2,
  Edit,
  Search,
  Check,
  RotateCcw,
  Loader2,
  FileCheck,
  TrendingUp,
  ChevronRight
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";

interface TestItem {
  id: number;
  test_name: string;
  is_available: boolean;
  kits_remaining: number;
  equipment_status: string; // 'Working', 'Maintenance', 'Faulty'
  reagent_expiry: string;
  typical_duration: string;
  unit_cost: string;
  normal_range: string;
  equipment_name: string;
  reagent_details: string;
  daily_usage: number;
  weekly_usage: number;
  supplier: string;
  last_restock: string;
  next_reorder: string;
  maintenance_history: string;
  ai_demand_prediction: string;
  description: string;
}

interface PendingReport {
  id: number;
  patient_name: string;
  test_name: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  sample_received: string;
  assigned_tech: string;
  expected_completion: string;
  status: "Pending" | "Completed";
}

const initialTests: TestItem[] = [
  { 
    id: 1, 
    test_name: "Complete Blood Count (CBC)", 
    is_available: true, 
    kits_remaining: 150, 
    equipment_status: "Working", 
    reagent_expiry: "2027-10-15", 
    typical_duration: "15 mins", 
    unit_cost: "₹120",
    normal_range: "Hb: 12-16 g/dL, WBC: 4000-11000/mcL",
    equipment_name: "Sysmex XN-1000 Haematology Analyser",
    reagent_details: "Cellpack DCL (Sysmex), Lyse III Diluent",
    daily_usage: 45,
    weekly_usage: 280,
    supplier: "Sysmex Healthcare India Pvt Ltd",
    last_restock: "2026-06-12",
    next_reorder: "2026-07-25",
    maintenance_history: "Quarterly calibration completed on 15 May 2026",
    ai_demand_prediction: "Increase expected by +12% next week due to seasonal OPD trends",
    description: "Evaluates overall health and detects a wide range of disorders, including anemia and leukemia."
  },
  { 
    id: 2, 
    test_name: "Widal Test (Typhoid)", 
    is_available: true, 
    kits_remaining: 80, 
    equipment_status: "Working", 
    reagent_expiry: "2027-08-20", 
    typical_duration: "20 mins", 
    unit_cost: "₹180",
    normal_range: "Titre less than 1:80 (Negative)",
    equipment_name: "Teco Diagnostic Incubator Shaker",
    reagent_details: "Widal Antigen Set (S. typhi H & O, S. paratyphi AH & BH)",
    daily_usage: 18,
    weekly_usage: 125,
    supplier: "Beacon Diagnostics Ltd",
    last_restock: "2026-06-01",
    next_reorder: "2026-08-01",
    maintenance_history: "Incubator temperature validated daily (37.0°C)",
    ai_demand_prediction: "Steady demand expected (no seasonal typhoid surge forecasted)",
    description: "Serological test used to aid in the diagnosis of Typhoid (Enteric) Fever."
  },
  { 
    id: 3, 
    test_name: "Dengue NS1 Antigen", 
    is_available: false, 
    kits_remaining: 0, 
    equipment_status: "Working", 
    reagent_expiry: "Expired (2026-06-30)", 
    typical_duration: "30 mins", 
    unit_cost: "₹350",
    normal_range: "Negative / Non-Reactive",
    equipment_name: "Oscar ELISA Plate Reader",
    reagent_details: "Dengue NS1 Ag Microwell ELISA Kit",
    daily_usage: 25,
    weekly_usage: 180,
    supplier: "J. Mitra & Co. Pvt Ltd",
    last_restock: "2026-05-10",
    next_reorder: "Immediate (Shortage Depot Requested)",
    maintenance_history: "ELISA washer descaled on 10 June 2026",
    ai_demand_prediction: "Critical alert: Supply shortage coinciding with monsoon outbreak forecasting",
    description: "Rapid immunochromatographic assay for the qualitative detection of Dengue NS1 antigen."
  },
  { 
    id: 4, 
    test_name: "RTPCR (Influenza)", 
    is_available: true, 
    kits_remaining: 45, 
    equipment_status: "Maintenance", 
    reagent_expiry: "2027-12-01", 
    typical_duration: "4 hours", 
    unit_cost: "₹1,200",
    normal_range: "Not Detected (Negative)",
    equipment_name: "Applied Biosystems TaqPath PCR Thermal Cycler",
    reagent_details: "Multiplex RNA Extraction and Amplification Kit",
    daily_usage: 10,
    weekly_usage: 68,
    supplier: "Thermo Fisher Scientific",
    last_restock: "2026-05-25",
    next_reorder: "2026-07-15",
    maintenance_history: "Thermocycler block calibration pending",
    ai_demand_prediction: "Low baseline demand, capacity restricted by current maintenance cycles",
    description: "Molecular detection of Influenza viral RNA genomes in nasopharyngeal swabs."
  },
  { 
    id: 5, 
    test_name: "Malaria Smear", 
    is_available: true, 
    kits_remaining: 120, 
    equipment_status: "Working", 
    reagent_expiry: "2028-02-18", 
    typical_duration: "25 mins", 
    unit_cost: "₹90",
    normal_range: "No Parasites Seen (Negative)",
    equipment_name: "Olympus CX21i Binocular Microscope",
    reagent_details: "Leishman Stain Concentrate, Buffer Tablets pH 6.8",
    daily_usage: 32,
    weekly_usage: 210,
    supplier: "Fisher Scientific India",
    last_restock: "2026-06-20",
    next_reorder: "2026-08-10",
    maintenance_history: "Microscope objective lenses cleaned on 18 June 2026",
    ai_demand_prediction: "High expected demand due to recent regional water-logging alerts",
    description: "Microscopic evaluation of thick and thin peripheral blood smears for plasmodium parasites."
  }
];

const initialPendingReports: PendingReport[] = [
  { id: 101, patient_name: "K. Satish Kumar", test_name: "Complete Blood Count (CBC)", priority: "HIGH", sample_received: "10:15 AM", assigned_tech: "M. Rajesh", expected_completion: "11:30 AM", status: "Pending" },
  { id: 102, patient_name: "G. Lakshmi", test_name: "Widal Test (Typhoid)", priority: "MEDIUM", sample_received: "10:30 AM", assigned_tech: "M. Rajesh", expected_completion: "11:45 AM", status: "Pending" },
  { id: 103, patient_name: "S. Appa Rao", test_name: "Malaria Smear", priority: "HIGH", sample_received: "10:45 AM", assigned_tech: "M. Rajesh", expected_completion: "11:15 AM", status: "Pending" },
  { id: 104, patient_name: "P. Venkat", test_name: "RTPCR (Influenza)", priority: "LOW", sample_received: "09:00 AM", assigned_tech: "M. Rajesh", expected_completion: "01:00 PM", status: "Pending" }
];

export default function LabTechnicianDashboard() {
  const [attendanceStatus, setAttendanceStatus] = useState<string>("Present");
  const [attendanceTime, setAttendanceTime] = useState<string>("07:59 PM");
  const [attendanceCount, setAttendanceCount] = useState<number>(1);

  const [tests, setTests] = useState<TestItem[]>(initialTests);
  const [pendingReports, setPendingReports] = useState<PendingReport[]>(initialPendingReports);

  // Form states
  const [selectedTestId, setSelectedTestId] = useState<number>(1);
  const [isAvailable, setIsAvailable] = useState<boolean>(true);
  const [kits, setKits] = useState<number>(150);
  const [equipStatus, setEquipStatus] = useState<string>("Working");

  // Search and filters state
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterEquipment, setFilterEquipment] = useState<string>("ALL");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [filterReagent, setFilterReagent] = useState<string>("ALL");

  // Loading indicator states
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [loadingMsg, setLoadingMsg] = useState<string>("");

  // Modals state
  const [selectedTestDetail, setSelectedTestDetail] = useState<TestItem | null>(null);
  const [showStatsModal, setShowStatsModal] = useState<boolean>(false);
  const [statsType, setStatsType] = useState<string>("");
  const [showConfigModal, setShowConfigModal] = useState<boolean>(false);
  const [isNotifOpen, setIsNotifOpen] = useState<boolean>(false);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState<boolean>(false);

  // Editable configuration fields for new test catalog
  const [newTestName, setNewTestName] = useState<string>("");
  const [newTestKits, setNewTestKits] = useState<number>(100);
  const [newTestEquipment, setNewTestEquipment] = useState<string>("");
  const [newTestReagent, setNewTestReagent] = useState<string>("");

  // Quick action: mark biometric check-in
  const handleBiometricCheckIn = (validated: boolean) => {
    if (attendanceStatus === "Present" && attendanceCount > 0) {
      toast.error("Duplicate Check-in Blocked! Shift attendance already recorded today.");
      setIsAttendanceModalOpen(false);
      return;
    }

    setActionLoading(true);
    setLoadingMsg("Validating Facial Biometrics & geofence coordinates...");
    setTimeout(() => {
      setActionLoading(false);
      if (validated) {
        setAttendanceStatus("Present");
        setAttendanceCount(1);
        const now = new Date();
        setAttendanceTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        toast.success("Attendance marked successfully! GPS coordinates validated.");
      } else {
        toast.error("Biometric mismatch! Geofence verified outside bounds.");
      }
      setIsAttendanceModalOpen(false);
    }, 1200);
  };

  // Lab Audit Form Save
  const handleSaveAudit = (e: React.FormEvent) => {
    e.preventDefault();
    if (kits < 0) {
      toast.error("Kit count cannot be negative.");
      return;
    }

    setActionLoading(true);
    setLoadingMsg("Saving Lab Audit parameter updates...");
    setTimeout(() => {
      setActionLoading(false);
      setTests(prevTests => prevTests.map(t => {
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
      const name = tests.find(t => t.id === selectedTestId)?.test_name || "Diagnostic test";
      toast.success(`Lab audit updated successfully! Updated status for ${name}.`);
    }, 1000);
  };

  // Reset Audit Form values
  const handleResetAudit = () => {
    const target = tests.find(t => t.id === selectedTestId);
    if (target) {
      setIsAvailable(target.is_available);
      setKits(target.kits_remaining);
      setEquipStatus(target.equipment_status);
      toast.success("Audit form reset to current values.");
    }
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

  // Save changes directly in detail modal
  const handleSaveModalUpdates = (updatedItem: TestItem) => {
    setActionLoading(true);
    setLoadingMsg("Saving inventory catalog specifications...");
    setTimeout(() => {
      setActionLoading(false);
      setTests(prevTests => prevTests.map(t => t.id === updatedItem.id ? updatedItem : t));
      setSelectedTestDetail(null);
      toast.success("Inventory updated successfully!");
    }, 800);
  };

  // Configure catalog modal - add new test
  const handleAddNewTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTestName || !newTestEquipment || !newTestReagent) {
      toast.error("Please fill in all required catalog specifications.");
      return;
    }

    setActionLoading(true);
    setLoadingMsg("Appending new laboratory diagnostic test...");
    setTimeout(() => {
      setActionLoading(false);
      const newId = tests.length + 1;
      const addedItem: TestItem = {
        id: newId,
        test_name: newTestName,
        is_available: true,
        kits_remaining: newTestKits,
        equipment_status: "Working",
        reagent_expiry: "2028-12-31",
        typical_duration: "30 mins",
        unit_cost: "₹250",
        normal_range: "Negative / Normal",
        equipment_name: newTestEquipment,
        reagent_details: newTestReagent,
        daily_usage: 10,
        weekly_usage: 70,
        supplier: "Standard Diagnostics India",
        last_restock: new Date().toISOString().split("T")[0],
        next_reorder: "Next month",
        maintenance_history: "None recorded",
        ai_demand_prediction: "Average steady demand predicted",
        description: `Qualitative testing parameters for ${newTestName} analysis.`
      };

      setTests([...tests, addedItem]);
      setShowConfigModal(false);
      setNewTestName("");
      setNewTestEquipment("");
      setNewTestReagent("");
      toast.success("Laboratory catalog updated successfully!");
    }, 1000);
  };

  // Remove test from catalog
  const handleRemoveTest = (id: number) => {
    setActionLoading(true);
    setLoadingMsg("Removing laboratory test from active catalog...");
    setTimeout(() => {
      setActionLoading(false);
      setTests(tests.filter(t => t.id !== id));
      toast.success("Laboratory catalog updated! Test removed successfully.");
    }, 800);
  };

  // Simulated PDF Report download
  const downloadStatusReport = () => {
    setActionLoading(true);
    setLoadingMsg("Generating Lab Status Report PDF...");
    setTimeout(() => {
      setActionLoading(false);
      const timestamp = new Date().toLocaleString();
      const textContent = `=====================================================\n` +
        `PHC AMARAVATHI LABORATORY STATUS REPORT\n` +
        `Generated: ${timestamp}\n` +
        `Technician: M. Rajesh (Pathology operations)\n` +
        `=====================================================\n\n` +
        `Diagnostic Test Catalog Summary:\n` +
        `- Available Tests count: ${availableCount}\n` +
        `- Unavailable Tests count: ${unavailableCount}\n` +
        `- Pending Patient Reports in queue: ${pendingReports.filter(r => r.status === "Pending").length}\n\n` +
        `Equipment & Reagent Statuses:\n` +
        tests.map(t => `- ${t.test_name}: ${t.is_available ? "Active" : "Depleted"} [Equipment: ${t.equipment_status}, Kits: ${t.kits_remaining}]`).join("\n") +
        `\n\n=====================================================\n`;

      const blob = new Blob([textContent], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `laboratory_status_report_${Date.now()}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Report generated and downloaded successfully!");
    }, 1200);
  };

  // Complete pending patient report
  const handleCompleteReport = (id: number) => {
    setActionLoading(true);
    setLoadingMsg("Compiling lab analyzer results...");
    setTimeout(() => {
      setActionLoading(false);
      setPendingReports(prev => prev.map(r => r.id === id ? { ...r, status: "Completed" } : r));
      toast.success("Lab test completed successfully!");
    }, 800);
  };

  // Search and Filter logic
  const filteredTests = tests.filter(t => {
    const matchesSearch = t.test_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.equipment_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.reagent_details.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesEquipment = filterEquipment === "ALL" || t.equipment_status === filterEquipment;
    const matchesStatus = filterStatus === "ALL" || 
                          (filterStatus === "AVAILABLE" ? t.is_available : !t.is_available);
    return matchesSearch && matchesEquipment && matchesStatus;
  });

  const availableCount = tests.filter(t => t.is_available).length;
  const unavailableCount = tests.filter(t => !t.is_available).length;
  const pendingCount = pendingReports.filter(r => r.status === "Pending").length;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      <Toaster position="top-right" />

      {/* LOADER OVERLAY */}
      {actionLoading && (
        <div className="fixed inset-0 z-55 flex flex-col items-center justify-center bg-slate-950/85 backdrop-blur-sm">
          <Loader2 className="h-10 w-10 text-teal-400 animate-spin mb-4" />
          <p className="text-sm font-bold text-slate-350 tracking-widest uppercase">{loadingMsg}</p>
        </div>
      )}

      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-955/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-left">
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
            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="relative rounded-full border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:text-slate-100 focus:outline-none transition-colors cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-0 top-0 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-slate-950 animate-pulse" />
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 mt-3 w-80 rounded-xl border border-slate-800 bg-slate-950 p-4 shadow-2xl ring-1 ring-slate-800 z-50 text-left text-xs">
                  <div className="mb-2 pb-2 border-b border-slate-800 font-black text-slate-200">Alert Center</div>
                  <div className="space-y-2">
                    <div className="p-2 rounded bg-slate-900 border border-slate-850">
                      <p className="font-bold text-slate-350">Diagnostics Kit Warning</p>
                      <p className="text-[10px] text-slate-500">Dengue NS1 Antigen kits completely depleted.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
              <div className="h-8 w-8 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-teal-400 font-bold">
                HR
              </div>
              <div className="hidden sm:block text-left text-xs">
                <p className="font-bold text-slate-300">M. Rajesh</p>
                <p className="text-[10px] text-slate-550">Lab Technician</p>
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
              toast.success("Opening attendance specifications...");
            }}
            className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Attendance Status</p>
            <h3 className={`text-2xl font-extrabold mt-2 ${attendanceStatus === "Present" ? "text-emerald-400" : "text-rose-500"}`}>
              {attendanceStatus}
            </h3>
            <p className="text-xs text-slate-550 mt-1">Checked in at: {attendanceTime} (Click to inspect)</p>
          </div>

          <div 
            onClick={() => {
              setStatsType("AVAILABLE_TESTS");
              setShowStatsModal(true);
              toast.success("Opening available diagnostic tests catalog...");
            }}
            className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Available Tests</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{availableCount}</h3>
            <p className="text-xs text-slate-555 mt-1">Active reagents & equipment ready (Click to inspect)</p>
          </div>

          <div 
            onClick={() => {
              setStatsType("UNAVAILABLE_TESTS");
              setShowStatsModal(true);
              toast.success("Opening tests shortage details...");
            }}
            className="rounded-2xl border border-rose-900/40 bg-rose-955/15 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-rose-455">Unavailable Tests</p>
            <h3 className="text-3xl font-extrabold text-rose-500 mt-2">{unavailableCount}</h3>
            <p className="text-xs text-rose-455 mt-1">Reagents depleted / down (Click to inspect)</p>
          </div>

          <div 
            onClick={() => {
              setStatsType("PENDING_REPORTS");
              setShowStatsModal(true);
              toast.success("Opening pending diagnostics queue...");
            }}
            className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Reports</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{pendingCount}</h3>
            <p className="text-xs text-teal-400 mt-1">Patient samples in queue (Click to inspect)</p>
          </div>
        </section>

        {/* WORKSPACE MAIN DESK CONTENT */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* LAB AUDIT FORM */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-6 flex items-center justify-between">
              <div className="text-left">
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <Beaker className="h-5 w-5 text-teal-400" /> Lab Audit Form
                </h2>
                <p className="text-xs text-slate-400">Perform periodic checks on diagnostic availability</p>
              </div>
            </div>

            <form onSubmit={handleSaveAudit} className="text-left">
              <div className="grid gap-4 sm:grid-cols-2 text-xs mb-6">
                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Select Test Name</label>
                  <select 
                    value={selectedTestId}
                    onChange={(e) => handleTestSelectChange(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-205 focus:border-teal-500 focus:outline-none cursor-pointer"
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
                          ? "bg-rose-955/40 text-rose-455 border-rose-800" 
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
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-355 focus:border-teal-500 focus:outline-none cursor-pointer"
                  >
                    <option value="Working">Working</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Faulty">Faulty</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 text-xs">
                <button 
                  type="button"
                  onClick={handleResetAudit}
                  className="rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 px-4 py-3 font-bold text-slate-300 cursor-pointer"
                >
                  Reset Form
                </button>
                <button 
                  type="submit"
                  className="rounded-xl bg-teal-500 hover:bg-teal-650 px-6 py-3 font-bold text-slate-955 flex items-center gap-1.5 transition-colors shadow-md shadow-teal-500/10 cursor-pointer"
                >
                  <Save className="h-4 w-4" /> Save Lab Audit Status
                </button>
              </div>
            </form>
          </div>

          {/* ATTENDANCE AND QUICK ACTIONS */}
          <div className="rounded-2xl border border-slate-800 bg-slate-955 p-6 flex flex-col justify-between select-none">
            {/* Biometric Check */}
            <div 
              onClick={() => {
                setStatsType("ATTENDANCE");
                setShowStatsModal(true);
                toast.success("Opening attendance logs...");
              }}
              className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 cursor-pointer hover:border-slate-700 text-left"
            >
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="h-4.5 w-4.5 text-teal-400" />
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">{t("Attendance Verification")}</h3>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
                Verify geofencing and capture biometric parameters for daily check-in.
              </p>

              {attendanceStatus === "Absent" ? (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsAttendanceModalOpen(true);
                  }}
                  className="w-full rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-850 py-3 text-xs font-bold text-teal-400 hover:text-teal-350 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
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
            <div className="pt-6 border-t border-slate-850 mt-6 text-left">
              <h3 className="text-xs font-bold tracking-wider text-slate-550 uppercase mb-3">Quick Actions</h3>
              <div className="grid gap-2 text-xs">
                <button 
                  onClick={() => setIsAttendanceModalOpen(true)}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-teal-400" />{t("Mark Shift Attendance")}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => {
                    setShowConfigModal(true);
                    toast.success("Opening configuration panels...");
                  }}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2"><Settings className="h-4 w-4 text-teal-400" /> Configure Laboratory Catalog</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button 
                  onClick={downloadStatusReport}
                  className="flex items-center justify-between rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 px-4 py-3 font-bold text-slate-955 hover:opacity-95 transition-all cursor-pointer shadow-md"
                >
                  <span className="flex items-center gap-2"><FileText className="h-4 w-4" /> Generate Lab Status Report</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* SEARCH AND FILTERS */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950 p-4 mb-6">
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 text-xs text-left">
            <div>
              <label className="block text-slate-400 font-bold mb-1">Search Test Name / Analyser</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="CBC, Widal, Sysmex..."
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 pl-8 pr-3 py-2 text-slate-200 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1">Filter Equipment Status</label>
              <select
                value={filterEquipment}
                onChange={(e) => setFilterEquipment(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-2 text-slate-350 focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Equipments</option>
                <option value="Working">Working</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Faulty">Faulty</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1">Filter Availability</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-2 text-slate-350 focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Availability</option>
                <option value="AVAILABLE">Available</option>
                <option value="UNAVAILABLE">Unavailable</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => {
                  setSearchQuery("");
                  setFilterEquipment("ALL");
                  setFilterStatus("ALL");
                  toast.success("Filters cleared.");
                }}
                className="w-full rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-850 py-2 font-bold text-slate-400 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Clear Filters
              </button>
            </div>
          </div>
        </section>

        {/* LAB TEST CATALOG LIST */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950 p-6 select-none text-left">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Activity className="h-5 w-5 text-teal-400" /> Lab Test Inventory Catalog
            </h2>
            <p className="text-xs text-slate-455">Current state catalog of Pathology Lab diagnostics capabilities (Click row to inspect/edit details)</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase font-bold">
                  <th className="py-3 px-4">Test Name</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 px-4">Kits Remaining</th>
                  <th className="py-3 px-4">Equipment Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {filteredTests.map((t) => (
                  <tr 
                    key={t.id} 
                    onClick={() => {
                      setSelectedTestDetail(t);
                      toast.success(`Opening ${t.test_name} details...`);
                    }}
                    className="hover:bg-slate-900/40 transition-all cursor-pointer font-semibold text-slate-350"
                  >
                    <td className="py-3.5 px-4 font-bold text-slate-200">{t.test_name}</td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        t.is_available 
                          ? "bg-emerald-950/40 text-emerald-400 border border-emerald-800" 
                          : "bg-rose-955/40 text-rose-455 border border-rose-800"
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
                            ? "bg-amber-955/40 text-amber-455 border border-amber-800"
                            : "bg-rose-955/40 text-rose-455 border border-rose-800"
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          t.equipment_status === "Working" ? "bg-emerald-400" : t.equipment_status === "Maintenance" ? "bg-amber-400" : "bg-rose-400"
                        }`} />
                        {t.equipment_status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveTest(t.id);
                        }}
                        className="p-1.5 rounded border border-slate-800 bg-slate-900 text-rose-400 hover:text-rose-350 cursor-pointer"
                        title="Remove Test Catalog"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

      </main>

      {/* 1. TEST ITEM DETAILS & EDIT MODAL */}
      {selectedTestDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-955/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setSelectedTestDetail(null)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Beaker className="h-5 w-5 text-teal-400" /> Diagnostic Test Specifications
            </h3>

            <div className="space-y-4 text-xs mb-6">
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Test Description</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedTestDetail.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Normal range parameters</p>
                  <p className="text-slate-200 font-bold mt-0.5">{selectedTestDetail.normal_range}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Equipment name & Analyser</p>
                  <p className="text-slate-200 font-bold mt-0.5">{selectedTestDetail.equipment_name}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">Reagent details</p>
                  <p className="text-slate-200 font-bold mt-0.5">{selectedTestDetail.reagent_details}</p>
                </div>
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">AI demand prediction forecast</p>
                  <p className="text-slate-300 font-medium mt-0.5">{selectedTestDetail.ai_demand_prediction}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">Daily usage</p>
                  <p className="text-slate-200 font-bold mt-0.5">{selectedTestDetail.daily_usage} samples</p>
                </div>
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">Supplier</p>
                  <p className="text-slate-200 font-bold mt-0.5">{selectedTestDetail.supplier}</p>
                </div>
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">Next reorder threshold</p>
                  <p className="text-slate-200 font-bold mt-0.5">{selectedTestDetail.next_reorder}</p>
                </div>
              </div>

              {/* Editable Fields directly in Inspection Panel */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <p className="font-bold text-teal-400">Edit Active Inventory Status</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-450 font-bold mb-1">Kits Count</label>
                    <input 
                      type="number" 
                      value={selectedTestDetail.kits_remaining}
                      onChange={(e) => setSelectedTestDetail({ ...selectedTestDetail, kits_remaining: Math.max(0, parseInt(e.target.value) || 0) })}
                      className="w-full rounded bg-slate-900 border border-slate-800 text-slate-200 px-3 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-450 font-bold mb-1">Equipment state</label>
                    <select
                      value={selectedTestDetail.equipment_status}
                      onChange={(e) => setSelectedTestDetail({ ...selectedTestDetail, equipment_status: e.target.value })}
                      className="w-full rounded bg-slate-900 border border-slate-800 text-slate-200 px-2 py-1.5 cursor-pointer"
                    >
                      <option value="Working">Working</option>
                      <option value="Maintenance">Maintenance</option>
                      <option value="Faulty">Faulty</option>
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    id="modalAvail"
                    checked={selectedTestDetail.is_available}
                    onChange={(e) => setSelectedTestDetail({ ...selectedTestDetail, is_available: e.target.checked })}
                    className="rounded bg-slate-900 border border-slate-800 cursor-pointer"
                  />
                  <label htmlFor="modalAvail" className="text-[10px] text-slate-355 font-bold cursor-pointer">Reagents available for testing</label>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-slate-850 pt-4 gap-2">
              <button 
                onClick={() => setSelectedTestDetail(null)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-355 hover:bg-slate-705 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button 
                onClick={() => handleSaveModalUpdates(selectedTestDetail)}
                className="rounded-lg bg-teal-500 hover:bg-teal-655 text-slate-950 px-4 py-2 text-xs font-bold transition-all cursor-pointer"
              >
                Save updates
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. STATS ANALYTICS DETAIL MODAL */}
      {showStatsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-955/85 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setShowStatsModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Activity className="h-5 w-5 text-teal-400" /> Laboratory Performance Summary
            </h3>

            {statsType === "ATTENDANCE" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-300 leading-normal">
                  Compliance geofence schedule status for Technician M. Rajesh.
                </p>
                <div className="rounded-xl bg-slate-955 p-4 border border-slate-800 space-y-2">
                  <p className="text-slate-400"><b>Roster Status:</b> {attendanceStatus}</p>
                  <p className="text-slate-400"><b>Check-in Time:</b> {attendanceTime}</p>
                  <p className="text-slate-400"><b>Check-out Schedule:</b> 04:00 PM</p>
                  <p className="text-slate-400"><b>GPS Verification:</b> Geofence matching (PHC Amaravathi Pathology Lab)</p>
                  <p className="text-slate-400"><b>Facial Biometric Match:</b> Verified (99.2%)</p>
                  <p className="text-slate-400"><b>Shift Timing:</b> General Day (09:00 AM - 04:00 PM)</p>
                  <p className="text-slate-400"><b>Weekly attendance:</b> 98.2%</p>
                  <p className="text-slate-400"><b>Monthly attendance:</b> 97.5%</p>
                  <p className="text-slate-400"><b>Device Authenticated:</b> Biometric Terminal-05 (Android-Tablet)</p>
                </div>
              </div>
            )}

            {statsType === "AVAILABLE_TESTS" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-300 leading-normal">
                  Total active test procedures currently available on site.
                </p>
                <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-2.5">
                  {tests.filter(t => t.is_available).map(t => (
                    <div key={t.id} className="flex justify-between items-center text-slate-355 border-b border-slate-900 pb-1.5">
                      <span>{t.test_name}</span>
                      <span className="font-bold text-teal-400">{t.kits_remaining} kits left</span>
                    </div>
                  ))}
                  <div className="pt-2 text-[10px] text-slate-500">AI analysis: Reagent reserves are adequate for expected clinical demand this week.</div>
                </div>
              </div>
            )}

            {statsType === "UNAVAILABLE_TESTS" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-300 leading-normal">
                  Warning status alert logs for inactive reagents or faulty lab equipment.
                </p>
                <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-3">
                  {tests.filter(t => !t.is_available).map(t => (
                    <div key={t.id} className="space-y-1.5 border-b border-slate-900 pb-2">
                      <p className="font-extrabold text-rose-455">{t.test_name}</p>
                      <p className="text-slate-400"><b>Shortage reason:</b> Reagent Expired / Kit count exhausted (0 left)</p>
                      <p className="text-slate-400"><b>Equipment state:</b> Working</p>
                      <p className="text-slate-400"><b>Expected replenishment:</b> 12 July 2026</p>
                      <p className="text-slate-455"><b>Suggested backup:</b> Guntur General Hospital Pathology Lab</p>
                    </div>
                  ))}
                  {tests.filter(t => !t.is_available).length === 0 && (
                    <p className="text-slate-550 text-center py-4">All diagnostics catalog items are active.</p>
                  )}
                </div>
              </div>
            )}

            {statsType === "PENDING_REPORTS" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-305">Active clinical test logs requiring results compilation:</p>
                
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {pendingReports.map(r => (
                    <div key={r.id} className={`p-3 rounded-xl border flex justify-between items-center ${
                      r.status === "Completed" ? "bg-slate-950/20 border-slate-850 opacity-60" : "bg-slate-955 border-slate-800"
                    }`}>
                      <div className="space-y-1 text-left">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-205">{r.patient_name}</span>
                          <span className={`text-[8px] px-1.5 py-0.5 rounded font-black ${
                            r.priority === "HIGH" ? "bg-rose-950/40 text-rose-455 border border-rose-800" : "bg-slate-900 text-slate-500"
                          }`}>{r.priority}</span>
                        </div>
                        <p className="text-[10px] text-slate-400"><b>Test:</b> {r.test_name}</p>
                        <p className="text-[9px] text-slate-500">Sample Recd: {r.sample_received} | Expected: {r.expected_completion}</p>
                      </div>

                      {r.status === "Pending" ? (
                        <button 
                          onClick={() => handleCompleteReport(r.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-655 text-slate-950 font-bold transition-all text-[10px] cursor-pointer"
                        >
                          Mark Done
                        </button>
                      ) : (
                        <span className="text-emerald-400 font-bold text-[10px] flex items-center gap-1">✓ Complete</span>
                      )}
                    </div>
                  ))}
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

      {/* 3. CONFIGURE LABORATORY CATALOG MODAL */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-955/85 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowConfigModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Settings className="h-5 w-5 text-teal-400" /> Laboratory Config Center
            </h3>

            <form onSubmit={handleAddNewTest} className="space-y-4 text-xs">
              <p className="text-slate-350 leading-normal">
                Append or edit cataloged laboratory diagnostics tests:
              </p>

              <div className="space-y-3 rounded-xl bg-slate-950 p-4 border border-slate-850">
                <div>
                  <label className="block text-slate-450 font-bold mb-1">New Test Name</label>
                  <input 
                    type="text" 
                    value={newTestName}
                    onChange={(e) => setNewTestName(e.target.value)}
                    placeholder="e.g. Glucose Fasting Tolerance"
                    className="w-full rounded bg-slate-900 border border-slate-800 text-slate-200 px-3 py-1.5 focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Equipment Name</label>
                    <input 
                      type="text" 
                      value={newTestEquipment}
                      onChange={(e) => setNewTestEquipment(e.target.value)}
                      placeholder="sysmex Analyser..."
                      className="w-full rounded bg-slate-900 border border-slate-800 text-slate-200 px-3 py-1.5 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Kits Assigned</label>
                    <input 
                      type="number" 
                      value={newTestKits}
                      onChange={(e) => setNewTestKits(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full rounded bg-slate-900 border border-slate-800 text-slate-200 px-3 py-1.5 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-455 font-bold mb-1">Reagent Details</label>
                  <input 
                    type="text" 
                    value={newTestReagent}
                    onChange={(e) => setNewTestReagent(e.target.value)}
                    placeholder="e.g. Glucose test stripes, buffer solution"
                    className="w-full rounded bg-slate-900 border border-slate-800 text-slate-200 px-3 py-1.5 focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end border-t border-slate-855 pt-4 mt-6">
                <button 
                  type="submit"
                  className="rounded-lg bg-teal-500 hover:bg-teal-655 text-slate-950 px-4 py-2 font-bold transition-all cursor-pointer mr-2"
                >
                  Save New Test
                </button>
                <button 
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="rounded-lg bg-slate-800 px-4 py-2 font-bold text-slate-355 hover:bg-slate-705 transition-all cursor-pointer"
                >
                  Close Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BIOMETRIC SIGN-IN SIMULATOR */}
      {isAttendanceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setIsAttendanceModalOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-sm font-bold text-teal-400 uppercase mb-4 flex items-center gap-2">
              <Camera className="h-4 w-4" /> Face Verification Scanner
            </h3>

            {/* Viewfinder Reticle */}
            <div className="relative h-48 rounded-xl bg-slate-950 overflow-hidden flex items-center justify-center border border-slate-800 mb-4 shadow-inner">
              <div className="absolute inset-0 bg-gradient-to-t from-teal-500/10 to-transparent animate-pulse" />
              <div className="absolute h-32 w-32 rounded-3xl border-2 border-teal-500 border-dashed animate-spin duration-[15s] opacity-60" />
              <div className="absolute h-28 w-28 rounded-2xl border border-teal-500/30 flex items-center justify-center">
                <User className="h-12 w-12 text-slate-600" />
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <button 
                onClick={() => handleBiometricCheckIn(true)}
                className="w-full rounded-xl bg-teal-500 hover:bg-teal-650 px-4 py-3 font-bold text-slate-955 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MapPin className="h-4 w-4" /> Capture & Verify inside geofence
              </button>
              <button 
                onClick={() => handleBiometricCheckIn(false)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-850 px-4 py-3 font-bold text-slate-400 hover:text-slate-205 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <AlertTriangle className="h-4 w-4 text-rose-500" /> Capture & Verify outside geofence
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

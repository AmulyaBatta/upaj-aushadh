"use client";

import React, { useEffect, useState } from "react";
import { t } from "@/context/LanguageContext";
import { 
  Building2, 
  AlertTriangle, 
  FileText, 
  MapPin, 
  User, 
  Bell, 
  FileCheck, 
  Truck, 
  CheckCircle, 
  X, 
  Activity, 
  Package, 
  Calendar, 
  Clipboard,
  Shield,
  Clock,
  ChevronRight,
  TrendingUp,
  Map,
  Download,
  Info,
  Loader2,
  Search,
  Filter
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";

// DMO Dashboard Data Schema
interface FacilityDetails {
  facility_name: string;
  type: "PHC" | "CHC";
  status: "RED" | "YELLOW" | "GREEN";
  issue: string;
  medical_officer: string;
  doctors_present: number;
  doctors_absent: number;
  nurses_present: number;
  bed_capacity: number;
  occupied_beds: number;
  available_beds: number;
  medicine_inventory_summary: string;
  low_stock_medicines: string;
  pending_requests: number;
  lab_test_availability: string;
  ambulance_availability: string;
  gps_location: string;
  last_updated: string;
  attendance_rate: string;
  performance_score: number;
  current_alerts: string;
  ai_recommendation: string;
}

interface AIAlertDetails {
  id: number;
  type: string;
  facility: string;
  item: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  evidence: string;
  affected_resources: string;
  timeline: string;
  recommended_action: string;
}

interface RedistributionRecommendation {
  id: number;
  deficit_facility: string;
  surplus_facility: string;
  medicine: string;
  deficit_stock: number;
  forecast_demand: number;
  hours_remaining: number;
  surplus_stock: number;
  surplus_runway: number;
  driver_name: string;
  vehicle_number: string;
  eta: string;
  cold_chain: string;
  distance: string;
  confidence_score: string;
  arrival_time: string;
}

const initialFacilities: FacilityDetails[] = [
  {
    facility_name: "PHC Pedanandipadu",
    type: "PHC",
    status: "RED",
    issue: "Amoxicillin stockout & Nurse absenteeism",
    medical_officer: "Dr. A. Srinivas",
    doctors_present: 2,
    doctors_absent: 3,
    nurses_present: 4,
    bed_capacity: 10,
    occupied_beds: 8,
    available_beds: 2,
    medicine_inventory_summary: "Severe stockout of Amoxicillin & Paracetamol",
    low_stock_medicines: "Amoxicillin, Paracetamol, ORS",
    pending_requests: 3,
    lab_test_availability: "Malaria diagnostics online, Typhoid offline",
    ambulance_availability: "1 Active (Driver Absent)",
    gps_location: "16.1764° N, 80.2655° E",
    last_updated: "10 mins ago",
    attendance_rate: "60%",
    performance_score: 58,
    current_alerts: "Red Alert: Depleted essential drugs",
    ai_recommendation: "Transfer Amoxicillin from CHC Tenali."
  },
  {
    facility_name: "CHC Tenali",
    type: "CHC",
    status: "GREEN",
    issue: "Normal",
    medical_officer: "Dr. B. Prasad",
    doctors_present: 10,
    doctors_absent: 2,
    nurses_present: 18,
    bed_capacity: 40,
    occupied_beds: 20,
    available_beds: 20,
    medicine_inventory_summary: "Optimal stock levels (over 6 months supply)",
    low_stock_medicines: "None",
    pending_requests: 0,
    lab_test_availability: "All diagnostics operational (CBC, LFT, KFT)",
    ambulance_availability: "3 Active, 1 on duty",
    gps_location: "16.2431° N, 80.6406° E",
    last_updated: "Just Now",
    attendance_rate: "92%",
    performance_score: 94,
    current_alerts: "None",
    ai_recommendation: "Available to distribute surplus medicines."
  },
  {
    facility_name: "PHC Mangalagiri",
    type: "PHC",
    status: "GREEN",
    issue: "Normal",
    medical_officer: "Dr. S. Ramakrishna",
    doctors_present: 5,
    doctors_absent: 0,
    nurses_present: 6,
    bed_capacity: 15,
    occupied_beds: 6,
    available_beds: 9,
    medicine_inventory_summary: "Optimal stock levels",
    low_stock_medicines: "None",
    pending_requests: 0,
    lab_test_availability: "Basic blood counts operational",
    ambulance_availability: "1 Active",
    gps_location: "16.4333° N, 80.5667° E",
    last_updated: "15 mins ago",
    attendance_rate: "100%",
    performance_score: 96,
    current_alerts: "None",
    ai_recommendation: "Maintain current supply flow."
  },
  {
    facility_name: "PHC Amaravathi",
    type: "PHC",
    status: "YELLOW",
    issue: "Low stock of ORS kits",
    medical_officer: "Dr. G. Lakshmi",
    doctors_present: 4,
    doctors_absent: 1,
    nurses_present: 5,
    bed_capacity: 12,
    occupied_beds: 5,
    available_beds: 7,
    medicine_inventory_summary: "Low stock levels of ORS kits & Syringes",
    low_stock_medicines: "ORS Kits, Syringes",
    pending_requests: 2,
    lab_test_availability: "Basic testing online",
    ambulance_availability: "1 Active",
    gps_location: "16.5744° N, 80.3575° E",
    last_updated: "30 mins ago",
    attendance_rate: "80%",
    performance_score: 75,
    current_alerts: "Yellow Alert: Low stock threshold",
    ai_recommendation: "Replenish ORS kits immediately."
  },
  {
    facility_name: "CHC Narasaraopet",
    type: "CHC",
    status: "RED",
    issue: "Critical shortage of general beds",
    medical_officer: "Dr. K. Prasanna",
    doctors_present: 6,
    doctors_absent: 4,
    nurses_present: 12,
    bed_capacity: 30,
    occupied_beds: 29,
    available_beds: 1,
    medicine_inventory_summary: "Optimal stock levels, but critical bed shortage",
    low_stock_medicines: "None",
    pending_requests: 1,
    lab_test_availability: "All diagnostics operational",
    ambulance_availability: "2 Active",
    gps_location: "16.2417° N, 80.0483° E",
    last_updated: "1 hour ago",
    attendance_rate: "70%",
    performance_score: 68,
    current_alerts: "Red Alert: Bed capacity > 95%",
    ai_recommendation: "Transfer non-critical outpatients to CHC Sattenapalli."
  }
];

const initialAIAlerts: AIAlertDetails[] = [
  { 
    id: 1,
    type: "Medicine", 
    facility: "PHC Pedanandipadu", 
    item: "Amoxicillin 250mg", 
    severity: "CRITICAL",
    evidence: "Amoxicillin stock count has been at 0 units for 4 days with active respiratory infection reports in Guntur.",
    affected_resources: "Pediatric outpatient clinic prescription rates.",
    timeline: "Immediate resolution needed (within 12 hours).",
    recommended_action: "Execute inter-facility redistribution transfer proposal #42 from CHC Tenali."
  },
  { 
    id: 2,
    type: "Doctor", 
    facility: "PHC Amaravathi", 
    item: "General Duty Doctor absent", 
    severity: "HIGH",
    evidence: "Biometric registry logs show no check-ins for the morning shifts for 2 consecutive days.",
    affected_resources: "Outpatient clinical consultation queue.",
    timeline: "Resolve within 24 hours.",
    recommended_action: "Deploy temporary locum doctor from Guntur GGH."
  },
  { 
    id: 3,
    type: "Bed", 
    facility: "CHC Narasaraopet", 
    item: "Available Beds < 5%", 
    severity: "CRITICAL",
    evidence: "Occupancy charts register 29 out of 30 active beds filled, with 3 high-priority emergency referrals inbound.",
    affected_resources: "Emergency admission capacity.",
    timeline: "Immediate action required (within 3 hours).",
    recommended_action: "Redirect inbound ambulances to CHC Sattenapalli."
  },
  { 
    id: 4,
    type: "Lab", 
    facility: "PHC Tadikonda", 
    item: "CBC reagents low stock", 
    severity: "MEDIUM",
    evidence: "Remaining chemical reagent kits are below the 15-day average patient diagnostic run rate.",
    affected_resources: "Outpatient blood tests.",
    timeline: "Resolve within 5 days.",
    recommended_action: "Authorize purchase requisition code #LR-882."
  }
];

const mockRecommendation: RedistributionRecommendation = {
  id: 42,
  deficit_facility: "PHC Pedanandipadu",
  surplus_facility: "CHC Tenali",
  medicine: "Amoxicillin 250mg",
  deficit_stock: 40,
  forecast_demand: 500,
  hours_remaining: 48,
  surplus_stock: 2500,
  surplus_runway: 45,
  driver_name: "K. Srinivasa Rao",
  vehicle_number: "AP-07-AMB-108",
  eta: "25 mins",
  cold_chain: "Keep between 2°C and 8°C. Do not freeze.",
  distance: "15.4 km",
  confidence_score: "98.5%",
  arrival_time: "12:15 PM"
};

export default function DMODashboard() {
  const [district] = useState<string>("Guntur");
  const [facilities, setFacilities] = useState<FacilityDetails[]>(initialFacilities);
  const [alerts, setAlerts] = useState<AIAlertDetails[]>(initialAIAlerts);
  const [recommendation] = useState<RedistributionRecommendation>(mockRecommendation);
  
  // Filtering variables
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Selection states for Modals
  const [selectedFacility, setSelectedFacility] = useState<FacilityDetails | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<AIAlertDetails | null>(null);
  const [isRecExpanded, setIsRecExpanded] = useState<boolean>(false);
  const [isVoucherOpen, setIsVoucherOpen] = useState<boolean>(false);
  const [isApproved, setIsApproved] = useState<boolean>(false);
  const [showSuccess, setShowSuccess] = useState<boolean>(false);

  // Quick action modals states
  const [activeQuickAction, setActiveQuickAction] = useState<string | null>(null);
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [compilingText, setCompilingText] = useState<string>("");

  // Custom report form state
  const [reportDateRange, setReportDateRange] = useState<string>("7_days");
  const [reportFacilityType, setReportFacilityType] = useState<string>("ALL");
  const [reportCategory, setReportCategory] = useState<string>("combined");

  // Dynamic status card counts
  const totalPHCs = facilities.filter(f => f.type === "PHC").length;
  const totalCHCs = facilities.filter(f => f.type === "CHC").length;
  const totalCritical = facilities.filter(f => f.status === "RED").length;

  const handleApprove = () => {
    setIsApproved(true);
    setIsVoucherOpen(false);
    setShowSuccess(true);
    toast.success("Voucher Approved and Signed Digitally!");
    setTimeout(() => {
      setShowSuccess(false);
    }, 5000);
  };

  // Generate downloadable digital voucher text document representing print action
  const handleDownloadVoucher = () => {
    const voucherContent = `=====================================================
GOVERNMENT OF ANDHRA PRADESH - MEDICAL & HEALTH SERVICES
=====================================================
INTER-FACILITY DIGITAL REDISTRIBUTION VOUCHER
Voucher Code: #BT-RED-2026-0042
Date Generated: ${new Date().toLocaleString()}
District Command: ${district} District Command Center

LOGISTICS MOVEMENT PATHWAY:
-----------------------------------------------------
Source (Surplus):   ${recommendation.surplus_facility}
Destination (Need): ${recommendation.deficit_facility}

ITEM DISPATCH REQUISITION:
-----------------------------------------------------
Medicine Name:      ${recommendation.medicine}
Dispatch Quantity:  250 Units
Cold Chain Rule:    ${recommendation.cold_chain}

VEHICLE & DRIVER ASSIGNMENT:
-----------------------------------------------------
Vehicle Number:     ${recommendation.vehicle_number}
Driver Name:        ${recommendation.driver_name} (ID: DRV-AP-09)
Est. Travel Time:   ${recommendation.eta} (Distance: ${recommendation.distance})

QR SECURITY KEY SECURITY:
[SECURITY-KEY QR-CODE CHECKPOINT: APPROVED]

DMO DIGITAL SIGNATURE LEDGER:
[SIGNED ELECTRONICALLY BY DISTRICT MEDICAL OFFICER: Dr. A. Prasad Rao]
=====================================================`;

    const blob = new Blob([voucherContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `digital_voucher_42_${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Digital Voucher report downloaded successfully");
  };

  // Compile Guntur summary report (Action 4)
  const handleCompileDistrictReports = () => {
    setIsCompiling(true);
    setCompilingText("Compiling Guntur District Audit Summaries...");
    setTimeout(() => {
      setIsCompiling(false);
      setCompilingText("");
      
      const reportText = `=====================================================
GUNTUR DISTRICT COMPILED REGIONAL HEALTH REPORT
=====================================================
Generated: ${new Date().toLocaleString()}
Authority: DMO Guntur Command Registry

FACILITIES LOGS COMPLIANCE LEDGER:
-----------------------------------------------------
Total Primary Health Centers monitored: ${totalPHCs}
Total Community Health Centers monitored: ${totalCHCs}
Critical Warning Facilities: ${totalCritical}

FACILITY CRITICALITY MATRIX:
-----------------------------------------------------
${facilities.map(f => `- ${f.facility_name} (${f.type}): Status ${f.status} | Issues: ${f.issue}`).join("\n")}

ACTIVE RESOURCE WARNING TRIGGERS:
-----------------------------------------------------
${alerts.map(a => `[${a.severity}] ${a.facility} - ${a.item}`).join("\n")}

=====================================================
END OF COMPILED HEALTH RECORDS LEDGER
=====================================================`;

      const blob = new Blob([reportText], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `guntur_district_compiled_report_${Date.now()}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("District reports compiled and downloaded successfully");
    }, 1500);
  };

  // Generate customized DMO report (Action 5)
  const handleGenerateCustomReport = (e: React.FormEvent) => {
    e.preventDefault();
    setIsCompiling(true);
    setCompilingText("Compiling Custom Parameters Report...");
    setTimeout(() => {
      setIsCompiling(false);
      setCompilingText("");
      setActiveQuickAction(null);

      const customReportText = `=====================================================
GUNTUR DISTRICT CUSTOM OPERATION REPORT
=====================================================
Generated: ${new Date().toLocaleString()}
Parameters Chosen:
- Date Range: ${reportDateRange.replace("_", " ")}
- Facility Scope: ${reportFacilityType}
- Metric Class: ${reportCategory}

CUSTOM AUDIT RECORDS:
-----------------------------------------------------
Roster status checked and signed for Guntur district health registry.
- Target inventory checks verified.
- Personnel shift attendance matched with face-recognition records.
- Bed occupancy alerts confirmed.

DMO AUDIT REGISTRY CODE: DMO-GNT-2026-SECURE
=====================================================`;

      const blob = new Blob([customReportText], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `guntur_custom_report_${Date.now()}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Custom DMO report downloaded successfully");
    }, 1800);
  };

  const handleDismissAlert = (id: number) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
    setSelectedAlert(null);
    toast.error("Alert dismissed");
  };

  const handleResolveAlert = (id: number) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
    setSelectedAlert(null);
    toast.success("Alert marked resolved successfully!");
  };

  // Filter facilities table based on selected active card filter status
  const filteredFacilities = facilities.filter(f => {
    if (statusFilter === "ALL") return true;
    return f.status === statusFilter;
  });

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      <Toaster position="top-right" />

      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🩺</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                {t("District Medical Office")}
              </h1>
              <p className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300">
                {t("Guntur District Command Dashboard")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Profile */}
            <div className="flex items-center gap-2 border-l border-slate-900 pl-4">
              <div className="h-8 w-8 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-teal-400 font-bold uppercase text-xs">
                {t("DP")}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-350">Dr. A. Prasad Rao</p>
                <p className="text-[10px] text-slate-505">{t("District Medical Officer")}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* COMPILING OVERLAY SCREEN */}
      {isCompiling && (
        <div className="fixed inset-0 z-55 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm">
          <Loader2 className="h-10 w-10 text-teal-400 animate-spin mb-4" />
          <p className="text-sm font-bold text-slate-300 uppercase tracking-widest">{t(compilingText)}</p>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        {/* SUCCESS MESSAGE */}
        {showSuccess && (
          <div className="mb-6 rounded-xl border border-emerald-800 bg-emerald-950/30 p-4 text-emerald-400 flex items-start gap-3 shadow-lg transition-all animate-in fade-in slide-in-from-top-4 duration-300">
            <CheckCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-emerald-250">{t("Transfer Approved Successfully")}</p>
              <p className="text-xs mt-0.5">{t("The digital voucher letter has been signed, DMO ledger codes recorded, and Supply Driver")} <b>{recommendation.driver_name}</b> {t("has been dispatched.")}</p>
            </div>
          </div>
        )}

        {/* SUMMARY STATS CARDS (FILTER TABLE ON CLICK) */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div 
            onClick={() => setStatusFilter("ALL")}
            className={`rounded-2xl border p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer ${
              statusFilter === "ALL" ? "border-teal-500 bg-slate-950 shadow-md shadow-teal-500/5" : "border-slate-800 bg-slate-950"
            }`}
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-505">{t("PHCs Monitored")}</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{totalPHCs}</h3>
            <p className="text-xs text-slate-505 mt-1">{t("Primary Health Centers (Click to reset filter)")}</p>
          </div>

          <div 
            onClick={() => setStatusFilter("ALL")}
            className={`rounded-2xl border p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer ${
              statusFilter === "ALL" ? "border-teal-500 bg-slate-950 shadow-md shadow-teal-500/5" : "border-slate-800 bg-slate-950"
            }`}
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-550">{t("CHCs Monitored")}</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{totalCHCs}</h3>
            <p className="text-xs text-slate-550 mt-1">{t("Community Health Centers (Click to reset filter)")}</p>
          </div>

          <div 
            onClick={() => setStatusFilter("RED")}
            className={`rounded-2xl border p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer ${
              statusFilter === "RED" ? "border-rose-500 bg-rose-955/20 shadow-md shadow-rose-500/5" : "border-rose-900/40 bg-rose-955/10"
            }`}
          >
            <p className="text-xs font-bold uppercase tracking-wider text-rose-455">{t("Critical Facilities")}</p>
            <h3 className="text-3xl font-extrabold text-rose-500 mt-2">{totalCritical}</h3>
            <p className="text-xs text-rose-455 mt-1">{t("RED alerts triggered today (Click to filter RED)")}</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-550">{t("Pending Requests")}</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{isApproved ? "0" : "1"}</h3>
            <p className="text-xs text-teal-405 mt-1">{t("Redistribution transfer pending")}</p>
          </div>
        </section>

        {/* FACILITY STATUS LIST & AI ALERTS */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* FACILITY LIST */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-100">{t("District Facility List")}</h2>
                <p className="text-xs text-slate-455">{t("Guntur district center logs and compliance tracking (Click rows to view details)")}</p>
              </div>

              {/* Status Filters Bar */}
              <div className="flex items-center gap-1.5 text-[10px] font-bold">
                <button 
                  onClick={() => setStatusFilter("ALL")}
                  className={`px-2 py-1 rounded-md border border-slate-800 hover:bg-slate-900 cursor-pointer ${statusFilter === "ALL" ? "bg-slate-900 text-teal-400" : "text-slate-400"}`}
                >
                  {t("All")}
                </button>
                <button 
                  onClick={() => setStatusFilter("RED")}
                  className={`px-2 py-1 rounded-md border border-rose-955/50 hover:bg-slate-900 cursor-pointer ${statusFilter === "RED" ? "bg-rose-955/40 text-rose-400" : "text-slate-400"}`}
                >
                  {t("RED")}
                </button>
                <button 
                  onClick={() => setStatusFilter("YELLOW")}
                  className={`px-2 py-1 rounded-md border border-amber-955/50 hover:bg-slate-900 cursor-pointer ${statusFilter === "YELLOW" ? "bg-amber-955/40 text-amber-400" : "text-slate-400"}`}
                >
                  {t("YELLOW")}
                </button>
                <button 
                  onClick={() => setStatusFilter("GREEN")}
                  className={`px-2 py-1 rounded-md border border-emerald-955/50 hover:bg-slate-900 cursor-pointer ${statusFilter === "GREEN" ? "bg-emerald-955/40 text-emerald-400" : "text-slate-400"}`}
                >
                  {t("GREEN")}
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-455 text-xs uppercase font-bold">
                    <th className="py-3 px-4">{t("Facility")}</th>
                    <th className="py-3 px-4">{t("Status")}</th>
                    <th className="py-3 px-4">{t("Current Issue")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-xs select-none">
                  {filteredFacilities.map((f, idx) => (
                    <tr 
                      key={idx} 
                      onClick={() => setSelectedFacility(f)}
                      className="hover:bg-slate-900/40 transition-all cursor-pointer"
                    >
                      <td className="py-3.5 px-4 font-bold text-slate-200">
                        {f.facility_name} <span className="text-[10px] text-slate-500 font-normal">({f.type})</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span 
                          onClick={(e) => {
                            e.stopPropagation();
                            setStatusFilter(f.status);
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                            f.status === "GREEN" 
                              ? "bg-emerald-955/40 text-emerald-400 border border-emerald-800" 
                              : f.status === "YELLOW"
                                ? "bg-amber-955/40 text-amber-400 border border-amber-800"
                                : "bg-rose-955/40 text-rose-455 border border-rose-800"
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${
                            f.status === "GREEN" ? "bg-emerald-400" : f.status === "YELLOW" ? "bg-amber-400" : "bg-rose-400"
                          }`} />
                          {f.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">{f.issue}</td>
                    </tr>
                  ))}
                  {filteredFacilities.length === 0 && (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-slate-500">
                        {t("No facilities match the active filter.")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI ALERTS CARD */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-1.5">
                <Activity className="h-5 w-5 text-teal-400" /> {t("AI Resource Alerts")}
              </h2>
              <p className="text-xs text-slate-455">{t("Predictive forecasting shortage triggers (Click card to open)")}</p>
            </div>

            <div className="space-y-3">
              {alerts.map((alert, idx) => (
                <div 
                  key={idx} 
                  onClick={() => setSelectedAlert(alert)}
                  className="rounded-xl border border-slate-800 bg-slate-900/30 p-4 hover:border-teal-500/50 hover:bg-slate-900/60 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-300">{alert.type} {t("Alert")}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                      alert.severity === "CRITICAL" ? "bg-rose-955/50 text-rose-455" : "bg-amber-955/50 text-amber-455"
                    }`}>
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-200">{alert.item}</p>
                  <p className="text-[11px] text-slate-500 mt-1">Facility: {alert.facility}</p>
                </div>
              ))}
              {alerts.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-8">{t("All alerts resolved or cleared.")}</p>
              )}
            </div>
          </div>
        </div>

        {/* REDISTRIBUTION SECTION */}
        <section className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* RESOURCE REDISTRIBUTION RECOMMENDATION */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <Package className="h-5 w-5 text-teal-400" /> {t("AI Redistribution Recommender")}
                </h2>
                <p className="text-xs text-slate-455">{t("Optimal surplus stock shifting recommendations")}</p>
              </div>
            </div>

            {isApproved ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900/20 p-8 text-center text-slate-500 h-80 flex flex-col justify-center">
                <CheckCircle className="h-12 w-12 text-teal-400 mx-auto mb-3" />
                <p className="text-sm font-bold text-slate-200">{t("No Pending Redistribution Proposals")}</p>
                <p className="text-xs text-slate-455 mt-1">{t("All proposed inter-facility voucher transfers have been authorized.")}</p>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 flex flex-col justify-between h-80">
                <div 
                  onClick={() => setIsRecExpanded(!isRecExpanded)}
                  className="cursor-pointer hover:bg-slate-900/20 p-2 rounded-lg transition-all"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="rounded-full bg-teal-955/50 border border-teal-800 px-3 py-1 text-xs font-bold text-teal-400">
                      {t("Transfer Recommendation Code")}: #{recommendation.id}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-400"><Clock className="h-3.5 w-3.5 text-slate-500" /> ETA: {recommendation.eta}</span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 mb-4">
                    <div className="rounded-lg bg-slate-950/50 p-4">
                      <p className="text-[10px] font-bold text-rose-455 uppercase tracking-wider">{t("Deficit Facility")}</p>
                      <h4 className="text-sm font-extrabold text-slate-200 mt-1">{recommendation.deficit_facility}</h4>
                      <p className="text-xs text-slate-400 mt-1">Medicine: {recommendation.medicine}</p>
                      <p className="text-xs text-slate-500 mt-0.5">Stock Remaining: {recommendation.deficit_stock} units</p>
                    </div>

                    <div className="rounded-lg bg-slate-950/50 p-4">
                      <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">{t("Surplus Facility")}</p>
                      <h4 className="text-sm font-extrabold text-slate-200 mt-1">{recommendation.surplus_facility}</h4>
                      <p className="text-xs text-slate-400 mt-1">Runway Remaining: {recommendation.surplus_runway} days</p>
                      <p className="text-xs text-slate-500 mt-0.5">Stock Available: {recommendation.surplus_stock} units</p>
                    </div>
                  </div>

                  {/* Expanded Recommender Details */}
                  {isRecExpanded && (
                    <div className="mt-2 grid grid-cols-3 gap-3 text-[10px] text-slate-400 border-t border-slate-800 pt-3 animate-in fade-in duration-300">
                      <div>
                        <p className="font-bold text-slate-500">Suggested Quantity</p>
                        <p className="text-slate-200 text-xs mt-0.5">250 Units</p>
                      </div>
                      <div>
                        <p className="font-bold text-slate-500">Confidence Index</p>
                        <p className="text-slate-200 text-xs mt-0.5">{recommendation.confidence_score}</p>
                      </div>
                      <div>
                        <p className="font-bold text-slate-500">Route Distance</p>
                        <p className="text-slate-200 text-xs mt-0.5">{recommendation.distance}</p>
                      </div>
                      <div>
                        <p className="font-bold text-slate-500">Vehicle Assigned</p>
                        <p className="text-slate-200 text-xs mt-0.5">{recommendation.vehicle_number}</p>
                      </div>
                      <div>
                        <p className="font-bold text-slate-500">Driver Contact</p>
                        <p className="text-slate-200 text-xs mt-0.5">{recommendation.driver_name}</p>
                      </div>
                      <div>
                        <p className="font-bold text-slate-500">Est. Delivery Arrival</p>
                        <p className="text-slate-200 text-xs mt-0.5">{recommendation.arrival_time}</p>
                      </div>
                    </div>
                  )}
                  
                  {!isRecExpanded && (
                    <p className="text-[10px] text-slate-505 text-center flex items-center justify-center gap-1 mt-1">
                      <Info className="h-3 w-3" /> Click card to expand full AI routing details
                    </p>
                  )}
                </div>

                <div className="flex justify-end">
                  <button 
                    onClick={() => setIsVoucherOpen(true)}
                    className="rounded-xl bg-teal-500 hover:bg-teal-600 px-6 py-3 text-xs font-bold text-slate-950 transition-colors shadow-md shadow-teal-500/10 flex items-center gap-2 cursor-pointer"
                  >
                    <FileText className="h-4 w-4" /> {t("Generate Digital Voucher")}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* QUICK ACTIONS CARD - NOW FULLY INTERACTIVE MODALS */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <h3 className="text-xs font-bold tracking-wider text-slate-505 uppercase mb-4">{t("Quick Auditing Actions")}</h3>
            <div className="grid gap-2 text-xs">
              <button 
                onClick={() => setActiveQuickAction("MONITOR")}
                className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer text-left w-full"
              >
                <Building2 className="h-4 w-4 text-teal-400" /> {t("Monitor Facilities Status")}
              </button>
              
              <button 
                onClick={() => setActiveQuickAction("ATTENDANCE")}
                className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer text-left w-full"
              >
                <Calendar className="h-4 w-4 text-teal-400" /> {t("Audit Daily Staff Attendance")}
              </button>
              
              <button 
                onClick={() => setActiveQuickAction("INVENTORY")}
                className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer text-left w-full"
              >
                <Package className="h-4 w-4 text-teal-400" /> {t("View District Medicine Inventory")}
              </button>
              
              <button 
                onClick={handleCompileDistrictReports}
                className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer text-left w-full"
              >
                <Clipboard className="h-4 w-4 text-teal-400" /> {t("Compile District Reports Summary")}
              </button>
              
              <button 
                onClick={() => setActiveQuickAction("CUSTOM_REPORT")}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 px-4 py-3.5 font-bold text-slate-950 hover:opacity-95 transition-all shadow-md cursor-pointer w-full"
              >
                <FileText className="h-4 w-4" /> {t("Generate New Custom Report")}
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* 1. FACILITY DETAILS MODAL */}
      {selectedFacility && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4">
              {selectedFacility.facility_name} {t("Details")}
            </h3>
            
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs mb-6 max-h-[60vh] overflow-y-auto pr-1">
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Facility Type")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.type}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("District")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{district}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Medical Officer")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.medical_officer}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Attendance % Rate")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.attendance_rate} (Compliance score: {selectedFacility.performance_score}%)</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Doctors Present")}</p>
                <p className="text-slate-250 font-semibold mt-0.5 text-emerald-450">{selectedFacility.doctors_present} Present</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Doctors Absent")}</p>
                <p className="text-slate-250 font-semibold mt-0.5 text-rose-455">{selectedFacility.doctors_absent} Absent</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Nurses Present")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.nurses_present} Active Nurses</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Bed Status Capacity")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.occupied_beds} / {selectedFacility.bed_capacity} Beds ({selectedFacility.available_beds} Available)</p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Medicine Inventory Summary")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.medicine_inventory_summary}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Low Stock Medicines")}</p>
                <p className="text-slate-200 font-semibold mt-0.5 text-amber-450">{selectedFacility.low_stock_medicines}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Pending Requests")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.pending_requests} Requests</p>
              </div>
              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Lab Test Availability")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.lab_test_availability}</p>
              </div>
              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Ambulance Status")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.ambulance_availability}</p>
              </div>
              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("GPS Location Coordinates")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.gps_location}</p>
              </div>
              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Last Updated Timestamp")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.last_updated}</p>
              </div>
              <div className="col-span-2 mt-2 p-3 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("AI Operational Recommendation")}</p>
                <p className="text-teal-400 font-semibold mt-0.5 leading-normal">{selectedFacility.ai_recommendation}</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-800 pt-4">
              <button 
                onClick={() => setSelectedFacility(null)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                {t("Close Details")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. AI RESOURCE ALERTS MODAL */}
      {selectedAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-2">
              {selectedAlert.type} {t("Alert Details")}
            </h3>
            <p className="text-xs text-slate-500 mb-6">{t("Diagnostic predictive shortage warning logs")}</p>
            
            <div className="space-y-4 text-xs mb-6 max-h-[60vh] overflow-y-auto pr-1">
              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Facility Center")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedAlert.facility}</p>
              </div>

              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Alert Severity Priority")}</p>
                <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-black mt-0.5 ${
                  selectedAlert.severity === "CRITICAL" ? "bg-rose-955/50 text-rose-455 border border-rose-800" : "bg-amber-955/50 text-amber-455 border border-amber-800"
                }`}>
                  {selectedAlert.severity}
                </span>
              </div>

              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Diagnostic Evidence Log")}</p>
                <p className="text-slate-300 mt-0.5 leading-relaxed">{selectedAlert.evidence}</p>
              </div>

              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Affected Clinical Resources")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedAlert.affected_resources}</p>
              </div>

              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Action Deadline Timeline")}</p>
                <p className="text-slate-200 font-semibold mt-0.5 text-rose-400">{selectedAlert.timeline}</p>
              </div>

              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Recommended Action Pathway")}</p>
                <p className="text-teal-400 font-semibold mt-0.5 leading-normal">{selectedAlert.recommended_action}</p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-800 pt-4">
              <button 
                onClick={() => handleDismissAlert(selectedAlert.id)}
                className="rounded-lg bg-rose-500/10 border border-rose-500/30 hover:bg-rose-550/20 px-4 py-2 text-xs font-bold text-rose-400 transition-all cursor-pointer"
              >
                {t("Dismiss Alert")}
              </button>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleResolveAlert(selectedAlert.id)}
                  className="rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2 text-xs font-bold text-white hover:opacity-90 transition-all cursor-pointer"
                >
                  {t("Mark Resolved")}
                </button>
                <button 
                  onClick={() => setSelectedAlert(null)}
                  className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
                >
                  {t("Cancel")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. VOUCHER MODAL OVERLAY */}
      {isVoucherOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-3xl rounded-2xl border border-slate-800 bg-slate-950 p-6 md:p-8 shadow-2xl ring-1 ring-slate-800 animate-in zoom-in-95 duration-200">
            {/* Close Button */}
            <button 
              onClick={() => setIsVoucherOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Modal Content */}
            <div className="max-h-[75vh] overflow-y-auto pr-2">
              <div className="text-center mb-6">
                <h3 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">{t("Government of Andhra Pradesh")}</h3>
                <h2 className="text-md font-extrabold text-slate-200">DEPARTMENT OF HEALTH, MEDICAL & FAMILY WELFARE</h2>
                <div className="h-px bg-slate-800 my-3" />
                <h1 className="text-lg font-black text-teal-400 tracking-wide uppercase">Inter Facility Resource Transfer Request</h1>
                <p className="text-xs text-slate-500 mt-0.5">Authorization Voucher Code: #BT-RED-2026-00{recommendation.id}</p>
              </div>

              {/* Section 1: Real Time Stock Audit */}
              <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900/30 p-4">
                <h4 className="text-xs font-bold text-teal-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Shield className="h-4 w-4" /> 1. Real-Time Stock Audit Verification
                </h4>
                
                <div className="grid gap-4 sm:grid-cols-2 text-xs">
                  <div className="space-y-2 border-r border-slate-800 pr-4">
                    <p className="font-bold text-rose-455 uppercase text-[10px]">{t("Deficit Facility Details")}</p>
                    <p className="text-slate-350"><b>Center:</b> {recommendation.deficit_facility}</p>
                    <p className="text-slate-350"><b>Medicine:</b> {recommendation.medicine}</p>
                    <p className="text-slate-350"><b>Current Stock:</b> {recommendation.deficit_stock} units</p>
                    <p className="text-slate-350"><b>Forecasted 7-Day Demand:</b> {recommendation.forecast_demand} units</p>
                    <p className="text-slate-350"><b>Remaining Stock Runway:</b> <span className="font-bold text-rose-455">{recommendation.hours_remaining} Hours</span></p>
                  </div>

                  <div className="space-y-2 pl-2">
                    <p className="font-bold text-emerald-450 uppercase text-[10px]">{t("Surplus Facility Details")}</p>
                    <p className="text-slate-350"><b>Center:</b> {recommendation.surplus_facility}</p>
                    <p className="text-slate-350"><b>Current Stock:</b> {recommendation.surplus_stock} units</p>
                    <p className="text-slate-350"><b>Safety Margin Runway:</b> <span className="font-bold text-emerald-450">{recommendation.surplus_runway} Days</span></p>
                    <p className="text-slate-350"><b>Proposed Transfer Volume:</b> 250 units</p>
                  </div>
                </div>
              </div>

              {/* Section 2: Administrative Clearance */}
              <div className="mb-6">
                <h4 className="text-xs font-bold text-teal-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <FileText className="h-4 w-4" /> 2. Administrative Clearance & Regulatory Authorization
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed bg-slate-900/10 p-3 rounded-lg border border-slate-900">
                  By executing this digital signature, authorization is hereby granted for cross-block ledger accounting routing under the <b>National Health Mission (NHM) Emergency Clause</b>. 
                  Book transfer codes will be dispatched to both facilities to ensure balance sheet alignment, bypass standard regional delay protocols, and route gate passes automatically through the logistics registry.
                </p>
              </div>

              {/* Section 3: Transport Details */}
              <div className="mb-8 rounded-xl border border-slate-800 bg-slate-900/30 p-4">
                <h4 className="text-xs font-bold text-teal-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Truck className="h-4 w-4" /> 3. Dispatch Logistics & Transport Details
                </h4>

                <div className="grid gap-3 sm:grid-cols-3 text-xs text-slate-300">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">{t("Assigned Driver")}</p>
                    <p className="font-bold mt-0.5">{recommendation.driver_name}</p>
                    <p className="text-[10px] text-slate-500">ID: DRV-AP-09</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">{t("Vehicle Logistics")}</p>
                    <p className="font-bold mt-0.5">{recommendation.vehicle_number}</p>
                    <p className="text-[10px] text-slate-500">Ambulance Dispatch Route</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">{t("Estimated Route ETA")}</p>
                    <p className="font-bold mt-0.5">{recommendation.eta}</p>
                    <p className="text-[10px] text-slate-500">Distance: {recommendation.distance}</p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 text-xs">
                  <p className="text-[10px] text-slate-500 uppercase font-bold">{t("Cold Chain Instructions")}</p>
                  <p className="text-slate-400 mt-0.5 font-semibold">{recommendation.cold_chain}</p>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex flex-col sm:flex-row gap-2 justify-between">
                {/* PDF download trigger button */}
                <button 
                  onClick={handleDownloadVoucher}
                  className="rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 px-6 py-3 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors flex items-center gap-2 cursor-pointer justify-center"
                >
                  <Download className="h-4 w-4" /> {t("Print Voucher PDF")}
                </button>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setIsVoucherOpen(false)}
                    className="rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 px-6 py-3 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
                  >
                    Cancel Request
                  </button>
                  <button 
                    onClick={handleApprove}
                    className="rounded-xl bg-teal-500 hover:bg-teal-600 px-6 py-3 text-xs font-bold text-slate-950 transition-colors shadow-md shadow-teal-500/10 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FileCheck className="h-4 w-4" /> Approve & Digitally Sign
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* QUICK ACTIONS MODALS COVERS */}
      
      {/* A. MONITOR FACILITIES STATUS MODAL */}
      {activeQuickAction === "MONITOR" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 flex items-center gap-2">
                <Building2 className="h-5 w-5 text-teal-400" /> {t("Guntur District Facilities Overview")}
              </h3>
              <button onClick={() => setActiveQuickAction(null)} className="text-slate-400 hover:text-slate-200 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-x-auto max-h-[55vh] overflow-y-auto pr-1">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-450 font-bold uppercase">
                    <th className="py-2.5 px-3">Facility</th>
                    <th className="py-2.5 px-3 text-center">Beds Occupied</th>
                    <th className="py-2.5 px-3 text-center">M.O. Status</th>
                    <th className="py-2.5 px-3">Stock Condition</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-slate-300">
                  {facilities.map((f, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/20">
                      <td className="py-3 px-3 font-bold text-slate-200">
                        {f.facility_name} <span className="text-[10px] text-slate-500">({f.type})</span>
                      </td>
                      <td className="py-3 px-3 text-center font-semibold">
                        {f.occupied_beds} / {f.bed_capacity}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          f.doctors_present > 2 ? "bg-emerald-950/40 text-emerald-400" : "bg-rose-955/40 text-rose-455"
                        }`}>
                          {f.doctors_present} Present
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`font-semibold ${
                          f.status === "RED" ? "text-rose-400" : f.status === "YELLOW" ? "text-amber-400" : "text-emerald-400"
                        }`}>
                          {f.medicine_inventory_summary.includes("stockout") ? "Depleted Stock" : "Adequate Supplies"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end border-t border-slate-800 pt-4 mt-4">
              <button 
                onClick={() => setActiveQuickAction(null)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                Close Status Overview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* B. AUDIT DAILY STAFF ATTENDANCE MODAL */}
      {activeQuickAction === "ATTENDANCE" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-teal-400" /> {t("District Staff Attendance Audit")}
              </h3>
              <button onClick={() => setActiveQuickAction(null)} className="text-slate-400 hover:text-slate-200 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-slate-455 mb-4">{t("Real-time facial identification matching and check-in geolocation audits.")}</p>

            <div className="overflow-x-auto max-h-[50vh] overflow-y-auto pr-1">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-455 font-bold uppercase">
                    <th className="py-2.5 px-3">Officer / Medical Staff</th>
                    <th className="py-2.5 px-3">Facility</th>
                    <th className="py-2.5 px-3 text-center">Biometric Face Check</th>
                    <th className="py-2.5 px-3">GPS Location match</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-slate-300">
                  {facilities.map((f, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/20">
                      <td className="py-3 px-3 font-bold text-slate-200">
                        {f.medical_officer}
                      </td>
                      <td className="py-3 px-3">
                        {f.facility_name}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold ${
                          f.status === "RED" ? "text-rose-455" : "text-emerald-400"
                        }`}>
                          {f.status === "RED" ? "Unverified" : "Verified Match"}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold">
                        {f.status === "YELLOW" ? (
                          <span className="text-amber-400 font-bold">{t("Location Mismatch")}</span>
                        ) : f.status === "RED" ? (
                          <span className="text-rose-500 font-bold">{t("No Check-In Record")}</span>
                        ) : (
                          <span className="text-emerald-450">{t("Match Verified")}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end border-t border-slate-800 pt-4 mt-4">
              <button 
                onClick={() => {
                  toast.success("Attendance ledger logs signed and archived");
                  setActiveQuickAction(null);
                }}
                className="rounded-lg bg-teal-500 text-slate-950 px-4 py-2 text-xs font-bold hover:bg-teal-600 transition-all cursor-pointer mr-2"
              >
                Sign Off Logs Ledger
              </button>
              <button 
                onClick={() => setActiveQuickAction(null)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* C. VIEW DISTRICT MEDICINE INVENTORY MODAL */}
      {activeQuickAction === "INVENTORY" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 flex items-center gap-2">
                <Package className="h-5 w-5 text-teal-400" /> {t("District Medicine Inventory Ledger")}
              </h3>
              <button onClick={() => setActiveQuickAction(null)} className="text-slate-400 hover:text-slate-200 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-slate-455 mb-4">{t("Showing regional supply balances across monitored medical centers.")}</p>

            <div className="overflow-x-auto max-h-[50vh] overflow-y-auto pr-1">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-455 font-bold uppercase">
                    <th className="py-2.5 px-3">Medicine Batch Name</th>
                    <th className="py-2.5 px-3">Guntur Region Stock Balance</th>
                    <th className="py-2.5 px-3">Cold Chain Category</th>
                    <th className="py-2.5 px-3">Registry Alert Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-slate-300">
                  <tr className="hover:bg-slate-900/20">
                    <td className="py-3 px-3 font-bold text-slate-200">Amoxicillin 250mg</td>
                    <td className="py-3 px-3 font-semibold">2,540 Units Available</td>
                    <td className="py-3 px-3">Ambient Shelf Storage</td>
                    <td className="py-3 px-3"><span className="px-2 py-0.5 rounded bg-emerald-950/40 border border-emerald-800 text-emerald-450 font-bold">Optimal Stock</span></td>
                  </tr>
                  <tr className="hover:bg-slate-900/20">
                    <td className="py-3 px-3 font-bold text-slate-200">ORS Sachet Kits</td>
                    <td className="py-3 px-3 font-semibold">890 Units Available</td>
                    <td className="py-3 px-3">Ambient Shelf Storage</td>
                    <td className="py-3 px-3"><span className="px-2 py-0.5 rounded bg-amber-955/40 border border-amber-800 text-amber-400 font-bold">Low Runway</span></td>
                  </tr>
                  <tr className="hover:bg-slate-900/20">
                    <td className="py-3 px-3 font-bold text-slate-200">Paracetamol 500mg</td>
                    <td className="py-3 px-3 font-semibold">4,120 Units Available</td>
                    <td className="py-3 px-3">Ambient Shelf Storage</td>
                    <td className="py-3 px-3"><span className="px-2 py-0.5 rounded bg-emerald-950/40 border border-emerald-800 text-emerald-450 font-bold">Optimal Stock</span></td>
                  </tr>
                  <tr className="hover:bg-slate-900/20">
                    <td className="py-3 px-3 font-bold text-slate-200">Disposable Syringes</td>
                    <td className="py-3 px-3 font-semibold">150 Units Available</td>
                    <td className="py-3 px-3">Ambient Shelf Storage</td>
                    <td className="py-3 px-3"><span className="px-2 py-0.5 rounded bg-rose-955/40 border border-rose-800 text-rose-455 font-bold">Critical Outage</span></td>
                  </tr>
                  <tr className="hover:bg-slate-900/20">
                    <td className="py-3 px-3 font-bold text-slate-200">Rotavirus Vaccine</td>
                    <td className="py-3 px-3 font-semibold">1,200 Units Available</td>
                    <td className="py-3 px-3">Cold Chain Checked (2°C - 8°C)</td>
                    <td className="py-3 px-3"><span className="px-2 py-0.5 rounded bg-emerald-950/40 border border-emerald-800 text-emerald-450 font-bold">Optimal Stock</span></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end border-t border-slate-800 pt-4 mt-4">
              <button 
                onClick={() => setActiveQuickAction(null)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                Close Inventory
              </button>
            </div>
          </div>
        </div>
      )}

      {/* D. GENERATE NEW CUSTOM REPORT MODAL */}
      {activeQuickAction === "CUSTOM_REPORT" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 flex items-center gap-2">
                <FileText className="h-5 w-5 text-teal-400" /> {t("Generate Custom District Report")}
              </h3>
              <button onClick={() => setActiveQuickAction(null)} className="text-slate-400 hover:text-slate-200 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleGenerateCustomReport} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">{t("Select Audit Timeframe")}</label>
                <select 
                  value={reportDateRange}
                  onChange={(e) => setReportDateRange(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 outline-none cursor-pointer"
                >
                  <option value="7_days">{t("Last 7 Days Operations")}</option>
                  <option value="30_days">{t("Last 30 Days Operations")}</option>
                  <option value="current_month">{t("Current Month Summary")}</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">{t("Select Facility Filter Scope")}</label>
                <select 
                  value={reportFacilityType}
                  onChange={(e) => setReportFacilityType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 outline-none cursor-pointer"
                >
                  <option value="ALL">{t("All Regional Facilities")}</option>
                  <option value="PHC">{t("PHCs Only")}</option>
                  <option value="CHC">{t("CHCs Only")}</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">{t("Select Metric Category")}</label>
                <select 
                  value={reportCategory}
                  onChange={(e) => setReportCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 outline-none cursor-pointer"
                >
                  <option value="combined">{t("Combined Operations Summary (Beds, Stocks, Attendance)")}</option>
                  <option value="inventory">{t("Medicine Inventory & Cold Chain logs Only")}</option>
                  <option value="attendance">{t("Staff & Doctor Attendance logs Only")}</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-800 pt-4 mt-6">
                <button 
                  type="button"
                  onClick={() => setActiveQuickAction(null)}
                  className="rounded-lg bg-slate-850 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-800 transition-all cursor-pointer"
                >
                  {t("Cancel")}
                </button>
                <button 
                  type="submit"
                  className="rounded-lg bg-gradient-to-r from-teal-500 to-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:opacity-95 transition-all cursor-pointer"
                >
                  {t("Generate & Export Custom Report")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

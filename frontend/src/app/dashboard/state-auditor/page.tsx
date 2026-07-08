"use client";

import React, { useEffect, useState } from "react";
import { 
  Building2, 
  Map, 
  AlertTriangle, 
  FileText, 
  Download, 
  TrendingUp, 
  Bell, 
  Globe, 
  User, 
  ChevronRight, 
  ArrowRight,
  RefreshCw,
  Search,
  Sparkles,
  MapPin,
  Loader2,
  CheckCircle,
  XCircle,
  ChevronUp,
  ChevronDown
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { t } from "@/context/LanguageContext";

// Detailed interface for live facilities
interface FacilityDetails {
  facility_name: string;
  facility_type: "PHC" | "CHC";
  district: string;
  reason: string;
  medical_officer: string;
  bed_capacity: number;
  occupied_beds: number;
  available_beds: number;
  doctor_attendance: string;
  medicine_stock_summary: string;
  pending_stock_requests: number;
  lab_test_availability: string;
  ambulance_availability: string;
  critical_alerts: string;
  last_updated: string;
  gps_location: string;
  ai_risk_score: number;
  risk_level: "RED" | "YELLOW" | "GREEN";
  recommendation: string;
}

// AI Recommendation structure
interface AIRecommendation {
  id: number;
  recommendation: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  problem: string;
  evidence: string;
  affected_facilities: string;
  predicted_impact: string;
  suggested_redistribution: string;
  resolution_time: string;
}

// Notification Item structure
interface NotificationItem {
  id: number;
  title: string;
  message: string;
  priority: string;
  is_read: boolean;
  created_at: string;
}

// Rich Mock Data representing the regional health facilities
const initialFacilities: FacilityDetails[] = [
  {
    facility_name: "PHC Pedanandipadu",
    facility_type: "PHC",
    district: "Guntur",
    reason: "Critical stockouts and high worker absenteeism",
    medical_officer: "Dr. A. Srinivas",
    bed_capacity: 10,
    occupied_beds: 8,
    available_beds: 2,
    doctor_attendance: "2/5 Present (Critical)",
    medicine_stock_summary: "Critical stockout of ORS & Amoxicillin",
    pending_stock_requests: 3,
    lab_test_availability: "Malaria, Typhoid available",
    ambulance_availability: "1 Active (No driver)",
    critical_alerts: "Red Alert: Depleted essential drugs",
    last_updated: "10 mins ago",
    gps_location: "16.1764° N, 80.2655° E",
    ai_risk_score: 94,
    risk_level: "RED",
    recommendation: "Shift stock from CHC Tenali immediately."
  },
  {
    facility_name: "CHC Narasaraopet",
    facility_type: "CHC",
    district: "Guntur",
    reason: "No active doctors present today",
    medical_officer: "Dr. K. Prasanna",
    bed_capacity: 30,
    occupied_beds: 24,
    available_beds: 6,
    doctor_attendance: "0/8 Present (Emergency)",
    medicine_stock_summary: "Adequate stock, but no prescribing officer",
    pending_stock_requests: 1,
    lab_test_availability: "Full blood count, biochemistry offline",
    ambulance_availability: "2 Active, 1 on duty",
    critical_alerts: "Red Alert: Doctor absenteeism",
    last_updated: "1 hour ago",
    gps_location: "16.2417° N, 80.0483° E",
    ai_risk_score: 89,
    risk_level: "RED",
    recommendation: "Deploy temporary duty doctor from Guntur GGH."
  },
  {
    facility_name: "PHC Amaravathi",
    facility_type: "PHC",
    district: "Guntur",
    reason: "Low stock levels detected",
    medical_officer: "Dr. G. Lakshmi",
    bed_capacity: 12,
    occupied_beds: 5,
    available_beds: 7,
    doctor_attendance: "4/5 Present",
    medicine_stock_summary: "Essential drugs running low (under 15 days)",
    pending_stock_requests: 2,
    lab_test_availability: "Basic testing online",
    ambulance_availability: "1 Active",
    critical_alerts: "Yellow Alert: Low inventory threshold",
    last_updated: "30 mins ago",
    gps_location: "16.5744° N, 80.3575° E",
    ai_risk_score: 55,
    risk_level: "YELLOW",
    recommendation: "Generate automated replenishment stock request."
  },
  {
    facility_name: "CHC Sattenapalli",
    facility_type: "CHC",
    district: "Guntur",
    reason: "Slight delay in attendance logs",
    medical_officer: "Dr. P. Venkateswarlu",
    bed_capacity: 25,
    occupied_beds: 18,
    available_beds: 7,
    doctor_attendance: "6/10 Present",
    medicine_stock_summary: "Healthy stocks, minor vaccine lag",
    pending_stock_requests: 0,
    lab_test_availability: "All diagnostics operational",
    ambulance_availability: "2 Active",
    critical_alerts: "Yellow Alert: Log sync pending",
    last_updated: "2 hours ago",
    gps_location: "16.3989° N, 80.1497° E",
    ai_risk_score: 42,
    risk_level: "YELLOW",
    recommendation: "Trigger manual logs upload form from clerk terminal."
  },
  {
    facility_name: "PHC Mangalagiri",
    facility_type: "PHC",
    district: "Guntur",
    reason: "All metrics normal",
    medical_officer: "Dr. S. Ramakrishna",
    bed_capacity: 15,
    occupied_beds: 6,
    available_beds: 9,
    doctor_attendance: "5/5 Present",
    medicine_stock_summary: "Optimal stock levels",
    pending_stock_requests: 0,
    lab_test_availability: "All diagnostics operational",
    ambulance_availability: "1 Active",
    critical_alerts: "None",
    last_updated: "15 mins ago",
    gps_location: "16.4333° N, 80.5667° E",
    ai_risk_score: 12,
    risk_level: "GREEN",
    recommendation: "Maintain routine checks."
  },
  {
    facility_name: "PHC Tadikonda",
    facility_type: "PHC",
    district: "Guntur",
    reason: "All metrics normal",
    medical_officer: "Dr. M. Radha",
    bed_capacity: 10,
    occupied_beds: 3,
    available_beds: 7,
    doctor_attendance: "4/5 Present",
    medicine_stock_summary: "Optimal stock levels",
    pending_stock_requests: 0,
    lab_test_availability: "All diagnostics operational",
    ambulance_availability: "1 Active",
    critical_alerts: "None",
    last_updated: "45 mins ago",
    gps_location: "16.5050° N, 80.4550° E",
    ai_risk_score: 8,
    risk_level: "GREEN",
    recommendation: "Maintain routine checks."
  },
  {
    facility_name: "CHC Tenali",
    facility_type: "CHC",
    district: "Guntur",
    reason: "All metrics normal",
    medical_officer: "Dr. B. Prasad",
    bed_capacity: 40,
    occupied_beds: 20,
    available_beds: 20,
    doctor_attendance: "10/12 Present",
    medicine_stock_summary: "Overstock of essential medicines",
    pending_stock_requests: 0,
    lab_test_availability: "All diagnostics operational",
    ambulance_availability: "3 Active",
    critical_alerts: "None",
    last_updated: "10 mins ago",
    gps_location: "16.2431° N, 80.6406° E",
    ai_risk_score: 5,
    risk_level: "GREEN",
    recommendation: "Eligible for pharmaceutical redistribution."
  },
  {
    facility_name: "PHC Vijayawada East",
    facility_type: "PHC",
    district: "Krishna",
    reason: "All metrics normal",
    medical_officer: "Dr. Y. Naveen",
    bed_capacity: 15,
    occupied_beds: 5,
    available_beds: 10,
    doctor_attendance: "5/5 Present",
    medicine_stock_summary: "Optimal stock levels",
    pending_stock_requests: 0,
    lab_test_availability: "All diagnostics operational",
    ambulance_availability: "1 Active",
    critical_alerts: "None",
    last_updated: "1 hour ago",
    gps_location: "16.5062° N, 80.6480° E",
    ai_risk_score: 10,
    risk_level: "GREEN",
    recommendation: "Routine check optimal."
  },
  {
    facility_name: "CHC Machilipatnam",
    facility_type: "CHC",
    district: "Krishna",
    reason: "All metrics normal",
    medical_officer: "Dr. T. Suresh",
    bed_capacity: 35,
    occupied_beds: 12,
    available_beds: 23,
    doctor_attendance: "8/10 Present",
    medicine_stock_summary: "Healthy stocks",
    pending_stock_requests: 0,
    lab_test_availability: "All diagnostics operational",
    ambulance_availability: "2 Active",
    critical_alerts: "None",
    last_updated: "2 hours ago",
    gps_location: "16.1770° N, 81.1390° E",
    ai_risk_score: 14,
    risk_level: "GREEN",
    recommendation: "Maintain current supply levels."
  },
  {
    facility_name: "PHC Ongole North",
    facility_type: "PHC",
    district: "Prakasam",
    reason: "Low stock levels detected",
    medical_officer: "Dr. J. Sudhakar",
    bed_capacity: 10,
    occupied_beds: 6,
    available_beds: 4,
    doctor_attendance: "3/5 Present",
    medicine_stock_summary: "Antibiotics critical shortages",
    pending_stock_requests: 1,
    lab_test_availability: "Basic testing online",
    ambulance_availability: "1 Active",
    critical_alerts: "Yellow Alert: Low stock",
    last_updated: "3 hours ago",
    gps_location: "15.5057° N, 80.0499° E",
    ai_risk_score: 52,
    risk_level: "YELLOW",
    recommendation: "Ship replacement stock from CHC Markapur."
  },
  {
    facility_name: "CHC Nellore Central",
    facility_type: "CHC",
    district: "Nellore",
    reason: "Critical stockouts and high worker absenteeism",
    medical_officer: "Dr. S. Koteswara Rao",
    bed_capacity: 50,
    occupied_beds: 42,
    available_beds: 8,
    doctor_attendance: "3/15 Present (Severe Absenteeism)",
    medicine_stock_summary: "Critical shortages in saline bottles",
    pending_stock_requests: 4,
    lab_test_availability: "Diagnostic labs short-staffed",
    ambulance_availability: "3 Active, 2 driver shortage",
    critical_alerts: "Red Alert: Severe staff absenteeism",
    last_updated: "5 mins ago",
    gps_location: "14.4426° N, 79.9865° E",
    ai_risk_score: 95,
    risk_level: "RED",
    recommendation: "Deploy administrative warnings and temporary duty doctors."
  }
];

// AI Recommendations Mock list
const initialAIRecommendations: AIRecommendation[] = [
  {
    id: 1,
    recommendation: "Shift ORS and Amoxicillin from CHC Tenali to PHC Pedanandipadu (Overstock vs Out of stock)",
    priority: "HIGH",
    problem: "Pedanandipadu PHC is completely out of stock of ORS & Amoxicillin, facing active regional Dengue/Diarrhea outbreaks.",
    evidence: "CHC Tenali holds over 180 days of Amoxicillin surplus with low demand, while PHC Pedanandipadu inventory has been at zero for 4 days.",
    affected_facilities: "CHC Tenali (Origin) -> PHC Pedanandipadu (Destination)",
    predicted_impact: "Restores crucial antibiotic coverage for up to 350 regional patients, lowering emergency referral volume by 18%.",
    suggested_redistribution: "500 vials of Amoxicillin, 1,000 sachets of Oral Rehydration Salts (ORS).",
    resolution_time: "24 Hours (Logistics Routed)"
  },
  {
    id: 2,
    recommendation: "Recruit or redeploy Doctor to PHC Pedanandipadu (Dr. Ramesh Babu absent for 2 consecutive shifts)",
    priority: "HIGH",
    problem: "Zero medical practitioners present at PHC Pedanandipadu, halting clinical treatments & diagnostic report approvals.",
    evidence: "Facial attendance logs show consecutive missed shifts for the primary MO without formal leave authorization.",
    affected_facilities: "PHC Pedanandipadu",
    predicted_impact: "Ensures outpatient clinic remains active and legally complies with primary healthcare delivery regulations.",
    suggested_redistribution: "Redeploy 1 doctor from Guntur General Hospital for temporary duty.",
    resolution_time: "48 Hours"
  },
  {
    id: 3,
    recommendation: "Investigate absenteeism trends at Guntur district PHCs",
    priority: "MEDIUM",
    problem: "Worker check-in delay trends average 42 minutes across 3 neighboring clinics.",
    evidence: "GPS location records indicate staff checking in outside geographical center boundaries.",
    affected_facilities: "PHC Amaravathi, CHC Sattenapalli, PHC Tadikonda",
    predicted_impact: "Improves operational clinic check-ins and aligns work times with national health policies.",
    suggested_redistribution: "Issue automated warning alerts via operational registry terminals.",
    resolution_time: "7 Days"
  },
  {
    id: 4,
    recommendation: "Deploy Dengue Test Kits to Amaravathi PHC due to seasonal trend forecast warnings",
    priority: "HIGH",
    problem: "Anticipated surge in vector-borne fever cases based on local rainfall parameters.",
    evidence: "Predictive ML epidemiological models indicate 85% probability of spike in dengue cases within Guntur district.",
    affected_facilities: "PHC Amaravathi",
    predicted_impact: "Enables early patient diagnoses and controls outpatient mortality indices.",
    suggested_redistribution: "Deploy 200 Rapid Dengue Diagnostic Kits.",
    resolution_time: "3 Days"
  }
];

// District-wise scorecard metrics data
const initialDistrictMetrics = [
  { name: "Guntur", score: 92, status: "GREEN", phc_count: 5, chc_count: 3, attendance_rate: "94%", stock_index: "Healthy", alerts: 0, footfall: 1420 },
  { name: "Krishna", score: 87, status: "GREEN", phc_count: 4, chc_count: 2, attendance_rate: "90%", stock_index: "Optimal", alerts: 0, footfall: 1150 },
  { name: "Prakasam", score: 79, status: "YELLOW", phc_count: 3, chc_count: 1, attendance_rate: "82%", stock_index: "Understocked", alerts: 1, footfall: 850 },
  { name: "Nellore", score: 64, status: "RED", phc_count: 2, chc_count: 2, attendance_rate: "67%", stock_index: "Critical", alerts: 2, footfall: 920 }
];

export default function StateAuditorDashboard() {
  const [facilities, setFacilities] = useState<FacilityDetails[]>(initialFacilities);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>(initialAIRecommendations);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    { id: 1, title: "CRITICAL STOCK ALERT", message: "ORS depleted at PHC Pedanandipadu.", priority: "CRITICAL", is_read: false, created_at: "10 mins ago" },
    { id: 2, title: "ABSENTEEISM WARNING", message: "No doctor checked in at CHC Narasaraopet.", priority: "HIGH", is_read: false, created_at: "1 hour ago" }
  ]);

  // Loading flags
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [loadingText, setLoadingText] = useState<string>("");

  // Selectors for details modals
  const [selectedFacility, setSelectedFacility] = useState<FacilityDetails | null>(null);
  const [selectedRec, setSelectedRec] = useState<AIRecommendation | null>(null);
  
  // Highlighting card state
  const [highlightedFacility, setHighlightedFacility] = useState<string | null>(null);

  // Table filtering and sorting states
  const [sortField, setSortField] = useState<string>("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [tableData, setTableData] = useState(initialDistrictMetrics);

  // Comparison state
  const [isComparing, setIsComparing] = useState<boolean>(false);
  const [compareDistrictA, setCompareDistrictA] = useState<string>("Guntur");
  const [compareDistrictB, setCompareDistrictB] = useState<string>("Krishna");

  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false);

  // Dynamic calculations
  const uniqueDistricts = Array.from(new Set(facilities.map(f => f.district)));
  const totalDistricts = uniqueDistricts.length;
  const totalPHCs = facilities.filter(f => f.facility_type === "PHC").length;
  const totalCHCs = facilities.filter(f => f.facility_type === "CHC").length;
  const criticalCenters = facilities.filter(f => f.risk_level === "RED" || f.critical_alerts !== "None").length;

  // Handle Synchronize status
  const handleSyncStatus = () => {
    setIsSyncing(true);
    setLoadingText("Synchronizing State Registry Status...");
    setTimeout(() => {
      // Refresh mock datasets
      setFacilities([...initialFacilities]);
      setRecommendations([...initialAIRecommendations]);
      setNotifications([
        { id: 1, title: "CRITICAL STOCK ALERT", message: "ORS depleted at PHC Pedanandipadu.", priority: "CRITICAL", is_read: false, created_at: "1 min ago" },
        { id: 2, title: "ABSENTEEISM WARNING", message: "No doctor checked in at CHC Narasaraopet.", priority: "HIGH", is_read: false, created_at: "15 mins ago" },
        { id: 3, title: "REGIONAL OUTBREAK ALERT", message: "Rainfall indicators predict Dengue spikes in Guntur.", priority: "HIGH", is_read: false, created_at: "Just Now" }
      ]);
      setIsSyncing(false);
      setLoadingText("");
      toast.success("Dashboard synchronized successfully");
    }, 1200);
  };

  // Generate audit report download
  const handleGenerateAuditReport = () => {
    setIsSyncing(true);
    setLoadingText("Generating Regional Audit Summary PDF...");
    setTimeout(() => {
      setIsSyncing(false);
      setLoadingText("");
      
      // Generate formatted audit text file download
      const content = `=====================================================
UPAJ-AUSHADH REGIONAL MONITORED AUDIT REPORT
=====================================================
Generated Timestamp: ${new Date().toLocaleString()}
Auditor: Dr. K. Raghavan, Chief State Auditor
Jurisdiction Monitored: Andhra Pradesh State Command Center

JURISDICTION HEALTH METRICS SUMMARY:
-----------------------------------------------------
- Monitored Districts: ${totalDistricts} (${uniqueDistricts.join(", ")})
- Monitored PHC Facilities: ${totalPHCs}
- Monitored CHC Facilities: ${totalCHCs}
- Active Critical Alert Centers: ${criticalCenters}

CRITICAL RED LEVEL HEALTH CENTERS:
-----------------------------------------------------
${facilities.filter(f => f.risk_level === "RED").map(f => `- ${f.facility_name} (${f.district}): ${f.reason}`).join("\n")}

ACTIVE ML STOCK RECOMMENDATIONS:
-----------------------------------------------------
${recommendations.map(r => `[${r.priority} PRIORITY] ${r.recommendation}`).join("\n")}

=====================================================
END OF REPORT - OFFICIAL MONITORING LEDGER CODE REGISTRY
=====================================================`;

      const blob = new Blob([content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `health_audit_report_${Date.now()}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Audit Report Generated and Downloaded Successfully");
    }, 1500);
  };

  // Export State Certified PDF
  const handleExportStateCertifiedPDF = () => {
    setIsSyncing(true);
    setLoadingText("Generating Certified Government State Audit PDF...");
    setTimeout(() => {
      setIsSyncing(false);
      setLoadingText("");

      const content = `=====================================================
GOVERNMENT OF ANDHRA PRADESH STATE AUDIT CERTIFICATION
=====================================================
[SEAL PLACEHOLDER - STATE HEALTH MINISTRY OFFICE]

Certification Reference: AP-HEALTH-AUDIT-${Date.now()}
Audit Date: ${new Date().toDateString()}
Auditor In Charge: Dr. K. Raghavan, Chief Auditor AP Ministry

Operational Facilities Registry Summary:
Totalmonitored districts count: ${totalDistricts}
Total Primary Health Centers monitored: ${totalPHCs}
Total Community Health Centers monitored: ${totalCHCs}

State Audit Findings & Flagged Incidents:
- Critical RED level outages confirmed at: ${facilities.filter(f => f.risk_level === "RED").map(f => f.facility_name).join(", ")}
- Personnel absenteeism reports dispatched to district medical offices.

Recommendations Compliance Status:
AI/ML Redistribution Vouchers pending confirmation.

-----------------------------------------------------
DIGITAL SIGNATURE SECURE LEDGER KEYS:
[SIGNED SECURE AP STATE AUDITOR LEDGER KEY: 0x9B8C5D3]
=====================================================`;

      const blob = new Blob([content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `certified_state_audit_${Date.now()}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("State Certification PDF Export Completed");
    }, 1800);
  };

  // Approve AI Recommendation
  const handleApproveRecommendation = (id: number) => {
    setRecommendations(prev => prev.filter(r => r.id !== id));
    setSelectedRec(null);
    toast.success("Recommendation approved! Redistribution voucher dispatched.");
  };

  // Dismiss AI Recommendation
  const handleDismissRecommendation = (id: number) => {
    setRecommendations(prev => prev.filter(r => r.id !== id));
    setSelectedRec(null);
    toast.error("Recommendation dismissed");
  };

  // Table Sorting logic
  const handleSort = (field: string) => {
    const isAsc = sortField === field && sortOrder === "asc";
    const order = isAsc ? "desc" : "asc";
    setSortField(field);
    setSortOrder(order);

    const sorted = [...tableData].sort((a: any, b: any) => {
      if (field === "name") {
        return order === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
      } else if (field === "score") {
        return order === "asc" ? a.score - b.score : b.score - a.score;
      } else if (field === "status") {
        return order === "asc" ? a.status.localeCompare(b.status) : b.status.localeCompare(a.status);
      }
      return 0;
    });
    setTableData(sorted);
  };

  // Filter and search table performance records
  const filteredTableData = tableData.filter(row => {
    const matchesSearch = row.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === "ALL" || row.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  // Get data for selected comparison districts
  const districtAData = initialDistrictMetrics.find(d => d.name === compareDistrictA) || initialDistrictMetrics[0];
  const districtBData = initialDistrictMetrics.find(d => d.name === compareDistrictB) || initialDistrictMetrics[1];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      <Toaster position="top-right" />

      {/* HEADER SECTION */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🏛️</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                {t("State Health Ministry Auditor")}
              </h1>
              <p className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">
                {t("Andhra Pradesh State Jurisdiction")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative rounded-full border border-slate-800 bg-slate-900 p-2 text-slate-350 hover:text-slate-100 focus:outline-none transition-colors cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {notifications.length > 0 && (
                  <span className="absolute right-0 top-0 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-slate-950" />
                )}
              </button>
              
              {notificationsOpen && (
                <div className="absolute right-0 mt-3 w-80 rounded-xl border border-slate-800 bg-slate-950 p-4 shadow-2xl ring-1 ring-slate-800 z-50">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-200">{t("Notifications")}</h3>
                    <span className="rounded-full bg-rose-955/50 px-2 py-0.5 text-xs text-rose-400">
                      {notifications.length} {t("Alerts")}
                    </span>
                  </div>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {notifications.map((n) => (
                      <div key={n.id} className="rounded-lg border border-slate-800 bg-slate-900/50 p-2.5 text-xs">
                        <div className="flex items-center justify-between font-bold text-rose-450 mb-1">
                          <span>{n.title}</span>
                          <span className="text-[10px] text-slate-500 font-normal">{n.created_at}</span>
                        </div>
                        <p className="text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
              <div className="h-8 w-8 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-teal-400 font-bold uppercase text-xs">
                {t("DK")}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-300">Dr. K. Raghavan</p>
                <p className="text-[10px] text-slate-505">{t("Chief Auditor")}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* LOADING OVERLAY SCREEN */}
      {isSyncing && (
        <div className="fixed inset-0 z-55 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm">
          <Loader2 className="h-10 w-10 text-teal-400 animate-spin mb-4" />
          <p className="text-sm font-bold text-slate-300 uppercase tracking-widest">{t(loadingText)}</p>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* SUMMARY STATS CARDS */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Map className="h-24 w-24" />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-505">{t("Total Districts")}</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{totalDistricts}</h3>
            <p className="text-xs text-teal-405 mt-1">{t("Andhra Pradesh state jurisdiction")}</p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Building2 className="h-24 w-24" />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-505">{t("Total PHCs")}</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{totalPHCs}</h3>
            <p className="text-xs text-slate-450 mt-1">{t("Primary Health Centers")}</p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Building2 className="h-24 w-24" />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-505">{t("Total CHCs")}</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{totalCHCs}</h3>
            <p className="text-xs text-slate-450 mt-1">{t("Community Health Centers")}</p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-rose-900/50 bg-rose-955/20 p-6 transition-all hover:scale-[1.02] duration-300">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <AlertTriangle className="h-24 w-24 text-rose-500" />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-rose-455">{t("Critical Centers")}</p>
            <h3 className="text-3xl font-extrabold text-rose-500 mt-2">{criticalCenters}</h3>
            <p className="text-xs text-rose-455 mt-1">{t("Red alert warnings triggered")}</p>
          </div>
        </section>

        {/* MAIN GRID */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* LIVE CENTER STATUS */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-100">{t("Live Center Status Summary")}</h2>
                <p className="text-xs text-slate-450">{t("Real-time health status grouping across PHCs and CHCs")}</p>
              </div>
              <button 
                onClick={handleSyncStatus} 
                className="flex items-center gap-1.5 rounded-lg border border-slate-800 px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3 w-3 animate-spin-slow" /> {t("Sync Status")}
              </button>
            </div>

            <div className="space-y-6">
              {/* RED ALERTS */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-rose-500 animate-pulse" />
                  <h3 className="text-xs font-bold tracking-wider text-rose-505 uppercase">{t("Critical Facilities (RED Alert)")}</h3>
                </div>
                <div className="space-y-2">
                  {facilities.filter(f => f.risk_level === "RED").map((f, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => setHighlightedFacility(f.facility_name)}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between rounded-xl border p-4 transition-all cursor-pointer ${
                        highlightedFacility === f.facility_name 
                          ? "ring-2 ring-rose-500 border-rose-500 bg-rose-955/20" 
                          : "border-rose-955/40 bg-rose-955/10 hover:bg-rose-955/20"
                      }`}
                    >
                      <div className="mb-2 sm:mb-0">
                        <p className="text-sm font-bold text-slate-200">{f.facility_name}</p>
                        <p className="text-xs text-slate-500">District: {f.district} | <span className="text-rose-455 font-semibold">{f.reason}</span></p>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFacility(f);
                        }}
                        className="flex items-center gap-1 text-xs font-bold text-rose-455 hover:text-rose-350 outline-none cursor-pointer"
                      >
                        {t("View Details")} <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* YELLOW ALERTS */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-amber-500" />
                  <h3 className="text-xs font-bold tracking-wider text-amber-505 uppercase">{t("Attention Required (YELLOW Alert)")}</h3>
                </div>
                <div className="space-y-2">
                  {facilities.filter(f => f.risk_level === "YELLOW").map((f, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => setHighlightedFacility(f.facility_name)}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between rounded-xl border p-4 transition-all cursor-pointer ${
                        highlightedFacility === f.facility_name 
                          ? "ring-2 ring-amber-500 border-amber-500 bg-amber-955/20" 
                          : "border-amber-955/40 bg-amber-955/10 hover:bg-amber-955/20"
                      }`}
                    >
                      <div className="mb-2 sm:mb-0">
                        <p className="text-sm font-bold text-slate-200">{f.facility_name}</p>
                        <p className="text-xs text-slate-500">District: {f.district} | <span className="text-amber-455 font-semibold">{f.reason}</span></p>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFacility(f);
                        }}
                        className="flex items-center gap-1 text-xs font-bold text-amber-455 hover:text-amber-300 outline-none cursor-pointer"
                      >
                        {t("View Details")} <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* GREEN STATUS */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <h3 className="text-xs font-bold tracking-wider text-emerald-505 uppercase">{t("Operational (GREEN Status)")}</h3>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {facilities.filter(f => f.risk_level === "GREEN").map((f, idx) => (
                    <div 
                      key={idx}
                      onClick={() => setHighlightedFacility(f.facility_name)}
                      className={`flex items-center justify-between rounded-xl border p-4 cursor-pointer transition-all ${
                        highlightedFacility === f.facility_name
                          ? "ring-2 ring-emerald-500 border-emerald-500 bg-slate-900/60"
                          : "border-slate-800 bg-slate-900/50 hover:bg-slate-900/80"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-200">{f.facility_name}</p>
                        <p className="text-xs text-slate-500">District: {f.district} | {f.reason}</p>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFacility(f);
                        }}
                        className="text-[10px] font-bold text-slate-450 hover:text-slate-300 cursor-pointer"
                      >
                        {t("Details")}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* AI RECOMMENDATIONS CARD */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            <div>
              <div className="mb-6 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-teal-400" />
                <div>
                  <h2 className="text-lg font-bold text-slate-100">{t("AI Recommendations")}</h2>
                  <p className="text-xs text-slate-455">{t("Aggregated ML recommendations")}</p>
                </div>
              </div>

              <div className="space-y-4">
                {recommendations.map((rec, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => setSelectedRec(rec)}
                    className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 hover:border-teal-500/50 hover:bg-slate-900/60 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        rec.priority === "HIGH" 
                          ? "bg-rose-955/60 text-rose-450 border border-rose-800" 
                          : "bg-amber-955/60 text-amber-455 border border-amber-800"
                      }`}>
                        {rec.priority} {t("PRIORITY")}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed font-semibold">{rec.recommendation}</p>
                  </div>
                ))}
                {recommendations.length === 0 && (
                  <p className="text-xs text-slate-500 text-center py-8">{t("All recommendations approved or dismissed.")}</p>
                )}
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="mt-8 pt-6 border-t border-slate-800">
              <h3 className="text-xs font-bold tracking-wider text-slate-505 uppercase mb-4">{t("Quick Auditing Actions")}</h3>
              <div className="grid gap-2">
                <button 
                  onClick={handleGenerateAuditReport}
                  className="flex items-center justify-between rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-3 text-xs font-bold text-white hover:opacity-90 transition-all shadow-md cursor-pointer"
                >
                  <span className="flex items-center gap-2"><FileText className="h-4 w-4" /> {t("Generate Audit Report")}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => setIsComparing(true)}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-xs font-bold text-slate-305 hover:text-slate-105 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2"><TrendingUp className="h-4 w-4" /> {t("Compare District Performance")}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button 
                  onClick={handleExportStateCertifiedPDF}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-xs font-bold text-slate-305 hover:text-slate-105 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2"><Download className="h-4 w-4" /> {t("Export certified State PDF")}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* DISTRICT PERFORMANCE TABLE */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
          <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">{t("District-wise Performance Matrices")}</h2>
              <p className="text-xs text-slate-455">{t("Consolidated healthcare delivery compliance scorecards")}</p>
            </div>
            
            {/* Search and Filters */}
            <div className="flex items-center gap-2 text-xs flex-wrap">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
                <input 
                  type="text"
                  placeholder={t("Search District...")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-2 text-slate-200 outline-none w-44 focus:border-teal-500/50"
                />
              </div>

              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 outline-none cursor-pointer"
              >
                <option value="ALL">{t("All Status")}</option>
                <option value="GREEN">{t("GREEN")}</option>
                <option value="YELLOW">{t("YELLOW")}</option>
                <option value="RED">{t("RED")}</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase font-bold select-none">
                  <th className="py-3 px-4 cursor-pointer hover:text-slate-200" onClick={() => handleSort("name")}>
                    {t("District")} {sortField === "name" && (sortOrder === "asc" ? "▲" : "▼")}
                  </th>
                  <th className="py-3 px-4 cursor-pointer hover:text-slate-200" onClick={() => handleSort("score")}>
                    {t("Compliance / Performance Score")} {sortField === "score" && (sortOrder === "asc" ? "▲" : "▼")}
                  </th>
                  <th className="py-3 px-4 cursor-pointer hover:text-slate-200" onClick={() => handleSort("status")}>
                    {t("Health Status")} {sortField === "status" && (sortOrder === "asc" ? "▲" : "▼")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 text-xs">
                {filteredTableData.map((d, idx) => (
                  <tr key={idx} className="hover:bg-slate-900/30 transition-all">
                    <td className="py-3.5 px-4 font-bold text-slate-200">{d.name}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-slate-300">{d.score}%</span>
                        <div className="h-2 w-32 rounded-full bg-slate-800 overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              d.status === "GREEN" ? "bg-emerald-500" : d.status === "YELLOW" ? "bg-amber-500" : "bg-rose-500"
                            }`}
                            style={{ width: `${d.score}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        d.status === "GREEN" 
                          ? "bg-emerald-950/50 text-emerald-400 border border-emerald-800" 
                          : d.status === "YELLOW"
                            ? "bg-amber-955/50 text-amber-455 border border-amber-800"
                            : "bg-rose-955/50 text-rose-455 border border-rose-800"
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          d.status === "GREEN" ? "bg-emerald-400" : d.status === "YELLOW" ? "bg-amber-400" : "bg-rose-400"
                        }`} />
                        {d.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredTableData.length === 0 && (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-slate-500">
                      {t("No matching performance metrics found.")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

      </main>

      {/* 1. VIEW DETAILS MODAL */}
      {selectedFacility && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-300 mb-4">
              {selectedFacility.facility_name} {t("Details")}
            </h3>
            
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs mb-6 max-h-[60vh] overflow-y-auto pr-1">
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Facility Type")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.facility_type}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("District")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.district}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Medical Officer")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.medical_officer}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Bed Status")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">
                  {selectedFacility.occupied_beds} / {selectedFacility.bed_capacity} {t("Beds")} ({selectedFacility.available_beds} {t("Available")})
                </p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Doctor Attendance")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.doctor_attendance}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Pending Stock Requests")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.pending_stock_requests}</p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Medicine Stock Summary")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.medicine_stock_summary}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Lab Test Availability")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.lab_test_availability}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Ambulance Status")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.ambulance_availability}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("GPS Coordinates")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.gps_location}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Last Synced")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedFacility.last_updated}</p>
              </div>
              <div className="col-span-2 p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 mt-2 flex items-center justify-between">
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("AI Risk Assessment")}</p>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                    Score: <b>{selectedFacility.ai_risk_score}</b> | Risk: 
                    <span className={`ml-1 font-bold ${
                      selectedFacility.risk_level === "RED" ? "text-rose-500" : selectedFacility.risk_level === "YELLOW" ? "text-amber-500" : "text-emerald-400"
                    }`}>
                      {selectedFacility.risk_level}
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[9px] font-black ${
                    selectedFacility.risk_level === "RED" ? "bg-rose-955/50 text-rose-455 border border-rose-800" : selectedFacility.risk_level === "YELLOW" ? "bg-amber-955/50 text-amber-455 border border-amber-800" : "bg-emerald-955/50 text-emerald-400 border border-emerald-800"
                  }`}>
                    {selectedFacility.risk_level}
                  </span>
                </div>
              </div>
              <div className="col-span-2 mt-1">
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Auditor Recommendation")}</p>
                <p className="text-slate-200 font-semibold mt-0.5 leading-normal">{selectedFacility.recommendation}</p>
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

      {/* 2. COMPARE DISTRICT PERFORMANCE MODAL */}
      {isComparing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-300 mb-2">
              {t("Compare District Performance")}
            </h3>
            <p className="text-xs text-slate-455 mb-6">{t("Side-by-side comparative diagnostics of monitored health sectors")}</p>

            <div className="grid grid-cols-2 gap-4 mb-6">
              {/* Selectors */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">{t("Select District A")}</label>
                <select 
                  value={compareDistrictA}
                  onChange={(e) => setCompareDistrictA(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none cursor-pointer"
                >
                  {initialDistrictMetrics.map(d => (
                    <option key={d.name} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">{t("Select District B")}</label>
                <select 
                  value={compareDistrictB}
                  onChange={(e) => setCompareDistrictB(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none cursor-pointer"
                >
                  {initialDistrictMetrics.map(d => (
                    <option key={d.name} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Comparison Side-by-Side Cards */}
            <div className="grid grid-cols-2 gap-4 text-xs mb-6 border-t border-b border-slate-800 py-4">
              <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/80">
                <h4 className="text-sm font-black text-teal-400 mb-3">{districtAData.name}</h4>
                <div className="space-y-2">
                  <p className="flex justify-between text-slate-400"><span>{t("PHCs Count")}:</span> <b className="text-slate-200">{districtAData.phc_count}</b></p>
                  <p className="flex justify-between text-slate-400"><span>{t("CHCs Count")}:</span> <b className="text-slate-200">{districtAData.chc_count}</b></p>
                  <p className="flex justify-between text-slate-400"><span>{t("Attendance Rate")}:</span> <b className="text-slate-200">{districtAData.attendance_rate}</b></p>
                  <p className="flex justify-between text-slate-400"><span>{t("Stock Status")}:</span> <b className="text-slate-200">{districtAData.stock_index}</b></p>
                  <p className="flex justify-between text-slate-400"><span>{t("Active Alerts")}:</span> <b className="text-rose-500">{districtAData.alerts}</b></p>
                  <p className="flex justify-between text-slate-400"><span>{t("Patient Footfall")}:</span> <b className="text-slate-200">{districtAData.footfall}</b></p>
                  <div className="pt-2 border-t border-slate-900 mt-2">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{t("Performance Index")}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <b className="text-slate-200">{districtAData.score}%</b>
                      <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full bg-teal-500" style={{ width: `${districtAData.score}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/80">
                <h4 className="text-sm font-black text-emerald-400 mb-3">{districtBData.name}</h4>
                <div className="space-y-2">
                  <p className="flex justify-between text-slate-400"><span>{t("PHCs Count")}:</span> <b className="text-slate-200">{districtBData.phc_count}</b></p>
                  <p className="flex justify-between text-slate-400"><span>{t("CHCs Count")}:</span> <b className="text-slate-200">{districtBData.chc_count}</b></p>
                  <p className="flex justify-between text-slate-400"><span>{t("Attendance Rate")}:</span> <b className="text-slate-200">{districtBData.attendance_rate}</b></p>
                  <p className="flex justify-between text-slate-400"><span>{t("Stock Status")}:</span> <b className="text-slate-200">{districtBData.stock_index}</b></p>
                  <p className="flex justify-between text-slate-400"><span>{t("Active Alerts")}:</span> <b className="text-rose-500">{districtBData.alerts}</b></p>
                  <p className="flex justify-between text-slate-400"><span>{t("Patient Footfall")}:</span> <b className="text-slate-200">{districtBData.footfall}</b></p>
                  <div className="pt-2 border-t border-slate-900 mt-2">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{t("Performance Index")}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <b className="text-slate-200">{districtBData.score}%</b>
                      <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: `${districtBData.score}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button 
                onClick={() => setIsComparing(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                {t("Close Comparison")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. AI RECOMMENDATION DETAILS SIDEBAR / PANEL MODAL */}
      {selectedRec && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-5 w-5 text-teal-400" />
              <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-300">
                {t("AI Monitored Recommendation")}
              </h3>
            </div>
            
            <div className="space-y-4 text-xs mb-6 max-h-[60vh] overflow-y-auto pr-1">
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Problem Statement")}</p>
                <p className="text-slate-200 font-semibold mt-0.5 leading-relaxed">{selectedRec.problem}</p>
              </div>

              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Evidence / Logs Logged")}</p>
                <p className="text-slate-200 font-semibold mt-0.5 leading-relaxed">{selectedRec.evidence}</p>
              </div>

              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Affected Monitored Facilities")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedRec.affected_facilities}</p>
              </div>

              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Suggested Redistribution")}</p>
                <p className="text-slate-200 font-semibold mt-0.5 bg-slate-950/60 p-2.5 rounded-lg border border-slate-850">{selectedRec.suggested_redistribution}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Predicted Impact Metric")}</p>
                  <p className="text-slate-200 font-semibold mt-0.5">{selectedRec.predicted_impact}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Est. Resolution Time")}</p>
                  <p className="text-slate-200 font-semibold mt-0.5">{selectedRec.resolution_time}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Recommendation Priority")}</p>
                  <p className="text-slate-200 font-semibold mt-0.5">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[9px] font-black ${
                      selectedRec.priority === "HIGH" ? "bg-rose-955/50 text-rose-455 border border-rose-800" : "bg-amber-955/50 text-amber-455 border border-amber-800"
                    }`}>
                      {selectedRec.priority}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-800 pt-4">
              <button 
                onClick={() => handleDismissRecommendation(selectedRec.id)}
                className="rounded-lg bg-rose-500/10 border border-rose-500/30 hover:bg-rose-550/20 px-4 py-2 text-xs font-bold text-rose-400 transition-all cursor-pointer"
              >
                {t("Dismiss")}
              </button>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setSelectedRec(null)}
                  className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
                >
                  {t("Cancel")}
                </button>
                <button 
                  onClick={() => handleApproveRecommendation(selectedRec.id)}
                  className="rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2 text-xs font-bold text-white hover:opacity-90 transition-all cursor-pointer"
                >
                  {t("Approve Recommendation")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

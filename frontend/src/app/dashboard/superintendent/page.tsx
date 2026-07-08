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
  Calendar, 
  Clipboard,
  Check,
  X,
  Users,
  Stethoscope,
  Sparkles,
  ClipboardList,
  Loader2,
  Download,
  Info,
  Clock
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";

interface StockRequest {
  id: number;
  medicine: string;
  quantity: number;
  reason: string;
  priority: string;
  requested_by: string;
  runway: string;
}

interface PatientItem {
  id: string;
  name: string;
  age: number;
  gender: string;
  time: string;
  department: string;
  triage: "RED" | "YELLOW" | "GREEN";
}

interface StaffCheckIn {
  name: string;
  role: string;
  time: string;
  gps: string;
  status: "Active" | "Late Check-in" | "Absent";
}

interface InventoryItem {
  name: string;
  quantity: number;
  expiry: string;
  shelf: string;
  status: "Optimal" | "Low Stock" | "Critical";
}

interface AIAlertDetails {
  id: number;
  type: string;
  item: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  evidence: string;
  impact: string;
  action: string;
}

const initialRequests: StockRequest[] = [
  { id: 1, medicine: "Amoxicillin 250mg", quantity: 500, reason: "Severe shortage due to respiratory spike", priority: "HIGH", requested_by: "S. Anusha (Pharmacist)", runway: "2 Days Remaining" },
  { id: 2, medicine: "ORS Packets", quantity: 1000, reason: "Dehydration case surge in monsoon season", priority: "HIGH", requested_by: "S. Anusha (Pharmacist)", runway: "4 Days Remaining" },
  { id: 3, medicine: "Paracetamol 500mg", quantity: 200, reason: "Standard replenishment", priority: "MEDIUM", requested_by: "S. Anusha (Pharmacist)", runway: "7 Days Remaining" }
];

const mockAttendance = [
  { role: "Doctors", present: 2, total: 2, status: "Normal" },
  { role: "Nurses", present: 5, total: 6, status: "Normal" },
  { role: "Lab Technicians", present: 1, total: 2, status: "Attention Required" },
  { role: "Clerks", present: 1, total: 1, status: "Normal" },
  { role: "Pharmacists", present: 1, total: 1, status: "Normal" }
];

const initialPatients: PatientItem[] = [
  { id: "P-101", name: "K. Ranga Rao", age: 45, gender: "Male", time: "09:15 AM", department: "General Medicine", triage: "YELLOW" },
  { id: "P-102", name: "S. Adilakshmi", age: 38, gender: "Female", time: "09:30 AM", department: "Pediatrics", triage: "RED" },
  { id: "P-103", name: "M. Venkatesh", age: 62, gender: "Male", time: "09:45 AM", department: "Emergency Ward", triage: "RED" },
  { id: "P-104", name: "Ch. Sireesha", age: 29, gender: "Female", time: "10:00 AM", department: "General Medicine", triage: "GREEN" },
  { id: "P-105", name: "G. Srinivasa Rao", age: 53, gender: "Male", time: "10:15 AM", department: "Outpatient Clinic", triage: "GREEN" }
];

const initialStaff: StaffCheckIn[] = [
  { name: "Dr. B. Prasad", role: "Doctors", time: "08:45 AM", gps: "Verified Match", status: "Active" },
  { name: "Dr. S. Anitha", role: "Doctors", time: "08:55 AM", gps: "Verified Match", status: "Active" },
  { name: "Nurse M. Karuna", role: "Nurses", time: "08:30 AM", gps: "Verified Match", status: "Active" },
  { name: "Nurse P. Rani", role: "Nurses", time: "09:12 AM", gps: "Verified Match", status: "Late Check-in" },
  { name: "Tech G. Ramu", role: "Lab Technicians", time: "09:00 AM", gps: "Verified Match", status: "Active" },
  { name: "Tech K. Mohan", role: "Lab Technicians", time: "-", gps: "-", status: "Absent" },
  { name: "Clerk Y. Siva", role: "Clerks", time: "08:40 AM", gps: "Verified Match", status: "Active" },
  { name: "Pharmacist S. Anusha", role: "Pharmacists", time: "08:35 AM", gps: "Verified Match", status: "Active" }
];

const initialInventory: InventoryItem[] = [
  { name: "Amoxicillin 250mg", quantity: 120, expiry: "May 2027", shelf: "Rack A-3", status: "Critical" },
  { name: "ORS Packet Kits", quantity: 340, expiry: "Oct 2027", shelf: "Rack B-1", status: "Low Stock" },
  { name: "Paracetamol 500mg", quantity: 1500, expiry: "Jan 2028", shelf: "Rack A-1", status: "Optimal" },
  { name: "CBC Reagent Chemical", quantity: 2, expiry: "Aug 2026", shelf: "Lab Shelf 4", status: "Low Stock" },
  { name: "Disposable Syringes", quantity: 800, expiry: "Dec 2028", shelf: "Rack C-2", status: "Optimal" }
];

const initialAIAlertsDetails: AIAlertDetails[] = [
  {
    id: 1,
    type: "Medicine",
    item: "Amoxicillin stock runway < 3 days",
    severity: "CRITICAL",
    evidence: "Average daily out-dispensing rate is 150 capsules, current inventory is at 120 capsules.",
    impact: "Halts primary bacterial infection treatments for pediatric outpatients.",
    action: "Authorize the pending Amoxicillin stock request #1 to trigger supply chain dispatch."
  },
  {
    id: 2,
    type: "Doctor",
    item: "Lab test delays forecast due to technician shortage",
    severity: "MEDIUM",
    evidence: "Lab Tech K. Mohan is absent, doubling the daily CBC tests turnaround time from 2 hours to 4 hours.",
    impact: "Delays critical diagnostic inputs for emergency and inpatient triage decisions.",
    action: "Deploy a backup lab assistant or request assistance from PHC Pedanandipadu."
  },
  {
    id: 3,
    type: "Bed",
    item: "General ward occupancy at 85%",
    severity: "LOW",
    evidence: "Occupied general ward beds are 17 out of 20.",
    impact: "Limited capacity in case of local traffic or seasonal outbreak surge.",
    action: "Review discharges and prepare temporary annex beds in pediatric clinic."
  }
];

export default function SuperintendentDashboard() {
  const [facilityName] = useState<string>("CHC Tenali");
  const [requests, setRequests] = useState<StockRequest[]>(initialRequests);
  const [alerts, setAlerts] = useState<AIAlertDetails[]>(initialAIAlertsDetails);

  // Loading triggers
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [compilingText, setCompilingText] = useState<string>("");

  // Dialog selection states
  const [selectedRequest, setSelectedRequest] = useState<StockRequest | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<AIAlertDetails | null>(null);
  const [selectedRoleAttendance, setSelectedRoleAttendance] = useState<string | null>(null);
  const [showPatientsModal, setShowPatientsModal] = useState<boolean>(false);
  const [showInventoryModal, setShowInventoryModal] = useState<boolean>(false);
  const [showVouchersModal, setShowVouchersModal] = useState<boolean>(false);

  const handleApprove = (id: number, med: string) => {
    setRequests(requests.filter(r => r.id !== id));
    setSelectedRequest(null);
    toast.success(`Request for ${med} signed and forwarded to Guntur DMO Supply Chain.`);
  };

  const handleReject = (id: number, med: string) => {
    setRequests(requests.filter(r => r.id !== id));
    setSelectedRequest(null);
    toast.error(`Request for ${med} rejected.`);
  };

  // Compile Facility Audit Report (Quick Action 4)
  const handleGenerateFacilityAuditReport = () => {
    setIsCompiling(true);
    setCompilingText("Generating Facility Audit Ledger...");
    setTimeout(() => {
      setIsCompiling(false);
      setCompilingText("");

      const content = `=====================================================
CHC TENALI CLINIC OPERATIONAL AUDIT LEDGER
=====================================================
Generated: ${new Date().toLocaleString()}
Facility Administrator: Dr. M. Koteswara Rao, Superintendent

CHC PATIENTS REGISTRY SUMMARY:
- Registered outpatients today: 48
- High-Priority triage cases active: 2

PHARMACY REQUISITION SUMMARY:
- Pending stock vouchers: ${requests.length}
${requests.map(r => `- ${r.medicine} (Qty: ${r.quantity}): ${r.reason}`).join("\n")}

STAFF DISPATCH CHECK-INS:
- Checked In Staff: 10 / 12 (83.3% compliance)
- Outstanding absentees flagged: 1 (Lab Technicians)

=====================================================
END OF CHC AUDIT LEDGER REPORT
=====================================================`;

      const blob = new Blob([content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `chc_tenali_audit_report_${Date.now()}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Facility Audit Report generated and downloaded");
    }, 1500);
  };

  // Print Staff Attendance Report (Quick Action 2)
  const handlePrintStaffAttendance = () => {
    setIsCompiling(true);
    setCompilingText("Compiling Staff Attendance Report...");
    setTimeout(() => {
      setIsCompiling(false);
      setCompilingText("");

      const content = `=====================================================
CHC TENALI STAFF ATTENDANCE REGISTRY
=====================================================
Date: ${new Date().toDateString()}
Active Shift Logs:

${initialStaff.map(s => `- ${s.name} (${s.role}): Check-In Time: ${s.time} | Geofencing: ${s.gps} | Status: ${s.status}`).join("\n")}

=====================================================
APPROVED BY FACILITY SUPERINTENDENT SIGNATURE:
Dr. M. Koteswara Rao
=====================================================`;

      const blob = new Blob([content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `chc_tenali_staff_attendance_${Date.now()}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Staff Attendance report downloaded successfully");
    }, 1200);
  };

  const handleDismissAlert = (id: number) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
    setSelectedAlert(null);
    toast.error("Alert dismissed");
  };

  const handleResolveAlert = (id: number) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
    setSelectedAlert(null);
    toast.success("Alert resolved successfully!");
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      <Toaster position="top-right" />

      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🏥</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                {t("Facility Command Center")}
              </h1>
              <p className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                {t("CHC Tenali Administrator Dashboard")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Profile */}
            <div className="flex items-center gap-2 border-l border-slate-900 pl-4">
              <div className="h-8 w-8 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-teal-400 font-bold uppercase text-xs">
                {t("MK")}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-350">Dr. M. Koteswara Rao</p>
                <p className="text-[10px] text-slate-505">{t("Superintendent")}</p>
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
        
        {/* SUMMARY STATS CARDS */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8 select-none">
          <div 
            onClick={() => setShowPatientsModal(true)}
            className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer hover:border-teal-500/30"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-505">{t("Today's Patients")}</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">48</h3>
            <p className="text-xs text-slate-505 mt-1">{t("Registrations & Footfall logs (Click to open list)")}</p>
          </div>

          <div 
            onClick={() => toast.success("Scroll to Pending Requests table below.")}
            className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-505">{t("Medicine Requests")}</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{requests.length}</h3>
            <p className="text-xs text-teal-405 mt-1">{t("Submitted by Pharmacist")}</p>
          </div>

          <div 
            onClick={() => setShowVouchersModal(true)}
            className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer hover:border-teal-500/30"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-505">{t("Pending Approvals")}</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{requests.length}</h3>
            <p className="text-xs text-slate-505 mt-1">{t("Vouchers requiring signature (Click to sign)")}</p>
          </div>

          <div 
            onClick={() => toast.success("Scroll to Staff Attendance Overview scorecard below.")}
            className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-505">{t("Staff Attendance")}</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">10 / 12</h3>
            <p className="text-xs text-emerald-400 mt-1">{t("83.3% check-in rate today")}</p>
          </div>
        </section>

        {/* MAIN PANEL GRID */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* PENDING STOCK REQUESTS */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-teal-400" /> {t("Pending Stock Requests")}
                </h2>
                <p className="text-xs text-slate-455">{t("Replenishment requests from Pharmacy registry (Click row to inspect details)")}</p>
              </div>
            </div>

            {requests.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900/20 p-8 text-center text-slate-500">
                <CheckCircle className="h-12 w-12 text-slate-600 mx-auto mb-3" />
                <p className="text-sm font-bold text-slate-200">{t("All Requests Cleared")}</p>
                <p className="text-xs mt-1">{t("No pending stock requests found for CHC Tenali.")}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs select-none">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-455 font-bold uppercase">
                      <th className="py-3 px-4">{t("Medicine")}</th>
                      <th className="py-3 px-4">{t("Quantity")}</th>
                      <th className="py-3 px-4">{t("Reason / Details")}</th>
                      <th className="py-3 px-4">{t("Priority")}</th>
                      <th className="py-3 px-4">{t("Requested By")}</th>
                      <th className="py-3 px-4 text-center">{t("Actions")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40">
                    {requests.map((r) => (
                      <tr 
                        key={r.id} 
                        onClick={() => setSelectedRequest(r)}
                        className="hover:bg-slate-900/40 transition-all cursor-pointer"
                      >
                        <td className="py-3.5 px-4 font-bold text-slate-200">{r.medicine}</td>
                        <td className="py-3.5 px-4 text-slate-300 font-semibold">{r.quantity}</td>
                        <td className="py-3.5 px-4 text-slate-400 max-w-xs truncate">{r.reason}</td>
                        <td className="py-3.5 px-4">
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            r.priority === "HIGH" ? "bg-rose-955/60 text-rose-455 border border-rose-800" : "bg-amber-955/60 text-amber-455 border border-amber-800"
                          }`}>
                            {r.priority}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-500">{r.requested_by}</td>
                        <td className="py-3.5 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-1">
                            <button 
                              onClick={() => handleApprove(r.id, r.medicine)}
                              className="rounded-lg bg-teal-500 hover:bg-teal-600 p-1.5 text-slate-950 transition-colors cursor-pointer"
                              title={t("Approve & Forward to Supply Chain")}
                            >
                              <Check className="h-3.5 w-3.5 font-bold" />
                            </button>
                            <button 
                              onClick={() => handleReject(r.id, r.medicine)}
                              className="rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-850 p-1.5 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                              title={t("Reject Request")}
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* QUICK AUDITING ACTIONS & PREDICTIVE ALERTS */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold tracking-wider text-slate-505 uppercase mb-4">{t("Quick Auditing Actions")}</h3>
              <div className="grid gap-2 text-xs">
                <button 
                  onClick={() => setShowVouchersModal(true)}
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer text-left w-full"
                >
                  <ClipboardList className="h-4 w-4 text-teal-400" /> {t("Approve Vouchers Requests")}
                </button>
                <button 
                  onClick={handlePrintStaffAttendance}
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer text-left w-full"
                >
                  <Calendar className="h-4 w-4 text-teal-400" /> {t("Print Staff Attendance Report")}
                </button>
                <button 
                  onClick={() => setShowInventoryModal(true)}
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 px-4 py-3.5 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer text-left w-full"
                >
                  <Package className="h-4 w-4 text-teal-400" /> {t("View Inventory Summary")}
                </button>
                <button 
                  onClick={handleGenerateFacilityAuditReport}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-3.5 font-bold text-slate-950 hover:opacity-95 transition-all shadow-md cursor-pointer w-full"
                >
                  <FileText className="h-4 w-4" /> {t("Generate Facility Audit Report")}
                </button>
              </div>
            </div>

            {/* AI PREDICTIVE ALERTS */}
            <div className="mt-8 pt-6 border-t border-slate-800">
              <div className="mb-4 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-teal-400" />
                <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">{t("AI Predictive Alerts")}</h3>
              </div>
              <div className="space-y-2 select-none">
                {alerts.map((a, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => setSelectedAlert(a)}
                    className="rounded-lg bg-slate-900/50 p-2.5 text-xs border border-slate-800 hover:border-teal-500/40 hover:bg-slate-900/80 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-300">{a.type} {t("Alert")}</span>
                      <span className={`text-[9px] font-bold ${
                        a.severity === "CRITICAL" ? "text-rose-455" : "text-amber-455"
                      }`}>{a.severity}</span>
                    </div>
                    <p className="text-slate-400 text-[11px] mt-0.5">{a.item}</p>
                  </div>
                ))}
                {alerts.length === 0 && (
                  <p className="text-[11px] text-slate-500 text-center py-4">{t("All alerts cleared.")}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* STAFF ATTENDANCE OVERVIEW */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
          <div className="mb-6 flex items-center gap-2">
            <Users className="h-5 w-5 text-teal-400" />
            <div>
              <h2 className="text-lg font-bold text-slate-100">{t("Staff Attendance Overview")}</h2>
              <p className="text-xs text-slate-455">{t("Shift logs for active clinical staff at CHC Tenali today (Click roles to view rosters)")}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 text-xs select-none">
            {mockAttendance.map((a, idx) => (
              <div 
                key={idx} 
                onClick={() => setSelectedRoleAttendance(a.role)}
                className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 hover:border-teal-500/50 hover:bg-slate-900/60 transition-all cursor-pointer"
              >
                <p className="font-bold text-slate-400">{a.role}</p>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-2xl font-extrabold text-slate-100">{a.present}</span>
                  <span className="text-slate-500">/ {a.total}</span>
                </div>
                <span className={`inline-block mt-2 rounded-full px-2 py-0.5 text-[9px] font-bold ${
                  a.status === "Normal" ? "bg-emerald-955/40 text-emerald-400" : "bg-amber-955/40 text-amber-455"
                }`}>
                  {a.status}
                </span>
              </div>
            ))}
          </div>
        </section>

      </main>

      {/* A. TODAY'S PATIENTS FOOTFALL MODAL */}
      {showPatientsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 flex items-center gap-2">
                <Users className="h-5 w-5 text-teal-400" /> {t("Today's Active Patient Footfall")}
              </h3>
              <button onClick={() => setShowPatientsModal(false)} className="text-slate-400 hover:text-slate-200 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-slate-455 mb-4">{t("Live outpatient queue registrations at CHC Tenali triage desks.")}</p>

            <div className="overflow-x-auto max-h-[50vh] overflow-y-auto pr-1">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-455 font-bold uppercase">
                    <th className="py-2 px-3">Patient ID</th>
                    <th className="py-2 px-3">Name</th>
                    <th className="py-2 px-3 text-center">Age / Sex</th>
                    <th className="py-2 px-3">Reg. Time</th>
                    <th className="py-2 px-3">Department</th>
                    <th className="py-2 px-3">Triage Risk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-slate-300">
                  {initialPatients.map((p, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/20">
                      <td className="py-3 px-3 font-semibold text-slate-400">{p.id}</td>
                      <td className="py-3 px-3 font-bold text-slate-200">{p.name}</td>
                      <td className="py-3 px-3 text-center">{p.age} / {p.gender}</td>
                      <td className="py-3 px-3">{p.time}</td>
                      <td className="py-3 px-3">{p.department}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black ${
                          p.triage === "RED" ? "bg-rose-955/50 text-rose-455 border border-rose-800" : p.triage === "YELLOW" ? "bg-amber-955/50 text-amber-455 border border-amber-800" : "bg-emerald-955/50 text-emerald-400 border border-emerald-800"
                        }`}>
                          {p.triage}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end border-t border-slate-800 pt-4 mt-4">
              <button 
                onClick={() => setShowPatientsModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                {t("Close")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* B. MEDICINE REQUEST DETAILS MODAL */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4">
              {selectedRequest.medicine} {t("Request Details")}
            </h3>
            
            <div className="space-y-4 text-xs mb-6 max-h-[60vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Required Quantity")}</p>
                  <p className="text-slate-200 font-semibold mt-0.5">{selectedRequest.quantity} Units</p>
                </div>
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Request Priority")}</p>
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-black mt-0.5 ${
                    selectedRequest.priority === "HIGH" ? "bg-rose-955/50 text-rose-455 border border-rose-800" : "bg-amber-955/50 text-amber-455 border border-amber-800"
                  }`}>
                    {selectedRequest.priority}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Reason for Replenishment")}</p>
                <p className="text-slate-300 mt-0.5 leading-relaxed">{selectedRequest.reason}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Requested Staff")}</p>
                  <p className="text-slate-200 font-semibold mt-0.5">{selectedRequest.requested_by}</p>
                </div>
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Current Inventory Runway")}</p>
                  <p className="text-rose-400 font-bold mt-0.5">{selectedRequest.runway}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-800 pt-4">
              <button 
                onClick={() => handleReject(selectedRequest.id, selectedRequest.medicine)}
                className="rounded-lg bg-rose-500/10 border border-rose-500/30 hover:bg-rose-550/20 px-4 py-2 text-xs font-bold text-rose-400 transition-all cursor-pointer"
              >
                {t("Reject Request")}
              </button>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleApprove(selectedRequest.id, selectedRequest.medicine)}
                  className="rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-bold text-slate-950 hover:opacity-95 transition-all cursor-pointer"
                >
                  {t("Sign & Forward Request")}
                </button>
                <button 
                  onClick={() => setSelectedRequest(null)}
                  className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
                >
                  {t("Cancel")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* C. PENDING APPROVAL VOUCHERS MODAL */}
      {showVouchersModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-teal-400" /> {t("Voucher Approvals Pending Signature")}
              </h3>
              <button onClick={() => setShowVouchersModal(false)} className="text-slate-400 hover:text-slate-200 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-slate-455 mb-4">{t("The following medicine replenishment orders require your digital sign-off to transmit to the district.")}</p>

            <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
              {requests.map((r) => (
                <div key={r.id} className="p-4 rounded-xl border border-slate-800 bg-slate-950/40 flex items-center justify-between gap-4">
                  <div className="text-xs">
                    <p className="font-bold text-slate-200 text-sm">{r.medicine}</p>
                    <p className="text-slate-400 mt-1">Quantity: <b>{r.quantity}</b> | Priority: <span className="text-rose-400 font-semibold">{r.priority}</span></p>
                    <p className="text-slate-500 mt-0.5">Details: {r.reason}</p>
                  </div>

                  <button 
                    onClick={() => handleApprove(r.id, r.medicine)}
                    className="flex items-center gap-1.5 rounded-lg bg-teal-500 hover:bg-teal-650 px-3.5 py-2 text-xs font-bold text-slate-950 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Check className="h-3.5 w-3.5" /> {t("Sign & Send")}
                  </button>
                </div>
              ))}
              {requests.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-8">{t("No pending vouchers awaiting signature.")}</p>
              )}
            </div>

            <div className="flex items-center justify-end border-t border-slate-800 pt-4 mt-4">
              <button 
                onClick={() => setShowVouchersModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                {t("Close")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* D. VIEW INVENTORY SUMMARY MODAL */}
      {showInventoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 flex items-center gap-2">
                <Package className="h-5 w-5 text-teal-400" /> {t("CHC Tenali Inventory Summary")}
              </h3>
              <button onClick={() => setShowInventoryModal(false)} className="text-slate-400 hover:text-slate-200 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-slate-455 mb-4">{t("Pharmacy shelf stocks and reagent kit balances verified on last gatepass check.")}</p>

            <div className="overflow-x-auto max-h-[50vh] overflow-y-auto pr-1">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-455 font-bold uppercase">
                    <th className="py-2 px-3">Medicine Batch</th>
                    <th className="py-2 px-3">Available Stock</th>
                    <th className="py-2 px-3">Shelf Location</th>
                    <th className="py-2 px-3">Alert Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-slate-300">
                  {initialInventory.map((i, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/20">
                      <td className="py-3 px-3 font-bold text-slate-200">{i.name}</td>
                      <td className="py-3 px-3 font-semibold">{i.quantity} Units</td>
                      <td className="py-3 px-3">{i.shelf}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black ${
                          i.status === "Critical" ? "bg-rose-955/50 text-rose-455 border border-rose-800" : i.status === "Low Stock" ? "bg-amber-955/50 text-amber-455 border border-amber-800" : "bg-emerald-955/50 text-emerald-400 border border-emerald-800"
                        }`}>
                          {i.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end border-t border-slate-800 pt-4 mt-4">
              <button 
                onClick={() => setShowInventoryModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                {t("Close")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* E. AI PREDICTIVE ALERT DETAILS MODAL */}
      {selectedAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-5 w-5 text-teal-400" />
              <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300">
                {selectedAlert.type} {t("Predictive Alert")}
              </h3>
            </div>
            
            <div className="space-y-4 text-xs mb-6 max-h-[60vh] overflow-y-auto pr-1">
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Warning Incident")}</p>
                <p className="text-slate-200 font-bold text-sm mt-0.5">{selectedAlert.item}</p>
              </div>

              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("ML Forecasting Evidence")}</p>
                <p className="text-slate-300 mt-0.5 leading-relaxed">{selectedAlert.evidence}</p>
              </div>

              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Predicted Impact Risk")}</p>
                <p className="text-rose-400 font-semibold mt-0.5">{selectedAlert.impact}</p>
              </div>

              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Suggested Mitigation Action")}</p>
                <p className="text-teal-400 font-semibold mt-0.5 leading-normal">{selectedAlert.action}</p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-800 pt-4">
              <button 
                onClick={() => handleDismissAlert(selectedAlert.id)}
                className="rounded-lg bg-rose-500/10 border border-rose-500/30 hover:bg-rose-550/20 px-4 py-2 text-xs font-bold text-rose-400 transition-all cursor-pointer"
              >
                {t("Dismiss Warning")}
              </button>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleResolveAlert(selectedAlert.id)}
                  className="rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-bold text-slate-950 hover:opacity-95 transition-all cursor-pointer"
                >
                  {t("Execute Action")}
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

      {/* F. STAFF ROSTER DETAILS MODAL */}
      {selectedRoleAttendance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 flex items-center gap-2">
                <Users className="h-5 w-5 text-teal-400" /> {selectedRoleAttendance} {t("Registry Roster")}
              </h3>
              <button onClick={() => setSelectedRoleAttendance(null)} className="text-slate-400 hover:text-slate-200 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-x-auto max-h-[50vh] overflow-y-auto pr-1">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-455 font-bold uppercase">
                    <th className="py-2 px-3">Employee Name</th>
                    <th className="py-2 px-3">Check-In Time</th>
                    <th className="py-2 px-3">Geofencing Audit</th>
                    <th className="py-2 px-3">Shift Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-slate-300">
                  {initialStaff.filter(s => s.role === selectedRoleAttendance).map((s, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/20">
                      <td className="py-3 px-3 font-bold text-slate-200">{s.name}</td>
                      <td className="py-3 px-3">{s.time}</td>
                      <td className="py-3 px-3 font-semibold text-teal-450">{s.gps}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black ${
                          s.status === "Active" ? "bg-emerald-955/50 text-emerald-400 border border-emerald-800" : s.status === "Late Check-in" ? "bg-amber-955/50 text-amber-455 border border-amber-800" : "bg-rose-955/50 text-rose-455 border border-rose-800"
                        }`}>
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {initialStaff.filter(s => s.role === selectedRoleAttendance).length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-500">
                        {t("No employee logs found for this role.")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end border-t border-slate-800 pt-4 mt-4">
              <button 
                onClick={() => setSelectedRoleAttendance(null)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                {t("Close")}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

"use client";

import React, { useState } from "react";
import { t } from "@/context/LanguageContext";
import { 
  FileText, 
  Download, 
  Printer, 
  Calendar, 
  Filter, 
  Database, 
  User, 
  CheckCircle, 
  FileSpreadsheet, 
  ChevronRight, 
  RefreshCw, 
  Activity, 
  TrendingUp,
  MapPin
} from "lucide-react";

// List of all mock reports grouped by role
const reportsConfig = {
  STATE_AUDITOR: [
    { id: "sa-1", name: "State Performance Report", desc: "Overall state metrics scorecard" },
    { id: "sa-2", name: "District Performance Report", desc: "Comparative district healthcare indicators" },
    { id: "sa-3", name: "Facility Status Report", desc: "Red/Yellow/Green facility classifications" },
    { id: "sa-4", name: "Attendance Compliance Report", desc: "Audits on biometric check-ins" },
    { id: "sa-5", name: "Medicine Availability Report", desc: "Master stock level warnings" },
    { id: "sa-6", name: "AI Recommendation Report", desc: "Redistribution and optimization summary" }
  ],
  DMO: [
    { id: "dmo-1", name: "District Summary Report", desc: "General health indices tracker" },
    { id: "dmo-2", name: "Medicine Redistribution Report", desc: "Inter-facility transfer logs" },
    { id: "dmo-3", name: "Attendance Report", desc: "District employee logs audit" },
    { id: "dmo-4", name: "Critical Facilities Report", desc: "Red alert triggers log" },
    { id: "dmo-5", name: "Lab Availability Report", desc: "Diagnostic kits stock lists" }
  ],
  SUPERINTENDENT: [
    { id: "su-1", name: "Facility Performance Report", desc: "Primary metrics checkup" },
    { id: "su-2", name: "Medicine Requests Log", desc: "Pharmacist submissions history" },
    { id: "su-3", name: "Attendance Report", desc: "Worker check-in timeline records" },
    { id: "su-4", name: "Inventory Report", desc: "Local stock level analysis" },
    { id: "su-5", name: "Daily Patient Footfall", desc: "OPD/IPD logs details" }
  ],
  PHARMACIST: [
    { id: "ph-1", name: "Inventory Report", desc: "Full catalog quantities status" },
    { id: "ph-2", name: "Expired Medicines Log", desc: "Expiring batch disposal clearance" },
    { id: "ph-3", name: "Low Stock Report", desc: "Items below critical reorder limits" },
    { id: "ph-4", name: "Request History Log", desc: "Superintendent stock requests" }
  ],
  DOCTOR: [
    { id: "doc-1", name: "Attendance Report", desc: "Personal check-in timesheet" },
    { id: "doc-2", name: "Patient Statistics", desc: "Outpatients OPD logs summary" },
    { id: "doc-3", name: "Disease Trend Report", desc: "Aggregated outbreak predictions" }
  ],
  NURSE: [
    { id: "nr-1", name: "Bed Availability Report", desc: "Wards occupancy logs status" },
    { id: "nr-2", name: "Patient Footfall Log", desc: "Diagnostics registers checkups" },
    { id: "nr-3", name: "Attendance Report", desc: "Duty shift check-in timesheet" }
  ],
  LAB_TECHNICIAN: [
    { id: "lab-1", name: "Lab Availability Report", desc: "Pathology diagnostic catalogs" },
    { id: "lab-2", name: "Test Kit Report", desc: "Reagent kits remaining numbers" },
    { id: "lab-3", name: "Equipment Status Log", desc: "Machinery uptime & maintenance logs" }
  ],
  AMBULANCE_DRIVER: [
    { id: "amb-1", name: "Trip Report", desc: "Emergency transport summaries" },
    { id: "amb-2", name: "Completed Trips Log", desc: "History of patient drop-offs" },
    { id: "amb-3", name: "Travel History Log", desc: "GPS mileage logs tracking" }
  ],
  SUPPLY_DRIVER: [
    { id: "sd-1", name: "Delivery Report", desc: "Redistribution consignment runs" },
    { id: "sd-2", name: "Completed Deliveries", desc: "Voucher transfer completions logs" },
    { id: "sd-3", name: "Pending Deliveries", desc: "Active packages in transit" }
  ]
};

export default function ReportsPage() {
  const [selectedRole, setSelectedRole] = useState<string>("STATE_AUDITOR");
  const [selectedReportId, setSelectedReportId] = useState<string>("sa-1");
  
  // Filtering states
  const [startDate, setStartDate] = useState<string>("2026-07-01");
  const [endDate, setEndDate] = useState<string>("2026-07-07");
  const [facilityFilter, setFacilityFilter] = useState<string>("All Facilities");
  const [districtFilter, setDistrictFilter] = useState<string>("Guntur");

  const [bannerMsg, setBannerMsg] = useState<string>("");

  const handleGenerate = () => {
    const reportName = Object.values(reportsConfig)
      .flat()
      .find(r => r.id === selectedReportId)?.name || "Selected Report";
    
    setBannerMsg(`Report generated successfully: ${reportName} (Scope: ${districtFilter} | ${facilityFilter})`);
    setTimeout(() => setBannerMsg(""), 5000);
  };

  const handleRoleChange = (role: string) => {
    setSelectedRole(role);
    // Auto-select first report in list
    const firstReport = reportsConfig[role as keyof typeof reportsConfig]?.[0];
    if (firstReport) {
      setSelectedReportId(firstReport.id);
    }
  };

  const currentReportName = Object.values(reportsConfig)
    .flat()
    .find(r => r.id === selectedReportId)?.name || "State Performance Report";

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-xl">📊</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">{t("Reports Center")}</h1>
              <p className="text-sm font-extrabold text-slate-205">
                Centralized Health Analytics Desk
              </p>
            </div>
          </div>

          {/* Active Profile select helper */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-bold hidden sm:inline">Current Role:</span>
            <select
              value={selectedRole}
              onChange={(e) => handleRoleChange(e.target.value)}
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-teal-400 font-bold cursor-pointer focus:outline-none"
            >
              <option value="STATE_AUDITOR">STATE AUDITOR</option>
              <option value="DMO">DMO</option>
              <option value="SUPERINTENDENT">SUPERINTENDENT</option>
              <option value="PHARMACIST">PHARMACIST</option>
              <option value="DOCTOR">DOCTOR</option>
              <option value="NURSE">NURSE</option>
              <option value="LAB_TECHNICIAN">LAB TECHNICIAN</option>
              <option value="AMBULANCE_DRIVER">AMBULANCE DRIVER</option>
              <option value="SUPPLY_DRIVER">SUPPLY DRIVER</option>
            </select>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* BANNER NOTIFICATION */}
        {bannerMsg && (
          <div className="mb-6 rounded-xl border border-teal-850 bg-teal-950/30 p-4 text-teal-400 flex items-start gap-3 shadow-lg transition-all animate-in fade-in slide-in-from-top-4 duration-300">
            <CheckCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-teal-200">System Notification</p>
              <p className="text-xs mt-0.5">{bannerMsg}</p>
            </div>
          </div>
        )}

        {/* CONTROLS & FILTERING BAR */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950 p-4 mb-8 grid gap-4 sm:grid-cols-2 md:grid-cols-5 text-xs">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Start Date</label>
            <input 
              type="date" 
              value={startDate} 
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-slate-300 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">End Date</label>
            <input 
              type="date" 
              value={endDate} 
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-slate-300 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">District Scope</label>
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value="Guntur">Guntur District</option>
              <option value="Krishna">Krishna District</option>
              <option value="Prakasam">Prakasam District</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Facility Scope</label>
            <select
              value={facilityFilter}
              onChange={(e) => setFacilityFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value="All Facilities">All Facilities</option>
              <option value="CHC Tenali">CHC Tenali</option>
              <option value="PHC Amaravathi">PHC Amaravathi</option>
              <option value="PHC Mangalagiri">PHC Mangalagiri</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={handleGenerate}
              className="w-full rounded-xl bg-teal-500 hover:bg-teal-600 py-2.5 text-slate-950 font-black tracking-wider uppercase transition-all shadow-md shadow-teal-500/10 flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Compile Report
            </button>
          </div>
        </section>

        {/* WORKSPACE MAIN GRID */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* LEFT SIDEBAR: REPORT CONFIG SELECTION */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            <div>
              <div className="mb-6">
                <h2 className="text-base font-bold text-slate-100 uppercase tracking-wider text-slate-455">Reports Catalogue</h2>
                <p className="text-xs text-slate-400">Available reports configured for your profile role</p>
              </div>

              <div className="space-y-2">
                {reportsConfig[selectedRole as keyof typeof reportsConfig]?.map((report) => (
                  <button
                    key={report.id}
                    onClick={() => setSelectedReportId(report.id)}
                    className={`w-full rounded-xl p-3 text-left border transition-all flex items-center justify-between text-xs ${
                      selectedReportId === report.id
                        ? "bg-slate-900 border-teal-500/30 text-teal-400"
                        : "bg-slate-950 border-slate-900 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <div>
                      <p className="font-bold">{report.name}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">{report.desc}</p>
                    </div>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="mt-8 pt-6 border-t border-slate-900 text-xs text-slate-400">
              <span className="font-bold text-slate-500 block mb-2 uppercase text-[10px]">Registry Shortcuts</span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <button className="flex flex-col items-center justify-center p-2 rounded-lg border border-slate-800 bg-slate-900 hover:text-slate-200 transition-colors">
                  <Download className="h-4 w-4 mb-1 text-teal-400" /> PDF
                </button>
                <button className="flex flex-col items-center justify-center p-2 rounded-lg border border-slate-800 bg-slate-900 hover:text-slate-200 transition-colors">
                  <FileSpreadsheet className="h-4 w-4 mb-1 text-teal-400" /> CSV
                </button>
                <button className="flex flex-col items-center justify-center p-2 rounded-lg border border-slate-800 bg-slate-900 hover:text-slate-200 transition-colors">
                  <Printer className="h-4 w-4 mb-1 text-teal-400" /> Print
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT PREVIEW AREA */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between">
            <div>
              <div className="mb-6 flex items-center justify-between border-b border-slate-900 pb-4">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Document Preview</span>
                  <h2 className="text-lg font-black text-slate-200 mt-0.5">{currentReportName}</h2>
                </div>
                <div className="flex gap-2">
                  <button className="rounded-lg bg-slate-900 border border-slate-800 p-2 text-slate-400 hover:text-slate-200">
                    <Download className="h-4 w-4" />
                  </button>
                  <button className="rounded-lg bg-slate-900 border border-slate-800 p-2 text-slate-400 hover:text-slate-200">
                    <Printer className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* MOCK REPORT CONTENT DETAILS */}
              <div className="space-y-6 text-xs text-slate-350">
                
                {/* Meta details */}
                <div className="grid gap-4 sm:grid-cols-3 bg-slate-900/40 p-4 rounded-xl border border-slate-850">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold">Generated At</span>
                    <p className="font-bold text-slate-300 mt-0.5">07 July 2026</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold">District / Scope</span>
                    <p className="font-bold text-slate-300 mt-0.5">{districtFilter} | {facilityFilter}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold">Registry Status</span>
                    <p className="font-bold text-emerald-400 mt-0.5">Certified & Verified</p>
                  </div>
                </div>

                {/* Mock Data Dashboard stats */}
                <div>
                  <h3 className="text-xs font-bold text-teal-400 uppercase tracking-wider mb-3">Auditing Parameters</h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-900 bg-slate-900/20 p-4">
                      <p className="font-bold text-slate-400">Total Records Sampled</p>
                      <p className="text-xl font-extrabold text-slate-100 mt-1">1,245</p>
                    </div>
                    <div className="rounded-xl border border-slate-900 bg-slate-900/20 p-4">
                      <p className="font-bold text-slate-400">Compliance Rate Checked</p>
                      <p className="text-xl font-extrabold text-slate-100 mt-1">94.8%</p>
                    </div>
                  </div>
                </div>

                {/* Mock chart layout via custom divs */}
                <div>
                  <h3 className="text-xs font-bold text-teal-400 uppercase tracking-wider mb-3">Weekly Delivery Variance Trends</h3>
                  <div className="h-28 rounded-xl bg-slate-900/60 p-4 border border-slate-850 flex items-end justify-between gap-2">
                    <div className="h-[40%] w-full bg-slate-800 hover:bg-teal-500 rounded-t transition-all relative group">
                      <span className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-[9px] bg-slate-950 p-1 rounded hidden group-hover:block font-bold">40%</span>
                    </div>
                    <div className="h-[65%] w-full bg-slate-800 hover:bg-teal-500 rounded-t transition-all relative group">
                      <span className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-[9px] bg-slate-950 p-1 rounded hidden group-hover:block font-bold">65%</span>
                    </div>
                    <div className="h-[80%] w-full bg-slate-800 hover:bg-teal-500 rounded-t transition-all relative group">
                      <span className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-[9px] bg-slate-950 p-1 rounded hidden group-hover:block font-bold">80%</span>
                    </div>
                    <div className="h-[50%] w-full bg-slate-800 hover:bg-teal-500 rounded-t transition-all relative group">
                      <span className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-[9px] bg-slate-950 p-1 rounded hidden group-hover:block font-bold">50%</span>
                    </div>
                    <div className="h-[95%] w-full bg-teal-500/40 border border-teal-500/80 rounded-t relative group">
                      <span className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-[9px] bg-slate-950 p-1 rounded hidden group-hover:block font-bold">95%</span>
                    </div>
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-500 mt-1 px-1">
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri (Today)</span>
                  </div>
                </div>

              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-900 flex justify-end gap-2 text-xs font-bold">
              <button className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-slate-350 hover:text-slate-100 flex items-center gap-1.5 transition-colors">
                <Printer className="h-4 w-4" /> Print Document
              </button>
              <button className="rounded-xl bg-teal-500 hover:bg-teal-600 px-5 py-2.5 text-slate-950 flex items-center gap-1.5 transition-colors shadow-md shadow-teal-500/10">
                <Download className="h-4 w-4" /> Download Certified PDF
              </button>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

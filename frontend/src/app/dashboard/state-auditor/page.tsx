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
  Sparkles
} from "lucide-react";

// Types matching the dashboard schema
interface FacilityStatusItem {
  facility_name: string;
  district: string;
  reason: string;
}

interface AIRecommendation {
  recommendation: string;
  priority: string;
}

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  priority: string;
  is_read: boolean;
  created_at: string;
}

interface DashboardData {
  summary: {
    total_districts: number;
    total_phcs: number;
    total_chcs: number;
    critical_centers_count: number;
  };
  grouped_facilities: {
    GREEN: FacilityStatusItem[];
    YELLOW: FacilityStatusItem[];
    RED: FacilityStatusItem[];
  };
  ai_recommendations: AIRecommendation[];
  notifications: NotificationItem[];
}

// Fallback Mock Data
const mockDashboardData: DashboardData = {
  summary: {
    total_districts: 1,
    total_phcs: 4,
    total_chcs: 2,
    critical_centers_count: 2
  },
  grouped_facilities: {
    GREEN: [
      { facility_name: "PHC Mangalagiri", district: "Guntur", reason: "All metrics normal" },
      { facility_name: "PHC Tadikonda", district: "Guntur", reason: "All metrics normal" }
    ],
    YELLOW: [
      { facility_name: "PHC Amaravathi", district: "Guntur", reason: "Low stock levels detected" },
      { facility_name: "CHC Sattenapalli", district: "Guntur", reason: "Slight delay in attendance logs" }
    ],
    RED: [
      { facility_name: "PHC Pedanandipadu", district: "Guntur", reason: "Critical stockouts and high worker absenteeism" },
      { facility_name: "CHC Narasaraopet", district: "Guntur", reason: "No active doctors present today" }
    ]
  },
  ai_recommendations: [
    { recommendation: "Shift ORS and Amoxicillin from CHC Tenali to PHC Pedanandipadu (Overstock vs Out of stock)", priority: "HIGH" },
    { recommendation: "Recruit or redeploy Doctor to PHC Pedanandipadu (Dr. Ramesh Babu absent for 2 consecutive shifts)", priority: "HIGH" },
    { recommendation: "Investigate absenteeism trends at Guntur district PHCs", priority: "MEDIUM" },
    { recommendation: "Deploy Dengue Test Kits to Amaravathi PHC due to seasonal trend forecast warnings", priority: "HIGH" }
  ],
  notifications: [
    { id: 1, title: "CRITICAL STOCK ALERT", message: "ORS depleted at PHC Pedanandipadu.", priority: "CRITICAL", is_read: false, created_at: "10 mins ago" },
    { id: 2, title: "ABSENTEEISM WARNING", message: "No doctor checked in at CHC Narasaraopet.", priority: "HIGH", is_read: false, created_at: "1 hour ago" }
  ]
};

const districtPerformanceData = [
  { name: "Guntur", score: 92, status: "GREEN" },
  { name: "Krishna", score: 87, status: "GREEN" },
  { name: "Prakasam", score: 79, status: "YELLOW" },
  { name: "Nellore", score: 64, status: "RED" }
];

export default function StateAuditorDashboard() {
  const [data, setData] = useState<DashboardData>(mockDashboardData);
  const [loading, setLoading] = useState<boolean>(true);
  const [language, setLanguage] = useState<string>("English");
  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("Andhra Pradesh");

  // Fetch real data on mount
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Pointing to FastAPI local development server
        const res = await fetch("http://localhost:8000/api/dashboard/state-auditor", {
          headers: {
            // Include mock bearer token to pass check_current_user dependencies
            "Authorization": "Bearer mock_token"
          }
        });
        if (res.ok) {
          const fetchedData = await res.json();
          setData(fetchedData);
        } else {
          console.warn("Unable to fetch dashboard API. Falling back to mock datasets.");
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      {/* HEADER SECTION */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🏛️</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                State Health Ministry Auditor
              </h1>
              <p className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">
                {searchQuery} State Command Center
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
            <div className="relative">
              <button 
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative rounded-full border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:text-slate-100 focus:outline-none transition-colors"
              >
                <Bell className="h-4 w-4" />
                {data.notifications.length > 0 && (
                  <span className="absolute right-0 top-0 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-slate-950" />
                )}
              </button>
              
              {notificationsOpen && (
                <div className="absolute right-0 mt-3 w-80 rounded-xl border border-slate-800 bg-slate-950 p-4 shadow-2xl ring-1 ring-slate-800">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-200">Notifications</h3>
                    <span className="rounded-full bg-rose-950/50 px-2 py-0.5 text-xs text-rose-400">
                      {data.notifications.length} Alerts
                    </span>
                  </div>
                  <div className="space-y-3">
                    {data.notifications.map((n) => (
                      <div key={n.id} className="rounded-lg border border-slate-800 bg-slate-900/50 p-2 text-xs">
                        <div className="flex items-center justify-between font-bold text-rose-400 mb-1">
                          <span>{n.title}</span>
                          <span className="text-[10px] text-slate-500 font-normal">{n.created_at}</span>
                        </div>
                        <p className="text-slate-400">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
              <div className="h-8 w-8 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-teal-400 font-bold">
                <User className="h-4 w-4" />
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-300">Dr. K. Raghavan</p>
                <p className="text-[10px] text-slate-500">Chief Auditor</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* SUMMARY CARDS */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Map className="h-24 w-24" />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Districts</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{data.summary.total_districts}</h3>
            <p className="text-xs text-teal-400 mt-1">Andhra Pradesh state jurisdiction</p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Building2 className="h-24 w-24" />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total PHCs</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{data.summary.total_phcs}</h3>
            <p className="text-xs text-slate-400 mt-1">Primary Health Centers</p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-6 transition-all hover:scale-[1.02] duration-300">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Building2 className="h-24 w-24" />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total CHCs</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{data.summary.total_chcs}</h3>
            <p className="text-xs text-slate-400 mt-1">Community Health Centers</p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-rose-900/50 bg-rose-950/20 p-6 transition-all hover:scale-[1.02] duration-300">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <AlertTriangle className="h-24 w-24 text-rose-500" />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-rose-400">Critical Centers</p>
            <h3 className="text-3xl font-extrabold text-rose-500 mt-2">{data.summary.critical_centers_count}</h3>
            <p className="text-xs text-rose-400 mt-1">Red alert warnings triggered</p>
          </div>
        </section>

        {/* MAIN ANALYSIS BLOCK GRID */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* CENTER STATUS LIST (GREEN/YELLOW/RED) */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-100">Live Center Status Summary</h2>
                <p className="text-xs text-slate-400">Real-time health status grouping across PHCs and CHCs</p>
              </div>
              <button 
                onClick={() => window.location.reload()} 
                className="flex items-center gap-1.5 rounded-lg border border-slate-800 px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
              >
                <RefreshCw className="h-3 w-3" /> Sync Status
              </button>
            </div>

            <div className="space-y-6">
              {/* RED SECTION */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-rose-500 animate-pulse" />
                  <h3 className="text-xs font-bold tracking-wider text-rose-500 uppercase">Critical Facilities (RED Alert)</h3>
                </div>
                <div className="space-y-2">
                  {data.grouped_facilities.RED.map((f, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between rounded-xl border border-rose-950/40 bg-rose-950/10 p-4 transition-all hover:bg-rose-950/20">
                      <div className="mb-2 sm:mb-0">
                        <p className="text-sm font-bold text-slate-200">{f.facility_name}</p>
                        <p className="text-xs text-slate-500">District: {f.district} | <span className="text-rose-400">{f.reason}</span></p>
                      </div>
                      <button className="flex items-center gap-1 text-xs font-bold text-rose-400 hover:text-rose-300 outline-none">
                        View Details <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* YELLOW SECTION */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-amber-500" />
                  <h3 className="text-xs font-bold tracking-wider text-amber-500 uppercase">Attention Required (YELLOW Alert)</h3>
                </div>
                <div className="space-y-2">
                  {data.grouped_facilities.YELLOW.map((f, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between rounded-xl border border-amber-950/40 bg-amber-950/10 p-4 transition-all hover:bg-amber-950/20">
                      <div className="mb-2 sm:mb-0">
                        <p className="text-sm font-bold text-slate-200">{f.facility_name}</p>
                        <p className="text-xs text-slate-500">District: {f.district} | <span className="text-amber-400">{f.reason}</span></p>
                      </div>
                      <button className="flex items-center gap-1 text-xs font-bold text-amber-400 hover:text-amber-300 outline-none">
                        View Details <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* GREEN SECTION */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <h3 className="text-xs font-bold tracking-wider text-emerald-500 uppercase">Operational (GREEN Status)</h3>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {data.grouped_facilities.GREEN.map((f, idx) => (
                    <div key={idx} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                      <div>
                        <p className="text-sm font-bold text-slate-200">{f.facility_name}</p>
                        <p className="text-xs text-slate-500">District: {f.district} | {f.reason}</p>
                      </div>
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
                  <h2 className="text-lg font-bold text-slate-100">AI Recommendations</h2>
                  <p className="text-xs text-slate-400">Aggregated ML recommendations</p>
                </div>
              </div>

              <div className="space-y-4">
                {data.ai_recommendations.map((rec, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 hover:border-slate-700 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        rec.priority === "HIGH" 
                          ? "bg-rose-950/60 text-rose-400 border border-rose-800" 
                          : "bg-amber-950/60 text-amber-400 border border-amber-800"
                      }`}>
                        {rec.priority} PRIORITY
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed font-semibold">{rec.recommendation}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="mt-8 pt-6 border-t border-slate-800">
              <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase mb-4">Quick Auditing Actions</h3>
              <div className="grid gap-2">
                <button className="flex items-center justify-between rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-3 text-xs font-bold text-white hover:opacity-90 transition-all shadow-md">
                  <span className="flex items-center gap-2"><FileText className="h-4 w-4" /> Generate Audit Report</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors">
                  <span className="flex items-center gap-2"><TrendingUp className="h-4 w-4" /> Compare District Performance</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-xs font-bold text-slate-300 hover:text-slate-100 transition-colors">
                  <span className="flex items-center gap-2"><Download className="h-4 w-4" /> Export certified State PDF</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* DISTRICT PERFORMANCE TABLE */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-100">District-wise Performance Matrices</h2>
            <p className="text-xs text-slate-400">Consolidated healthcare delivery compliance scorecards</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase font-bold">
                  <th className="py-3 px-4">District</th>
                  <th className="py-3 px-4">Compliance / Performance Score</th>
                  <th className="py-3 px-4">Health Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 text-xs">
                {districtPerformanceData.map((d, idx) => (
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
                            ? "bg-amber-950/50 text-amber-400 border border-amber-800"
                            : "bg-rose-950/50 text-rose-400 border border-rose-800"
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          d.status === "GREEN" ? "bg-emerald-400" : d.status === "YELLOW" ? "bg-amber-400" : "bg-rose-400"
                        }`} />
                        {d.status}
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

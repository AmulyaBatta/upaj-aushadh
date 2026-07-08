"use client";

import React, { useState, useEffect } from "react";
import { t } from "@/context/LanguageContext";
import { 
  Bell, 
  CheckCircle, 
  MapPin, 
  Navigation, 
  Package, 
  Clock, 
  User, 
  Activity, 
  Globe, 
  Truck, 
  Check, 
  ArrowRight,
  ClipboardList,
  X,
  Phone,
  QrCode,
  Shield,
  Download,
  Printer,
  ChevronRight,
  TrendingUp,
  Sliders,
  Eye,
  Search,
  CheckCircle2,
  Loader2
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";

interface DeliveryItem {
  id: number;
  pickup_facility: string;
  destination_facility: string;
  medicine: string;
  quantity: number;
  eta: string;
  status: string; // 'Pending', 'Dispatched', 'At Pickup', 'Loaded', 'At Destination', 'Completed'
  priority: "HIGH" | "MEDIUM" | "LOW";
  batch_number: string;
  expiry: string;
  temperature: string;
  loading_time: string;
  dispatch_time: string;
  condition: string;
}

interface NotificationItem {
  id: number;
  title: string;
  msg: string;
  time: string;
  read: boolean;
}

const initialDeliveries: DeliveryItem[] = [
  {
    id: 104,
    pickup_facility: "CHC Tenali (Surplus Depot)",
    destination_facility: "PHC Pedanandipadu (Deficit Center)",
    medicine: "Amoxicillin 250mg",
    quantity: 500,
    eta: "25 mins",
    status: "Pending",
    priority: "HIGH",
    batch_number: "AMX-88021",
    expiry: "2027-11-20",
    temperature: "22°C (Dry Storage)",
    loading_time: "08:00 AM",
    dispatch_time: "08:15 AM",
    condition: "Good / Ambient"
  },
  {
    id: 103,
    pickup_facility: "NHM Guntur Depot",
    destination_facility: "CHC Tenali",
    medicine: "Paracetamol 500mg",
    quantity: 2000,
    eta: "Completed",
    status: "Completed",
    priority: "MEDIUM",
    batch_number: "PCT-44091",
    expiry: "2028-01-15",
    temperature: "24°C",
    loading_time: "Yesterday",
    dispatch_time: "Yesterday",
    condition: "Excellent"
  },
  {
    id: 102,
    pickup_facility: "NHM Guntur Depot",
    destination_facility: "PHC Amaravathi",
    medicine: "ORS Salts (Sachets)",
    quantity: 800,
    eta: "Completed",
    status: "Completed",
    priority: "LOW",
    batch_number: "ORS-12093",
    expiry: "2027-09-30",
    temperature: "Ambient",
    loading_time: "2 days ago",
    dispatch_time: "2 days ago",
    condition: "Good"
  }
];

const initialNotifications: NotificationItem[] = [
  { id: 1, title: "New dispatch assigned", msg: "Reallocation assigned: CHC Tenali to PHC Pedanandipadu.", time: "5 mins ago", read: false },
  { id: 2, title: "Traffic warning", msg: "NH-16 congestion warning. Expect +10 min delay near Kakani.", time: "20 mins ago", read: false },
  { id: 3, title: "Receipt confirmed", msg: "CHC Tenali verified Paracetamol handover signature.", time: "1 hour ago", read: true }
];

export default function SupplyDriverDashboard() {
  const [deliveries, setDeliveries] = useState<DeliveryItem[]>(initialDeliveries);
  const [activeId, setActiveId] = useState<number>(104);
  const [completedCount, setCompletedCount] = useState<number>(2);

  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [isNotifOpen, setIsNotifOpen] = useState<boolean>(false);
  const [fuelStatus, setFuelStatus] = useState<number>(84);

  // Modals state
  const [statsModalOpen, setStatsModalOpen] = useState<boolean>(false);
  const [statsType, setStatsType] = useState<string>("");
  const [showLogsModal, setShowLogsModal] = useState<boolean>(false);
  const [showGPSModal, setShowGPSModal] = useState<boolean>(false);
  const [showCargoModal, setShowCargoModal] = useState<boolean>(false);
  const [showETAModal, setShowETAModal] = useState<boolean>(false);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [showNavModal, setShowNavModal] = useState<boolean>(false);
  const [showFacilityModal, setShowFacilityModal] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [showVehicleModal, setShowVehicleModal] = useState<boolean>(false);
  const [showHotlineModal, setShowHotlineModal] = useState<boolean>(false);
  const [showReceiptModal, setShowReceiptModal] = useState<boolean>(false);

  // Search states inside history log
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Loading indicator states
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [loadingMsg, setLoadingMsg] = useState<string>("");

  // Active shipment target item helper
  const activeShipment = deliveries.find(d => d.id === activeId) || deliveries[0];

  const handleUpdateStatus = (newStatus: string, message: string) => {
    setActionLoading(true);
    setLoadingMsg("Synchronizing route progress telemetry...");
    setTimeout(() => {
      setActionLoading(false);
      setDeliveries(prev => prev.map(d => d.id === activeId ? { ...d, status: newStatus } : d));
      toast.success(message);
    }, 800);
  };

  const handleConfirmDelivery = () => {
    setShowConfirmModal(false);
    setActionLoading(true);
    setLoadingMsg("Generating hand-over receipt ledger...");
    setTimeout(() => {
      setActionLoading(false);
      setCompletedCount(prev => prev + 1);
      setDeliveries(prev => prev.map(d => d.id === activeId ? { ...d, status: "Completed", eta: "Completed" } : d));
      setShowReceiptModal(true);
      toast.success("Delivery Successful!");
    }, 1200);
  };

  // Keyboard accessibility: ESC key handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setStatsModalOpen(false);
        setShowLogsModal(false);
        setShowGPSModal(false);
        setShowCargoModal(false);
        setShowETAModal(false);
        setShowConfirmModal(false);
        setShowNavModal(false);
        setShowFacilityModal(false);
        setShowProfileModal(false);
        setShowVehicleModal(false);
        setShowHotlineModal(false);
        setShowReceiptModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12 flex flex-col items-center">
      <Toaster position="top-right" />

      {/* LOADER OVERLAY */}
      {actionLoading && (
        <div className="fixed inset-0 z-55 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm">
          <Loader2 className="h-10 w-10 text-teal-400 animate-spin mb-4" />
          <p className="text-sm font-bold text-slate-300 tracking-widest uppercase">{loadingMsg}</p>
        </div>
      )}

      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full max-w-md border-b border-slate-800 bg-slate-950/90 backdrop-blur-md px-4 py-3 flex items-center justify-between shadow-md select-none">
        <div className="flex items-center gap-2 text-left">
          <span className="text-xl">🚚</span>
          <div>
            <h1 className="text-xs font-black tracking-widest text-teal-400 uppercase">Supply Chain</h1>
            <p className="text-[9px] text-slate-500 font-semibold">Driver: B. Prasad (ID: LOG-45)</p>
          </div>
        </div>

        {/* Center Pill: Facility Badge */}
        <div 
          onClick={() => {
            setShowFacilityModal(true);
            toast.success("Opening facility details...");
          }}
          className="rounded-full bg-slate-900 border border-slate-800 px-2.5 py-1 text-[9px] font-bold text-slate-350 cursor-pointer hover:border-slate-700"
        >
          🏥 NHM Guntur Depot
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <button 
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="relative rounded-full border border-slate-900 bg-slate-900 p-1.5 text-slate-400 cursor-pointer hover:text-slate-200"
            >
              <Bell className="h-3.5 w-3.5" />
              {notifications.some(n => !n.read) && (
                <span className="absolute right-0 top-0 flex h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-3 w-64 rounded-xl border border-slate-800 bg-slate-950 p-4 shadow-2xl ring-1 ring-slate-850 z-50 text-left text-xs">
                <div className="mb-2 pb-2 border-b border-slate-800 font-bold text-slate-205">Alert Center</div>
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {notifications.map(n => (
                    <div key={n.id} className={`p-2 rounded bg-slate-900 border border-slate-800 ${n.read ? "opacity-60" : ""}`}>
                      <div className="flex justify-between items-center">
                        <p className="font-bold text-slate-300">{n.title}</p>
                        {!n.read && (
                          <button 
                            onClick={() => {
                              setNotifications(notifications.map(item => item.id === n.id ? { ...item, read: true } : item));
                              toast.success("Notification marked read");
                            }}
                            className="text-[8px] text-teal-400 font-bold"
                          >
                            Mark Read
                          </button>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{n.msg}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <div 
            onClick={() => {
              setShowProfileModal(true);
              toast.success("Opening driver credentials...");
            }}
            className="h-7 w-7 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-[10px] font-black text-teal-400 cursor-pointer"
          >
            BP
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="w-full max-w-md px-4 mt-6 flex-1 flex flex-col justify-between select-none">
        
        {/* METRICS CARDS (CLICKABLE) */}
        <section className="grid grid-cols-3 gap-2 mb-6">
          <div 
            onClick={() => {
              setStatsType("TODAY_RUNS");
              setStatsModalOpen(true);
              toast.success("Opening total runs metrics...");
            }}
            className="rounded-xl border border-slate-800 bg-slate-900/40 p-3 text-center cursor-pointer hover:border-slate-700 transition-all hover:scale-[1.02]"
          >
            <p className="text-[8px] font-bold uppercase tracking-wider text-slate-500">Today's Runs</p>
            <h3 className="text-lg font-black text-slate-100 mt-1">
              {completedCount + (activeShipment.status === "Completed" ? 0 : 1)}
            </h3>
            <p className="text-[7px] text-slate-550 mt-0.5">Click to view</p>
          </div>

          <div 
            onClick={() => {
              setStatsType("PENDING");
              setStatsModalOpen(true);
              toast.success("Opening pending deliveries queue...");
            }}
            className="rounded-xl border border-slate-800 bg-slate-900/40 p-3 text-center cursor-pointer hover:border-slate-700 transition-all hover:scale-[1.02]"
          >
            <p className="text-[8px] font-bold uppercase tracking-wider text-slate-500">Pending</p>
            <h3 className="text-lg font-black text-slate-100 mt-1">
              {deliveries.filter(d => d.status !== "Completed").length}
            </h3>
            <p className="text-[7px] text-slate-550 mt-0.5">Click to view</p>
          </div>

          <div 
            onClick={() => {
              setStatsType("COMPLETED");
              setStatsModalOpen(true);
              toast.success("Opening completed deliveries history...");
            }}
            className="rounded-xl border border-slate-800 bg-slate-900/40 p-3 text-center cursor-pointer hover:border-slate-700 transition-all hover:scale-[1.02]"
          >
            <p className="text-[8px] font-bold uppercase tracking-wider text-slate-500">Completed</p>
            <h3 className="text-lg font-black text-emerald-400 mt-1">{completedCount}</h3>
            <p className="text-[7px] text-slate-550 mt-0.5">Click to view</p>
          </div>
        </section>

        {/* WORKFLOW TRACKING MAIN CARDS */}
        <div className="flex-1 flex flex-col justify-center">
          
          {activeShipment.status === "Completed" ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/10 p-8 text-center text-slate-500 mb-6">
              <CheckCircle className="h-12 w-12 text-slate-700 mx-auto mb-3" />
              <p className="text-sm font-bold">No Active Consignments</p>
              <p className="text-[10px] mt-1">All assigned medical transfer runs have been dispatched and completed.</p>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/20 p-4 mb-6">
              
              {/* Routing Map (GPS Card - Clickable) */}
              <div 
                onClick={() => {
                  setShowGPSModal(true);
                  toast.success("Opening interactive logistics tracking map...");
                }}
                className="relative h-32 rounded-xl bg-slate-950 overflow-hidden border border-slate-800 mb-4 cursor-pointer hover:border-slate-700"
              >
                <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center opacity-70">
                  <div className="h-24 w-24 rounded-full border border-teal-500/10 flex items-center justify-center animate-ping duration-[60s]" />
                  <div className="absolute text-[8px] text-teal-400 font-bold uppercase tracking-widest bottom-2 font-mono flex items-center gap-1">
                    <Navigation className="h-2.5 w-2.5 animate-bounce" /> Route GPS Lock Active (Click map)
                  </div>
                </div>
              </div>

              {/* Cargo Information Card (Clickable) */}
              <div 
                onClick={() => {
                  setShowCargoModal(true);
                  toast.success("Opening cargo medicine details...");
                }}
                className="rounded-xl bg-slate-950 p-4 border border-slate-850 hover:border-slate-750 text-xs space-y-3 mb-4 text-left cursor-pointer transition-colors"
              >
                <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-teal-400 animate-pulse" />
                    <div>
                      <p className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">Item Cargo (Click info)</p>
                      <p className="font-extrabold text-slate-205">{activeShipment.medicine} ({activeShipment.quantity} units)</p>
                    </div>
                  </div>
                  <span className={`text-[8px] font-black border rounded px-1.5 py-0.5 ${
                    activeShipment.priority === "HIGH" ? "bg-rose-955/30 text-rose-455 border-rose-800" : "bg-slate-900 text-slate-550 border-slate-800"
                  }`}>{activeShipment.priority}</span>
                </div>

                <div className="space-y-1.5 text-[11px] text-slate-400">
                  <div className="flex justify-between">
                    <span>From:</span> <b>{activeShipment.pickup_facility}</b>
                  </div>
                  <div className="flex justify-between">
                    <span>To:</span> <b>{activeShipment.destination_facility}</b>
                  </div>
                </div>

                {/* ETA Section (Clickable) */}
                <div 
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowETAModal(true);
                    toast.success("Opening route checkpoint timeline...");
                  }}
                  className="pt-2 border-t border-slate-900 flex justify-between items-center text-[10px] hover:text-teal-400"
                >
                  <span className="text-slate-500 font-bold uppercase">Estimated ETA:</span>
                  <span className="font-bold text-teal-400 flex items-center gap-1"><Clock className="h-3 w-3" /> {activeShipment.eta} (Timeline)</span>
                </div>
              </div>

              {/* Action Workflow Buttons */}
              <div className="space-y-2 text-xs">
                {activeShipment.status === "Pending" && (
                  <button 
                    onClick={() => handleUpdateStatus("Dispatched", "Journey started. Route GPS tracking active.")}
                    className="w-full rounded-2xl bg-teal-500 hover:bg-teal-650 py-4 font-black text-slate-955 tracking-wider uppercase transition-colors cursor-pointer"
                  >
                    Start Journey
                  </button>
                )}

                {activeShipment.status === "Dispatched" && (
                  <button 
                    onClick={() => handleUpdateStatus("At Pickup", "Arrived at pickup facility. Requesting stock verification.")}
                    className="w-full rounded-2xl bg-teal-500 hover:bg-teal-650 py-4 font-black text-slate-955 tracking-wider uppercase transition-colors cursor-pointer"
                  >
                    Reached Pickup Depot
                  </button>
                )}

                {activeShipment.status === "At Pickup" && (
                  <button 
                    onClick={() => handleUpdateStatus("Loaded", "Medicine verified and loaded into secure vehicle cargo.")}
                    className="w-full rounded-2xl bg-teal-500 hover:bg-teal-655 py-4 font-black text-slate-955 tracking-wider uppercase transition-colors cursor-pointer"
                  >
                    Medicine Loaded (Verification complete)
                  </button>
                )}

                {activeShipment.status === "Loaded" && (
                  <button 
                    onClick={() => handleUpdateStatus("At Destination", "Arrived at destination facility. Processing handover.")}
                    className="w-full rounded-2xl bg-teal-500 hover:bg-teal-655 py-4 font-black text-slate-955 tracking-wider uppercase transition-colors cursor-pointer"
                  >
                    Reached Destination
                  </button>
                )}

                {activeShipment.status === "At Destination" && (
                  <button 
                    onClick={() => setShowConfirmModal(true)}
                    className="w-full rounded-2xl bg-emerald-500 hover:bg-emerald-660 py-4 font-black text-slate-955 tracking-wider uppercase transition-colors cursor-pointer shadow-lg shadow-emerald-950/20"
                  >
                    Handover & Complete Delivery
                  </button>
                )}
              </div>

            </div>
          )}

        </div>

        {/* LOGISTICS SHORTCUTS */}
        <section className="rounded-2xl border border-slate-900 bg-slate-950 p-4 text-left">
          <div className="flex justify-between items-center mb-3">
            <p className="text-[8px] font-bold tracking-wider text-slate-505 uppercase">Supply chain hotline</p>
            <button 
              onClick={() => {
                setShowHotlineModal(true);
                toast.success("Opening emergency contact book...");
              }}
              className="text-[8px] text-rose-500 font-bold uppercase cursor-pointer hover:text-rose-400"
            >
              📞 Emergency Hotline
            </button>
          </div>
          <div className="flex gap-2 text-xs font-bold">
            <button 
              onClick={() => {
                setShowLogsModal(true);
                toast.success("Opening supply chain delivery logs...");
              }}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-slate-900 bg-slate-900/60 py-3 text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
            >
              <ClipboardList className="h-3.5 w-3.5 text-teal-400" /> View Delivery Log
            </button>
            <button 
              onClick={() => {
                setShowNavModal(true);
                toast.success("Opening dispatch maps co-pilot...");
              }}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-slate-900 bg-slate-900/60 py-3 text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
            >
              <Navigation className="h-3.5 w-3.5 text-teal-400 animate-pulse" /> Dispatch Navigation
            </button>
          </div>
        </section>

      </main>

      {/* ======================================================== */}
      {/* MODALS - DARK SOLID (#0F172A) & HIGH CONTRAST */}
      {/* ======================================================== */}

      {/* 1. STATS ANALYTICS MODAL */}
      {statsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left max-h-[85vh] overflow-y-auto">
            <button 
              onClick={() => setStatsModalOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-205 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Truck className="h-5 w-5 text-teal-400" /> Reallocation Metrics
            </h3>

            {statsType === "TODAY_RUNS" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-350">Logistics dispatch history and performance scores today:</p>
                <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 space-y-2">
                  <p className="text-slate-400 flex justify-between"><span>Total assigned runs today:</span> <b>{completedCount + (activeShipment.status === "Completed" ? 0 : 1)}</b></p>
                  <p className="text-slate-400 flex justify-between"><span>Completed shipments:</span> <b>{completedCount}</b></p>
                  <p className="text-slate-400 flex justify-between"><span>Active pending route:</span> <b>{activeShipment.status === "Completed" ? 0 : 1}</b></p>
                  <p className="text-slate-400 flex justify-between"><span>Failed reallocation runs:</span> <b>0</b></p>
                  <hr className="border-slate-800 my-1" />
                  <p className="text-slate-400 flex justify-between"><span>Total distance travelled:</span> <b>64.8 km</b></p>
                  <p className="text-slate-400 flex justify-between"><span>Estimated diesel fuel index:</span> <b>5.2 L</b></p>
                  <p className="text-teal-400 font-extrabold flex justify-between"><span>Driver efficiency rating:</span> <span>98.2% (Gold Class)</span></p>
                </div>
              </div>
            )}

            {statsType === "PENDING" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-350">Active pending reallocations queue in Guntur district:</p>
                <div className="space-y-2">
                  {deliveries.filter(d => d.status !== "Completed").map(d => (
                    <div 
                      key={d.id} 
                      onClick={() => {
                        setActiveId(d.id);
                        setStatsModalOpen(false);
                        toast.success(`Selected shipment cargo ${d.medicine}`);
                      }}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 cursor-pointer text-left space-y-1.5"
                    >
                      <div className="flex justify-between font-bold">
                        <span className="text-slate-200">{d.medicine} ({d.quantity} units)</span>
                        <span className="text-rose-455 text-[9px] font-black border border-rose-800 rounded px-1.5">{d.priority}</span>
                      </div>
                      <p className="text-[10px] text-slate-400"><b>Destination:</b> {d.destination_facility}</p>
                      <p className="text-[10px] text-slate-500">Route Status: {d.status} | ETA: {d.eta}</p>
                    </div>
                  ))}
                  {deliveries.filter(d => d.status !== "Completed").length === 0 && (
                    <p className="text-slate-550 text-center py-4">No pending reallocations assigned.</p>
                  )}
                </div>
              </div>
            )}

            {statsType === "COMPLETED" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-350">Hand-over ledger history files completed recently:</p>
                <div className="space-y-2">
                  {deliveries.filter(d => d.status === "Completed").map(d => (
                    <div key={d.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-850 text-left space-y-1.5">
                      <p className="font-extrabold text-slate-200">{d.medicine} ({d.quantity} units)</p>
                      <p className="text-[10px] text-slate-400"><b>Handover destination:</b> {d.destination_facility}</p>
                      <p className="text-[10px] text-slate-450">Received by: Chief Pharmacist (Handover signed)</p>
                      <p className="text-[9px] text-slate-500">Timestamp: 04:30 PM (Digital sign validated)</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end border-t border-slate-800 pt-4 mt-6">
              <button 
                onClick={() => setStatsModalOpen(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-355 hover:bg-slate-750 transition-all cursor-pointer"
              >
                Close details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. GPS NAVIGATION ROUTE MODAL */}
      {showGPSModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowGPSModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-205 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Navigation className="h-5 w-5 text-teal-400 animate-pulse" /> Reallocation GPS Route Map
            </h3>

            {/* Simulated Live Route Map */}
            <div className="relative h-56 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden mb-4 flex flex-col justify-center items-center">
              <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center opacity-70">
                <div className="h-32 w-32 rounded-full border border-teal-500/10 flex items-center justify-center animate-ping duration-[40s]" />
                <div className="absolute h-10 w-1 bg-slate-850 rotate-45 transform" />
                <div className="absolute h-1 w-20 bg-slate-850 -rotate-45 transform" />
                <div className="absolute h-2.5 w-2.5 rounded-full bg-emerald-500" style={{ top: "30%", left: "40%" }} />
                <div className="absolute h-2.5 w-2.5 rounded-full bg-rose-500" style={{ bottom: "25%", right: "35%" }} />
              </div>
              <span className="absolute bottom-3 text-[10px] text-slate-500 font-mono tracking-widest uppercase">GPS Live telemetry active</span>
            </div>

            <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 text-xs mb-4 space-y-1.5">
              <p className="text-slate-400"><b>Current Location:</b> CHC Tenali Surplus Depot</p>
              <p className="text-slate-400"><b>Destination:</b> PHC Pedanandipadu Deficit Center</p>
              <p className="text-slate-400"><b>Intermediate checkpoints:</b> Kakani crossroads, Ponnur highway</p>
              <p className="text-slate-400"><b>Distance remaining:</b> 11.2 km (ETA: {activeShipment.eta})</p>
              <p className="text-teal-400 font-bold"><b>Journey progress:</b> 45% route completed</p>
            </div>

            <div className="flex justify-end gap-2 text-xs">
              <button 
                onClick={() => {
                  toast.success("Alternate highway route selected.");
                }}
                className="rounded-lg bg-slate-800 border border-slate-850 hover:bg-slate-750 px-4 py-2 font-bold text-slate-300 transition-all cursor-pointer"
              >
                Recalculate Route
              </button>
              <button 
                onClick={() => setShowGPSModal(false)}
                className="rounded-lg bg-teal-500 hover:bg-teal-655 text-slate-950 px-4 py-2 font-bold transition-all cursor-pointer"
              >
                Close Map
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. CARGO DETAIL MODAL */}
      {showCargoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowCargoModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-205 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Package className="h-5 w-5 text-teal-400" /> Cargo Specifications
            </h3>

            <div className="space-y-4 text-xs mb-6 text-slate-300">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Medicine</p>
                  <p className="text-slate-205 font-bold mt-0.5">{activeShipment.medicine}</p>
                </div>
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[9px]">Quantity</p>
                  <p className="text-slate-200 font-bold mt-0.5">{activeShipment.quantity} units</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[9px]">Batch code</p>
                  <p className="text-slate-200 font-bold mt-0.5">{activeShipment.batch_number}</p>
                </div>
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[9px]">Expiry Date</p>
                  <p className="text-slate-200 mt-0.5">{activeShipment.expiry}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[9px]">Storage Requirement</p>
                  <p className="text-slate-200 mt-0.5">{activeShipment.temperature}</p>
                </div>
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[9px]">Loading Time</p>
                  <p className="text-slate-200 mt-0.5">{activeShipment.loading_time}</p>
                </div>
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[9px]">Current Cargo Condition</p>
                  <p className="text-emerald-450 font-bold mt-0.5">{activeShipment.condition}</p>
                </div>
              </div>

              {/* QR Code Sim */}
              <div className="flex items-center justify-center p-4 bg-slate-950 rounded-xl border border-slate-850">
                <QrCode className="h-20 w-20 text-slate-500" />
              </div>
            </div>

            <div className="flex justify-end">
              <button 
                onClick={() => setShowCargoModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-355 hover:bg-slate-750 transition-all cursor-pointer"
              >
                Close details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. ETA ROUTE TIMELINE MODAL */}
      {showETAModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowETAModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-205 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-teal-400 animate-pulse" /> Reallocation Route Timeline
            </h3>

            <div className="space-y-4 relative pl-6 border-l border-slate-800 mb-6 text-xs">
              <div className="relative">
                <span className="absolute -left-[30px] top-0.5 h-4 w-4 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center text-emerald-400"><Check className="h-2.5 w-2.5" /></span>
                <p className="font-extrabold text-slate-200">Dispatch Start (NHM Depot)</p>
                <p className="text-[9px] text-slate-500">Completed at 08:15 AM</p>
              </div>
              <div className="relative">
                <span className="absolute -left-[30px] top-0.5 h-4 w-4 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center text-emerald-400"><Check className="h-2.5 w-2.5" /></span>
                <p className="font-extrabold text-slate-200">Checkpoint 1 (Kakani Crossroads)</p>
                <p className="text-[9px] text-slate-500">Completed at 08:35 AM</p>
              </div>
              <div className="relative">
                <span className="absolute -left-[30px] top-0.5 h-4 w-4 rounded-full border-2 border-slate-800 bg-slate-900 flex items-center justify-center text-slate-500">2</span>
                <p className="font-extrabold text-slate-350">Checkpoint 2 (Ponnur Bypass)</p>
                <p className="text-[9px] text-slate-500">ETA: {activeShipment.eta}</p>
              </div>
              <div className="relative font-semibold text-slate-500">
                <span className="absolute -left-[30px] top-0.5 h-4 w-4 rounded-full border-2 border-slate-900 bg-slate-900 flex items-center justify-center">3</span>
                <p>Destination (Pedanandipadu Center)</p>
                <p className="text-[9px]">Unloading scheduled handover</p>
              </div>
            </div>

            <div className="flex justify-end">
              <button 
                onClick={() => setShowETAModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-355 hover:bg-slate-750 transition-all cursor-pointer"
              >
                Close timeline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. HANDOVER CONFIRMATION DIALOG */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-955/85 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-center">
            <h3 className="text-base font-black text-slate-100 mb-2">Confirm Handover Signature?</h3>
            <p className="text-xs text-slate-400 leading-normal mb-6">
              Please verify that all {activeShipment.quantity} units of {activeShipment.medicine} have been successfully unloaded at {activeShipment.destination_facility}.
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <button 
                onClick={() => setShowConfirmModal(false)}
                className="py-3 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 text-slate-300 cursor-pointer"
              >
                NO, CANCEL
              </button>
              <button 
                onClick={handleConfirmDelivery}
                className="py-3 rounded-xl bg-teal-500 hover:bg-teal-600 text-slate-950 cursor-pointer shadow-lg shadow-teal-500/10"
              >
                YES, CONFIRM
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. SEARCHABLE HISTORICAL DELIVERY LEDGER */}
      {showLogsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left max-h-[85vh] overflow-y-auto">
            <button 
              onClick={() => setShowLogsModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-205 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-teal-400 animate-pulse" /> Delivery Ledger Log
            </h3>

            {/* Search filter input */}
            <div className="relative text-xs mb-4">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search by facility, medicine, voucher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 pl-8 pr-3 py-2 text-slate-200 focus:outline-none"
              />
            </div>

            <div className="space-y-2 text-xs mb-6 max-h-60 overflow-y-auto pr-1">
              {deliveries
                .filter(d => 
                  d.medicine.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  d.destination_facility.toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map(d => (
                  <div key={d.id} className="p-3 rounded-xl bg-slate-950 border border-slate-805 space-y-1.5 text-left">
                    <div className="flex justify-between items-center font-bold">
                      <span className="text-slate-200">{d.medicine} ({d.quantity} units)</span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-black ${
                        d.status === "Completed" ? "bg-emerald-950/45 text-emerald-400 border border-emerald-800" : "bg-teal-950/45 text-teal-400 border border-teal-800"
                      }`}>{d.status}</span>
                    </div>
                    <p className="text-[10px] text-slate-450 leading-relaxed"><b>Destination:</b> {d.destination_facility}</p>
                    <p className="text-[9px] text-slate-500">Voucher code: RC-REALL-00{d.id}</p>
                  </div>
                ))}
            </div>

            <div className="flex justify-end">
              <button 
                onClick={() => setShowLogsModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-355 hover:bg-slate-750 transition-all cursor-pointer"
              >
                Close logbook
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. DISPATCH NAVIGATION MAP MODAL */}
      {showNavModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowNavModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-205 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Navigation className="h-5 w-5 text-teal-400 animate-bounce" /> Co-pilot Dispatch Navigation
            </h3>

            {/* Google Maps Style mock navigation */}
            <div className="relative h-60 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden mb-4 flex items-center justify-center">
              <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center opacity-70">
                <div className="h-32 w-32 rounded-full border border-teal-500/10 flex items-center justify-center animate-ping duration-[60s]" />
                <div className="absolute h-10 w-1 bg-slate-850 rotate-45 transform" />
                <div className="absolute h-1 w-20 bg-slate-850 -rotate-45 transform" />
                <div className="absolute h-2.5 w-2.5 rounded-full bg-rose-500" style={{ top: "30%", left: "40%" }} />
                <div className="absolute h-2.5 w-2.5 rounded-full bg-teal-400" style={{ bottom: "25%", right: "35%" }} />
              </div>
              <span className="absolute bottom-3 text-[10px] text-slate-500 font-mono tracking-widest uppercase">Navigation Guidance active</span>
            </div>

            <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 text-xs mb-4 space-y-1">
              <p className="text-slate-400"><b>Destination hospital:</b> {activeShipment.destination_facility}</p>
              <p className="text-slate-400"><b>Remaining distance:</b> 11.2 km</p>
              <p className="text-slate-400"><b>Estimated Time:</b> 25 mins</p>
              <p className="text-slate-400"><b>Highway road condition:</b> Clear</p>
              <p className="text-teal-400 font-semibold"><b>Alternative bypass route:</b> Kakani Expressway (Avoids town traffic)</p>
            </div>

            <div className="flex justify-end">
              <button 
                onClick={() => setShowNavModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-355 hover:bg-slate-750 transition-all cursor-pointer"
              >
                Close navigation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. FACILITY PROFILE DETAILS MODAL */}
      {showFacilityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-955/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowFacilityModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-205 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-teal-400" /> Facility Profile
            </h3>

            <div className="space-y-4 text-xs text-slate-300 mb-6">
              <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 space-y-2.5">
                <p className="text-slate-400"><b>Facility name:</b> NHM Guntur District Depot</p>
                <p className="text-slate-400"><b>Physical address:</b> Warehouse Zone 4, Near State Depot Road, Guntur</p>
                <p className="text-slate-400"><b>Contact phone:</b> +91 86322 11090</p>
                <p className="text-slate-400"><b>Unloading team lead:</b> K. Gopala Rao (Supervising Pharmacist)</p>
                <p className="text-slate-400"><b>Working hours:</b> rotatory 24 hours logistics depot</p>
                <p className="text-teal-400 font-bold"><b>Available unloading staff:</b> 4 members active</p>
              </div>
            </div>

            <div className="flex justify-end">
              <button 
                onClick={() => setShowFacilityModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-355 hover:bg-slate-750 transition-all cursor-pointer"
              >
                Close profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 9. DRIVER USER PROFILE MODAL */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-105 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowProfileModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-205 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-teal-400" /> Driver Profile Credentials
            </h3>

            <div className="space-y-4 text-xs text-slate-300 mb-6">
              <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 space-y-2.5">
                <p className="text-slate-400"><b>Driver Name:</b> B. Prasad</p>
                <p className="text-slate-400"><b>License driver ID:</b> HGV-AP07-99210</p>
                <p className="text-slate-400"><b>Assigned heavy vehicle:</b> AP-07-TR-8820 (Rotational cargo truck)</p>
                <p className="text-slate-400"><b>Assigned district:</b> Guntur Supply Region</p>
                <p className="text-slate-400"><b>Phone contact:</b> +91 95505 44021</p>
                <p className="text-slate-400"><b>Current shift:</b> Morning supply routing shift</p>
                <hr className="border-slate-800 my-1" />
                <button 
                  onClick={() => {
                    setShowProfileModal(false);
                    setShowVehicleModal(true);
                  }}
                  className="w-full py-2 bg-slate-850 hover:bg-slate-800 rounded font-bold text-teal-400 text-center"
                >
                  View Vehicle Maintenance Status
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 text-xs font-bold">
              <button 
                onClick={() => {
                  toast.success("Driver logged out.");
                  setShowProfileModal(false);
                }}
                className="rounded-lg bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 cursor-pointer"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 10. VEHICLE STATUS DETAIL MODAL */}
      {showVehicleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowVehicleModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-205 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Truck className="h-5 w-5 text-teal-400 animate-pulse" /> Cargo Vehicle Telematics
            </h3>

            <div className="space-y-4 text-xs mb-6 text-slate-350">
              <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 space-y-2.5">
                <p className="text-slate-400"><b>Vehicle Model:</b> AP-07-TR-8820 (Tata Ultra Cargo)</p>
                <p className="text-slate-400"><b>Diesel fuel level:</b> {fuelStatus}% (Ok)</p>
                <p className="text-slate-400"><b>Battery condition:</b> Good (14.2V)</p>
                <p className="text-slate-400"><b>Tyre pressure checklist:</b> Passed (110 PSI all wheels)</p>
                <p className="text-slate-400"><b>Next service calendar:</b> Serviced (14 June 2026)</p>
                <p className="text-slate-400"><b>Registration number:</b> AP07TR8820 (Guntur RTO)</p>
              </div>
            </div>

            <div className="flex justify-end">
              <button 
                onClick={() => setShowVehicleModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-355 hover:bg-slate-750 transition-all cursor-pointer"
              >
                Close specifications
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 11. EMERGENCY HOTLINE CONTACTS MODAL */}
      {showHotlineModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-955/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowHotlineModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-205 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-450 to-red-400 mb-4 flex items-center gap-2">
              <Phone className="h-5 w-5 text-rose-500 animate-pulse" /> Emergency hotline Directory
            </h3>

            <div className="space-y-3.5 text-xs text-slate-300 mb-6">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-850 space-y-1.5 text-left">
                <p className="font-extrabold text-slate-200 flex justify-between"><span>Guntur Control Room:</span> <span className="text-teal-400">+91 86322 99011</span></p>
                <p className="font-extrabold text-slate-200 flex justify-between"><span>District Medical Officer (DMO):</span> <span className="text-teal-400">+91 94405 88200</span></p>
                <p className="font-extrabold text-slate-200 flex justify-between"><span>Nearest PHC Amaravathi:</span> <span className="text-teal-400">+91 86452 44021</span></p>
                <p className="font-extrabold text-slate-200 flex justify-between"><span>Police Dispatch Hotline:</span> <span className="text-teal-400">100 / +91 86322 100</span></p>
                <p className="font-extrabold text-slate-200 flex justify-between"><span>Logistics Mechanic Service:</span> <span className="text-teal-400">+91 98854 22091</span></p>
              </div>
            </div>

            <div className="flex justify-end">
              <button 
                onClick={() => setShowHotlineModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-355 hover:bg-slate-750 transition-all cursor-pointer"
              >
                Close directory
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 12. DIGITAL DELIVERY RECEIPT MODAL */}
      {showReceiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-101 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowReceiptModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-205 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-teal-400 animate-bounce" /> Digital Delivery Receipt
            </h3>

            <div className="space-y-4 text-xs mb-6 text-slate-300">
              <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 space-y-2.5 text-left">
                <p className="text-slate-400 flex justify-between"><span>Receipt Code:</span> <b>RC-REALL-00{activeShipment.id}</b></p>
                <p className="text-slate-400 flex justify-between"><span>Medicine Handover:</span> <b>{activeShipment.medicine}</b></p>
                <p className="text-slate-400 flex justify-between"><span>Quantity Unloaded:</span> <b>{activeShipment.quantity} units</b></p>
                <p className="text-slate-400 flex justify-between"><span>Unloaded Facility:</span> <b>{activeShipment.destination_facility}</b></p>
                <p className="text-slate-400 flex justify-between"><span>Receiver Signature:</span> <b>Chief Pharmacist (Digital sign)</b></p>
                <p className="text-slate-400 flex justify-between"><span>Timestamp:</span> <b>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</b></p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <button 
                onClick={() => {
                  toast.success("Print job scheduled.");
                }}
                className="py-2.5 rounded-lg border border-slate-805 bg-slate-900 hover:bg-slate-850 text-slate-300 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="h-4 w-4 text-teal-400" /> Print Receipt
              </button>
              <button 
                onClick={() => {
                  toast.success("Receipt downloaded.");
                }}
                className="py-2.5 rounded-lg bg-teal-500 hover:bg-teal-655 text-slate-950 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="h-4 w-4" /> Download PDF
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

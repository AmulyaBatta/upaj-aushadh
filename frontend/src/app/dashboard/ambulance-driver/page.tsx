"use client";

import React, { useState, useEffect } from "react";
import { 
  Bell, 
  CheckCircle, 
  MapPin, 
  Navigation, 
  Phone, 
  AlertOctagon, 
  ShieldAlert, 
  TrendingUp, 
  Clock, 
  User, 
  ChevronRight,
  Activity,
  Heart,
  X,
  FileText,
  Loader2,
  PhoneCall,
  Volume2,
  VolumeX,
  Check,
  Flag,
  Calendar,
  Compass
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";

interface TimelineEvent {
  title: string;
  timestamp: string;
  completed: boolean;
}

interface HistoricalRun {
  id: number;
  patient_name: string;
  pickup: string;
  hospital: string;
  duration: string;
  distance: string;
  remarks: string;
  status: string;
}

export default function AmbulanceDriverDashboard() {
  // Roster & Trip Status states
  const [driverStatus, setDriverStatus] = useState<string>("AVAILABLE");
  const [activeDispatchesCount, setActiveDispatchesCount] = useState<number>(0);
  const [tripsCompleted, setTripsCompleted] = useState<number>(3);
  const [notificationsCount, setNotificationsCount] = useState<number>(1);
  const [fuelStatus, setFuelStatus] = useState<number>(84);
  const [availableAmbulances, setAvailableAmbulances] = useState<number>(4);

  // Workflow tripState: 'pending' -> 'accepted' -> 'navigating_pickup' -> 'reached_pickup' -> 'patient_onboard' -> 'navigating_hospital' -> 'reached_hospital' -> 'completed'
  const [tripState, setTripState] = useState<string>("pending");
  const [tripTimer, setTripTimer] = useState<number>(0);
  const [isTimerActive, setIsTimerActive] = useState<boolean>(false);

  // Modals state
  const [showStatsModal, setShowStatsModal] = useState<boolean>(false);
  const [statsType, setStatsType] = useState<string>("");
  const [showDispatchModal, setShowDispatchModal] = useState<boolean>(false);
  const [showGPSModal, setShowGPSModal] = useState<boolean>(false);
  const [showControlRoomCall, setShowControlRoomCall] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [showVehicleModal, setShowVehicleModal] = useState<boolean>(false);
  const [showTimelineModal, setShowTimelineModal] = useState<boolean>(false);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const [isNotifOpen, setIsNotifOpen] = useState<boolean>(false);

  // Control room call simulation
  const [isCallMuted, setIsCallMuted] = useState<boolean>(false);
  const [callDuration, setCallDuration] = useState<number>(0);
  const [isCallActive, setIsCallActive] = useState<boolean>(false);

  // GPS navigation simulation
  const [isNavigating, setIsNavigating] = useState<boolean>(false);

  // Loading indicator states
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [loadingMsg, setLoadingMsg] = useState<string>("");

  // Timeline logs
  const [timeline, setTimeline] = useState<TimelineEvent[]>([
    { title: "Call Received", timestamp: "08:00 PM", completed: true },
    { title: "Driver Assigned", timestamp: "08:02 PM", completed: true },
    { title: "Dispatch Accepted", timestamp: "-", completed: false },
    { title: "GPS Started", timestamp: "-", completed: false },
    { title: "Reached Pickup Location", timestamp: "-", completed: false },
    { title: "Patient Boarded", timestamp: "-", completed: false },
    { title: "Hospital Arrival", timestamp: "-", completed: false },
    { title: "Trip Completed", timestamp: "-", completed: false }
  ]);

  // Mock patient coordinates
  const patientPickup = "Amaravathi Center, Near Temple Road (Coordinates: 16.573, 80.358)";
  const destinationName = "CHC Tenali (108 Emergency Center)";
  
  // Trip timer hook
  useEffect(() => {
    let interval: any = null;
    if (isTimerActive) {
      interval = setInterval(() => {
        setTripTimer(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTimerActive]);

  // Call duration hook
  useEffect(() => {
    let interval: any = null;
    if (isCallActive) {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isCallActive]);

  const updateTimelineEvent = (titleKey: string, timeStr: string) => {
    setTimeline(prev => prev.map(evt => {
      if (evt.title === titleKey) {
        return { ...evt, timestamp: timeStr, completed: true };
      }
      return evt;
    }));
  };

  const handleStartDispatch = () => {
    setActionLoading(true);
    setLoadingMsg("Starting dispatch route telemetry...");
    setTimeout(() => {
      setActionLoading(false);
      setTripState("accepted");
      setDriverStatus("DISPATCHED");
      setActiveDispatchesCount(1);
      setTripTimer(0);
      setIsTimerActive(true);
      
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      updateTimelineEvent("Dispatch Accepted", nowStr);
      toast.success("Emergency dispatch started successfully.");
    }, 1000);
  };

  // Workflow steps transition
  const handleWorkflowTransition = (nextState: string, msg: string, timelineKey?: string) => {
    setActionLoading(true);
    setLoadingMsg("Updating fleet telematics...");
    setTimeout(() => {
      setActionLoading(false);
      setTripState(nextState);
      
      if (nextState === "reached_pickup") {
        setDriverStatus("AT_PICKUP");
      } else if (nextState === "patient_onboard") {
        setDriverStatus("PATIENT_BOARDED");
      } else if (nextState === "reached_hospital") {
        setDriverStatus("HOSPITAL_ARRIVAL");
      }

      if (timelineKey) {
        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        updateTimelineEvent(timelineKey, nowStr);
      }
      toast.success(msg);
    }, 800);
  };

  const handleCompleteTrip = () => {
    setActionLoading(true);
    setLoadingMsg("Submitting trip completion signature logs...");
    setTimeout(() => {
      setActionLoading(false);
      setTripState("pending");
      setDriverStatus("AVAILABLE");
      setActiveDispatchesCount(0);
      setTripsCompleted(prev => prev + 1);
      setIsTimerActive(false);

      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      updateTimelineEvent("Trip Completed", nowStr);

      // Reset timeline logs
      setTimeline([
        { title: "Call Received", timestamp: nowStr, completed: true },
        { title: "Driver Assigned", timestamp: nowStr, completed: true },
        { title: "Dispatch Accepted", timestamp: "-", completed: false },
        { title: "GPS Started", timestamp: "-", completed: false },
        { title: "Reached Pickup Location", timestamp: "-", completed: false },
        { title: "Patient Boarded", timestamp: "-", completed: false },
        { title: "Hospital Arrival", timestamp: "-", completed: false },
        { title: "Trip Completed", timestamp: "-", completed: false }
      ]);
      toast.success("Trip Completed successfully!");
    }, 1000);
  };

  // Simulated hotline call control room
  const triggerControlRoomCall = () => {
    setIsCallActive(true);
    setCallDuration(0);
    setShowControlRoomCall(true);
    toast.success("Dialing 108 Emergency Control Room...");
  };

  // Simulated report compiles
  const generateFleetReport = () => {
    setActionLoading(true);
    setLoadingMsg("Compiling Fleet Dispatch Report...");
    setTimeout(() => {
      setActionLoading(false);
      const textContent = `=====================================================\n` +
        `108 EMERGENCY FLEET OPERATIONAL LEDGER\n` +
        `Generated: ${new Date().toLocaleString()}\n` +
        `Driver: R. Kumar | Assigned Vehicle: AP-07-AX-4562\n` +
        `=====================================================\n\n` +
        `Summary Metrics:\n` +
        `- Today's Trips Completed: ${tripsCompleted}\n` +
        `- Available Fleet Vehicles count: ${availableAmbulances}\n` +
        `- Fuel consumption index: ${fuelStatus}%\n` +
        `- Shift hours: Morning/Evening emergency rotational on-call\n` +
        `- Average Triage delivery index: 18 mins\n` +
        `=====================================================\n`;

      const blob = new Blob([textContent], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `fleet_dispatch_report_${Date.now()}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Report generated and downloaded successfully!");
    }, 1200);
  };

  // Formatting helper for elapsed trip time
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remainder.toString().padStart(2, "0")}`;
  };

  const historyRecords: HistoricalRun[] = [
    { id: 301, patient_name: "Y. Srinivasa Rao", pickup: "Pedanandipadu Main Square", hospital: "CHC Tenali", duration: "16 mins", distance: "11 km", remarks: "Patient stabilized with oxygen flow.", status: "Completed" },
    { id: 302, patient_name: "K. Anuradha", pickup: "Ponnur Road Crossroads", hospital: "CHC Tenali", duration: "22 mins", distance: "14 km", remarks: "Maternity emergency transfer completed on time.", status: "Completed" }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased pb-12 flex flex-col items-center">
      <Toaster position="top-right" />

      {/* LOADER OVERLAY */}
      {actionLoading && (
        <div className="fixed inset-0 z-55 flex flex-col items-center justify-center bg-slate-955/85 backdrop-blur-sm">
          <Loader2 className="h-10 w-10 text-teal-400 animate-spin mb-4" />
          <p className="text-sm font-bold text-slate-305 tracking-widest uppercase">{loadingMsg}</p>
        </div>
      )}

      {/* MOBILE HEADER */}
      <header className="sticky top-0 z-40 w-full max-w-md border-b border-slate-900 bg-slate-950/90 backdrop-blur-md px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2 text-left">
          <span className="text-xl">🚑</span>
          <div>
            <h1 className="text-xs font-black tracking-widest text-teal-400 uppercase">108 Emergency</h1>
            <p 
              onClick={() => setShowProfileModal(true)}
              className="text-[9px] text-slate-500 font-semibold cursor-pointer hover:text-slate-355 flex items-center gap-0.5"
            >
              Driver: R. Kumar (ID: 108) <ChevronRight className="h-2 w-2" />
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <button 
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="relative rounded-full border border-slate-900 bg-slate-900 p-1.5 text-slate-400 cursor-pointer hover:text-slate-105"
            >
              <Bell className="h-3.5 w-3.5" />
              {notificationsCount > 0 && (
                <span className="absolute right-0 top-0 flex h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-3 w-64 rounded-xl border border-slate-800 bg-slate-900 p-4 shadow-2xl ring-1 ring-slate-850 z-50 text-left text-xs">
                <div className="mb-2 pb-2 border-b border-slate-800 font-bold text-slate-200">Alert Center</div>
                <p className="p-2 rounded bg-slate-950 border border-slate-900 text-slate-400 text-[10px]">
                  Emergency dispatch call alert from PHC Amaravathi incoming.
                </p>
                <button
                  onClick={() => {
                    setIsNotifOpen(false);
                    setShowStatsModal(true);
                    setStatsType("NOTIFICATIONS");
                  }}
                  className="w-full mt-2 py-1 bg-slate-850 hover:bg-slate-800 rounded font-bold text-[10px] text-teal-400"
                >
                  View Notification Center
                </button>
              </div>
            )}
          </div>
          
          <div 
            onClick={() => setShowProfileModal(true)}
            className="h-7 w-7 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-[10px] font-black text-teal-400 cursor-pointer"
          >
            YS
          </div>
        </div>
      </header>

      {/* MOBILE-FIRST BODY */}
      <main className="w-full max-w-md px-4 mt-6 flex-1 flex flex-col justify-between select-none">
        
        {/* STATS CARDS (CLICKABLE) */}
        <section className="grid grid-cols-3 gap-2 mb-6">
          <div 
            onClick={() => {
              setStatsType("TODAY_RUNS");
              setShowStatsModal(true);
              toast.success("Opening runs registry...");
            }}
            className="rounded-xl border border-slate-900 bg-slate-900/40 p-3 text-center cursor-pointer hover:border-slate-800 transition-all hover:scale-[1.02]"
          >
            <p className="text-[8px] font-bold uppercase tracking-wider text-slate-500">Completed Trips</p>
            <h3 className="text-lg font-black text-slate-105 mt-1">{tripsCompleted}</h3>
            <p className="text-[7px] text-slate-550 mt-0.5">Click to inspect</p>
          </div>
          <div 
            onClick={() => {
              setStatsType("STATUS");
              setShowStatsModal(true);
              toast.success("Opening driver status...");
            }}
            className="rounded-xl border border-slate-900 bg-slate-900/40 p-3 text-center cursor-pointer hover:border-slate-800 transition-all hover:scale-[1.02]"
          >
            <p className="text-[8px] font-bold uppercase tracking-wider text-slate-500">Driver Status</p>
            <h3 className="text-[9px] font-black text-teal-400 mt-2.5 truncate">{driverStatus}</h3>
            <p className="text-[7px] text-slate-550 mt-0.5">Click to inspect</p>
          </div>
          <div 
            onClick={() => {
              setStatsType("FUEL");
              setShowStatsModal(true);
              toast.success("Opening fuel status telemetry...");
            }}
            className="rounded-xl border border-slate-900 bg-slate-900/40 p-3 text-center cursor-pointer hover:border-slate-800 transition-all hover:scale-[1.02]"
          >
            <p className="text-[8px] font-bold uppercase tracking-wider text-slate-500">Fuel Status</p>
            <h3 className="text-lg font-black text-slate-105 mt-1">{fuelStatus}%</h3>
            <p className="text-[7px] text-slate-550 mt-0.5">Click to inspect</p>
          </div>
        </section>

        {/* WORKFLOW DISPATCH CARD */}
        <div className="flex-1 flex flex-col justify-center">
          
          {/* STATE: INCOMING EMERGENCY CALL */}
          {tripState === "pending" && (
            <div 
              onClick={() => {
                setShowDispatchModal(true);
                toast.success("Opening emergency dispatch specifications...");
              }}
              className="rounded-2xl border border-rose-900/50 bg-rose-955/15 p-5 shadow-xl text-center border-dashed animate-pulse mb-6 cursor-pointer hover:border-rose-700 transition-all"
            >
              <div className="flex justify-center mb-3">
                <ShieldAlert className="h-10 w-10 text-rose-500" />
              </div>
              <h2 className="text-sm font-black text-rose-455 uppercase tracking-widest">Incoming Emergency Call</h2>
              <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                Emergency dispatch requested. Review pickup coordinates below.
              </p>
              
              <div className="mt-4 rounded-xl bg-slate-900/80 p-3.5 text-xs text-left border border-slate-800">
                <p className="font-bold text-slate-400 flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-rose-500" /> Pickup Location</p>
                <p className="text-slate-205 mt-1 text-[11px] leading-relaxed font-semibold">{patientPickup}</p>
              </div>

              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  handleStartDispatch();
                }}
                className="w-full mt-5 rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 hover:opacity-90 py-4 text-xs font-black text-white tracking-widest uppercase shadow-lg shadow-rose-950/50 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Activity className="h-4 w-4 text-white" /> Accept & Start Emergency Dispatch
              </button>
            </div>
          )}

          {/* STATE: DISPATCHED & ROUTING MAPS VIEW */}
          {tripState !== "pending" && (
            <div className="rounded-2xl border border-slate-900 bg-slate-900/20 p-4 mb-6">
              
              {/* Routing Maps Mock */}
              <div 
                onClick={() => {
                  setShowGPSModal(true);
                  toast.success("Opening GPS routing navigation...");
                }}
                className="relative h-44 rounded-xl bg-slate-900 overflow-hidden border border-slate-800 mb-4 cursor-pointer hover:border-slate-700"
              >
                <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center opacity-70">
                  <div className="h-32 w-32 rounded-full border border-teal-500/10 flex items-center justify-center animate-ping duration-[60s]" />
                  <div className="absolute h-10 w-1 bg-slate-800 rotate-45 transform" />
                  <div className="absolute h-1 w-20 bg-slate-800 -rotate-45 transform" />
                  <div className="absolute h-2.5 w-2.5 rounded-full bg-rose-500" style={{ top: "30%", left: "40%" }} />
                  <div className="absolute h-2.5 w-2.5 rounded-full bg-teal-400" style={{ bottom: "25%", right: "35%" }} />
                  <div className="absolute text-[8px] text-teal-400 font-bold uppercase tracking-widest bottom-2 font-mono flex items-center gap-1">
                    <Navigation className="h-2 w-2 animate-bounce" /> Mock Map View GPS Active (Click to zoom)
                  </div>
                </div>
              </div>

              {/* Navigation Data */}
              <div className="rounded-xl bg-slate-950 p-4 border border-slate-900 text-xs mb-4 text-left">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">Destination Facility</p>
                    <p className="font-bold text-teal-300 mt-0.5 text-[11px] leading-tight">{destinationName}</p>
                  </div>
                  <div>
                    <p className="text-[8px] font-bold text-slate-505 uppercase tracking-wider">Elapsed Trip Duration</p>
                    <p className="font-bold text-slate-101 mt-0.5 flex items-center gap-1 text-[11px]">
                      <Clock className="h-3.5 w-3.5 text-teal-400 animate-pulse" /> {formatTime(tripTimer)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Workflow stage buttons */}
              <div className="space-y-2 text-xs">
                {tripState === "accepted" && (
                  <button 
                    onClick={() => handleWorkflowTransition("navigating_pickup", "Navigation to pickup location started successfully.", "GPS Started")}
                    className="w-full rounded-2xl bg-teal-500 hover:bg-teal-650 py-4 font-black text-slate-955 tracking-wider uppercase transition-colors cursor-pointer"
                  >
                    Start Navigation to Patient
                  </button>
                )}

                {tripState === "navigating_pickup" && (
                  <button 
                    onClick={() => handleWorkflowTransition("reached_pickup", "Status: Ambulance arrived at patient location.", "Reached Pickup Location")}
                    className="w-full rounded-2xl bg-teal-500 hover:bg-teal-650 py-4 font-black text-slate-955 tracking-wider uppercase transition-colors cursor-pointer"
                  >
                    Arrived at Pickup location
                  </button>
                )}

                {tripState === "reached_pickup" && (
                  <button 
                    onClick={() => handleWorkflowTransition("patient_onboard", "Status: Patient boarded safely in ambulance.", "Patient Boarded")}
                    className="w-full rounded-2xl bg-teal-500 hover:bg-teal-650 py-4 font-black text-slate-955 tracking-wider uppercase transition-colors cursor-pointer"
                  >
                    Patient Onboard
                  </button>
                )}

                {tripState === "patient_onboard" && (
                  <button 
                    onClick={() => handleWorkflowTransition("reached_hospital", "Status: Ambulance arrived at CHC Tenali emergency triage.", "Hospital Arrival")}
                    className="w-full rounded-2xl bg-teal-500 hover:bg-teal-650 py-4 font-black text-slate-955 tracking-wider uppercase transition-colors cursor-pointer"
                  >
                    Arrived at Hospital Triage
                  </button>
                )}

                {tripState === "reached_hospital" && (
                  <button 
                    onClick={handleCompleteComplete}
                    className="w-full rounded-2xl bg-emerald-500 hover:bg-emerald-660 py-4 font-black text-slate-955 tracking-wider uppercase transition-colors cursor-pointer"
                  >
                    Complete Emergency Run
                  </button>
                )}
              </div>
            </div>
          )}

        </div>

        {/* LOGISTICS SHORTCUTS */}
        <section className="rounded-2xl border border-slate-900 bg-slate-950 p-4">
          <p className="text-[8px] font-bold tracking-wider text-slate-500 uppercase mb-3">108 Hotline Dispatch</p>
          <div className="flex gap-2">
            <button 
              onClick={triggerControlRoomCall}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-slate-900 bg-slate-900/60 py-3 text-[10px] font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
            >
              <Phone className="h-3.5 w-3.5 text-teal-400" /> Call Control Room
            </button>
            <button 
              onClick={() => {
                setShowGPSModal(true);
                toast.success("Opening GPS routing navigation...");
              }}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-slate-900 bg-slate-900/60 py-3 text-[10px] font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
            >
              <Navigation className="h-3.5 w-3.5 text-teal-400 animate-pulse" /> Launch GPS Nav
            </button>
          </div>
        </section>

      </main>

      {/* 1. STATS DETAIL MODAL */}
      {showStatsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-900 bg-slate-900 p-6 text-slate-105 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setShowStatsModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Activity className="h-5 w-5 text-teal-400" /> Telemetry Monitor
            </h3>

            {statsType === "TODAY_RUNS" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-350">Logs of total emergency runs completed today.</p>
                <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 space-y-2">
                  <p className="text-slate-400"><b>Completed dispatches:</b> {tripsCompleted} Runs</p>
                  <p className="text-slate-400"><b>Odometer index today:</b> 42.6 km</p>
                  <p className="text-slate-400"><b>Average trip duration:</b> 18 mins</p>
                  <hr className="border-slate-800 my-1" />
                  <button 
                    onClick={() => {
                      setShowStatsModal(false);
                      setShowHistoryModal(true);
                    }}
                    className="w-full py-2 bg-slate-850 hover:bg-slate-800 rounded font-bold text-teal-400"
                  >
                    View Emergency History Log
                  </button>
                </div>
              </div>
            )}

            {statsType === "STATUS" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-355">Active duty state checked into 108 Emergency network.</p>
                <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 space-y-2">
                  <p className="text-slate-400"><b>Network state:</b> {driverStatus}</p>
                  <p className="text-slate-400"><b>GPS Tracking coordinates:</b> Active telemetry sync</p>
                  <p className="text-slate-400"><b>Vehicle Assigned:</b> AP-07-AX-4562 (108 Fleet)</p>
                  <hr className="border-slate-800 my-1" />
                  <button 
                    onClick={() => {
                      setShowStatsModal(false);
                      setShowVehicleModal(true);
                    }}
                    className="w-full py-2 bg-slate-850 hover:bg-slate-800 rounded font-bold text-teal-400"
                  >
                    View Vehicle Information
                  </button>
                </div>
              </div>
            )}

            {statsType === "FUEL" && (
              <div className="space-y-4 text-xs">
                <p className="text-slate-355">Fuel level compliance stats.</p>
                <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 space-y-2">
                  <p className="text-slate-400"><b>Fuel Level remaining:</b> {fuelStatus}%</p>
                  <p className="text-slate-400"><b>Clean range capacity:</b> 380 km remaining</p>
                  <p className="text-slate-400"><b>Adblue compliance index:</b> Ok (Passed)</p>
                </div>
              </div>
            )}

            {statsType === "NOTIFICATIONS" && (
              <div className="space-y-3 text-xs">
                <p className="text-slate-400 font-bold mb-2">108 Active Alert Log Notifications</p>
                <div className="p-3 rounded-xl border border-slate-800 bg-slate-950 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-slate-200">New Emergency Dispatch Call</span>
                    <span className="text-[8px] bg-rose-950/40 text-rose-455 px-2 py-0.5 rounded font-black border border-rose-800">HIGH</span>
                  </div>
                  <p className="text-[10px] text-slate-400">Trauma pickup requested near Amaravathi Temple Road.</p>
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

      {/* 2. INCOMING CALL DETAIL MODAL */}
      {showDispatchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-955/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setShowDispatchModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-rose-500 mb-4 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-rose-500 animate-pulse" /> Emergency Case Details
            </h3>

            <div className="space-y-4 text-xs mb-6 text-slate-300">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Patient Name</p>
                  <p className="text-slate-205 font-bold mt-0.5">S. Venkata Ramana</p>
                </div>
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Emergency Type</p>
                  <span className="inline-block rounded-full bg-rose-955/50 text-rose-455 border border-rose-800 px-2 py-0.5 mt-0.5 font-bold">Severe Trauma (RTA)</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Caller Name / Contact</p>
                  <p className="text-slate-200 mt-0.5">K. Satish | +91 94405 88210</p>
                </div>
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Destination hospital</p>
                  <p className="text-teal-300 font-bold mt-0.5">{destinationName}</p>
                </div>
              </div>

              <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 space-y-2">
                <p className="text-slate-400"><b>Pickup Address:</b> {patientPickup}</p>
                <p className="text-slate-400"><b>Estimated distance:</b> 14 km (ETA: 18 mins)</p>
                <p className="text-slate-455"><b>Emergency Note:</b> Patient reported unconscious with multiple head injuries.</p>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-slate-850 pt-4 gap-2">
              <button 
                onClick={() => setShowDispatchModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-355 hover:bg-slate-705 transition-all cursor-pointer"
              >
                Close specifications
              </button>
              {tripState === "pending" && (
                <button 
                  onClick={() => {
                    setShowDispatchModal(false);
                    handleStartDispatch();
                  }}
                  className="rounded-lg bg-rose-500 hover:bg-rose-600 px-4 py-2 text-xs font-bold transition-all cursor-pointer text-white"
                >
                  Accept Dispatch
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. GPS NAVIGATION MODAL */}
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
              <Navigation className="h-5 w-5 text-teal-400 animate-pulse" /> 108 GPS Co-navigator
            </h3>

            {/* Simulated Live Map */}
            <div className="relative h-56 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden mb-4 flex flex-col justify-center items-center">
              <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center opacity-70">
                <div className="h-32 w-32 rounded-full border border-teal-500/10 flex items-center justify-center animate-ping duration-[40s]" />
                <div className="absolute h-10 w-1 bg-slate-850 rotate-45 transform" />
                <div className="absolute h-1 w-20 bg-slate-850 -rotate-45 transform" />
                <div className="absolute h-2.5 w-2.5 rounded-full bg-rose-500" style={{ top: "30%", left: "40%" }} />
                <div className="absolute h-2.5 w-2.5 rounded-full bg-teal-400" style={{ bottom: "25%", right: "35%" }} />
              </div>
              <span className="absolute bottom-3 text-[10px] text-slate-500 font-mono tracking-widest uppercase">GPS Live telemetry active</span>
            </div>

            <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 text-xs mb-4">
              <p className="text-slate-400"><b>Active Route:</b> Amaravathi Square to CHC Tenali</p>
              <p className="text-slate-400"><b>Total distance:</b> 14 km (Estimated travel time: 18 mins)</p>
              <p className="text-slate-400"><b>Pickup Coordinates:</b> 16.573° N, 80.358° E</p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <button 
                onClick={() => {
                  setIsNavigating(true);
                  toast.success("Navigation started! GPS voice assistance active.");
                }}
                className="py-2.5 rounded-lg bg-teal-500 hover:bg-teal-650 text-slate-955 font-bold transition-all text-center cursor-pointer"
              >
                Start Navigation
              </button>
              <button 
                onClick={() => toast.success("Recalculating route parameters...")}
                className="py-2.5 rounded-lg bg-slate-800 border border-slate-850 hover:bg-slate-750 text-slate-300 font-bold transition-all text-center cursor-pointer"
              >
                Recalculate
              </button>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText("16.573, 80.358");
                  toast.success("Coordinates copied to clipboard!");
                }}
                className="py-2.5 rounded-lg bg-slate-800 border border-slate-850 hover:bg-slate-750 text-slate-300 font-bold transition-all text-center cursor-pointer"
              >
                Copy Coords
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. CALL CONTROL ROOM DIALOG */}
      {showControlRoomCall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <div className="h-16 w-16 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center mb-4 text-emerald-400 animate-pulse">
                <PhoneCall className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-black text-slate-100">108 Hotline Active</h3>
              <p className="text-xs text-slate-500 mt-1">Dispatcher: Guntur Dispatch Central</p>
              <p className="text-teal-400 font-bold text-sm mt-3 font-mono">{formatTime(callDuration)}</p>

              <div className="mt-6 w-full rounded-xl bg-slate-950 p-4 border border-slate-850 text-xs text-left space-y-2">
                <p className="text-slate-400"><b>Emergency case ID:</b> EM-RTA-104</p>
                <p className="text-slate-400"><b>Ambulance Assigned:</b> Vehicle-04 (Plate AP07AX4562)</p>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-6 w-full text-xs">
                <button 
                  onClick={() => {
                    setIsCallMuted(!isCallMuted);
                    toast.success(isCallMuted ? "Voice microphone unmuted." : "Voice microphone muted.");
                  }}
                  className="py-2.5 rounded-lg bg-slate-800 border border-slate-850 hover:bg-slate-750 font-bold text-slate-300 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isCallMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />} {isCallMuted ? "Unmute" : "Mute Call"}
                </button>
                <button 
                  onClick={() => {
                    setIsCallActive(false);
                    setShowControlRoomCall(false);
                    toast.success("Hotline call terminated.");
                  }}
                  className="py-2.5 rounded-lg bg-rose-500 hover:bg-rose-600 font-bold text-white transition-colors cursor-pointer"
                >
                  End Call
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. DRIVER PROFILE MODAL */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowProfileModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-205 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-teal-400" /> Driver Credentials
            </h3>

            <div className="space-y-4 text-xs text-slate-300 mb-6">
              <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 space-y-2">
                <p className="text-slate-400"><b>Driver name:</b> Ramesh Kumar</p>
                <p className="text-slate-400"><b>License plate number:</b> AP07-44029-A (Class: Heavy Commercial)</p>
                <p className="text-slate-400"><b>Vehicle assigned:</b> AP-07-AX-4562 (108 Ambulance)</p>
                <p className="text-slate-400"><b>Shift timings:</b> Evening shift (02:00 PM - 10:00 PM)</p>
                <p className="text-slate-400"><b>Completed trips today:</b> {tripsCompleted} runs</p>
                <p className="text-slate-400"><b>Odometer today:</b> 42.6 km</p>
                <p className="text-slate-400"><b>Average fuel economy:</b> 12 km / Litre</p>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-slate-850 pt-4 gap-2">
              <button 
                onClick={() => generateFleetReport()}
                className="rounded-lg bg-teal-500 hover:bg-teal-600 text-slate-955 px-4 py-2 font-bold transition-all text-xs cursor-pointer flex items-center gap-1.5"
              >
                <FileText className="h-3.5 w-3.5" /> Generate Fleet Report
              </button>
              <button 
                onClick={() => {
                  toast.success("Driver logged out.");
                  setShowProfileModal(false);
                }}
                className="rounded-lg bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 font-bold transition-all text-xs cursor-pointer"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. VEHICLE INFORMATION MODAL */}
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
              <Compass className="h-5 w-5 text-teal-400" /> Vehicle Telematics
            </h3>

            <div className="space-y-4 text-xs mb-6">
              <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 space-y-2 text-slate-350">
                <p className="text-slate-400"><b>Vehicle plate registration:</b> AP-07-AX-4562 (Ambulance-04)</p>
                <p className="text-slate-400"><b>Fuel index remaining:</b> {fuelStatus}% (Diesel range)</p>
                <p className="text-slate-400"><b>Odometer:</b> 124,562 km</p>
                <p className="text-slate-400"><b>Maintenance status:</b> Serviced (12 June 2026)</p>
                <p className="text-slate-400"><b>Oxygen level:</b> Ok (Passed - 98.2% reserves)</p>
                <p className="text-slate-400"><b>Defibrillator checklist:</b> Active (Passed)</p>
                <p className="text-slate-400"><b>First aid emergency kit:</b> Stocked (Passed)</p>
              </div>
            </div>

            <div className="flex justify-end">
              <button 
                onClick={() => setShowVehicleModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-355 hover:bg-slate-705 transition-all cursor-pointer"
              >
                Close specifications
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. DISPATCH TIMELINE MODAL */}
      {showTimelineModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowTimelineModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-205 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-teal-400" /> Dispatch Timeline Log
            </h3>

            <div className="space-y-4 relative pl-6 border-l border-slate-800 mb-6 text-xs">
              {timeline.map((evt, idx) => (
                <div key={idx} className="relative">
                  <div className={`absolute -left-[30px] top-0.5 h-4 w-4 rounded-full border-2 bg-slate-900 flex items-center justify-center ${
                    evt.completed ? "border-teal-400 text-teal-400" : "border-slate-800 text-slate-500"
                  }`}>
                    {evt.completed && <Check className="h-2 w-2" />}
                  </div>
                  <div>
                    <p className={`font-bold ${evt.completed ? "text-slate-200" : "text-slate-550"}`}>{evt.title}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{evt.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button 
                onClick={() => setShowTimelineModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-355 hover:bg-slate-705 transition-all cursor-pointer"
              >
                Close Timeline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. DISPATCH HISTORY MODAL */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-955/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowHistoryModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-205 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-teal-400" /> Dispatch History Ledger
            </h3>

            <div className="space-y-3.5 text-xs mb-6 max-h-60 overflow-y-auto pr-1">
              {historyRecords.map(run => (
                <div key={run.id} className="p-3.5 rounded-xl border border-slate-800 bg-slate-950 space-y-2">
                  <div className="flex justify-between items-center font-bold">
                    <span className="text-slate-200">{run.patient_name}</span>
                    <span className="text-emerald-400 text-[10px]">✓ {run.status}</span>
                  </div>
                  <div className="text-[10px] text-slate-450 leading-relaxed space-y-1">
                    <p><b>Pickup:</b> {run.pickup}</p>
                    <p><b>Destination:</b> {run.hospital}</p>
                    <p><b>Trip length:</b> {run.distance} ({run.duration})</p>
                    <p className="text-slate-500 italic"><b>Remarks:</b> {run.remarks}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button 
                onClick={() => setShowHistoryModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-355 hover:bg-slate-705 transition-all cursor-pointer"
              >
                Close History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Rename completes to complete runs
  function handleCompleteComplete() {
    handleCompleteTrip();
  }
}

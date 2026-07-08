"use client";

import React, { useState } from "react";
import { t } from "@/context/LanguageContext";
import { 
  Camera, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  User, 
  ShieldAlert,
  Loader2
} from "lucide-react";

// Mock custom hooks for camera and GPS parameters to satisfy specifications
const useCamera = () => {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const capture = () => {
    setCapturedImage("data:image/png;base64,mockImageCapturedData");
    return true;
  };
  const resetCamera = () => setCapturedImage(null);
  return { capturedImage, capture, resetCamera };
};

const useGPS = () => {
  const getCoordinates = async () => {
    // Simulate async GPS call delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      latitude: 16.5735,
      longitude: 80.3582,
      accuracy: 12,
      insideGeofence: true
    };
  };
  return { getCoordinates };
};

interface AttendanceFormProps {
  userId?: number;
  userName?: string;
  facilityName?: string;
  onSuccess?: () => void;
  onFailure?: (reason: string) => void;
}

export function AttendanceForm({ 
  userId = 45, 
  userName = "Medical Worker", 
  facilityName = "PHC Amaravathi Center",
  onSuccess,
  onFailure
}: AttendanceFormProps) {
  
  const { capturedImage, capture, resetCamera } = useCamera();
  const { getCoordinates } = useGPS();

  // Workflow status: 'idle' -> 'camera_active' -> 'verifying' -> 'success' -> 'failed'
  const [step, setStep] = useState<string>("idle");
  const [gpsStatus, setGpsStatus] = useState<string>("Inactive");
  const [errReason, setErrReason] = useState<string>("");

  const handleMarkAttendance = () => {
    setStep("camera_active");
  };

  const handleCaptureAndVerify = async (forceFailGps = false, forceFailFace = false) => {
    setStep("verifying");
    setGpsStatus("Fetching coordinates...");

    // Capture face biometric mock
    capture();

    // Fetch GPS geofencing parameters
    const coords = await getCoordinates();
    
    setTimeout(() => {
      if (forceFailGps) {
        setGpsStatus("Outside Facility Boundary");
        setStep("failed");
        setErrReason("Location Outside Facility boundary limits (> 100 meters geofence radius limit).");
        if (onFailure) onFailure("GPS verification failed");
      } else if (forceFailFace) {
        setGpsStatus("Located inside boundary");
        setStep("failed");
        setErrReason("Face Not Recognized (Biometric vector signature mismatch).");
        if (onFailure) onFailure("Face verification failed");
      } else {
        setGpsStatus("Inside Facility Bounds (Verified)");
        setStep("success");
        if (onSuccess) onSuccess();
      }
    }, 1500);
  };

  const handleReset = () => {
    resetCamera();
    setStep("idle");
    setGpsStatus("Inactive");
    setErrReason("");
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 max-w-sm mx-auto text-xs text-slate-350">
      <div className="mb-4 text-center">
        <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider mb-1 flex items-center justify-center gap-1.5">
          <MapPin className="h-4.5 w-4.5 text-teal-400" /> Biometric Check-in
        </h3>
        <p className="text-[10px] text-slate-500 font-bold">{facilityName}</p>
      </div>

      {/* STEP: IDLE CHECK-IN PROMPT */}
      {step === "idle" && (
        <div className="space-y-4 text-center">
          <div className="rounded-xl bg-slate-900/40 p-4 border border-slate-900 leading-relaxed">
            <p className="text-slate-400"><b>Employee:</b> {userName} (ID: #{userId})</p>
            <p className="text-slate-500 text-[10px] mt-1">Please ensure you are within the health center boundary parameters before checking in.</p>
          </div>
          <button
            onClick={handleMarkAttendance}
            className="w-full rounded-xl bg-teal-500 hover:bg-teal-600 py-3 text-xs font-black text-slate-955 tracking-wider uppercase transition-all shadow-md shadow-teal-500/10 flex items-center justify-center gap-1.5"
          >
            <Camera className="h-4 w-4" />{t("Mark Attendance")}</button>
        </div>
      )}

      {/* STEP: CAMERA SCANNING ACTIVE */}
      {step === "camera_active" && (
        <div className="space-y-4">
          <div className="relative h-48 rounded-xl bg-slate-900 overflow-hidden flex items-center justify-center border border-slate-800">
            {/* Viewfinder reticle animations */}
            <div className="absolute inset-0 bg-gradient-to-t from-teal-500/10 to-transparent animate-pulse" />
            <div className="absolute h-32 w-32 rounded-3xl border-2 border-teal-500 border-dashed animate-spin duration-[20s] opacity-40" />
            <User className="h-12 w-12 text-slate-700" />
            <span className="absolute bottom-2 text-[9px] text-slate-500 uppercase tracking-widest font-mono">Viewfinder Active</span>
          </div>

          <div className="space-y-1.5">
            <button
              onClick={() => handleCaptureAndVerify(false, false)}
              className="w-full rounded-xl bg-teal-500 hover:bg-teal-600 py-3 font-bold text-slate-950 uppercase tracking-wider transition-colors"
            >
              Verify Inside Bounds (Pass Check)
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleCaptureAndVerify(true, false)}
                className="flex-1 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 py-2.5 font-bold text-slate-400 hover:text-slate-200 transition-colors"
              >
                Simulate Location Fail
              </button>
              <button
                type="button"
                onClick={() => handleCaptureAndVerify(false, true)}
                className="flex-1 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 py-2.5 font-bold text-slate-400 hover:text-slate-200 transition-colors"
              >
                Simulate Face Mismatch
              </button>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="w-full text-slate-500 hover:text-slate-400 text-[10px] text-center pt-2 font-bold uppercase tracking-wider outline-none"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* STEP: LOADING PROCESS VERIFICATIONS */}
      {step === "verifying" && (
        <div className="text-center py-6 space-y-3">
          <Loader2 className="h-8 w-8 text-teal-400 animate-spin mx-auto" />
          <p className="font-bold text-slate-200">Verifying Biometrics & GPS...</p>
          <p className="text-[10px] text-slate-500">Status: {gpsStatus}</p>
        </div>
      )}

      {/* STEP: SUCCESS RECORDED */}
      {step === "success" && (
        <div className="text-center space-y-4">
          <div className="flex justify-center text-emerald-400">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <div>
            <h4 className="font-extrabold text-slate-100 text-sm">Attendance Success</h4>
            <p className="text-emerald-400 font-bold mt-1 text-[11px]">✓ Attendance Marked Successfully</p>
            <p className="text-slate-500 text-[10px] mt-1">Check-in timestamp recorded to NHM registry. Location verified.</p>
          </div>
          <button
            onClick={handleReset}
            className="w-full rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 py-2.5 font-bold text-slate-350 hover:text-slate-200 transition-colors"
          >
            Clear Checklist
          </button>
        </div>
      )}

      {/* STEP: CRITICAL REJECTION FAIL */}
      {step === "failed" && (
        <div className="text-center space-y-4">
          <div className="flex justify-center text-rose-400">
            <XCircle className="h-10 w-10" />
          </div>
          <div>
            <h4 className="font-extrabold text-slate-100 text-sm">Attendance Failed</h4>
            <p className="text-rose-455 font-bold mt-1 text-[11px]">❌ Verification Denied</p>
            <p className="text-slate-500 text-[10px] mt-1.5 leading-relaxed">{errReason}</p>
          </div>
          <button
            onClick={handleReset}
            className="w-full rounded-xl bg-rose-500/25 hover:bg-rose-500/30 border border-rose-500/40 py-2.5 font-bold text-rose-400 transition-colors"
          >
            Retry Verification
          </button>
        </div>
      )}

    </div>
  );
}
export default AttendanceForm;

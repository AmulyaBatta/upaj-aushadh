"use client";

import React, { useEffect, useState } from "react";
import { MapPin, Navigation, Compass, AlertTriangle, ShieldCheck, X } from "lucide-react";

interface Facility {
  name: string;
  latitude: number;
  longitude: number;
  status: "Green" | "Yellow" | "Red";
}

interface FacilityMapProps {
  facilities: Facility[];
  centerLatitude?: number;
  centerLongitude?: number;
  zoom?: number;
  hideDetailsForDrivers?: boolean;
}

export function FacilityMap({ 
  facilities, 
  centerLatitude = 16.5735, 
  centerLongitude = 80.3582, 
  zoom = 12,
  hideDetailsForDrivers = true 
}: FacilityMapProps) {
  
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Simple coordinate bounding calculation to map lat/long to SVG 2D space for the mockup map overlay
  const mapCoordinatesToPercent = (lat: number, lon: number) => {
    // Basic projection centering around center coordinates
    const latDiff = lat - centerLatitude;
    const lonDiff = lon - centerLongitude;

    // Scale factors
    const x = 50 + (lonDiff * 350);
    const y = 50 - (latDiff * 350); // Invert Y for maps space

    // Bound values inside percentage limits
    return {
      x: `${Math.max(10, Math.min(90, x))}%`,
      y: `${Math.max(10, Math.min(90, y))}%`
    };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Green":
        return {
          glow: "bg-emerald-500/30 ring-emerald-500/20",
          marker: "bg-emerald-500 border-emerald-400 text-emerald-950",
          badge: "bg-emerald-950/60 text-emerald-400 border border-emerald-800"
        };
      case "Yellow":
        return {
          glow: "bg-amber-500/30 ring-amber-500/20",
          marker: "bg-amber-500 border-amber-400 text-amber-950",
          badge: "bg-amber-950/60 text-amber-400 border border-amber-800"
        };
      case "Red":
        return {
          glow: "bg-rose-500/30 ring-rose-500/20",
          marker: "bg-rose-500 border-rose-400 text-rose-950",
          badge: "bg-rose-950/60 text-rose-455 border border-rose-800"
        };
      default:
        return {
          glow: "bg-slate-500/30 ring-slate-500/20",
          marker: "bg-slate-500 border-slate-400 text-slate-950",
          badge: "bg-slate-900 text-slate-400 border border-slate-800"
        };
    }
  };

  if (!isClient) {
    return (
      <div className="h-64 rounded-2xl border border-slate-900 bg-slate-950 flex items-center justify-center text-xs text-slate-500">
        Initializing GPS Map...
      </div>
    );
  }

  return (
    <div className="relative h-72 rounded-2xl border border-slate-805 bg-slate-955 overflow-hidden flex flex-col justify-end text-xs">
      
      {/* MAP GRID CANVAS BACKGROUND */}
      <div className="absolute inset-0 bg-slate-950 flex items-center justify-center opacity-90">
        
        {/* Mock Map grid lines */}
        <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-5">
          {Array.from({ length: 36 }).map((_, i) => (
            <div key={i} className="border border-slate-500" />
          ))}
        </div>

        {/* Bouncing radial scanner */}
        <div className="absolute h-52 w-52 rounded-full border border-teal-500/10 flex items-center justify-center animate-ping duration-[60s]" />
        
        {/* Compass indicator */}
        <div className="absolute top-4 right-4 text-slate-700 flex items-center gap-1">
          <Compass className="h-4 w-4 animate-spin duration-[40s]" />
          <span className="text-[8px] font-mono font-bold uppercase tracking-wider">GPS LOCK</span>
        </div>

        {/* Dynamic Facility markers */}
        {facilities.map((fac, idx) => {
          const pos = mapCoordinatesToPercent(fac.latitude, fac.longitude);
          const colors = getStatusColor(fac.status);

          return (
            <div 
              key={idx}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer z-10"
              style={{ top: pos.y, left: pos.x }}
              onClick={() => setSelectedFacility(fac)}
            >
              {/* Radial pulse glow */}
              <span className={`absolute -inset-1.5 rounded-full animate-pulse ring-4 ${colors.glow}`} />
              
              {/* Pin */}
              <div className={`relative h-6 w-6 rounded-full border flex items-center justify-center shadow-lg transition-transform hover:scale-125 ${colors.marker}`}>
                <MapPin className="h-3.5 w-3.5" />
              </div>

              {/* Tooltip name (on hover) */}
              <span className="absolute left-1/2 -translate-x-1/2 -top-7 rounded bg-slate-900 border border-slate-800 px-2 py-0.5 text-[9px] font-bold text-slate-200 uppercase tracking-wider whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                {fac.name}
              </span>
            </div>
          );
        })}
      </div>

      {/* DETAILED POPUP CARD OVERLAY */}
      {selectedFacility && (
        <div className="absolute bottom-4 left-4 right-4 z-20 rounded-xl border border-slate-800 bg-slate-950 p-3.5 shadow-2xl animate-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-start justify-between text-xs">
            
            <div className="text-left">
              <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1"><Navigation className="h-3 w-3 text-teal-400" /> GPS Dispatch Coordinate Target</span>
              <h4 className="font-extrabold text-slate-100 text-sm mt-1">{selectedFacility.name}</h4>
              
              <div className="flex gap-2.5 text-[10px] text-slate-400 mt-2 font-semibold">
                <span>Lat: {selectedFacility.latitude}</span>
                <span>Lon: {selectedFacility.longitude}</span>
              </div>
            </div>

            <div className="flex flex-col items-end gap-3 flex-shrink-0">
              <button 
                onClick={() => setSelectedFacility(null)}
                className="rounded-full border border-slate-900 bg-slate-900 p-0.5 text-slate-500 hover:text-slate-200"
              >
                <X className="h-3 w-3" />
              </button>
              <span className={`rounded-full px-2 py-0.5 text-[9px] font-black tracking-wider uppercase ${getStatusColor(selectedFacility.status).badge}`}>
                Status: {selectedFacility.status}
              </span>
            </div>

          </div>

          {/* Warning / Driver detail protection message */}
          {hideDetailsForDrivers && (
            <div className="mt-3 border-t border-slate-900 pt-2 flex items-center gap-1.5 text-[9px] text-slate-500 leading-none">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-400" />
              <span>Patient demographics & bed capacity metrics secured. Route mapped only.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
export default FacilityMap;

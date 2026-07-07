"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy: number | null;
}

export function useGPS() {
  const { token } = useAuth();
  
  const [coords, setCoords] = useState<Coordinates>({ latitude: 16.5735, longitude: 80.3582, accuracy: null });
  const [loading, setLoading] = useState<boolean>(false);
  const [permissionStatus, setPermissionStatus] = useState<string>("prompt");
  const [watchId, setWatchId] = useState<number | null>(null);

  // Guntur District Center default center for geofence
  const [facilityCoords, setFacilityCoords] = useState<Coordinates>({ latitude: 16.5735, longitude: 80.3582, accuracy: null });

  // Get active center targets from DMO / Superintendent database checks
  const getFacilityLocation = async () => {
    if (!token) return;
    try {
      const response = await axios.get("/api/dashboard/facility-location", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data) {
        setFacilityCoords({
          latitude: Number(response.data.latitude),
          longitude: Number(response.data.longitude),
          accuracy: null
        });
      }
    } catch (e) {
      console.warn("Using default geofence coordinates fallback for PHC Amaravathi.");
    }
  };

  const getCurrentLocation = (): Promise<Coordinates> => {
    setLoading(true);
    return new Promise((resolve, reject) => {
      if (typeof window === "undefined" || !navigator.geolocation) {
        setLoading(false);
        reject("Geolocation unsupported by browser.");
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newCoords = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          };
          setCoords(newCoords);
          setPermissionStatus("granted");
          setLoading(false);
          resolve(newCoords);
        },
        (error) => {
          setPermissionStatus("denied");
          setLoading(false);
          reject(error.message);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    });
  };

  const watchLocation = () => {
    if (typeof window === "undefined" || !navigator.geolocation || watchId) return;

    const id = navigator.geolocation.watchPosition(
      (position) => {
        setCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
        setPermissionStatus("granted");
      },
      (error) => {
        console.warn("Geolocation watch error:", error.message);
      },
      { enableHighAccuracy: true }
    );
    setWatchId(id);
  };

  const stopTracking = () => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
  };

  // Haversine Distance helper
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371000; // Earth radius in meters
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // In meters
  };

  const isInsideFacility = (radius: number = 100): boolean => {
    const dist = calculateDistance(coords.latitude, coords.longitude, facilityCoords.latitude, facilityCoords.longitude);
    return dist <= radius;
  };

  const distanceFromFacility = (): number => {
    return calculateDistance(coords.latitude, coords.longitude, facilityCoords.latitude, facilityCoords.longitude);
  };

  useEffect(() => {
    if (token) {
      getFacilityLocation();
    }
    return () => stopTracking();
  }, [token]);

  return {
    latitude: coords.latitude,
    longitude: coords.longitude,
    accuracy: coords.accuracy,
    loading,
    permissionStatus,
    getCurrentLocation,
    currentLocation: coords,
    watchLocation,
    stopTracking,
    calculateDistance,
    isInsideFacility,
    distanceFromFacility,
    facilityCoordinates: facilityCoords
  };
}

export default useGPS;

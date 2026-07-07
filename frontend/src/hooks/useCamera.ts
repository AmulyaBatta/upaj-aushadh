"use client";

import { useState, useCallback, useRef } from "react";

export function useCamera() {
  const [videoStream, setVideoStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState<boolean>(false);
  const [permission, setPermission] = useState<string>("prompt");
  const [loading, setLoading] = useState<boolean>(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");

  const startCamera = async (mode: "user" | "environment" = "user") => {
    setLoading(true);
    setPermission("prompt");
    setCameraReady(false);
    
    if (typeof window === "undefined" || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setLoading(false);
      setPermission("unsupported");
      return null;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode },
        audio: false
      });
      setVideoStream(stream);
      setPermission("granted");
      setCameraReady(true);
      setFacingMode(mode);
      setLoading(false);
      return stream;
    } catch (err: any) {
      setPermission("denied");
      setLoading(false);
      console.warn("Camera media access denied or busy. Simulating viewfinder session.");
      return null;
    }
  };

  const stopCamera = useCallback(() => {
    if (videoStream) {
      videoStream.getTracks().forEach((track) => track.stop());
      setVideoStream(null);
      setCameraReady(false);
    }
  }, [videoStream]);

  const capturePhoto = (videoElement?: HTMLVideoElement): string | null => {
    if (videoElement && videoStream) {
      // Standard video canvas rendering capture
      try {
        const canvas = document.createElement("canvas");
        canvas.width = videoElement.videoWidth || 640;
        canvas.height = videoElement.videoHeight || 480;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL("image/png");
          setCapturedImage(dataUrl);
          return dataUrl;
        }
      } catch (e) {
        console.error("Canvas draw capture error:", e);
      }
    }
    
    // Prototype fallback
    const mockImage = "data:image/png;base64,mockCapturedBiometricSignatureHex";
    setCapturedImage(mockImage);
    return mockImage;
  };

  const switchCamera = () => {
    const nextMode = facingMode === "user" ? "environment" : "user";
    stopCamera();
    startCamera(nextMode);
  };

  const reset = () => {
    setCapturedImage(null);
  };

  return {
    videoStream,
    cameraStream: videoStream,
    capturedImage,
    cameraReady,
    permission,
    loading,
    startCamera,
    stopCamera,
    capturePhoto,
    switchCamera,
    reset
  };
}

export default useCamera;

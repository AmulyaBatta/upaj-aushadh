"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast, Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { 
  Globe, 
  Lock, 
  Mail, 
  Phone, 
  User, 
  Building, 
  ArrowRight, 
  Loader2, 
  CheckCircle,
  Stethoscope,
  HeartPulse
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useRole } from "../context/RoleContext";
import { useLanguage, LanguageType } from "../context/LanguageContext";

export default function LoginPage() {
  const router = useRouter();
  
  const { login, signup, isAuthenticated, loading } = useAuth();
  const { redirectToDashboard, setRole } = useRole();
  const { currentLanguage, changeLanguage, translate } = useLanguage();

  const [activeTab, setActiveTab] = useState<"signin" | "signup">("signin");
  const [loginMethod, setLoginMethod] = useState<"email" | "phone">("email");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  // Sign In Form Hooks
  const { 
    register: registerSignIn, 
    handleSubmit: handleSignInSubmit, 
    formState: { errors: errorsSignIn },
    watch: watchSignIn
  } = useForm({
    defaultValues: {
      email: "",
      phone: "",
      otp: "",
      password: ""
    }
  });

  // Sign Up Form Hooks
  const { 
    register: registerSignUp, 
    handleSubmit: handleSignUpSubmit, 
    formState: { errors: errorsSignUp },
    watch: watchSignUp
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      role: "STATE_AUDITOR",
      facilityName: "",
      district: "",
      mandal: "",
      village: "",
      facilityCode: "",
      designation: "Superintendent"
    }
  });

  const selectedSignUpRole = watchSignUp("role");

  useEffect(() => {
    if (!loading && isAuthenticated) {
      redirectToDashboard();
    }
  }, [loading, isAuthenticated, redirectToDashboard]);

  // Multilingual Switcher List
  const languageOptions = [
    { code: "English", label: "English 🇬🇧" },
    { code: "Hindi", label: "हिन्दी 🇮🇳" },
    { code: "Telugu", label: "తెలుగు 🇮🇳" }
  ];

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    changeLanguage(e.target.value as LanguageType);
    toast.success(`Language changed to ${e.target.value}`);
  };

  const onSignIn = async (data: any) => {
    setIsSubmitting(true);
    const identifier = loginMethod === "email" ? data.email : data.phone;
    
    // Simulate OTP checks
    if (loginMethod === "phone" && !otpSent) {
      toast.success("OTP sent successfully to " + data.phone);
      setOtpSent(true);
      setIsSubmitting(false);
      return;
    }

    let shouldResetSubmitting = true;
    try {
      const success = await login(identifier, loginMethod === "email" ? data.password : data.otp);
      if (success) {
        shouldResetSubmitting = false;
        toast.success("Login successful! Welcome back.");
        
        // Wait minor delay, then resolve dashboard redirect
        setTimeout(() => {
          redirectToDashboard();
        }, 300);
      } else {
        toast.error("Invalid credentials. Try guest profiles: admin@upaj.in, dmo@upaj.in, pharmacist@upaj.in");
      }
    } catch (e: any) {
      toast.error("Network communication failure. Please start FastAPI backend service.");
    } finally {
      if (shouldResetSubmitting) {
        setIsSubmitting(false);
      }
    }
  };

  const onSignUp = async (data: any) => {
    if (data.password !== data.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await signup({
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role === "PHC" || data.role === "CHC" ? data.designation.toUpperCase() : data.role,
        facilityType: data.role,
        facilityName: data.facilityName || "State Office",
        district: data.district || "Mandal HQ",
        state: "Andhra Pradesh",
        preferredLanguage: currentLanguage,
        passwordStr: data.password
      });

      if (success) {
        toast.success("Registration complete! Please Sign In.");
        setActiveTab("signin");
      }
    } catch (e) {
      toast.error("Error creating user profile.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async (email: string) => {
    setIsSubmitting(true);
    let shouldResetSubmitting = true;
    try {
      const success = await login(email, "password");
      if (success) {
        shouldResetSubmitting = false;
        toast.success("Demo Login successful! Welcome back.");
        setTimeout(() => {
          redirectToDashboard();
        }, 300);
      } else {
        toast.error("Demo login failed.");
      }
    } catch (e) {
      toast.error("Network communication failure.");
    } finally {
      if (shouldResetSubmitting) {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans text-slate-800 pb-8">
      <Toaster position="top-right" />

      {/* HEADER NAVBAR */}
      <header className="w-full bg-blue-900 text-white py-4 px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-4 shadow-md">
        <div className="flex items-center gap-3">
          <HeartPulse className="h-8 w-8 text-emerald-400" />
          <div className="text-left">
            <h1 className="text-xl font-black tracking-wider uppercase flex items-center gap-1.5">
              {translate("app.name", "UPAJ-AUSHADH")}
            </h1>
            <p className="text-[10px] text-blue-200 font-bold uppercase tracking-wide">
              AI-Powered Rural Healthcare Resource Management System
            </p>
          </div>
        </div>

        {/* Multilingual Selector */}
        <div className="flex items-center gap-2">
          <Globe className="h-4.5 w-4.5 text-emerald-400" />
          <select 
            value={currentLanguage}
            onChange={handleLanguageChange}
            className="rounded-lg bg-blue-950 border border-blue-800 px-3 py-1.5 text-xs text-emerald-400 font-bold focus:outline-none cursor-pointer"
          >
            {languageOptions.map(opt => (
              <option key={opt.code} value={opt.code}>{opt.label}</option>
            ))}
          </select>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-12 grid gap-8 lg:grid-cols-12 items-center">
        
        {/* Left Intro Branding Column */}
        <div className="lg:col-span-7 space-y-6 text-left">
          <span className="rounded-full bg-emerald-100 text-emerald-800 px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
            National Health Mission Initiative
          </span>
          <h2 className="text-3xl font-black text-blue-950 leading-tight">
            Optimizing Healthcare Resource Redistribution Across Rural India
          </h2>
          <p className="text-sm text-slate-500 leading-relaxed">
            UPAJ-AUSHADH enables real-time stock monitoring, geofenced staff attendance logging, ambulance dispatch matching, and automated AI redistributions. Connecting PHCs, CHCs, and State Ministries seamlessly.
          </p>

          <div className="grid gap-3 sm:grid-cols-2 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-500" /> Real-time Stock Forecasting
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-500" /> Biometric Geofenced Logins
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-500" /> Ambulance Location Routing
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-500" /> Inter-Facility Stock Vouchers
            </div>
          </div>
        </div>

        {/* Right Authentication Card */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl w-full">
          
          {/* Signin/Signup tabs */}
          <div className="flex border-b border-slate-100 mb-6 gap-2">
            <button
              onClick={() => setActiveTab("signin")}
              className={`flex-1 pb-3 text-xs font-black uppercase tracking-wider transition-all border-b-2 text-center ${
                activeTab === "signin" 
                  ? "border-blue-900 text-blue-900" 
                  : "border-transparent text-slate-450 hover:text-slate-700"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setActiveTab("signup")}
              className={`flex-1 pb-3 text-xs font-black uppercase tracking-wider transition-all border-b-2 text-center ${
                activeTab === "signup" 
                  ? "border-blue-900 text-blue-900" 
                  : "border-transparent text-slate-450 hover:text-slate-700"
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* TAB: SIGN IN FORM */}
          {activeTab === "signin" && (
            <>
              <form onSubmit={handleSignInSubmit(onSignIn)} className="space-y-4 text-left text-xs">
              
              {/* Method Switcher */}
              <div className="flex rounded-xl bg-slate-100 p-1 mb-2">
                <button
                  type="button"
                  onClick={() => { setLoginMethod("email"); setOtpSent(false); }}
                  className={`flex-1 py-1.5 rounded-lg font-bold text-center transition-all ${
                    loginMethod === "email" ? "bg-white text-blue-900 shadow-sm" : "text-slate-500"
                  }`}
                >
                  Email
                </button>
                <button
                  type="button"
                  onClick={() => { setLoginMethod("phone"); setOtpSent(false); }}
                  className={`flex-1 py-1.5 rounded-lg font-bold text-center transition-all ${
                    loginMethod === "phone" ? "bg-white text-blue-900 shadow-sm" : "text-slate-500"
                  }`}
                >
                  Mobile OTP
                </button>
              </div>

              {loginMethod === "email" ? (
                <>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1.5">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input 
                        type="email"
                        placeholder="e.g. pharmacist@upaj.in"
                        {...registerSignIn("email", { required: true })}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 focus:border-blue-900 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1.5">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input 
                        type="password"
                        placeholder="••••••••"
                        {...registerSignIn("password", { required: true })}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 focus:border-blue-900 focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1.5">Mobile Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input 
                        type="tel"
                        placeholder="9876543210"
                        {...registerSignIn("phone", { required: true, pattern: /^[6-9]\d{9}$/ })}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 focus:border-blue-900 focus:outline-none"
                      />
                    </div>
                  </div>
                  {otpSent && (
                    <div>
                      <label className="block text-slate-500 font-bold mb-1.5">OTP Code</label>
                      <input 
                        type="text"
                        placeholder="Enter 6-digit OTP"
                        {...registerSignIn("otp", { required: true })}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 focus:border-blue-900 focus:outline-none tracking-widest text-center text-sm font-bold"
                      />
                    </div>
                  )}
                </>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-blue-900 hover:bg-blue-950 py-3 font-black text-white uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-blue-900/10 mt-6"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                ) : (
                  <>
                    {loginMethod === "phone" && !otpSent ? "Send OTP Code" : "Sign In Portal"} <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
            {/* Demo Accounts Section */}
            <div className="mt-6 pt-6 border-t border-slate-100">
              <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-3 text-center">
                Demo Accounts
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoLogin("admin@upaj.in")}
                  className="flex items-center justify-center gap-1 py-2 px-2 border border-slate-200 hover:border-blue-900 hover:bg-slate-50 rounded-xl font-bold text-[10px] text-slate-700 transition-colors cursor-pointer"
                >
                  Login as State Auditor
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin("dmo@upaj.in")}
                  className="flex items-center justify-center gap-1 py-2 px-2 border border-slate-200 hover:border-blue-900 hover:bg-slate-50 rounded-xl font-bold text-[10px] text-slate-700 transition-colors cursor-pointer"
                >
                  Login as DMO
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin("superintendent@upaj.in")}
                  className="flex items-center justify-center gap-1 py-2 px-2 border border-slate-200 hover:border-blue-900 hover:bg-slate-50 rounded-xl font-bold text-[10px] text-slate-700 transition-colors cursor-pointer"
                >
                  Login as Superintendent
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin("pharmacist@upaj.in")}
                  className="flex items-center justify-center gap-1 py-2 px-2 border border-slate-200 hover:border-blue-900 hover:bg-slate-50 rounded-xl font-bold text-[10px] text-slate-700 transition-colors cursor-pointer"
                >
                  Login as Pharmacist
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin("doctor@upaj.in")}
                  className="flex items-center justify-center gap-1 py-2 px-2 border border-slate-200 hover:border-blue-900 hover:bg-slate-50 rounded-xl font-bold text-[10px] text-slate-700 transition-colors cursor-pointer"
                >
                  Login as Doctor
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin("nurse@upaj.in")}
                  className="flex items-center justify-center gap-1 py-2 px-2 border border-slate-200 hover:border-blue-900 hover:bg-slate-50 rounded-xl font-bold text-[10px] text-slate-700 transition-colors cursor-pointer"
                >
                  Login as Nurse
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin("labtech@upaj.in")}
                  className="flex items-center justify-center gap-1 py-2 px-2 border border-slate-200 hover:border-blue-900 hover:bg-slate-50 rounded-xl font-bold text-[10px] text-slate-700 transition-colors cursor-pointer"
                >
                  Login as Lab Technician
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin("ambulance@upaj.in")}
                  className="flex items-center justify-center gap-1 py-2 px-2 border border-slate-200 hover:border-blue-900 hover:bg-slate-50 rounded-xl font-bold text-[10px] text-slate-700 transition-colors cursor-pointer"
                >
                  Login as Ambulance Driver
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin("supply@upaj.in")}
                  className="col-span-1 sm:col-span-2 flex items-center justify-center gap-1 py-2 px-2 border border-slate-200 hover:border-blue-900 hover:bg-slate-50 rounded-xl font-bold text-[10px] text-slate-700 transition-colors cursor-pointer"
                >
                  Login as Supply Driver
                </button>
              </div>
            </div>
            </>
          )}

          {/* TAB: SIGN UP FORM */}
          {activeTab === "signup" && (
            <form onSubmit={handleSignUpSubmit(onSignUp)} className="space-y-4 text-left text-xs">
              <div>
                <label className="block text-slate-500 font-bold mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input 
                    type="text"
                    placeholder="e.g. Ramesh Kumar"
                    {...registerSignUp("name", { required: true })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 focus:border-blue-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5">Email Address</label>
                  <input 
                    type="email"
                    placeholder="ramesh@upaj.in"
                    {...registerSignUp("email", { required: true })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 focus:border-blue-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5">Mobile Number</label>
                  <input 
                    type="tel"
                    placeholder="9876543210"
                    {...registerSignUp("phone", { required: true })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 focus:border-blue-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5">Password</label>
                  <input 
                    type="password"
                    placeholder="••••••••"
                    {...registerSignUp("password", { required: true, minLength: 6 })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 focus:border-blue-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5">Confirm Password</label>
                  <input 
                    type="password"
                    placeholder="••••••••"
                    {...registerSignUp("confirmPassword", { required: true })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 focus:border-blue-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* Role Selection */}
              <div>
                <label className="block text-slate-500 font-bold mb-1.5">Select Role Profile</label>
                <select
                  {...registerSignUp("role")}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 focus:border-blue-900 focus:outline-none cursor-pointer"
                >
                  <option value="STATE_AUDITOR">State Health Ministry Auditor</option>
                  <option value="DMO">District Medical Officer</option>
                  <option value="PHC">Primary Health Center (PHC)</option>
                  <option value="CHC">Community Health Center (CHC)</option>
                  <option value="AMBULANCE_DRIVER">Ambulance Driver</option>
                  <option value="SUPPLY_DRIVER">Supply Driver</option>
                </select>
              </div>

              {/* Conditional Facility Section */}
              {(selectedSignUpRole === "PHC" || selectedSignUpRole === "CHC") && (
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 space-y-3.5 mt-3">
                  <h4 className="font-extrabold text-[10px] uppercase text-blue-900 tracking-wider flex items-center gap-1.5">
                    <Building className="h-4 w-4" /> Facility Depot Parameters
                  </h4>
                  
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-slate-500 font-semibold mb-1">Facility Name</label>
                      <input 
                        type="text"
                        placeholder="e.g. PHC Amaravathi"
                        {...registerSignUp("facilityName", { required: true })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 focus:border-blue-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-semibold mb-1">Facility Code</label>
                      <input 
                        type="text"
                        placeholder="e.g. F_AMR_01"
                        {...registerSignUp("facilityCode", { required: true })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 focus:border-blue-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block text-slate-500 font-semibold mb-1">District</label>
                      <input 
                        type="text"
                        placeholder="Guntur"
                        {...registerSignUp("district", { required: true })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 focus:border-blue-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-semibold mb-1">Mandal</label>
                      <input 
                        type="text"
                        placeholder="Amaravathi"
                        {...registerSignUp("mandal", { required: true })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 focus:border-blue-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-semibold mb-1">Village</label>
                      <input 
                        type="text"
                        placeholder="Amaravathi"
                        {...registerSignUp("village", { required: true })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 focus:border-blue-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-500 font-semibold mb-1">Designation Role</label>
                    <select
                      {...registerSignUp("designation")}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 focus:border-blue-900 focus:outline-none cursor-pointer"
                    >
                      <option value="Superintendent">Superintendent / Incharge</option>
                      <option value="Pharmacist">Pharmacist</option>
                      <option value="Doctor">Medical Officer / Doctor</option>
                      <option value="Nurse">Duty Nurse</option>
                      <option value="Registration_Clerk">Registration Clerk / Data Entry Operator</option>
                      <option value="Lab_Technician">Lab Technician</option>
                    </select>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-blue-900 hover:bg-blue-950 py-3 font-black text-white uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-blue-900/10 mt-6"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                ) : (
                  <>Register Authorized Profile <ArrowRight className="h-4 w-4" /></>
                )}
              </button>
            </form>
          )}

        </div>

      </main>

      {/* FOOTER */}
      <footer className="text-center text-[10px] text-slate-400 mt-12">
        <p>© 2026 National Health Mission (NHM) Command. Powered by Advanced AI Agentic Systems.</p>
      </footer>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import { t } from "@/context/LanguageContext";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";
import { useNotifications } from "../../../context/NotificationContext";
import { 
  Building2, 
  AlertTriangle, 
  FileText, 
  User, 
  Bell, 
  CheckCircle, 
  Activity, 
  Package, 
  Search,
  Filter,
  Maximize,
  Plus,
  RefreshCw,
  Send,
  X,
  PlusCircle,
  Clock,
  Sparkles,
  LogOut,
  ChevronDown,
  Camera,
  Mail,
  Phone,
  MapPin,
  Building,
  ArrowUpDown,
  Download,
  Loader2,
  Check,
  ChevronRight,
  Calendar,
  Shield
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";

// Medicine Inventory interface
interface MedicineItem {
  id: number;
  medicine_name: string;
  generic_name: string;
  category: string;
  batch_number: string;
  stock_available: number;
  reorder_level: number;
  max_stock: number;
  expiry_date: string;
  purchase_date: string;
  unit_price: string;
  manufacturer: string;
  supplier: string;
  storage_conditions: string;
  facility: string;
  barcode: string;
  last_updated: string;
  ai_prediction: string;
}

interface StockRequestLog {
  id: number;
  request_number: string;
  medicine: string;
  quantity: number;
  reason: string;
  status: string; // 'Pending', 'Approved', 'Rejected'
  date: string;
  priority: string;
  destination: string;
  notes: string;
  approved_by: string;
  remarks: string;
  expected_delivery: string;
}

// Pre-populated detailed mock inventory
const initialInventory: MedicineItem[] = [
  { 
    id: 1, 
    medicine_name: "Paracetamol 500mg", 
    generic_name: "Acetaminophen",
    category: "Analgesic", 
    batch_number: "B_PCM_01", 
    stock_available: 800, 
    reorder_level: 1000, 
    max_stock: 3000,
    expiry_date: "2027-12-31",
    purchase_date: "2026-05-10",
    unit_price: "₹1.50",
    manufacturer: "Cipla Pharmaceuticals Ltd.",
    supplier: "Guntur Central Medical Distributors",
    storage_conditions: "Store below 30°C. Protect from light.",
    facility: "PHC Amaravathi",
    barcode: "8901123456781",
    last_updated: "10 mins ago",
    ai_prediction: "Steady demand. Outbreak patterns predict +15% surge next month."
  },
  { 
    id: 2, 
    medicine_name: "Amoxicillin 250mg", 
    generic_name: "Amoxicillin Trihydrate",
    category: "Antibiotic", 
    batch_number: "B_AMX_01", 
    stock_available: 40, 
    reorder_level: 100, 
    max_stock: 500,
    expiry_date: "2027-06-30",
    purchase_date: "2026-06-15",
    unit_price: "₹4.20",
    manufacturer: "Sun Pharma Laboratories",
    supplier: "Andhra Pradesh State Drug Depot",
    storage_conditions: "Store in a dry place below 25°C.",
    facility: "PHC Amaravathi",
    barcode: "8901123456782",
    last_updated: "2 hours ago",
    ai_prediction: "High shortage risk. Local respiratory cases forecast imminent spike."
  },
  { 
    id: 3, 
    medicine_name: "ORS Salts", 
    generic_name: "Oral Rehydration Salts IP",
    category: "Rehydration", 
    batch_number: "B_ORS_01", 
    stock_available: 30, 
    reorder_level: 200, 
    max_stock: 1000,
    expiry_date: "2027-03-31",
    purchase_date: "2026-04-20",
    unit_price: "₹3.00",
    manufacturer: "Halewood Laboratories Pvt. Ltd.",
    supplier: "Guntur Central Medical Distributors",
    storage_conditions: "Store in dry place. Protect from moisture.",
    facility: "PHC Amaravathi",
    barcode: "8901123456783",
    last_updated: "30 mins ago",
    ai_prediction: "Critical shortage threat due to high monsoonal diarrhea indexes."
  },
  { 
    id: 4, 
    medicine_name: "Insulin Regular", 
    generic_name: "Human Insulin Injection IP",
    category: "Hormone", 
    batch_number: "B_INS_01", 
    stock_available: 5, 
    reorder_level: 30, 
    max_stock: 150,
    expiry_date: "2026-12-15",
    purchase_date: "2026-06-01",
    unit_price: "₹145.00",
    manufacturer: "Novo Nordisk India Pvt. Ltd.",
    supplier: "Andhra Pradesh State Drug Depot",
    storage_conditions: "Store in refrigerator (2°C - 8°C). Do not freeze.",
    facility: "PHC Amaravathi",
    barcode: "8901123456784",
    last_updated: "1 day ago",
    ai_prediction: "Low stock alert. Cold chain transfer must be triggered."
  },
  { 
    id: 5, 
    medicine_name: "Cetirizine 10mg", 
    generic_name: "Cetirizine Dihydrochloride",
    category: "Antihistamine", 
    batch_number: "B_CET_01", 
    stock_available: 550, 
    reorder_level: 200, 
    max_stock: 1500,
    expiry_date: "2028-01-31",
    purchase_date: "2026-05-20",
    unit_price: "₹1.10",
    manufacturer: "Dr. Reddy's Laboratories",
    supplier: "Guntur Central Medical Distributors",
    storage_conditions: "Store below 25°C.",
    facility: "PHC Amaravathi",
    barcode: "8901123456785",
    last_updated: "3 hours ago",
    ai_prediction: "Overstock condition. Supply reallocation to PHC Pedanandipadu eligible."
  }
];

const initialRequests: StockRequestLog[] = [
  { 
    id: 1, 
    request_number: "REQ-GNT-2026-101",
    medicine: "Amoxicillin 250mg", 
    quantity: 500, 
    reason: "Severe shortage due to respiratory spike", 
    status: "Pending", 
    date: "Today",
    priority: "HIGH",
    destination: "CHC Tenali (Surplus Depot)",
    notes: "Requires direct refrigerated transport.",
    approved_by: "Pending DMO Authorization",
    remarks: "Awaiting Superintendent secondary signature.",
    expected_delivery: "Awaiting Approval"
  },
  { 
    id: 2, 
    request_number: "REQ-GNT-2026-092",
    medicine: "Insulin Regular", 
    quantity: 50, 
    reason: "Cold chain logistics replenishment", 
    status: "Approved", 
    date: "Yesterday",
    priority: "HIGH",
    destination: "Andhra Pradesh State Drug Depot",
    notes: "Transport vaccine carrier checklist attached.",
    approved_by: "Dr. A. Prasad Rao (DMO)",
    remarks: "Dispatched under supply driver B. Prasad.",
    expected_delivery: "Tomorrow (12:00 PM)"
  },
  { 
    id: 3, 
    request_number: "REQ-GNT-2026-081",
    medicine: "Paracetamol 500mg", 
    quantity: 300, 
    reason: "Standard stock adjustment", 
    status: "Rejected", 
    date: "3 days ago",
    priority: "LOW",
    destination: "Guntur Central Medical Distributors",
    notes: "Reorder threshold buffer update.",
    approved_by: "Superintendent M. Koteswara Rao",
    remarks: "Facility inventory already exceeds Guntur priority index limit.",
    expected_delivery: "N/A"
  }
];

export default function PharmacistDashboard() {
  const router = useRouter();
  const { currentUser, user, logout, isAuthenticated, loading } = useAuth();
  const { notifications, unreadCount, markAsRead, clearNotifications, addNotification } = useNotifications();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/");
    }
  }, [loading, isAuthenticated, router]);

  const [inventory, setInventory] = useState<MedicineItem[]>(initialInventory);
  const [requests, setRequests] = useState<StockRequestLog[]>(initialRequests);
  
  // Real time search & filters states
  const [search, setSearch] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [supplierFilter, setSupplierFilter] = useState<string>("All");
  const [advancedFilter, setAdvancedFilter] = useState<string>("All"); // 'All', 'Low Stock', 'Expired', 'Near Expiry', 'High Demand'
  const [summaryCardFilter, setSummaryCardFilter] = useState<string>("ALL"); // 'ALL', 'LOW', 'EXPIRED', 'PENDING'
  
  // Sorting states
  const [sortField, setSortField] = useState<string>("medicine_name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Pagination states
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize] = useState<number>(5);

  // Modal states
  const [isRequestModalOpen, setIsRequestModalOpen] = useState<boolean>(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState<boolean>(false);
  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);

  // Click Details states
  const [selectedMedicine, setSelectedMedicine] = useState<MedicineItem | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<StockRequestLog | null>(null);
  const [showAIDetailsModal, setShowAIDetailsModal] = useState<boolean>(false);

  // Profile and dropdown states
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isNotifOpen, setIsNotifOpen] = useState<boolean>(false);

  // Scanner modal states
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanItemVal, setScanItemVal] = useState<string>("Paracetamol 500mg");
  const [manualBarcode, setManualBarcode] = useState<string>("");
  const [scanSuccessText, setScanSuccessText] = useState<string>("");
  
  // Highlight matching row state
  const [highlightedRowId, setHighlightedRowId] = useState<number | null>(null);

  // Action loading states
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [loadingText, setLoadingText] = useState<string>("");

  // Add stock & subtract stock properties
  const [selectedMedName, setSelectedMedName] = useState<string>("");
  const [updateInvId, setUpdateInvId] = useState<number | null>(null);
  
  // Form fields
  const [reqQty, setReqQty] = useState<number>(100);
  const [reqReason, setReqReason] = useState<string>("");
  const [reqPriority, setReqPriority] = useState<string>("MEDIUM");
  const [reqDestination, setReqDestination] = useState<string>("Guntur Central Medical Distributors");
  const [reqNotes, setReqNotes] = useState<string>("");
  
  const [newMedName, setNewMedName] = useState<string>("");
  const [newGenericName, setNewGenericName] = useState<string>("");
  const [newCategory, setNewCategory] = useState<string>("Analgesic");
  const [newBatch, setNewBatch] = useState<string>("");
  const [newSupplier, setNewSupplier] = useState<string>("Guntur Central Medical Distributors");
  const [newManufacturer, setNewManufacturer] = useState<string>("Cipla Pharmaceuticals Ltd.");
  const [newStock, setNewStock] = useState<number>(100);
  const [newReorder, setNewReorder] = useState<number>(200);
  const [newMaxStock, setNewMaxStock] = useState<number>(1000);
  const [newExpiry, setNewExpiry] = useState<string>("2027-12-31");
  const [newPurchaseDate, setNewPurchaseDate] = useState<string>("2026-07-08");
  const [newUnitPrice, setNewUnitPrice] = useState<string>("₹2.50");
  const [newStorage, setNewStorage] = useState<string>("Store below 30°C.");
  const [newBarcode, setNewBarcode] = useState<string>("");
  
  // Update Qty dialog properties
  const [qtyChangeMode, setQtyChangeMode] = useState<"ADD" | "REMOVE">("ADD");
  const [qtyChangeAmt, setQtyChangeAmt] = useState<number>(0);
  const [qtyReason, setQtyReason] = useState<string>("Stock Replenishment");
  const [qtyRemarks, setQtyRemarks] = useState<string>("");

  // Pharmacist Attendance Module states
  const [attendanceStatus, setAttendanceStatus] = useState<string>("Absent"); // 'Absent', 'Present', 'Completed'
  const [checkInTime, setCheckInTime] = useState<string>("");
  const [checkOutTime, setCheckOutTime] = useState<string>("");
  const [gpsVerified, setGpsVerified] = useState<boolean>(false);
  const [faceVerified, setFaceVerified] = useState<boolean>(false);

  // Modals trigger
  const [showAttendanceModal, setShowAttendanceModal] = useState<boolean>(false);
  const [showCheckoutConfirmModal, setShowCheckoutConfirmModal] = useState<boolean>(false);
  const [showAttendanceHistoryModal, setShowAttendanceHistoryModal] = useState<boolean>(false);

  // Sync state from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedStatus = localStorage.getItem("pharmacist_attendance_status");
      const savedIn = localStorage.getItem("pharmacist_attendance_in");
      const savedOut = localStorage.getItem("pharmacist_attendance_out");
      const savedGps = localStorage.getItem("pharmacist_attendance_gps");
      const savedFace = localStorage.getItem("pharmacist_attendance_face");
      if (savedStatus) setAttendanceStatus(savedStatus);
      if (savedIn) setCheckInTime(savedIn);
      if (savedOut) setCheckOutTime(savedOut);
      if (savedGps) setGpsVerified(savedGps === "true");
      if (savedFace) setFaceVerified(savedFace === "true");
    }
  }, []);

  const handleCheckIn = () => {
    if (attendanceStatus !== "Absent") {
      toast.error("Attendance already marked today");
      return;
    }
    setActionLoading(true);
    setLoadingText("Verifying facial contours and GPS bounds...");
    setTimeout(() => {
      setActionLoading(false);
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setAttendanceStatus("Present");
      setCheckInTime(nowStr);
      setGpsVerified(true);
      setFaceVerified(true);

      localStorage.setItem("pharmacist_attendance_status", "Present");
      localStorage.setItem("pharmacist_attendance_in", nowStr);
      localStorage.setItem("pharmacist_attendance_gps", "true");
      localStorage.setItem("pharmacist_attendance_face", "true");

      setShowAttendanceModal(false);
      toast.success("Attendance marked successfully");

      addNotification({
        title: "Attendance marked successfully",
        message: `Verified check-in at ${nowStr} with GPS coordinates.`,
        type: "Success",
        role: "PHARMACIST"
      });

      // Late check-in simulation: Check if checked in late (e.g. after 09:15 AM)
      const now = new Date();
      if (now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 15)) {
        setTimeout(() => {
          addNotification({
            title: "Late check-in detected",
            message: `Check-in recorded at ${nowStr} is past the 09:15 AM grace threshold.`,
            type: "Warning",
            role: "PHARMACIST"
          });
        }, 1000);
      }
    }, 1500);
  };

  const handleCheckOut = () => {
    setActionLoading(true);
    setLoadingText("Signing off shift logs...");
    setTimeout(() => {
      setActionLoading(false);
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setAttendanceStatus("Completed");
      setCheckOutTime(nowStr);

      localStorage.setItem("pharmacist_attendance_status", "Completed");
      localStorage.setItem("pharmacist_attendance_out", nowStr);

      setShowCheckoutConfirmModal(false);
      toast.success("Shift completed successfully");

      addNotification({
        title: "Shift completed",
        message: `Checkout logged at ${nowStr}. Shift completed.`,
        type: "Success",
        role: "PHARMACIST"
      });
    }, 1200);
  };

  // Previous 7 days log history mock
  const attendanceHistory = [
    { date: "07 Jul 2026", in: "08:58 AM", out: "05:02 PM", hours: "8h 4m", status: "Present" },
    { date: "06 Jul 2026", in: "09:02 AM", out: "05:00 PM", hours: "7h 58m", status: "Present" },
    { date: "05 Jul 2026", in: "08:55 AM", out: "05:10 PM", hours: "8h 15m", status: "Present" },
    { date: "04 Jul 2026", in: "09:05 AM", out: "05:03 PM", hours: "7h 58m", status: "Present" },
    { date: "03 Jul 2026", in: "08:59 AM", out: "05:00 PM", hours: "8h 1m", status: "Present" },
    { date: "02 Jul 2026", in: "08:57 AM", out: "05:01 PM", hours: "8h 4m", status: "Present" },
    { date: "01 Jul 2026", in: "09:01 AM", out: "05:00 PM", hours: "7h 59m", status: "Present" }
  ];


  // System notification banner fallback
  const [bannerMsg, setBannerMsg] = useState<string>("");

  // Handle Request Stock Submit
  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setLoadingText("Submitting Stock Request Requisition...");
    setTimeout(() => {
      const generatedId = requests.length + 1;
      const newReq: StockRequestLog = {
        id: generatedId,
        request_number: `REQ-GNT-2026-${100 + generatedId}`,
        medicine: selectedMedName,
        quantity: reqQty,
        reason: reqReason,
        status: "Pending",
        date: "Just Now",
        priority: reqPriority,
        destination: reqDestination,
        notes: reqNotes,
        approved_by: "Pending DMO Authorization",
        remarks: "Awaiting facility superintendent secondary verification stamp.",
        expected_delivery: "Awaiting approval dispatch"
      };
      setRequests([newReq, ...requests]);
      setIsRequestModalOpen(false);
      setActionLoading(false);
      
      // Toast notification feedback
      toast.success("Stock Request Submitted Successfully!");
      setBannerMsg(`Requisition submitted: ${selectedMedName} (Qty: ${reqQty})`);
      
      // Clear forms
      setReqReason("");
      setReqQty(100);
      setReqNotes("");

      setTimeout(() => setBannerMsg(""), 4500);
    }, 1200);
  };

  // Handle Add Medicine Submit
  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setLoadingText("Adding New Pharmaceutical Batch...");
    setTimeout(() => {
      const generatedId = inventory.length + 1;
      const newItem: MedicineItem = {
        id: generatedId,
        medicine_name: newMedName,
        generic_name: newGenericName || newMedName,
        category: newCategory,
        batch_number: newBatch || `B_NEW_${10 + generatedId}`,
        stock_available: newStock,
        reorder_level: newReorder,
        max_stock: newMaxStock,
        expiry_date: newExpiry,
        purchase_date: newPurchaseDate,
        unit_price: newUnitPrice,
        manufacturer: newManufacturer,
        supplier: newSupplier,
        storage_conditions: newStorage,
        facility: currentUser?.facilityName || "PHC Amaravathi",
        barcode: newBarcode || `8901123456${80 + generatedId}`,
        last_updated: "Just Now",
        ai_prediction: "Initial entry. System will forecast after 30 days demand cycle."
      };
      setInventory([...inventory, newItem]);
      setIsAddModalOpen(false);
      setActionLoading(false);
      
      toast.success("Medicine Added Successfully!");
      setBannerMsg(`New batch added: ${newMedName} (Qty: ${newStock})`);

      // Clear forms
      setNewMedName("");
      setNewGenericName("");
      setNewBatch("");
      setNewStock(100);
      setNewBarcode("");

      setTimeout(() => setBannerMsg(""), 4500);
    }, 1200);
  };

  // Handle Update Quantity Submit
  const handleUpdateStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (updateInvId !== null) {
      setActionLoading(true);
      setLoadingText("Updating Stock Inventory Registry...");
      setTimeout(() => {
        setInventory(inventory.map(item => {
          if (item.id === updateInvId) {
            const currentStock = item.stock_available;
            const newStock = qtyChangeMode === "ADD" 
              ? currentStock + qtyChangeAmt 
              : Math.max(0, currentStock - qtyChangeAmt);
            return { 
              ...item, 
              stock_available: newStock,
              last_updated: "Just Now"
            };
          }
          return item;
        }));
        setIsUpdateModalOpen(false);
        setActionLoading(false);

        toast.success("Quantity Updated Successfully!");
        setBannerMsg(`Inventory stock level updated for ${selectedMedName}`);

        setTimeout(() => setBannerMsg(""), 4000);
      }, 1000);
    }
  };

  // Barcode manual entry search trigger
  const handleManualBarcodeSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualBarcode) return;
    
    setActionLoading(true);
    setLoadingText("Searching Barcode Registry...");
    setTimeout(() => {
      setActionLoading(false);
      const match = inventory.find(item => item.barcode === manualBarcode || item.batch_number === manualBarcode);
      if (match) {
        toast.success(`Barcode Found: ${match.medicine_name}`);
        setSearch(match.medicine_name);
        setHighlightedRowId(match.id);
        setIsScannerOpen(false);
        setManualBarcode("");
        setTimeout(() => setHighlightedRowId(null), 5000);
      } else {
        toast.error("Barcode not cataloged in facility registry.");
      }
    }, 800);
  };

  // Simulate Export function
  const handleExport = (format: "PDF" | "Excel" | "CSV") => {
    setActionLoading(true);
    setLoadingText(`Compiling & Exporting Inventory as ${format}...`);
    setTimeout(() => {
      setActionLoading(false);
      
      let textContent = "";
      if (format === "CSV") {
        textContent = `ID,Medicine Name,Batch ID,Stock Available,Reorder Level,Expiry Date\n` + 
          inventory.map(i => `${i.id},"${i.medicine_name}","${i.batch_number}",${i.stock_available},${i.reorder_level},${i.expiry_date}`).join("\n");
      } else {
        textContent = `=====================================================\n` +
          `PHC AMARAVATHI PHARMACY INVENTORY LEDGER (${format})\n` +
          `Generated: ${new Date().toLocaleString()}\n` +
          `=====================================================\n\n` +
          inventory.map(i => `- ${i.medicine_name} (Batch: ${i.batch_number}): ${i.stock_available} / ${i.reorder_level} Units [Expires: ${i.expiry_date}]`).join("\n");
      }

      const blob = new Blob([textContent], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `pharmacy_inventory_export_${Date.now()}.${format.toLowerCase() === "excel" ? "xls" : format.toLowerCase()}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Export Successful!");
    }, 1200);
  };

  // Interactive Barcode Scan Action (Simulated Camera scan)
  const triggerBarcodeScan = () => {
    setIsScannerOpen(true);
    setScanSuccessText("");
    setIsScanning(false);
  };

  const startScanning = () => {
    setIsScanning(true);
    setScanSuccessText("");
    
    setTimeout(() => {
      setIsScanning(false);
      // Play a synthesized beep sound
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.15);
      } catch (e) {
        console.error(e);
      }

      const match = scanItemVal === "Ibuprofen 400mg" ? {
        medicine_name: "Ibuprofen 400mg",
        batch_number: "B_IBU_02",
        expiry_date: "2028-06-30",
        category: "Analgesic",
        barcode: "8901123456786"
      } : (inventory.find(item => item.medicine_name.toLowerCase().includes(scanItemVal.toLowerCase())) || {
        medicine_name: scanItemVal,
        batch_number: "B_NEW_SCN",
        expiry_date: "2028-06-30",
        category: "Analgesic",
        barcode: "8901123456799"
      });

      // If it's a new medicine, add it to inventory state
      const exists = inventory.some(item => item.medicine_name.toLowerCase() === match.medicine_name.toLowerCase());
      if (!exists) {
        const newItem: MedicineItem = {
          id: inventory.length + 1,
          medicine_name: match.medicine_name,
          generic_name: match.medicine_name,
          category: match.category || "Analgesic",
          batch_number: match.batch_number || "B_NEW_SCN",
          stock_available: 150,
          reorder_level: 200,
          max_stock: 1000,
          expiry_date: match.expiry_date || "2028-06-30",
          purchase_date: "2026-07-08",
          unit_price: "₹3.50",
          manufacturer: "Cipla Pharmaceuticals Ltd.",
          supplier: "Guntur Central Medical Distributors",
          storage_conditions: "Store below 30°C.",
          facility: "PHC Amaravathi",
          barcode: match.barcode,
          last_updated: "Just Now",
          ai_prediction: "Recent entry via barcode scan. Demand profile normal."
        };
        setInventory(prev => [...prev, newItem]);
        setHighlightedRowId(newItem.id);
      } else {
        const found = inventory.find(item => item.medicine_name.toLowerCase() === match.medicine_name.toLowerCase());
        if (found) setHighlightedRowId(found.id);
      }

      setScanSuccessText(`Success! Scanned [${match.medicine_name}].`);
      setSearch(match.medicine_name);
      
      setTimeout(() => {
        setIsScannerOpen(false);
        toast.success(`Barcode Found: ${match.medicine_name}`);
        setBannerMsg(`Barcode Scanned: [${match.medicine_name}]. Inventory table filtered.`);
        setTimeout(() => {
          setBannerMsg("");
          setHighlightedRowId(null);
        }, 5000);
      }, 1200);
    }, 1500);
  };

  // Sorting Handler
  const handleSort = (field: string) => {
    const isAsc = sortField === field && sortOrder === "asc";
    const order = isAsc ? "desc" : "asc";
    setSortField(field);
    setSortOrder(order);
  };

  // Advanced filters and Search compile
  const sortedInventory = [...inventory].sort((a: any, b: any) => {
    let valA = a[sortField];
    let valB = b[sortField];
    if (typeof valA === "string") {
      return sortOrder === "asc" ? valA.localeCompare(valB) : valB.localeCompare(valA);
    } else {
      return sortOrder === "asc" ? valA - valB : valB - valA;
    }
  });

  const filteredInventory = sortedInventory.filter(item => {
    // 1. Search filter matches Medicine Name, Batch ID, Category, Supplier, Barcode
    const matchesSearch = 
      item.medicine_name.toLowerCase().includes(search.toLowerCase()) || 
      item.batch_number.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase()) ||
      item.supplier.toLowerCase().includes(search.toLowerCase()) ||
      item.barcode.includes(search);
      
    // 2. Category Dropdown Filter
    const matchesCategory = categoryFilter === "All" || item.category === categoryFilter;

    // 3. Supplier Filter
    const matchesSupplier = supplierFilter === "All" || item.supplier.toLowerCase().includes(supplierFilter.toLowerCase());

    // 4. Advanced Filter checkboxes/dropdown options
    let matchesAdvanced = true;
    if (advancedFilter === "Low Stock") {
      matchesAdvanced = item.stock_available <= item.reorder_level;
    } else if (advancedFilter === "Expired") {
      matchesAdvanced = new Date(item.expiry_date) < new Date();
    } else if (advancedFilter === "Near Expiry") {
      const expiry = new Date(item.expiry_date);
      const today = new Date();
      const diffTime = expiry.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      matchesAdvanced = diffDays > 0 && diffDays <= 180; // Expiring within 6 months
    } else if (advancedFilter === "High Demand") {
      matchesAdvanced = item.ai_prediction.toLowerCase().includes("high") || item.ai_prediction.toLowerCase().includes("surge");
    }

    // 5. Summary Card Quick Filter
    let matchesSummary = true;
    if (summaryCardFilter === "LOW") {
      matchesSummary = item.stock_available <= item.reorder_level;
    } else if (summaryCardFilter === "EXPIRED") {
      matchesSummary = new Date(item.expiry_date) < new Date();
    } else if (summaryCardFilter === "PENDING") {
      matchesSummary = requests.filter(r => r.status === "Pending").map(r => r.medicine.toLowerCase()).includes(item.medicine_name.toLowerCase());
    }

    return matchesSearch && matchesCategory && matchesSupplier && matchesAdvanced && matchesSummary;
  });

  // Pagination compilation
  const totalItems = filteredInventory.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedInventory = filteredInventory.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const lowStockCount = inventory.filter(item => item.stock_available <= item.reorder_level).length;
  const expiredCount = inventory.filter(item => new Date(item.expiry_date) < new Date()).length;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased pb-12">
      <Toaster position="top-right" />

      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-2xl">💊</span>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-slate-400 uppercase">
                {t("Facility Pharmacy command center")}
              </h1>
              <p className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-350">
                {currentUser?.facilityName || "PHC Amaravathi"} {t("Pharmacy Dashboard")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => {
                  setIsNotifOpen(!isNotifOpen);
                  setIsProfileOpen(false);
                }}
                className="relative rounded-full border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:text-slate-100 focus:outline-none transition-colors cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-slate-950" />
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 mt-3 w-80 rounded-xl border border-slate-800 bg-slate-950 p-4 shadow-2xl ring-1 ring-slate-800 z-50 text-left">
                  <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2 text-xs">
                    <h3 className="font-black text-slate-200 uppercase tracking-wider">{t("Alerts & Notifications")}</h3>
                    {unreadCount > 0 && (
                      <span className="rounded bg-rose-955/50 border border-rose-800 px-1.5 py-0.5 text-[10px] font-bold text-rose-450">
                        {unreadCount} {t("New")}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {notifications.length === 0 ? (
                      <p className="text-slate-500 text-center py-4 text-xs">{t("No notifications found.")}</p>
                    ) : (
                      notifications.map((notif) => (
                        <div 
                          key={notif.id} 
                          onClick={() => markAsRead(notif.id)}
                          className={`p-2 rounded-lg border transition-all cursor-pointer text-xs ${
                            notif.read 
                              ? "bg-slate-900/10 border-slate-800/40 opacity-60" 
                              : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                          }`}
                        >
                          <div className="flex items-center justify-between font-bold text-slate-200">
                            <span>{notif.title}</span>
                            <span className="text-[9px] text-slate-500 font-normal">{notif.time}</span>
                          </div>
                          <p className="text-[10px] text-slate-405 mt-0.5 leading-relaxed">{notif.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
              <div className="h-8 w-8 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-teal-400 font-bold uppercase text-xs">
                {currentUser?.name ? currentUser.name.split(" ").map(n => n[0]).join("").slice(0, 2) : "SA"}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-300">{currentUser?.name || "S. Anusha"}</p>
                <p className="text-[10px] text-slate-505">{t("Chief Pharmacist")}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* LOADING OVERLAY */}
      {actionLoading && (
        <div className="fixed inset-0 z-55 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm">
          <Loader2 className="h-10 w-10 text-teal-400 animate-spin mb-4" />
          <p className="text-sm font-bold text-slate-350 uppercase tracking-widest">{t(loadingText)}</p>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        {/* BANNER NOTIFICATION */}
        {bannerMsg && (
          <div className="mb-6 rounded-xl border border-teal-800 bg-teal-950/40 p-4 text-teal-400 flex items-start gap-3 shadow-lg transition-all animate-in fade-in slide-in-from-top-4 duration-300">
            <CheckCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-teal-200">{t("System Notification")}</p>
              <p className="text-xs mt-0.5">{bannerMsg}</p>
            </div>
          </div>
        )}

        {/* SUMMARY CARDS (DYNAMIC FILTER ON CLICK) */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8 select-none">
          <div 
            onClick={() => {
              setSummaryCardFilter("ALL");
              setCurrentPage(1);
              toast.success("Showing total cataloged inventory");
            }}
            className={`rounded-2xl border p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer ${
              summaryCardFilter === "ALL" ? "border-teal-500 bg-slate-950 shadow-md shadow-teal-500/5" : "border-slate-800 bg-slate-950"
            }`}
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-505">{t("Total Medicines")}</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{inventory.length}</h3>
            <p className="text-xs text-slate-505 mt-1">{t("Cataloged inside pharmacy (Click to show all)")}</p>
          </div>

          <div 
            onClick={() => {
              setSummaryCardFilter("LOW");
              setCurrentPage(1);
              toast.success("Filtered: Below critical reorder thresholds");
            }}
            className={`rounded-2xl border p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer ${
              summaryCardFilter === "LOW" ? "border-rose-500 bg-rose-955/20 shadow-md shadow-rose-500/5" : "border-rose-900/40 bg-rose-955/10"
            }`}
          >
            <p className="text-xs font-bold uppercase tracking-wider text-rose-455">{t("Low Stock")}</p>
            <h3 className="text-3xl font-extrabold text-rose-500 mt-2">{lowStockCount}</h3>
            <p className="text-xs text-rose-455 mt-1">{t("Below critical reorder levels (Click to filter)")}</p>
          </div>

          <div 
            onClick={() => {
              setSummaryCardFilter("EXPIRED");
              setCurrentPage(1);
              toast.success("Filtered: Expired batches");
            }}
            className={`rounded-2xl border p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer ${
              summaryCardFilter === "EXPIRED" ? "border-teal-500 bg-slate-950 shadow-md shadow-teal-500/5" : "border-slate-800 bg-slate-950"
            }`}
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-505">{t("Expired Medicines")}</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">{expiredCount}</h3>
            <p className="text-xs text-slate-505 mt-1">{t("Requiring disposal vouchers (Click to filter)")}</p>
          </div>

          <div 
            onClick={() => {
              setSummaryCardFilter("PENDING");
              setCurrentPage(1);
              toast.success("Filtered: Pending replenishment requests");
            }}
            className={`rounded-2xl border p-6 transition-all hover:scale-[1.02] duration-300 cursor-pointer ${
              summaryCardFilter === "PENDING" ? "border-teal-500 bg-slate-950 shadow-md shadow-teal-500/5" : "border-slate-800 bg-slate-950"
            }`}
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-550">{t("Pending Requests")}</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-2">
              {requests.filter(r => r.status === "Pending").length}
            </h3>
            <p className="text-xs text-teal-405 mt-1">{t("Forwarded to Superintendent (Click to filter)")}</p>
          </div>
        </section>

        {/* INVENTORY TABLE & ACTIONS */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          
          {/* MAIN INVENTORY TABLE */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-100">{t("Medicine Inventory Table")}</h2>
                <p className="text-xs text-slate-455">{t("Real-time stock logs and batch reorder statuses (Click row to view details)")}</p>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={triggerBarcodeScan}
                  className="rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-850 px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-slate-100 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Maximize className="h-3.5 w-3.5 text-teal-400 animate-pulse" /> {t("Barcode Scan")}
                </button>
                <button 
                  onClick={() => setIsAddModalOpen(true)}
                  className="rounded-lg bg-teal-500 hover:bg-teal-600 px-3.5 py-2 text-xs font-bold text-slate-950 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> {t("Add Medicine")}
                </button>
              </div>
            </div>

            {/* SEARCH AND FILTERS */}
            <div className="mb-6 grid gap-2 sm:grid-cols-4">
              <div className="relative col-span-2 text-xs">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input 
                  type="text" 
                  placeholder={t("Search medicine, batch, supplier, barcode...")}
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 pl-10 pr-4 py-2 text-slate-200 focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div className="relative text-xs">
                <Filter className="absolute left-3 top-2.5 h-4 w-4 text-slate-500 font-bold" />
                <select
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 pl-10 pr-4 py-2 text-slate-300 focus:border-teal-500 focus:outline-none appearance-none cursor-pointer"
                >
                  <option value="All">{t("All Categories")}</option>
                  <option value="Analgesic">{t("Analgesics")}</option>
                  <option value="Antibiotic">{t("Antibiotics")}</option>
                  <option value="Rehydration">{t("Rehydration")}</option>
                  <option value="Hormone">{t("Hormones")}</option>
                  <option value="Antihistamine">{t("Antihistamines")}</option>
                </select>
              </div>

              <div className="relative text-xs">
                <Filter className="absolute left-3 top-2.5 h-4 w-4 text-slate-500 font-bold" />
                <select
                  value={advancedFilter}
                  onChange={(e) => {
                    setAdvancedFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 pl-10 pr-4 py-2 text-slate-300 focus:border-teal-500 focus:outline-none appearance-none cursor-pointer"
                >
                  <option value="All">{t("Advanced Filter")}</option>
                  <option value="Low Stock">{t("Low Stock")}</option>
                  <option value="Expired">{t("Expired")}</option>
                  <option value="Near Expiry">{t("Expiring < 6 Months")}</option>
                  <option value="High Demand">{t("AI Forecast Surge")}</option>
                </select>
              </div>
            </div>

            {/* TABLE */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase font-bold select-none">
                    <th className="py-3 px-4 cursor-pointer hover:text-slate-200" onClick={() => handleSort("medicine_name")}>
                      <span className="flex items-center gap-1">{t("Medicine")} <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="py-3 px-4 cursor-pointer hover:text-slate-200" onClick={() => handleSort("batch_number")}>
                      <span className="flex items-center gap-1">{t("Batch ID")} <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="py-3 px-4 cursor-pointer hover:text-slate-200" onClick={() => handleSort("stock_available")}>
                      <span className="flex items-center gap-1">{t("Stock")} <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="py-3 px-4 cursor-pointer hover:text-slate-200" onClick={() => handleSort("expiry_date")}>
                      <span className="flex items-center gap-1">{t("Expiry")} <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="py-3 px-4 text-center">{t("Operation")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 select-none">
                  {paginatedInventory.map((item) => {
                    const isLow = item.stock_available <= item.reorder_level;
                    const isHighlighted = highlightedRowId === item.id;
                    return (
                      <tr 
                        key={item.id} 
                        onClick={() => setSelectedMedicine(item)}
                        className={`hover:bg-slate-900/40 transition-all cursor-pointer ${
                          isHighlighted ? "bg-teal-950/20 ring-2 ring-teal-500 border-teal-500" : ""
                        }`}
                      >
                        <td className="py-3.5 px-4 font-bold text-slate-200">
                          {item.medicine_name}
                          <span className="block text-[10px] text-slate-500 font-normal">{item.category}</span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 font-semibold">{item.batch_number}</td>
                        <td className="py-3.5 px-4">
                          <span className={`font-bold ${isLow ? "text-rose-500" : "text-slate-300"}`}>
                            {item.stock_available}
                          </span>
                          <span className="text-[10px] text-slate-500 font-normal ml-1">/ {item.reorder_level} reorder</span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-500">{item.expiry_date}</td>
                        <td className="py-3.5 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-1.5">
                            <button 
                              onClick={() => {
                                setUpdateInvId(item.id);
                                setSelectedMedName(item.medicine_name);
                                setQtyChangeAmt(0);
                                setIsUpdateModalOpen(true);
                              }}
                              className="rounded border border-slate-800 bg-slate-900 hover:bg-slate-850 px-2 py-1 text-[10px] font-bold text-slate-300 transition-all cursor-pointer"
                            >
                              {t("Update Qty")}
                            </button>
                            {isLow && (
                              <button 
                                onClick={() => {
                                  setSelectedMedName(item.medicine_name);
                                  setIsRequestModalOpen(true);
                                }}
                                className="rounded bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/50 px-2 py-1 text-[10px] font-bold text-rose-455 transition-all flex items-center gap-1 cursor-pointer"
                              >
                                <Send className="h-2.5 w-2.5" />{t("Request Stock")}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {paginatedInventory.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        {t("No medicines found matching selected filters.")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION AND EXPORT CONTROLS */}
            <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between border-t border-slate-800/60 pt-4 gap-4 text-xs font-semibold">
              {/* Pagination controls */}
              <div className="flex items-center gap-2">
                <button 
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {t("Previous")}
                </button>
                <span className="text-slate-450 text-[11px]">
                  {t("Page")} {currentPage} {t("of")} {totalPages}
                </span>
                <button 
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {t("Next")}
                </button>
              </div>

              {/* Export Buttons */}
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleExport("PDF")}
                  className="rounded border border-slate-800 bg-slate-900 hover:bg-slate-850 px-2.5 py-1.5 text-[10px] font-bold text-slate-300 transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Download className="h-3 w-3 text-teal-400" /> {t("Export PDF")}
                </button>
                <button 
                  onClick={() => handleExport("Excel")}
                  className="rounded border border-slate-800 bg-slate-900 hover:bg-slate-850 px-2.5 py-1.5 text-[10px] font-bold text-slate-300 transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Download className="h-3 w-3 text-teal-400" /> {t("Export Excel")}
                </button>
                <button 
                  onClick={() => handleExport("CSV")}
                  className="rounded border border-slate-800 bg-slate-900 hover:bg-slate-850 px-2.5 py-1.5 text-[10px] font-bold text-slate-300 transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Download className="h-3 w-3 text-teal-400" /> {t("Export CSV")}
                </button>
              </div>
            </div>

          </div>

          {/* ATTENDANCE MARK CARD & QUICK ACTIONS */}
          <div className="space-y-6">
            
            {/* Attendance Checkin */}
            <div 
              onClick={() => {
                setShowAttendanceHistoryModal(true);
                toast.success("Opening attendance history ledger...");
              }}
              className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between select-none cursor-pointer hover:border-slate-700 transition-all text-left"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4.5 w-4.5 text-teal-400" />
                    <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">{t("Attendance Verification")}</h3>
                  </div>
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-black tracking-wider ${
                    attendanceStatus === "Present" 
                      ? "bg-emerald-950/60 text-emerald-450 border border-emerald-800" 
                      : attendanceStatus === "Completed"
                        ? "bg-blue-950/60 text-blue-400 border border-blue-800"
                        : "bg-rose-955/60 text-rose-455 border border-rose-800"
                  }`}>
                    {t(attendanceStatus === "Present" ? "Present" : attendanceStatus === "Completed" ? "Completed" : "Absent")}
                  </span>
                </div>
                
                <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
                  Biometric facial verification and boundary geofence coordinate parameters checklist.
                </p>

                <div className="rounded-xl bg-slate-900/60 p-3.5 border border-slate-800 text-[11px] space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">Check-in time:</span>
                    <span className="font-bold text-slate-300">{checkInTime || "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">Check-out time:</span>
                    <span className="font-bold text-slate-300">{checkOutTime || "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">GPS verification:</span>
                    <span className={`font-bold ${gpsVerified ? "text-emerald-455" : "text-slate-500"}`}>{gpsVerified ? "Verified (Inside PHC Bounds)" : "Awaiting Scan"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-505 font-semibold">Face verification:</span>
                    <span className={`font-bold ${faceVerified ? "text-emerald-455" : "text-slate-500"}`}>{faceVerified ? "Liveness Passed" : "Awaiting Scan"}</span>
                  </div>
                </div>
              </div>

              {attendanceStatus === "Absent" ? (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowAttendanceModal(true);
                    toast.success("Initializing biometric scanner...");
                  }}
                  className="w-full rounded-xl bg-slate-900 hover:bg-slate-855 border border-slate-800 py-3 text-xs font-bold text-teal-400 hover:text-teal-350 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" /> {t("Mark Shift Attendance")}
                </button>
              ) : attendanceStatus === "Present" ? (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowCheckoutConfirmModal(true);
                  }}
                  className="w-full rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/50 py-3 text-xs font-bold text-rose-455 hover:text-rose-400 transition-colors flex items-center justify-center gap-1.5 cursor-pointer animate-pulse"
                >
                  <LogOut className="h-3.5 w-3.5" /> End Shift
                </button>
              ) : (
                <div className="rounded-xl border border-blue-955/60 bg-blue-955/10 p-3 text-center text-xs font-bold text-blue-400 border-dashed">
                  ✓ Shift Completed (Read-only logs)
                </div>
              )}
            </div>

            {/* Quick Actions Shortcuts */}
            <div className="rounded-2xl border border-slate-800 bg-slate-955 p-6 text-left select-none">
              <h3 className="text-xs font-bold tracking-wider text-slate-550 uppercase mb-3">{t("Quick Shortcuts")}</h3>
              <div className="grid gap-2 text-xs">
                {attendanceStatus === "Absent" ? (
                  <button 
                    onClick={() => {
                      setShowAttendanceModal(true);
                      toast.success("Initializing biometric scanner...");
                    }}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-teal-400" /> {t("Mark Shift Attendance")}</span>
                    <ChevronRight className="h-4 w-4 text-slate-500" />
                  </button>
                ) : attendanceStatus === "Present" ? (
                  <button 
                    onClick={() => setShowCheckoutConfirmModal(true)}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2"><LogOut className="h-4 w-4 text-rose-400 animate-pulse" /> End Shift</span>
                    <ChevronRight className="h-4 w-4 text-slate-505" />
                  </button>
                ) : (
                  <div className="rounded-xl border border-slate-900 bg-slate-900/40 p-3 text-center text-xs font-semibold text-slate-500">
                    Shift Checked Out
                  </div>
                )}
                <button 
                  onClick={triggerBarcodeScan}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2"><Maximize className="h-4 w-4 text-teal-400" /> Barcode Stock Scan</span>
                  <ChevronRight className="h-4 w-4 text-slate-500" />
                </button>
                <button 
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 font-bold text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2"><Plus className="h-4 w-4 text-teal-400" /> Add Medicine Catalog</span>
                  <ChevronRight className="h-4 w-4 text-slate-505" />
                </button>
              </div>
            </div>

          </div>

          {/* RECENT REQUESTS SECTION */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between select-none">
            <div>
              <div className="mb-6 flex items-center gap-1.5">
                <Clock className="h-5 w-5 text-teal-400" />
                <div>
                  <h2 className="text-lg font-bold text-slate-100">{t("Recent Requests")}</h2>
                  <p className="text-xs text-slate-455">{t("Replenishment requests state tracker (Click to inspect)")}</p>
                </div>
              </div>

              <div className="space-y-3">
                {requests.map((req) => (
                  <div 
                    key={req.id} 
                    onClick={() => setSelectedRequest(req)}
                    className="rounded-xl border border-slate-800 bg-slate-900/30 p-4 hover:border-teal-500/50 hover:bg-slate-900/60 transition-all cursor-pointer text-left"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] text-slate-500 font-bold">{req.date}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                        req.status === "Approved" 
                          ? "bg-emerald-950/50 text-emerald-400 border border-emerald-800" 
                          : req.status === "Pending"
                            ? "bg-amber-955/50 text-amber-455 border border-amber-800"
                            : "bg-rose-955/50 text-rose-455 border border-rose-800"
                      }`}>
                        {req.status}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-200">{req.medicine}</p>
                    <p className="text-[11px] text-slate-400 mt-1">Requested Qty: {req.quantity} units</p>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Demands Forecasting Indicator */}
            <div 
              onClick={() => setShowAIDetailsModal(true)}
              className="mt-8 pt-6 border-t border-slate-800 cursor-pointer hover:bg-slate-900/10 p-2 rounded-xl transition-all"
            >
              <div className="flex items-center gap-1 text-xs text-teal-400 font-bold uppercase mb-2">
                <Sparkles className="h-4 w-4 animate-pulse" /> {t("AI Demand Advisory")}
              </div>
              <p className="text-[11px] text-slate-405 leading-relaxed">
                Flu trends forecast a <b>40% rise</b> in Analgesic consumption over the next 14 days. Pre-emptive stock request is advised.
              </p>
              <span className="text-[9px] text-slate-500 mt-2 block underline">{t("Click to inspect predictive parameters")}</span>
            </div>
          </div>
        </div>
      </main>

      {/* 1. MEDICINE DETAILS MODAL */}
      {selectedMedicine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-300 mb-4">
              {selectedMedicine.medicine_name} {t("Details")}
            </h3>
            
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs mb-6 max-h-[60vh] overflow-y-auto pr-1">
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Generic Formula")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedMedicine.generic_name}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Category Class")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedMedicine.category}</p>
              </div>
              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Batch ID")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedMedicine.batch_number}</p>
              </div>
              <div>
                <p className="text-slate-555 font-bold uppercase tracking-wider text-[10px]">{t("Barcode ID")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedMedicine.barcode}</p>
              </div>
              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Current Inventory")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedMedicine.stock_available} Units</p>
              </div>
              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Thresholds (Min / Max)")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedMedicine.reorder_level} Min / {selectedMedicine.max_stock} Max</p>
              </div>
              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Unit Cost Price")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedMedicine.unit_price}</p>
              </div>
              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Purchased Date")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedMedicine.purchase_date}</p>
              </div>
              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Expiry Date")}</p>
                <p className="text-rose-400 font-bold mt-0.5">{selectedMedicine.expiry_date}</p>
              </div>
              <div>
                <p className="text-slate-555 font-bold uppercase tracking-wider text-[10px]">{t("Storage Rule")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedMedicine.storage_conditions}</p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-555 font-bold uppercase tracking-wider text-[10px]">{t("Manufacturer & Supplier")}</p>
                <p className="text-slate-200 font-semibold mt-0.5">{selectedMedicine.manufacturer} | Supply: {selectedMedicine.supplier}</p>
              </div>
              <div className="col-span-2 mt-2 p-3 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <p className="text-slate-555 font-bold uppercase tracking-wider text-[10px]">{t("AI Demand Recommendation")}</p>
                <p className="text-teal-400 font-semibold mt-0.5 leading-normal">{selectedMedicine.ai_prediction}</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-800 pt-4">
              <button 
                onClick={() => {
                  setSelectedMedName(selectedMedicine.medicine_name);
                  setIsRequestModalOpen(true);
                  setSelectedMedicine(null);
                }}
                className="rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/50 px-4 py-2 text-xs font-bold text-rose-455 transition-all cursor-pointer"
              >
                {t("Request Replenishment")}
              </button>
              <button 
                onClick={() => setSelectedMedicine(null)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                {t("Close Details")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. REQUEST DETAILS MODAL */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4">
              {selectedRequest.medicine} {t("Request Details")}
            </h3>
            
            <div className="space-y-4 text-xs mb-6 max-h-[60vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Voucher ID")}</p>
                  <p className="text-slate-200 font-bold mt-0.5">{selectedRequest.request_number}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Timeline Status")}</p>
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-black mt-0.5 ${
                    selectedRequest.status === "Approved" ? "bg-emerald-955/50 text-emerald-450 border border-emerald-800" : selectedRequest.status === "Pending" ? "bg-amber-955/50 text-amber-455 border border-amber-800" : "bg-rose-955/50 text-rose-455 border border-rose-800"
                  }`}>
                    {selectedRequest.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Requested Volume")}</p>
                  <p className="text-slate-200 font-semibold mt-0.5">{selectedRequest.quantity} Units</p>
                </div>
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Request Priority")}</p>
                  <p className="text-slate-200 font-semibold mt-0.5">{selectedRequest.priority}</p>
                </div>
              </div>

              <div>
                <p className="text-slate-555 font-bold uppercase tracking-wider text-[10px]">{t("Justification Detail")}</p>
                <p className="text-slate-300 mt-0.5 leading-relaxed">{selectedRequest.reason}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Target Supply Source")}</p>
                  <p className="text-slate-200 font-semibold mt-0.5">{selectedRequest.destination}</p>
                </div>
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Expected Delivery")}</p>
                  <p className="text-teal-400 font-semibold mt-0.5">{selectedRequest.expected_delivery}</p>
                </div>
              </div>

              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <p className="text-slate-555 font-bold uppercase tracking-wider text-[10px]">{t("Approving Authority Remarks")}</p>
                <p className="text-slate-350 mt-1"><b>Signed:</b> {selectedRequest.approved_by}</p>
                <p className="text-slate-400 mt-0.5 leading-normal">{selectedRequest.remarks}</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-800 pt-4">
              <button 
                onClick={() => setSelectedRequest(null)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                {t("Close")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. AI ADVISORY DETAILS MODAL */}
      {showAIDetailsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-5 w-5 text-teal-400" />
              <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-350">
                {t("AI Demand & Outbreak Advisory")}
              </h3>
            </div>
            
            <div className="space-y-4 text-xs mb-6 max-h-[60vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("Predicted Demand Trend")}</p>
                  <p className="text-rose-400 font-extrabold text-sm mt-0.5">+40% Analgesic Outflow</p>
                </div>
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">{t("ML Confidence Index")}</p>
                  <p className="text-teal-400 font-bold text-sm mt-0.5">94.8% Score</p>
                </div>
              </div>

              <div>
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Historical Consumption Baseline")}</p>
                <p className="text-slate-300 mt-0.5 leading-relaxed">
                  Average Guntur region PHC out-dispensing registers 1,200 capsules of Analgesics during monsoon weeks, spike triggers are active.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Epidemiological Fevers Trend")}</p>
                  <p className="text-slate-200 font-semibold mt-0.5">Vector-borne fever indexes rising</p>
                </div>
                <div>
                  <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("Seasonal Wet Indexes")}</p>
                  <p className="text-slate-200 font-semibold mt-0.5">Monsoon rainfall warning</p>
                </div>
              </div>

              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <p className="text-slate-505 font-bold uppercase tracking-wider text-[10px]">{t("System Redistribution Recommendation")}</p>
                <p className="text-slate-300"><b>Suggested Order Volume:</b> 500 units</p>
                <p className="text-slate-300"><b>Auto Reorder Date:</b> 12 July 2026</p>
                <p className="text-teal-400 font-semibold mt-1 leading-normal">
                  Pre-emptive Stock redistribution request #1 contains safety margins aligned with Guntur ML recommendation bounds.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-slate-800 pt-4">
              <button 
                onClick={() => {
                  setSelectedMedName("Paracetamol 500mg");
                  setIsRequestModalOpen(true);
                  setShowAIDetailsModal(false);
                }}
                className="rounded-lg bg-teal-500 hover:bg-teal-655 text-slate-950 px-4 py-2 text-xs font-bold transition-all cursor-pointer mr-2"
              >
                {t("Pre-empt Request Stock")}
              </button>
              <button 
                onClick={() => setShowAIDetailsModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-350 hover:bg-slate-705 transition-all cursor-pointer"
              >
                {t("Close Details")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REQUEST STOCK MODAL */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl ring-1 ring-slate-800 animate-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setIsRequestModalOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <form onSubmit={handleRequestSubmit}>
              <h3 className="text-sm font-bold text-teal-400 uppercase mb-4">{t("Request Replenishment Stock")}</h3>
              
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Medicine Name</label>
                  <input 
                    type="text" 
                    value={selectedMedName} 
                    disabled 
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-2.5 text-slate-500 font-bold cursor-not-allowed"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1.5">Required Quantity</label>
                    <input 
                      type="number" 
                      value={reqQty}
                      onChange={(e) => setReqQty(parseInt(e.target.value) || 0)}
                      required
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1.5">Priority</label>
                    <select 
                      value={reqPriority}
                      onChange={(e) => setReqPriority(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-350 focus:border-teal-500 focus:outline-none cursor-pointer"
                    >
                      <option value="LOW">LOW</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="HIGH">HIGH</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Destination Reallocation Source</label>
                  <select 
                    value={reqDestination}
                    onChange={(e) => setReqDestination(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-350 focus:border-teal-500 focus:outline-none cursor-pointer"
                  >
                    <option value="Guntur Central Medical Distributors">Guntur Central Medical Distributors</option>
                    <option value="CHC Tenali (Surplus Depot)">CHC Tenali (Surplus Depot)</option>
                    <option value="Andhra Pradesh State Drug Depot">Andhra Pradesh State Drug Depot</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Reason details</label>
                  <textarea 
                    value={reqReason}
                    onChange={(e) => setReqReason(e.target.value)}
                    required
                    rows={2}
                    placeholder="Enter justification for stock request..."
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-405 font-bold mb-1.5">Additional Notes</label>
                  <input 
                    type="text" 
                    value={reqNotes}
                    onChange={(e) => setReqNotes(e.target.value)}
                    placeholder="Cold chain / Urgent logistics specifications..."
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 text-xs font-bold">
                <button 
                  type="button"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-slate-300 hover:text-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="rounded-xl bg-teal-500 hover:bg-teal-600 px-5 py-2.5 text-slate-950 flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" /> Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD MEDICINE MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl ring-1 ring-slate-800 animate-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setIsAddModalOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <form onSubmit={handleAddMedicine}>
              <h3 className="text-sm font-bold text-teal-400 uppercase mb-4">{t("Add New Medicine Batch")}</h3>
              
              <div className="space-y-3.5 text-xs max-h-[70vh] overflow-y-auto pr-1">
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Medicine Name</label>
                    <input 
                      type="text" 
                      value={newMedName}
                      onChange={(e) => setNewMedName(e.target.value)}
                      required
                      placeholder="e.g. Paracetamol"
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Generic Formula</label>
                    <input 
                      type="text" 
                      value={newGenericName}
                      onChange={(e) => setNewGenericName(e.target.value)}
                      placeholder="e.g. Acetaminophen"
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Category</label>
                    <select 
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-slate-350 focus:border-teal-500 focus:outline-none cursor-pointer"
                    >
                      <option value="Analgesic">Analgesics</option>
                      <option value="Antibiotic">Antibiotics</option>
                      <option value="Rehydration">Rehydration</option>
                      <option value="Hormone">Hormones</option>
                      <option value="Antihistamine">Antihistamines</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Batch ID</label>
                    <input 
                      type="text" 
                      value={newBatch}
                      onChange={(e) => setNewBatch(e.target.value)}
                      placeholder="B_PCM_01"
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Supplier Source</label>
                    <input 
                      type="text" 
                      value={newSupplier}
                      onChange={(e) => setNewSupplier(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Manufacturer</label>
                    <input 
                      type="text" 
                      value={newManufacturer}
                      onChange={(e) => setNewManufacturer(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-3">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Quantity</label>
                    <input 
                      type="number" 
                      value={newStock}
                      onChange={(e) => setNewStock(parseInt(e.target.value) || 0)}
                      required
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Min Threshold</label>
                    <input 
                      type="number" 
                      value={newReorder}
                      onChange={(e) => setNewReorder(parseInt(e.target.value) || 0)}
                      required
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Max Capacity</label>
                    <input 
                      type="number" 
                      value={newMaxStock}
                      onChange={(e) => setNewMaxStock(parseInt(e.target.value) || 0)}
                      required
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Expiry Date</label>
                    <input 
                      type="date" 
                      value={newExpiry}
                      onChange={(e) => setNewExpiry(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-slate-350 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Purchase Date</label>
                    <input 
                      type="date" 
                      value={newPurchaseDate}
                      onChange={(e) => setNewPurchaseDate(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-slate-350 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-3">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Unit Cost</label>
                    <input 
                      type="text" 
                      value={newUnitPrice}
                      onChange={(e) => setNewUnitPrice(e.target.value)}
                      placeholder="e.g. ₹2.50"
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-slate-400 font-bold mb-1">Barcode ID</label>
                    <input 
                      type="text" 
                      value={newBarcode}
                      onChange={(e) => setNewBarcode(e.target.value)}
                      placeholder="e.g. 8901123456789"
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Storage Conditions Description</label>
                  <input 
                    type="text" 
                    value={newStorage}
                    onChange={(e) => setNewStorage(e.target.value)}
                    placeholder="e.g. Keep in a dry shelf below 30°C."
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-slate-200 focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 text-xs font-bold border-t border-slate-800 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-slate-300 hover:text-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="rounded-xl bg-teal-500 hover:bg-teal-600 px-5 py-2.5 text-slate-950 flex items-center gap-1.5 cursor-pointer"
                >
                  <PlusCircle className="h-3.5 w-3.5" /> Save Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UPDATE QUANTITY MODAL */}
      {isUpdateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl ring-1 ring-slate-800 animate-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setIsUpdateModalOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <form onSubmit={handleUpdateStock}>
              <h3 className="text-sm font-bold text-teal-400 uppercase mb-4">{t("Update Medicine Stock")}</h3>
              
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Medicine Name</label>
                  <input 
                    type="text" 
                    value={selectedMedName} 
                    disabled 
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-2.5 text-slate-500 font-bold cursor-not-allowed"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1.5">Adjust Quantity Action</label>
                    <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-900 p-1 border border-slate-800">
                      <button
                        type="button"
                        onClick={() => setQtyChangeMode("ADD")}
                        className={`py-1.5 text-center font-bold rounded-lg cursor-pointer ${qtyChangeMode === "ADD" ? "bg-teal-500 text-slate-950" : "text-slate-400"}`}
                      >
                        {t("Add")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setQtyChangeMode("REMOVE")}
                        className={`py-1.5 text-center font-bold rounded-lg cursor-pointer ${qtyChangeMode === "REMOVE" ? "bg-rose-500 text-slate-100" : "text-slate-400"}`}
                      >
                        {t("Remove")}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1.5">Change Count</label>
                    <input 
                      type="number" 
                      value={qtyChangeAmt}
                      onChange={(e) => setQtyChangeAmt(parseInt(e.target.value) || 0)}
                      required
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Modification Reason</label>
                  <select 
                    value={qtyReason}
                    onChange={(e) => setQtyReason(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-350 focus:border-teal-500 focus:outline-none cursor-pointer"
                  >
                    <option value="Stock Replenishment">Stock Replenishment (Supplier Reorder)</option>
                    <option value="Damaged Stock Disposal">Damaged Stock Disposal</option>
                    <option value="Expired Batch Clearance">Expired Batch Clearance</option>
                    <option value="Outpatient Dispensing Offset">Outpatient Dispensing Offset</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1.5">Additional Remarks</label>
                  <input 
                    type="text" 
                    value={qtyRemarks}
                    onChange={(e) => setQtyRemarks(e.target.value)}
                    placeholder="Optional details..."
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 text-xs font-bold">
                <button 
                  type="button"
                  onClick={() => setIsUpdateModalOpen(false)}
                  className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-slate-300 hover:text-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="rounded-xl bg-teal-500 hover:bg-teal-600 px-5 py-2.5 text-slate-950 flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BARCODE SCANNER MODAL */}
      {isScannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl ring-1 ring-slate-800 animate-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setIsScannerOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 z-10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div>
              <h3 className="text-sm font-bold text-teal-400 uppercase mb-4 flex items-center gap-1.5">
                <Camera className="h-4 w-4 animate-pulse" /> Interactive Barcode Scanner
              </h3>
              
              <div className="space-y-4 text-xs">
                {/* Viewfinder Screen */}
                <div className="relative w-full h-48 rounded-xl border border-slate-800 bg-slate-900 overflow-hidden flex flex-col items-center justify-center shadow-inner">
                  {/* Camera Sim Scanlines */}
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0)_95%,rgba(0,0,0,0.35)_95%)] bg-[length:100%_6px] pointer-events-none opacity-40" />

                  {/* Corner Targets */}
                  <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-teal-500" />
                  <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-teal-500" />
                  <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-teal-500" />
                  <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-teal-500" />

                  {/* Moving Sweeping Laser Line */}
                  {isScanning && (
                    <>
                      <div className="absolute left-4 right-4 h-0.5 bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)] z-10 animate-bounce" style={{
                        animationDuration: '2.5s'
                      }} />
                    </>
                  )}

                  {/* Scanner Feed Status Message */}
                  {isScanning ? (
                    <div className="flex flex-col items-center gap-2 text-teal-400 font-bold z-10">
                      <RefreshCw className="h-6 w-6 animate-spin" />
                      <p className="animate-pulse">Decoding Barcode...</p>
                    </div>
                  ) : scanSuccessText ? (
                    <div className="flex flex-col items-center gap-2 text-emerald-400 font-bold z-10 px-4 text-center">
                      <CheckCircle className="h-8 w-8" />
                      <p>{scanSuccessText}</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-505 z-10">
                      <Camera className="h-8 w-8 text-slate-600" />
                      <p className="text-[11px] font-semibold text-slate-400">Viewfinder Ready. Select Item & Capture.</p>
                    </div>
                  )}
                </div>

                {/* Scan target controller selection */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Select Target Medicine Box</label>
                    <select 
                      value={scanItemVal} 
                      onChange={(e) => setScanItemVal(e.target.value)}
                      disabled={isScanning}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-300 focus:border-teal-500 focus:outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="Paracetamol 500mg">Paracetamol 500mg (8901123456781)</option>
                      <option value="Amoxicillin 250mg">Amoxicillin 250mg (8901123456782)</option>
                      <option value="ORS Salts">ORS Salts (8901123456783)</option>
                      <option value="Insulin Regular">Insulin Regular (8901123456784)</option>
                      <option value="Cetirizine 10mg">Cetirizine 10mg (8901123456785)</option>
                      <option value="Ibuprofen 400mg">Ibuprofen 400mg (8901123456786)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Manual Entry</label>
                    <input 
                      type="text"
                      placeholder="Barcode..."
                      value={manualBarcode}
                      onChange={(e) => setManualBarcode(e.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 text-slate-200 focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-6 flex justify-between gap-2 text-xs font-bold border-t border-slate-850 pt-4">
                <button 
                  onClick={handleManualBarcodeSearch}
                  className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-300 hover:text-slate-100 cursor-pointer"
                >
                  Manual Search
                </button>

                <div className="flex items-center gap-2">
                  <button 
                    type="button"
                    onClick={() => setIsScannerOpen(false)}
                    disabled={isScanning}
                    className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-slate-300 hover:text-slate-100 disabled:opacity-50 cursor-pointer"
                  >
                    Close
                  </button>
                  <button 
                    type="button"
                    onClick={startScanning}
                    disabled={isScanning || !!manualBarcode}
                    className="rounded-xl bg-teal-500 hover:bg-teal-600 disabled:bg-teal-700 px-5 py-2.5 text-slate-950 flex items-center gap-1.5 transition-colors disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isScanning ? "Scanning..." : "Capture & Scan"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PHARMACIST CHECK-IN ATTENDANCE MODAL */}
      {showAttendanceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-955/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl animate-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowAttendanceModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Camera className="h-5 w-5 text-teal-400 animate-pulse" /> Biometric check-in verification
            </h3>

            <div className="space-y-4 text-xs mb-6 text-slate-300">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <p className="text-slate-400 flex justify-between"><span>Pharmacist Name:</span> <b className="text-slate-200">{user?.name || "S. Anusha"}</b></p>
                <p className="text-slate-400 flex justify-between"><span>Assigned Facility:</span> <b className="text-slate-200">{user?.facilityName || "PHC Amaravathi"}</b></p>
                <p className="text-slate-400 flex justify-between"><span>Date of record:</span> <b className="text-slate-200">{new Date().toLocaleDateString([], { weekday: 'short', day: '2-digit', month: 'short' })}</b></p>
                <p className="text-slate-400 flex justify-between"><span>Assigned Shift:</span> <b className="text-slate-200">Day Shift (09:00 AM - 05:00 PM)</b></p>
              </div>

              <div className="rounded-xl border border-teal-900/50 bg-teal-950/20 p-3.5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-slate-400">GPS location validation:</span>
                  <span className="text-[10px] bg-emerald-950/40 text-emerald-450 border border-emerald-800 rounded-full px-2 py-0.5 font-bold flex items-center gap-1">✓ Inside geofence</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-slate-400">Biometric facial scan:</span>
                  <span className="text-[10px] bg-emerald-950/40 text-emerald-450 border border-emerald-800 rounded-full px-2 py-0.5 font-bold flex items-center gap-1">✓ Matching Liveness</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 text-xs font-bold border-t border-slate-850 pt-4">
              <button 
                onClick={() => setShowAttendanceModal(false)}
                className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-slate-300 hover:text-slate-105 cursor-pointer"
              >
                Cancel
              </button>
              <button 
                onClick={handleCheckIn}
                className="rounded-xl bg-teal-500 hover:bg-teal-655 text-slate-950 px-5 py-2.5 transition-colors cursor-pointer"
              >
                Verify & Check In
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PHARMACIST CHECK-OUT CONFIRMATION MODAL */}
      {showCheckoutConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-955/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl animate-in zoom-in-95 duration-200 text-center">
            <h3 className="text-base font-black text-slate-100 mb-2">End Pharmacist Shift?</h3>
            <p className="text-xs text-slate-400 leading-normal mb-6">
              Confirm check-out for today. Your shift hours will be compiled and sent to Guntur District registry.
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <button 
                onClick={() => setShowCheckoutConfirmModal(false)}
                className="py-3 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-850 text-slate-300 cursor-pointer"
              >
                NO, RETURN
              </button>
              <button 
                onClick={handleCheckOut}
                className="py-3 rounded-xl bg-rose-500 hover:bg-rose-600 text-white cursor-pointer"
              >
                YES, END SHIFT
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PHARMACIST ATTENDANCE HISTORY LEDGER MODAL */}
      {showAttendanceHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-955/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl animate-in zoom-in-95 duration-200 text-left">
            <button 
              onClick={() => setShowAttendanceHistoryModal(false)}
              className="absolute right-4 top-4 rounded-full border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-teal-400" /> Attendance Ledger history
            </h3>

            <div className="space-y-3.5 max-h-80 overflow-y-auto mb-6 text-xs pr-1 select-none">
              {/* Today's row */}
              <div className="p-3.5 rounded-xl border border-teal-950/50 bg-slate-900 flex justify-between items-center">
                <div>
                  <p className="font-extrabold text-slate-100 flex items-center gap-1.5">
                    Today (08 Jul 2026) <span className="text-[8px] bg-teal-950/40 text-teal-400 px-1.5 py-0.5 rounded font-black border border-teal-800">TODAY</span>
                  </p>
                  <p className="text-[10px] text-slate-450 mt-1">In: {checkInTime || "-"} | Out: {checkOutTime || "-"}</p>
                </div>
                <span className={`text-[10px] font-bold rounded-full px-2 py-0.5 ${
                  attendanceStatus === "Present" 
                    ? "bg-emerald-950/60 text-emerald-450 border border-emerald-800" 
                    : attendanceStatus === "Completed"
                      ? "bg-blue-955/60 text-blue-400 border border-blue-800"
                      : "bg-rose-955/60 text-rose-455 border border-rose-800"
                }`}>{t(attendanceStatus === "Present" ? "Present" : attendanceStatus === "Completed" ? "Completed" : "Absent")}</span>
              </div>

              {/* Prev days */}
              {attendanceHistory.map((h, i) => (
                <div key={i} className="p-3.5 rounded-xl border border-slate-805 bg-slate-900/40 flex justify-between items-center opacity-70">
                  <div>
                    <p className="font-bold text-slate-205">{h.date}</p>
                    <p className="text-[10px] text-slate-500 mt-1">In: {h.in} | Out: {h.out} ({h.hours})</p>
                  </div>
                  <span className="text-[10px] bg-emerald-950/40 text-emerald-400 border border-emerald-800/40 rounded-full px-2 py-0.5 font-bold">Present</span>
                </div>
              ))}
            </div>

            <div className="flex justify-end border-t border-slate-850 pt-4">
              <button 
                onClick={() => setShowAttendanceHistoryModal(false)}
                className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-slate-355 hover:bg-slate-750 transition-all cursor-pointer"
              >
                Close History
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

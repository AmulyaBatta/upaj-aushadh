# 🛡️ UPAJ-AUSHADH
### AI-Powered Rural Healthcare Operational Management System

UPAJ-AUSHADH is an advanced operational management platform designed to optimize healthcare resource allocations, verify frontline worker attendance using biometric geofencing, and automate medicine redistribution across Indian Primary Health Centers (PHCs) and Community Health Centers (CHCs).

---

## 📖 Table of Contents
* [Problem Statement](#-problem-statement)
* [System Architecture](#-system-architecture)
* [Key Features](#-key-features)
* [Folder Structure](#-folder-structure)
* [Technology Stack](#-technology-stack)
* [Database Schema](#-database-schema)
* [Installation & Setup](#-installation--setup)
* [Demo Workflow](#-demo-workflow)
* [API References](#-api-references)
* [License](#-license)

---

## 💡 Problem Statement
Rural healthcare facilities (PHCs and CHCs) in India frequently suffer from **medicine stockouts** while nearby depots hold surplus inventory. Additionally, verifying staff attendance in remote regions remains a operational challenge, leading to resource misallocations.

**UPAJ-AUSHADH** addresses this with:
1. **Biometric Geofencing**: Ensures doctors and nurses are physically present inside facility boundaries.
2. **AI Medicine Redistribution**: Forecasts medicine demand trends and generates book-transfer vouchers to ship surplus stocks to deficit areas automatically.

---

## ⚙️ System Architecture

```mermaid
graph TD
    A[React/Next.js 15 App Router Client] -->|Axios REST API Requests| B[FastAPI Backend Engine]
    B -->|SQLAlchemy ORM Queries| C[(PostgreSQL Database)]
    B -->|Biometrics Scans| D[OpenCV & Face Recognition Engine]
    B -->|Linear Regressors| E[AI Demand Forecasting Model]
```

---

## 🌟 Key Features
* **Role-Based Command Portals**: Custom interfaces for State Ministry Auditors, District Medical Officers (DMOs), CHC/PHC Superintendents, Pharmacists, Doctors, and Drivers.
* **Geofenced Biometric Check-In**: Combines device cameras (Front/Rear) and GPS trackers to authenticate worker check-ins inside geofences.
* **AI Redistribution Vouchers**: Optimizes surplus-to-deficit logistics runs and automatically generates NHM clearance letters.
* **Emergency Dispatch Navigator**: Connects 108 ambulance drivers with the nearest facility sorted by real-time bed, doctor, and lab capacities.
* **Multilingual Localization**: Full support for English, Hindi (हिन्दी), and Telugu (తెలుగు) options.

---

## 📂 Folder Structure
```
upaj-aushadh/
├── backend/                  # FastAPI Application Source
│   ├── app/
│   │   ├── api/              # Route Controllers
│   │   ├── core/             # Configuration Settings & Security
│   │   ├── database/         # Session Engines Connection
│   │   ├── models/           # SQLAlchemy Declarative Models
│   │   ├── schemas/          # Pydantic Schemas Mappings
│   │   ├── services/         # Business Logic Layers
│   │   └── utils/            # Barcode, PDF & GPS Helpers
│   └── main.py               # Entry Point
├── database/
│   └── csv/                  # Master Datasets Seed Files
├── frontend/                 # Next.js 15 UI Source
│   └── src/
│       ├── app/              # App Router Pages (Dashboards)
│       ├── components/       # Reusable UI Custom Modals & Maps
│       ├── context/          # Authentication & Localization Contexts
│       ├── hooks/            # Camera, GPS, & Attendance Hooks
│       └── services/         # Axios API Handlers
└── scripts/                  # CSV Importers & Demo Resetter scripts
```

---

## 🛠️ Technology Stack
* **Frontend**: Next.js 15 (App Router), React 19, Tailwind CSS, Lucide Icons, React Leaflet, Recharts.
* **Backend**: FastAPI (Python 3.10+), SQLAlchemy 2.0, PostgreSQL (psycopg2), OpenCV, face_recognition, ReportLab, Geopy.

---

## 🗄️ Database Schema
The database tracks central tables linked by foreign key relationships:
* `facilities`: Stores PHCs/CHCs codes, statuses, and coordinates.
* `users`: Stores NHM employees roles (DMO, Pharmacist, Superintendent, etc.).
* `attendance`: Records geofence checks and face matching confirmations.
* `inventory`: Tracks available current medicine batches and expiry dates.
* `stock_requests`: Manages local requisitions from Pharmacists.
* `transfer_requests`: Controls inter-depot cargo vouchers.

---

## 🚀 Installation & Setup

### 1. Database Setup
Create a PostgreSQL database and configure settings inside `.env`:
```bash
createdb upaj_aushadh
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

### 3. Seed Database Datasets
```bash
python scripts/import_csv.py
```

### 4. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## 🎭 Demo Workflow
1. **Sign In**: Navigate to `http://localhost:3000` and login with test profiles:
   * **DMO**: `dmo@upaj.in` (Password: `password`)
   * **Pharmacist**: `pharmacist@upaj.in` (Password: `password`)
2. **Biometric Attendance**: Mark shift check-ins using camera scan simulations.
3. **Logistics Redistribution**: Trigger surplus transfer recommendations from the DMO dashboard.

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE details.

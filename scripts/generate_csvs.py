import csv
import datetime
import random

# Facilities Mapping
facilities = [
    {"id": 1, "name": "PHC Pedanandipadu", "type": "PHC"},
    {"id": 2, "name": "PHC Mangalagiri", "type": "PHC"},
    {"id": 3, "name": "PHC Amaravathi", "type": "PHC"},
    {"id": 4, "name": "PHC Tadikonda", "type": "PHC"},
    {"id": 5, "name": "PHC Ponnur", "type": "PHC"},
    {"id": 6, "name": "CHC Tenali", "type": "CHC"},
    {"id": 7, "name": "CHC Sattenapalli", "type": "CHC"}
]

start_date = datetime.date(2026, 6, 7)
dates = [start_date + datetime.timedelta(days=i) for i in range(30)]

# 3. Patient Footfall
# Columns: footfall_id, facility_id, date, total_patients, fever_cases, respiratory_cases, diarrhea_cases, pregnancy_cases, children_cases
footfall_rows = []
footfall_id = 1

for date in dates:
    day_of_week = date.weekday()
    # Weekly variation: higher footfall on Mondays (0) and Tuesdays (1), lower on Sundays (6)
    day_multiplier = {0: 1.3, 1: 1.15, 2: 1.0, 3: 0.95, 4: 0.9, 5: 0.8, 6: 0.3}[day_of_week]
    
    # Recent dates (last 10 days) show a surge in fever cases (monsoon start)
    days_since_start = (date - start_date).days
    fever_trend_multiplier = 1.0 + (days_since_start / 29.0) * 1.5  # up to 2.5x increase
    
    for fac in facilities:
        # CHCs have much larger footfall than PHCs
        base_patients = 150 if fac["type"] == "CHC" else 40
        total_patients = int(base_patients * day_multiplier * random.uniform(0.9, 1.1))
        
        # Calculate cases
        fever_ratio = 0.15 * fever_trend_multiplier
        if fac["id"] == 1:  # PHC Pedanandipadu has highest fever/disease burden to correlate with stockouts
            fever_ratio *= 1.2
            
        fever = int(total_patients * fever_ratio * random.uniform(0.85, 1.15))
        respiratory = int(total_patients * 0.12 * random.uniform(0.8, 1.2))
        diarrhea = int(total_patients * 0.08 * random.uniform(0.8, 1.2))
        pregnancy = int(total_patients * 0.05 * random.uniform(0.8, 1.2)) if fac["type"] == "CHC" else int(total_patients * 0.03 * random.uniform(0.8, 1.2))
        children = int(total_patients * 0.22 * random.uniform(0.8, 1.2))
        
        # Ensure total fits the categories reasonably
        sum_cases = fever + respiratory + diarrhea + pregnancy + children
        if sum_cases > total_patients:
            total_patients = sum_cases + random.randint(5, 15)
            
        footfall_rows.append([
            footfall_id, fac["id"], date.strftime("%Y-%m-%d"),
            total_patients, fever, respiratory, diarrhea, pregnancy, children
        ])
        footfall_id += 1

with open("../database/csv/patient_footfall.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["footfall_id", "facility_id", "date", "total_patients", "fever_cases", "respiratory_cases", "diarrhea_cases", "pregnancy_cases", "children_cases"])
    writer.writerows(footfall_rows)

# 4. Lab Tests
# Columns: lab_id, facility_id, test_name, kits_available, status, last_updated
# Tests: CBC, Blood Sugar, Malaria, Dengue, Typhoid, COVID
# Status: AVAILABLE, LOW, UNAVAILABLE
lab_tests = ["CBC", "Blood Sugar", "Malaria", "Dengue", "Typhoid", "COVID"]
lab_rows = []
lab_id = 1

for fac in facilities:
    for test in lab_tests:
        if fac["id"] == 1 and test in ["CBC", "Dengue"]:  # Pedanandipadu has shortages (RED status)
            kits = 0
            status = "UNAVAILABLE"
        elif fac["id"] == 3 and test in ["Malaria", "Typhoid"]:
            kits = 3
            status = "LOW"
        elif fac["type"] == "PHC":
            kits = random.randint(10, 80)
            status = "AVAILABLE" if kits > 20 else "LOW"
        else:  # CHC
            kits = random.randint(150, 400)
            status = "AVAILABLE"
            
        lab_rows.append([
            lab_id, fac["id"], test, kits, status, "2026-07-06"
        ])
        lab_id += 1

with open("../database/csv/lab_tests.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["lab_id", "facility_id", "test_name", "kits_available", "status", "last_updated"])
    writer.writerows(lab_rows)

# 5. Doctors (Healthcare workers)
# Columns: employee_id, facility_id, employee_name, role, attendance_status, check_in_time, check_out_time, phone, email
# Roles: Superintendent, Medical Officer, Doctor, Pharmacist, Duty Nurse, Registration Clerk, Lab Technician
# Generate around 40-50 employees.
employee_names = [
    # Superintendents (1 per CHC/PHC, let's place them)
    ("Dr. Ramesh Babu", "Superintendent"), ("Dr. Prasad Rao", "Superintendent"), ("Dr. A. Madhav", "Superintendent"),
    ("Dr. Kavitha Lakshmi", "Superintendent"), ("Dr. Ramana Murthy", "Superintendent"), ("Dr. Prasanna Kumar", "Superintendent"),
    ("Dr. S. K. Nayak", "Superintendent"),
    # Doctors / Medical Officers
    ("Dr. K. Srilatha", "Doctor"), ("Dr. Rajesh Kumar", "Doctor"), ("Dr. M. Sridhar", "Doctor"),
    ("Dr. G. Prasanna", "Doctor"), ("Dr. A. Kiran", "Doctor"), ("Dr. V. Sandeep", "Doctor"),
    ("Dr. P. Swathi", "Doctor"), ("Dr. B. Anil", "Doctor"), ("Dr. D. Sneha", "Doctor"),
    ("Dr. J. Venkatesh", "Medical Officer"), ("Dr. R. Divya", "Medical Officer"), ("Dr. K. Harish", "Medical Officer"),
    # Pharmacists
    ("M. Srinivasa Rao", "Pharmacist"), ("G. Lakshmi", "Pharmacist"), ("S. K. Vali", "Pharmacist"),
    ("P. Venkateswarlu", "Pharmacist"), ("D. Srinivasa Rao", "Pharmacist"),
    # Duty Nurses
    ("P. Mary", "Duty Nurse"), ("Latha Reddy", "Duty Nurse"), ("M. Anuradha", "Duty Nurse"),
    ("K. Vijaya", "Duty Nurse"), ("S. Sunitha", "Duty Nurse"), ("R. Kamala", "Duty Nurse"),
    ("T. Mercy", "Duty Nurse"), ("J. Krupa", "Duty Nurse"), ("D. Sarada", "Duty Nurse"),
    # Registration Clerks
    ("T. Radha", "Registration Clerk"), ("K. Swetha", "Registration Clerk"), ("V. Suresh", "Registration Clerk"),
    ("P. Naidu", "Registration Clerk"), ("B. Ramu", "Registration Clerk"), ("M. Koteswara Rao", "Registration Clerk"),
    # Lab Technicians
    ("K. Anji Reddy", "Lab Technician"), ("P. Venkat", "Lab Technician"), ("G. Ramesh", "Lab Technician"),
    ("S. Madhavi", "Lab Technician"), ("T. Krishna", "Lab Technician"), ("N. Mohan", "Lab Technician")
]

employee_rows = []
employee_id = 1

for name, role in employee_names:
    # Distribute to facilities
    # Superintendents go to their respective facilities first, then fill in
    if role == "Superintendent":
        fac_id = employee_id  # 1 to 7
    else:
        # Pharmacists and Doctors distributed, CHCs (6 and 7) get more staff
        if role in ["Doctor", "Medical Officer"]:
            fac_id = random.choice([1, 2, 3, 4, 5, 6, 6, 7, 7])
        elif role == "Duty Nurse":
            fac_id = random.choice([1, 2, 3, 4, 5, 6, 6, 6, 7, 7, 7])
        else:
            fac_id = random.randint(1, 7)
            
    # Attendance: PRESENT, ABSENT, LATE
    status = random.choice(["PRESENT", "PRESENT", "PRESENT", "PRESENT", "LATE", "ABSENT"])
    if status == "PRESENT":
        check_in = "09:00:00"
        check_out = "16:00:00"
    elif status == "LATE":
        check_in = "09:35:00"
        check_out = "16:15:00"
    else:
        check_in = ""
        check_out = ""
        
    phone = f"99887766{employee_id:02d}"
    email = f"{name.lower().replace('.', '').replace(' ', '')}@ap.gov.in"
    
    employee_rows.append([
        employee_id, fac_id, name, role, status, check_in, check_out, phone, email
    ])
    employee_id += 1

with open("../database/csv/doctors.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["employee_id", "facility_id", "employee_name", "role", "attendance_status", "check_in_time", "check_out_time", "phone", "email"])
    writer.writerows(employee_rows)

# 6. Disease Cases
# Columns: case_id, district, date, disease_name, reported_cases
# Diseases: Dengue, Malaria, Typhoid, Seasonal Fever, Respiratory Infection
# 30 days, Dengue gradually increase.
diseases = ["Dengue", "Malaria", "Typhoid", "Seasonal Fever", "Respiratory Infection"]
disease_rows = []
case_id = 1

for date in dates:
    days_since_start = (date - start_date).days
    for disease in diseases:
        if disease == "Dengue":
            # Gradual upward trend
            base_cases = 2 + int((days_since_start / 29.0) * 18)
            cases = base_cases + random.randint(-2, 3)
        elif disease == "Seasonal Fever":
            # Stays high with monsoon fluctuations
            cases = 40 + random.randint(-8, 12)
        elif disease == "Respiratory Infection":
            cases = 25 + random.randint(-5, 5)
        else:  # Malaria, Typhoid
            cases = 5 + random.randint(-2, 3)
            
        cases = max(0, cases)  # Ensure no negative
        disease_rows.append([
            case_id, "Guntur", date.strftime("%Y-%m-%d"), disease, cases
        ])
        case_id += 1

with open("../database/csv/disease_cases.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["case_id", "district", "date", "disease_name", "reported_cases"])
    writer.writerows(disease_rows)

print("CSV Generation script written and executed successfully.")

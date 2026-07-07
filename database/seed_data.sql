INSERT INTO states (state_id, state_name, created_at, updated_at) VALUES
(1, 'Andhra Pradesh', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO districts (district_id, state_id, district_name, created_at, updated_at) VALUES
(1, 1, 'Guntur', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO facilities (facility_id, facility_code, facility_name, facility_type, state_id, district_id, address, latitude, longitude, contact_number, email, total_beds, status, created_at, updated_at) VALUES
(1, 'FAC001', 'PHC Pedanandipadu', 'PHC', 1, 1, 'Pedanandipadu Main Rd, Guntur', 16.039400, 80.264200, '0863-2284101', 'phc.pedanandipadu@ap.gov.in', 6, 'GREEN', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(2, 'FAC002', 'PHC Mangalagiri', 'PHC', 1, 1, 'Near Temple Road, Mangalagiri, Guntur', 16.432000, 80.562000, '0863-2284102', 'phc.mangalagiri@ap.gov.in', 6, 'GREEN', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(3, 'FAC003', 'PHC Amaravathi', 'PHC', 1, 1, 'Museum Road, Amaravathi, Guntur', 16.574400, 80.357500, '0863-2284103', 'phc.amaravathi@ap.gov.in', 6, 'GREEN', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(4, 'FAC004', 'PHC Tadikonda', 'PHC', 1, 1, 'Main Bazaar, Tadikonda, Guntur', 16.425800, 80.449700, '0863-2284104', 'phc.tadikonda@ap.gov.in', 6, 'GREEN', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(5, 'FAC005', 'PHC Ponnur', 'PHC', 1, 1, 'Guntur Road, Ponnur, Guntur', 16.066400, 80.556700, '0863-2284105', 'phc.ponnur@ap.gov.in', 6, 'GREEN', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(6, 'FAC006', 'CHC Tenali', 'CHC', 1, 1, 'Government Hospital Road, Tenali, Guntur', 16.243500, 80.648200, '0863-2284106', 'chc.tenali@ap.gov.in', 30, 'GREEN', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(7, 'FAC007', 'CHC Sattenapalli', 'CHC', 1, 1, 'Station Road, Sattenapalli, Guntur', 16.395700, 80.150400, '0863-2284107', 'chc.sattenapalli@ap.gov.in', 30, 'GREEN', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO users (user_id, facility_id, full_name, email, phone, password_hash, role, preferred_language, is_active, created_at, updated_at) VALUES
(1, NULL, 'Dr. B. R. Ambedkar', 'state.auditor@ap.gov.in', '9999999901', 'password123', 'STATE_AUDITOR', 'English', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(2, NULL, 'Dr. Y. S. Jagan', 'dmo.guntur@ap.gov.in', '9999999902', 'password123', 'DMO', 'Telugu', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(3, 1, 'Dr. Prasad Rao', 'superintendent.pedanandipadu@ap.gov.in', '9999999903', 'password123', 'SUPERINTENDENT', 'Telugu', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(4, 6, 'Dr. Ramesh Babu', 'superintendent.tenali@ap.gov.in', '9999999904', 'password123', 'SUPERINTENDENT', 'English', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(5, 1, 'M. Srinivasa Rao', 'pharmacist.pedanandipadu@ap.gov.in', '9999999905', 'password123', 'PHARMACIST', 'Telugu', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(6, 6, 'G. Lakshmi', 'pharmacist.tenali@ap.gov.in', '9999999906', 'password123', 'PHARMACIST', 'English', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(7, 1, 'Dr. K. Srilatha', 'doctor.pedanandipadu@ap.gov.in', '9999999907', 'password123', 'DOCTOR', 'Telugu', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(8, 1, 'P. Mary', 'nurse.pedanandipadu@ap.gov.in', '9999999908', 'password123', 'NURSE', 'Telugu', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(9, 1, 'T. Radha', 'clerk.pedanandipadu@ap.gov.in', '9999999909', 'password123', 'REGISTRATION_CLERK', 'Telugu', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(10, 1, 'K. Anji Reddy', 'labtech.pedanandipadu@ap.gov.in', '9999999910', 'password123', 'LAB_TECHNICIAN', 'Telugu', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(11, 1, 'J. Subba Rao', 'driver.pedanandipadu@ap.gov.in', '9999999911', 'password123', 'AMBULANCE_DRIVER', 'Telugu', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(12, NULL, 'B. Nageswara Rao', 'supply.driver@ap.gov.in', '9999999912', 'password123', 'SUPPLY_DRIVER', 'Telugu', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO attendance (attendance_id, user_id, facility_id, attendance_date, check_in_time, check_out_time, attendance_status, face_verified, gps_verified, latitude, longitude, created_at) VALUES
(1, 3, 1, '2026-07-06', '08:50:00', '17:00:00', 'Present', TRUE, TRUE, 16.039420, 80.264210, CURRENT_TIMESTAMP),
(2, 5, 1, '2026-07-06', '09:15:00', '17:05:00', 'Late', TRUE, TRUE, 16.039450, 80.264250, CURRENT_TIMESTAMP),
(3, 7, 1, '2026-07-06', NULL, NULL, 'Absent', FALSE, FALSE, NULL, NULL, CURRENT_TIMESTAMP),
(4, 8, 1, '2026-07-06', '07:55:00', '16:00:00', 'Present', TRUE, TRUE, 16.039400, 80.264200, CURRENT_TIMESTAMP),
(5, 9, 1, '2026-07-06', '08:45:00', '16:30:00', 'Present', TRUE, TRUE, 16.039410, 80.264205, CURRENT_TIMESTAMP),
(6, 10, 1, '2026-07-06', '09:30:00', NULL, 'Late', TRUE, FALSE, 16.100000, 80.300000, CURRENT_TIMESTAMP),
(7, 4, 6, '2026-07-06', '08:55:00', '17:15:00', 'Present', TRUE, TRUE, 16.243510, 80.648210, CURRENT_TIMESTAMP),
(8, 6, 6, '2026-07-06', '08:40:00', '16:45:00', 'Present', TRUE, TRUE, 16.243500, 80.648200, CURRENT_TIMESTAMP),
(9, 11, 1, '2026-07-06', '08:30:00', '17:30:00', 'Present', TRUE, TRUE, 16.039400, 80.264200, CURRENT_TIMESTAMP);

INSERT INTO medicines (medicine_id, drug_code, medicine_name, category, unit, reorder_level, created_at) VALUES
(1, 'DRUG001', 'Paracetamol 500mg', 'Analgesic', 'Tablets', 500, CURRENT_TIMESTAMP),
(2, 'DRUG002', 'Amoxicillin 250mg', 'Antibiotic', 'Tablets', 100, CURRENT_TIMESTAMP),
(3, 'DRUG003', 'ORS', 'Rehydration', 'Sachets', 200, CURRENT_TIMESTAMP),
(4, 'DRUG004', 'Insulin Injection 40 IU/ml', 'Hormone', 'Vial', 20, CURRENT_TIMESTAMP),
(5, 'DRUG005', 'IV Fluids', 'Fluid', 'Bottle', 100, CURRENT_TIMESTAMP),
(6, 'DRUG006', 'Dengue Test Kits', 'Lab', 'Kit', 50, CURRENT_TIMESTAMP),
(7, 'DRUG007', 'Malaria Test Kits', 'Lab', 'Kit', 50, CURRENT_TIMESTAMP),
(8, 'DRUG008', 'Glucose', 'Supplement', 'Tablets', 200, CURRENT_TIMESTAMP),
(9, 'DRUG009', 'Cefixime 200mg', 'Antibiotic', 'Tablets', 300, CURRENT_TIMESTAMP);

INSERT INTO inventory (inventory_id, facility_id, medicine_id, batch_number, expiry_date, current_stock, reserved_stock, available_stock, last_updated) VALUES
(1, 1, 2, 'B_AMX_01', '2027-06-30', 40, 0, 40, CURRENT_TIMESTAMP), -- PHC Pedanandipadu Shortage (Stock=40, Reorder=100)
(2, 6, 2, 'B_AMX_02', '2027-08-31', 2400, 200, 2200, CURRENT_TIMESTAMP), -- CHC Tenali Surplus (Stock=2400)
(3, 1, 3, 'B_ORS_01', '2027-03-31', 50, 0, 50, CURRENT_TIMESTAMP), -- Shortage ORS (Reorder 200)
(4, 6, 3, 'B_ORS_02', '2027-05-31', 1500, 100, 1400, CURRENT_TIMESTAMP), -- Surplus ORS
(5, 1, 4, 'B_INS_01', '2026-12-15', 5, 0, 5, CURRENT_TIMESTAMP), -- Insulin Shortage
(6, 6, 4, 'B_INS_02', '2027-01-20', 80, 10, 70, CURRENT_TIMESTAMP),
(7, 1, 1, 'B_PCM_01', '2027-12-31', 1200, 100, 1100, CURRENT_TIMESTAMP),
(8, 6, 1, 'B_PCM_02', '2028-02-28', 5000, 500, 4500, CURRENT_TIMESTAMP),
(9, 1, 5, 'B_IVF_01', '2027-04-30', 30, 0, 30, CURRENT_TIMESTAMP), -- Shortage IV
(10, 6, 5, 'B_IVF_02', '2027-10-31', 400, 50, 350, CURRENT_TIMESTAMP);

INSERT INTO beds (bed_id, facility_id, general_beds, emergency_beds, icu_beds, occupied_beds, available_beds, last_updated) VALUES
(1, 1, 4, 2, 0, 4, 2, CURRENT_TIMESTAMP),
(2, 2, 4, 2, 0, 2, 4, CURRENT_TIMESTAMP),
(3, 3, 4, 2, 0, 1, 5, CURRENT_TIMESTAMP),
(4, 4, 4, 2, 0, 5, 1, CURRENT_TIMESTAMP),
(5, 5, 4, 2, 0, 3, 3, CURRENT_TIMESTAMP),
(6, 6, 20, 5, 5, 18, 12, CURRENT_TIMESTAMP),
(7, 7, 20, 5, 5, 22, 8, CURRENT_TIMESTAMP);

INSERT INTO lab_tests (test_id, facility_id, test_name, kits_available, machine_status, availability, updated_at) VALUES
(1, 1, 'CBC', 0, 'Maintenance', 'Unavailable', CURRENT_TIMESTAMP),
(2, 1, 'Blood Sugar', 150, 'Working', 'Available', CURRENT_TIMESTAMP),
(3, 1, 'Malaria', 40, 'Working', 'Available', CURRENT_TIMESTAMP),
(4, 1, 'Dengue', 8, 'Working', 'Available', CURRENT_TIMESTAMP),
(5, 1, 'Typhoid', 120, 'Working', 'Available', CURRENT_TIMESTAMP),
(6, 1, 'COVID', 10, 'Working', 'Available', CURRENT_TIMESTAMP),
(7, 6, 'CBC', 500, 'Working', 'Available', CURRENT_TIMESTAMP),
(8, 6, 'Blood Sugar', 1000, 'Working', 'Available', CURRENT_TIMESTAMP),
(9, 6, 'Malaria', 300, 'Working', 'Available', CURRENT_TIMESTAMP),
(10, 6, 'Dengue', 250, 'Working', 'Available', CURRENT_TIMESTAMP),
(11, 6, 'Typhoid', 400, 'Working', 'Available', CURRENT_TIMESTAMP),
(12, 6, 'COVID', 150, 'Working', 'Available', CURRENT_TIMESTAMP);

INSERT INTO stock_requests (request_id, facility_id, requested_by, approved_by, medicine_id, quantity_requested, request_reason, status, created_at, approved_at) VALUES
(1, 1, 5, NULL, 2, 200, 'Stock critically low due to surge in infections', 'Pending', '2026-07-06 10:00:00', NULL),
(2, 1, 5, 3, 3, 150, 'Regular monthly replenishment', 'Approved', '2026-07-05 09:30:00', '2026-07-05 14:00:00');

INSERT INTO transfer_requests (transfer_id, from_facility, to_facility, medicine_id, quantity, ai_predicted_demand, approval_letter_path, status, approved_by, approved_at, created_at) VALUES
(1, 6, 1, 3, 250, 300, '/letters/transfer_letter_001.pdf', 'Pending', NULL, NULL, '2026-07-06 11:30:00');

INSERT INTO ambulance_trips (trip_id, driver_id, pickup_latitude, pickup_longitude, destination_facility, trip_status, start_time, end_time, created_at) VALUES
(1, 11, 16.050000, 80.280000, 1, 'Completed', '2026-07-06 08:00:00', '2026-07-06 08:45:00', '2026-07-06 08:00:00'),
(2, 11, 16.020000, 80.250000, 1, 'Completed', '2026-07-06 09:30:00', '2026-07-06 10:15:00', '2026-07-06 09:30:00'),
(3, 11, 16.040000, 80.270000, 6, 'Completed', '2026-07-06 11:00:00', '2026-07-06 12:00:00', '2026-07-06 11:00:00'),
(4, 11, 16.080000, 80.290000, 1, 'En Route', '2026-07-06 14:30:00', NULL, '2026-07-06 14:30:00'),
(5, 11, 16.030000, 80.240000, 6, 'Patient Picked', '2026-07-06 15:00:00', NULL, '2026-07-06 15:00:00');

INSERT INTO notifications (notification_id, recipient_id, title, message, priority, is_read, created_at) VALUES
(1, 3, 'Medicine Stock Critical', 'Amoxicillin stock has fallen below reorder level (40/100). Please initiate stock request.', 'CRITICAL', FALSE, '2026-07-06 08:00:00'),
(2, 3, 'Doctor Absent', 'Dr. K. Srilatha is absent today. Attendance check-in missing.', 'HIGH', FALSE, '2026-07-06 09:30:00'),
(3, 3, 'Lab Equipment Alert', 'CBC Machine is under maintenance. Test is currently Unavailable.', 'MEDIUM', FALSE, '2026-07-06 09:00:00'),
(4, 11, 'Ambulance Dispatch', 'Emergency call: pickup patient at Lat 16.08, Lng 80.29.', 'HIGH', FALSE, '2026-07-06 14:30:00'),
(5, 5, 'Stock Request Approved', 'Replenishment request for ORS has been approved by Superintendent.', 'LOW', FALSE, '2026-07-05 14:00:00');

INSERT INTO reports (report_id, generated_by, facility_id, report_type, file_path, generated_at) VALUES
(1, 1, 1, 'Daily Facility Status', '/reports/daily_status_pedanandipadu_20260706.pdf', '2026-07-06 17:00:00'),
(2, 2, 6, 'Weekly Epidemic Alert', '/reports/weekly_epidemic_guntur_w26.pdf', '2026-07-05 18:00:00');

-- 30 days of patient footfall & disease trends (supporting AI models forecasting seasonal monsoon disease surge)
-- June 7th to July 6th, 2026
-- Gradual increase in fever_cases, diarrhea_cases, and total_patients
INSERT INTO patient_footfall (footfall_id, facility_id, entry_date, male_patients, female_patients, children, senior_citizens, total_patients, fever_cases, respiratory_cases, gastro_cases, other_cases, created_at) VALUES
(1, 1, '2026-06-07', 10, 12, 5, 3, 30, 2, 4, 1, 23, '2026-06-07 18:00:00'),
(2, 1, '2026-06-08', 12, 11, 4, 4, 31, 3, 3, 1, 24, '2026-06-08 18:00:00'),
(3, 1, '2026-06-09', 11, 13, 6, 2, 32, 2, 5, 2, 23, '2026-06-09 18:00:00'),
(4, 1, '2026-06-10', 14, 12, 5, 3, 34, 4, 4, 2, 24, '2026-06-10 18:00:00'),
(5, 1, '2026-06-11', 13, 15, 7, 3, 38, 5, 6, 3, 24, '2026-06-11 18:00:00'),
(6, 1, '2026-06-12', 15, 14, 8, 4, 41, 6, 5, 3, 27, '2026-06-12 18:00:00'),
(7, 1, '2026-06-13', 14, 16, 6, 4, 40, 5, 7, 4, 24, '2026-06-13 18:00:00'),
(8, 1, '2026-06-14', 16, 15, 9, 3, 43, 7, 6, 4, 26, '2026-06-14 18:00:00'),
(9, 1, '2026-06-15', 17, 18, 10, 5, 50, 9, 8, 5, 28, '2026-06-15 18:00:00'),
(10, 1, '2026-06-16', 18, 17, 9, 6, 50, 10, 7, 6, 27, '2026-06-16 18:00:00'),
(11, 1, '2026-06-17', 20, 19, 11, 5, 55, 12, 9, 6, 28, '2026-06-17 18:00:00'),
(12, 1, '2026-06-18', 19, 21, 10, 6, 56, 11, 8, 7, 30, '2026-06-18 18:00:00'),
(13, 1, '2026-06-19', 22, 20, 12, 6, 60, 14, 10, 8, 28, '2026-06-19 18:00:00'),
(14, 1, '2026-06-20', 21, 23, 11, 7, 62, 15, 9, 9, 29, '2026-06-20 18:00:00'),
(15, 1, '2026-06-21', 23, 22, 13, 6, 64, 16, 11, 9, 28, '2026-06-21 18:00:00'),
(16, 1, '2026-06-22', 25, 24, 14, 7, 70, 19, 10, 10, 31, '2026-06-22 18:00:00'),
(17, 1, '2026-06-23', 24, 26, 13, 8, 71, 18, 12, 11, 30, '2026-06-23 18:00:00'),
(18, 1, '2026-06-24', 27, 25, 15, 7, 74, 21, 11, 12, 30, '2026-06-24 18:00:00'),
(19, 1, '2026-06-25', 26, 28, 16, 8, 78, 23, 13, 12, 30, '2026-06-25 18:00:00'),
(20, 1, '2026-06-26', 29, 27, 18, 8, 82, 26, 12, 14, 30, '2026-06-26 18:00:00'),
(21, 1, '2026-06-27', 28, 30, 17, 9, 84, 25, 14, 15, 30, '2026-06-27 18:00:00'),
(22, 1, '2026-06-28', 31, 29, 19, 9, 88, 28, 13, 16, 31, '2026-06-28 18:00:00'),
(23, 1, '2026-06-29', 30, 32, 20, 10, 92, 31, 15, 17, 29, '2026-06-29 18:00:00'),
(24, 1, '2026-06-30', 33, 31, 22, 10, 96, 34, 14, 18, 30, '2026-06-30 18:00:00'),
(25, 1, '2026-07-01', 35, 33, 24, 11, 103, 37, 16, 20, 30, '2026-07-01 18:00:00'),
(26, 1, '2026-07-02', 34, 36, 23, 12, 105, 36, 17, 21, 31, '2026-07-02 18:00:00'),
(27, 1, '2026-07-03', 37, 35, 26, 11, 109, 40, 18, 22, 29, '2026-07-03 18:00:00'),
(28, 1, '2026-07-04', 36, 38, 25, 13, 112, 42, 19, 23, 28, '2026-07-04 18:00:00'),
(29, 1, '2026-07-05', 39, 37, 28, 12, 116, 45, 20, 24, 27, '2026-07-05 18:00:00'),
(30, 1, '2026-07-06', 42, 40, 30, 14, 126, 50, 22, 26, 28, '2026-07-06 18:00:00');

-- 30 days of disease cases for Dengue, Malaria, Typhoid, Seasonal Fever
INSERT INTO disease_cases (case_id, facility_id, disease_name, cases_count, reported_date, created_at) VALUES
(1, 1, 'Dengue', 0, '2026-06-07', CURRENT_TIMESTAMP),
(2, 1, 'Dengue', 1, '2026-06-14', CURRENT_TIMESTAMP),
(3, 1, 'Dengue', 3, '2026-06-21', CURRENT_TIMESTAMP),
(4, 1, 'Dengue', 7, '2026-06-28', CURRENT_TIMESTAMP),
(5, 1, 'Dengue', 15, '2026-07-06', CURRENT_TIMESTAMP),
(6, 1, 'Malaria', 1, '2026-06-07', CURRENT_TIMESTAMP),
(7, 1, 'Malaria', 2, '2026-06-14', CURRENT_TIMESTAMP),
(8, 1, 'Malaria', 4, '2026-06-21', CURRENT_TIMESTAMP),
(9, 1, 'Malaria', 6, '2026-06-28', CURRENT_TIMESTAMP),
(10, 1, 'Malaria', 11, '2026-07-06', CURRENT_TIMESTAMP),
(11, 1, 'Typhoid', 2, '2026-06-07', CURRENT_TIMESTAMP),
(12, 1, 'Typhoid', 3, '2026-06-14', CURRENT_TIMESTAMP),
(13, 1, 'Typhoid', 5, '2026-06-21', CURRENT_TIMESTAMP),
(14, 1, 'Typhoid', 8, '2026-06-28', CURRENT_TIMESTAMP),
(15, 1, 'Typhoid', 12, '2026-07-06', CURRENT_TIMESTAMP),
(16, 1, 'Seasonal Fever', 15, '2026-06-07', CURRENT_TIMESTAMP),
(17, 1, 'Seasonal Fever', 22, '2026-06-14', CURRENT_TIMESTAMP),
(18, 1, 'Seasonal Fever', 35, '2026-06-21', CURRENT_TIMESTAMP),
(19, 1, 'Seasonal Fever', 48, '2026-06-28', CURRENT_TIMESTAMP),
(20, 1, 'Seasonal Fever', 65, '2026-07-06', CURRENT_TIMESTAMP),
(21, 6, 'Dengue', 2, '2026-06-07', CURRENT_TIMESTAMP),
(22, 6, 'Dengue', 4, '2026-06-14', CURRENT_TIMESTAMP),
(23, 6, 'Dengue', 9, '2026-06-21', CURRENT_TIMESTAMP),
(24, 6, 'Dengue', 18, '2026-06-28', CURRENT_TIMESTAMP),
(25, 6, 'Dengue', 35, '2026-07-06', CURRENT_TIMESTAMP),
(26, 6, 'Malaria', 3, '2026-06-07', CURRENT_TIMESTAMP),
(27, 6, 'Malaria', 5, '2026-06-14', CURRENT_TIMESTAMP),
(28, 6, 'Malaria', 8, '2026-06-21', CURRENT_TIMESTAMP),
(29, 6, 'Malaria', 14, '2026-06-28', CURRENT_TIMESTAMP),
(30, 6, 'Malaria', 24, '2026-07-06', CURRENT_TIMESTAMP);

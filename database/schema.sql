-- CREATE TABLE statements for UPAJ-AUSHADH schema

CREATE TABLE states (
    state_id SERIAL PRIMARY KEY,
    state_name VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE districts (
    district_id SERIAL PRIMARY KEY,
    state_id INTEGER NOT NULL REFERENCES states(state_id) ON DELETE CASCADE,
    district_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (state_id, district_name)
);

CREATE TABLE facilities (
    facility_id SERIAL PRIMARY KEY,
    facility_code VARCHAR(100) UNIQUE NOT NULL,
    facility_name VARCHAR(255) NOT NULL,
    facility_type VARCHAR(10) NOT NULL CHECK (facility_type IN ('PHC', 'CHC')),
    state_id INTEGER NOT NULL REFERENCES states(state_id) ON DELETE CASCADE,
    district_id INTEGER NOT NULL REFERENCES districts(district_id) ON DELETE CASCADE,
    address TEXT,
    latitude DECIMAL(9, 6) NOT NULL,
    longitude DECIMAL(9, 6) NOT NULL,
    contact_number VARCHAR(20),
    email VARCHAR(255),
    total_beds INTEGER DEFAULT 0 NOT NULL,
    status VARCHAR(50) DEFAULT 'GREEN' CHECK (status IN ('GREEN', 'YELLOW', 'RED')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    facility_id INTEGER REFERENCES facilities(facility_id) ON DELETE SET NULL,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20) UNIQUE,
    password_hash VARCHAR(255),
    role VARCHAR(50) NOT NULL CHECK (role IN (
        'STATE_AUDITOR', 'DMO', 'SUPERINTENDENT', 'PHARMACIST', 
        'DOCTOR', 'NURSE', 'REGISTRATION_CLERK', 'LAB_TECHNICIAN', 
        'AMBULANCE_DRIVER', 'SUPPLY_DRIVER'
    )),
    preferred_language VARCHAR(50) DEFAULT 'English',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE attendance (
    attendance_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    facility_id INTEGER NOT NULL REFERENCES facilities(facility_id) ON DELETE CASCADE,
    attendance_date DATE NOT NULL,
    check_in_time TIME,
    check_out_time TIME,
    attendance_status VARCHAR(20) NOT NULL CHECK (attendance_status IN ('Present', 'Absent', 'Late')),
    face_verified BOOLEAN DEFAULT FALSE,
    gps_verified BOOLEAN DEFAULT FALSE,
    latitude DECIMAL(9, 6),
    longitude DECIMAL(9, 6),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE medicines (
    medicine_id SERIAL PRIMARY KEY,
    drug_code VARCHAR(100) UNIQUE NOT NULL,
    medicine_name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    reorder_level INTEGER DEFAULT 0 NOT NULL CHECK (reorder_level >= 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE inventory (
    inventory_id SERIAL PRIMARY KEY,
    facility_id INTEGER NOT NULL REFERENCES facilities(facility_id) ON DELETE CASCADE,
    medicine_id INTEGER NOT NULL REFERENCES medicines(medicine_id) ON DELETE CASCADE,
    batch_number VARCHAR(100) NOT NULL,
    expiry_date DATE NOT NULL,
    current_stock INTEGER DEFAULT 0 NOT NULL CHECK (current_stock >= 0),
    reserved_stock INTEGER DEFAULT 0 NOT NULL CHECK (reserved_stock >= 0),
    available_stock INTEGER DEFAULT 0 NOT NULL CHECK (available_stock >= 0),
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE patient_footfall (
    footfall_id SERIAL PRIMARY KEY,
    facility_id INTEGER NOT NULL REFERENCES facilities(facility_id) ON DELETE CASCADE,
    entry_date DATE NOT NULL,
    male_patients INTEGER DEFAULT 0 CHECK (male_patients >= 0),
    female_patients INTEGER DEFAULT 0 CHECK (female_patients >= 0),
    children INTEGER DEFAULT 0 CHECK (children >= 0),
    senior_citizens INTEGER DEFAULT 0 CHECK (senior_citizens >= 0),
    total_patients INTEGER DEFAULT 0 CHECK (total_patients >= 0),
    fever_cases INTEGER DEFAULT 0 CHECK (fever_cases >= 0),
    respiratory_cases INTEGER DEFAULT 0 CHECK (respiratory_cases >= 0),
    gastro_cases INTEGER DEFAULT 0 CHECK (gastro_cases >= 0),
    other_cases INTEGER DEFAULT 0 CHECK (other_cases >= 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (facility_id, entry_date)
);

CREATE TABLE beds (
    bed_id SERIAL PRIMARY KEY,
    facility_id INTEGER NOT NULL REFERENCES facilities(facility_id) ON DELETE CASCADE,
    general_beds INTEGER DEFAULT 0 CHECK (general_beds >= 0),
    emergency_beds INTEGER DEFAULT 0 CHECK (emergency_beds >= 0),
    icu_beds INTEGER DEFAULT 0 CHECK (icu_beds >= 0),
    occupied_beds INTEGER DEFAULT 0 CHECK (occupied_beds >= 0),
    available_beds INTEGER DEFAULT 0 CHECK (available_beds >= 0),
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE lab_tests (
    test_id SERIAL PRIMARY KEY,
    facility_id INTEGER NOT NULL REFERENCES facilities(facility_id) ON DELETE CASCADE,
    test_name VARCHAR(255) NOT NULL,
    kits_available INTEGER DEFAULT 0 NOT NULL CHECK (kits_available >= 0),
    machine_status VARCHAR(50) DEFAULT 'Working' CHECK (machine_status IN ('Working', 'Maintenance', 'Faulty')),
    availability VARCHAR(20) DEFAULT 'Available' CHECK (availability IN ('Available', 'Unavailable')),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (facility_id, test_name)
);

CREATE TABLE stock_requests (
    request_id SERIAL PRIMARY KEY,
    facility_id INTEGER NOT NULL REFERENCES facilities(facility_id) ON DELETE CASCADE,
    requested_by INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
    approved_by INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
    medicine_id INTEGER NOT NULL REFERENCES medicines(medicine_id) ON DELETE CASCADE,
    quantity_requested INTEGER NOT NULL CHECK (quantity_requested >= 0),
    request_reason TEXT,
    status VARCHAR(50) DEFAULT 'Pending' NOT NULL CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_at TIMESTAMP
);

CREATE TABLE transfer_requests (
    transfer_id SERIAL PRIMARY KEY,
    from_facility INTEGER NOT NULL REFERENCES facilities(facility_id) ON DELETE CASCADE,
    to_facility INTEGER NOT NULL REFERENCES facilities(facility_id) ON DELETE CASCADE,
    medicine_id INTEGER NOT NULL REFERENCES medicines(medicine_id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL CHECK (quantity >= 0),
    ai_predicted_demand INTEGER CHECK (ai_predicted_demand >= 0),
    approval_letter_path VARCHAR(512),
    status VARCHAR(50) DEFAULT 'Pending' NOT NULL CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    approved_by INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ambulance_trips (
    trip_id SERIAL PRIMARY KEY,
    driver_id INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
    pickup_latitude DECIMAL(9, 6) NOT NULL,
    pickup_longitude DECIMAL(9, 6) NOT NULL,
    destination_facility INTEGER REFERENCES facilities(facility_id) ON DELETE SET NULL,
    trip_status VARCHAR(50) DEFAULT 'Assigned' NOT NULL CHECK (trip_status IN ('Assigned', 'En Route', 'Patient Picked', 'Completed')),
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
    notification_id SERIAL PRIMARY KEY,
    recipient_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    receiver_role VARCHAR(50),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    priority VARCHAR(20) DEFAULT 'MEDIUM' NOT NULL CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    is_read BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE reports (
    report_id SERIAL PRIMARY KEY,
    generated_by INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
    facility_id INTEGER NOT NULL REFERENCES facilities(facility_id) ON DELETE CASCADE,
    report_type VARCHAR(100) NOT NULL,
    file_path VARCHAR(512) NOT NULL,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE disease_cases (
    case_id SERIAL PRIMARY KEY,
    facility_id INTEGER NOT NULL REFERENCES facilities(facility_id) ON DELETE CASCADE,
    disease_name VARCHAR(255) NOT NULL,
    cases_count INTEGER DEFAULT 0 NOT NULL CHECK (cases_count >= 0),
    reported_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (facility_id, disease_name, reported_date)
);

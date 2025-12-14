-- Create Database
CREATE DATABASE secure_print;

-- Connect to the database
\c secure_print;

-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    department VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Printers Table
CREATE TABLE printers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    printer_name VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW()
);

-- Print Jobs Table
CREATE TABLE print_jobs (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    printer_id UUID NOT NULL REFERENCES printers(id) ON DELETE CASCADE,
    job_hash VARCHAR(64) UNIQUE NOT NULL,
    printed_code TEXT NOT NULL,
    payload TEXT NOT NULL,
    signature TEXT NOT NULL,
    printed_at TIMESTAMP NOT NULL,
    verified BOOLEAN DEFAULT FALSE,
    verified_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_print_jobs_hash ON print_jobs(job_hash);
CREATE INDEX idx_print_jobs_user ON print_jobs(user_id);
CREATE INDEX idx_print_jobs_printer ON print_jobs(printer_id);
CREATE INDEX idx_print_jobs_printed_at ON print_jobs(printed_at);

-- Insert sample data
INSERT INTO users (full_name, email, department) VALUES
('Ahmed Mohamed', 'ahmed@company.com', 'IT'),
('Sara Ali', 'sara@company.com', 'HR'),
('Mohamed Hassan', 'mohamed@company.com', 'Finance');

INSERT INTO printers (printer_name, location, status) VALUES
('HP LaserJet Pro - Floor 1', 'Building A, Floor 1', 'active'),
('Canon ImageRunner - Floor 2', 'Building A, Floor 2', 'active'),
('Xerox WorkCentre - Floor 3', 'Building B, Floor 3', 'active');

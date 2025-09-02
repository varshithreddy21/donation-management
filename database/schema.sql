-- Balapur Ganesh Utsav Donation Management System Database Schema

-- Create database (run this separately if needed)
-- CREATE DATABASE balapur_ganesh;

-- Connect to the database
-- \c balapur_ganesh;

-- Create admin_users table
CREATE TABLE IF NOT EXISTS admin_users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(128) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- Create donations table with audit trail
CREATE TABLE IF NOT EXISTS donations (
    id SERIAL PRIMARY KEY,
    donor_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(15) NOT NULL,
    email VARCHAR(120),
    donation_amount DECIMAL(10, 2) NOT NULL CHECK (donation_amount > 0),
    donation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_method VARCHAR(20) NOT NULL DEFAULT 'cash' CHECK (payment_method IN ('cash', 'cheque')),
    sms_sent BOOLEAN DEFAULT FALSE,
    
    -- Audit trail fields
    created_by INTEGER NOT NULL REFERENCES admin_users(id),
    updated_by INTEGER NOT NULL REFERENCES admin_users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_donations_donor_name ON donations(donor_name);
CREATE INDEX IF NOT EXISTS idx_donations_phone ON donations(phone_number);
CREATE INDEX IF NOT EXISTS idx_donations_email ON donations(email);
CREATE INDEX IF NOT EXISTS idx_donations_created_at ON donations(created_at);
CREATE INDEX IF NOT EXISTS idx_donations_created_by ON donations(created_by);
CREATE INDEX IF NOT EXISTS idx_donations_updated_by ON donations(updated_by);
CREATE INDEX IF NOT EXISTS idx_donations_sms_sent ON donations(sms_sent);

-- Create trigger to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_donations_updated_at 
    BEFORE UPDATE ON donations 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Insert default admin user (password: admin123)
-- Note: This is a bcrypt hash of 'admin123' - change in production
INSERT INTO admin_users (email, password_hash, full_name) 
VALUES (
    'admin@balapurganesh.org', 
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PmvlIW', 
    'Default Admin'
) ON CONFLICT (email) DO NOTHING;

-- Create a view for donation statistics
CREATE OR REPLACE VIEW donation_stats AS
SELECT 
    COUNT(*) as total_donations,
    COALESCE(SUM(donation_amount), 0) as total_amount,
    COUNT(CASE WHEN sms_sent = true THEN 1 END) as sms_sent_count,
    COUNT(CASE WHEN sms_sent = false THEN 1 END) as sms_pending_count,
    COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_donations,
    COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as monthly_donations
FROM donations;

-- Create a view for audit trail information
CREATE OR REPLACE VIEW donation_audit_view AS
SELECT 
    d.id,
    d.donor_name,
    d.phone_number,
    d.email,
    d.donation_amount,
    d.donation_date,
    d.payment_method,
    d.sms_sent,
    d.created_at,
    d.updated_at,
    creator.full_name as created_by_name,
    creator.email as created_by_email,
    updater.full_name as updated_by_name,
    updater.email as updated_by_email
FROM donations d
LEFT JOIN admin_users creator ON d.created_by = creator.id
LEFT JOIN admin_users updater ON d.updated_by = updater.id;

-- Grant permissions (adjust as needed for your setup)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_app_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_app_user;

-- Sample data for testing (uncomment if needed)
/*
INSERT INTO donations (donor_name, phone_number, email, donation_amount, payment_method, created_by, updated_by)
VALUES 
    ('Rajesh Kumar', '9876543210', 'rajesh@example.com', 5000.00, 'cash', 1, 1),
    ('Priya Sharma', '9876543211', 'priya@example.com', 2500.00, 'cheque', 1, 1),
    ('Amit Patel', '9876543212', 'amit@example.com', 10000.00, 'cash', 1, 1);
*/

-- Display schema information
SELECT 'Database schema created successfully for Balapur Ganesh Utsav Donation Management System' as message;
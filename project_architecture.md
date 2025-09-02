# Balapur Ganesh Utsav Donation Management System - Architecture

## Updated Database Schema with Audit Trail

### Admin Users Table
- id (Primary Key)
- email (VARCHAR, UNIQUE) - used for login
- password_hash (VARCHAR) - bcrypt hashed password
- full_name (VARCHAR)
- created_at (TIMESTAMP)
- last_login (TIMESTAMP)

### Donations Table (Enhanced with Audit Trail)
- id (Primary Key)
- donor_name (VARCHAR)
- phone_number (VARCHAR)
- email (VARCHAR)
- donation_amount (DECIMAL)
- donation_date (TIMESTAMP)
- payment_method (VARCHAR) - cash/cheque
- sms_sent (BOOLEAN)
- **created_by (INTEGER)** - Foreign Key to admin_users.id (who added the donation)
- **updated_by (INTEGER)** - Foreign Key to admin_users.id (who last updated the donation)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

## Audit Trail Features

### Creation Tracking
- When an admin adds a new donation, their user ID is stored in `created_by`
- `created_at` timestamp records when the donation was first added
- This provides accountability for who entered each donation

### Update Tracking
- When any donation is modified, `updated_by` is set to the current admin's ID
- `updated_at` timestamp is updated to current time
- This creates a complete audit trail of all modifications

### Display in Frontend
- Donation list will show "Added by: [Admin Name] on [Date]"
- If updated, will also show "Last updated by: [Admin Name] on [Date]"
- Admin dashboard can show recent activities

## API Endpoints with Audit Support

### Authentication
- `POST /api/auth/login` - Admin login with email/password
- `POST /api/auth/logout` - Admin logout
- `GET /api/auth/verify` - Verify JWT token
- `GET /api/auth/profile` - Get current admin profile

### Donations (Enhanced)
- `POST /api/donations` - Add new donation (auto-sets created_by from JWT)
- `GET /api/donations` - Get all donations with creator/updater info
- `GET /api/donations/:id` - Get specific donation with audit details
- `PUT /api/donations/:id` - Update donation (auto-sets updated_by from JWT)
- `DELETE /api/donations/:id` - Delete donation (with audit logging)

### Audit & Reports
- `GET /api/audit/recent-activities` - Get recent donation activities
- `GET /api/audit/admin-stats` - Get per-admin donation statistics

## Frontend Components Structure

```
src/
├── components/
│   ├── Auth/
│   │   ├── Login.jsx
│   │   └── ProtectedRoute.jsx
│   ├── Dashboard/
│   │   ├── Dashboard.jsx
│   │   ├── StatsCard.jsx
│   │   └── RecentActivities.jsx
│   ├── Donations/
│   │   ├── AddDonation.jsx
│   │   ├── DonationsList.jsx
│   │   ├── DonationItem.jsx (with audit info)
│   │   └── EditDonation.jsx
│   ├── Audit/
│   │   ├── AuditTrail.jsx
│   │   └── AdminStats.jsx
│   └── Layout/
│       ├── Header.jsx
│       ├── Sidebar.jsx
│       └── Layout.jsx
├── services/
│   ├── api.js
│   ├── auth.js
│   ├── donations.js
│   └── audit.js
├── utils/
│   ├── constants.js
│   └── helpers.js
└── App.jsx
```

## Audit Information Display Examples

### Donation List View
```
Donation #001
Donor: Rajesh Kumar
Amount: ₹5,000
Added by: Admin User (admin@example.com) on 15-Aug-2024 10:30 AM
Last updated by: Super Admin (super@example.com) on 16-Aug-2024 2:15 PM
```

### Dashboard Recent Activities
```
Recent Activities:
- Donation #045 added by Priya Sharma - 2 hours ago
- Donation #044 updated by Admin User - 3 hours ago
- Donation #043 added by Rajesh Admin - 5 hours ago
```

## Database Relationships

```sql
-- Foreign key relationships for audit trail
ALTER TABLE donations 
ADD CONSTRAINT fk_donations_created_by 
FOREIGN KEY (created_by) REFERENCES admin_users(id);

ALTER TABLE donations 
ADD CONSTRAINT fk_donations_updated_by 
FOREIGN KEY (updated_by) REFERENCES admin_users(id);
```

## Security & Permissions

### JWT Token Structure
```json
{
  "user_id": 1,
  "email": "admin@example.com",
  "full_name": "Admin User",
  "exp": 1234567890
}
```

### Audit Logging Rules
1. **Creation**: Always log who created each donation
2. **Updates**: Always log who made the last update
3. **Deletions**: Log deletion events (optional: soft delete with deleted_by field)
4. **Authentication**: All audit actions require valid JWT token
5. **Timestamps**: All timestamps in UTC, converted to IST for display

## SMS Integration with Audit

### SMS Tracking
- Track which admin triggered the SMS
- Log SMS delivery status
- Option to resend SMS if failed

### SMS Template with Admin Info
```
"Thank you [Donor Name] for your generous donation of ₹[Amount] to Balapur Ganesh Utsav Samithi. Your support helps us celebrate our traditions. Jai Ganesh! - Balapur Ganesh Utsav Committee"
```

This enhanced architecture provides complete accountability and traceability for all donation management activities while maintaining the simplicity of the original design.
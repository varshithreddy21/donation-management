# 🕉️ Balapur Ganesh Utsav Samithi - Donation Management System

A comprehensive web application for managing devotee donations during Ganesh Utsav celebrations, featuring automated SMS notifications, audit trails, and mobile-responsive design.

## ✨ Features

### 🎯 Core Functionality
- **Donation Management**: Record, edit, and track all devotee contributions
- **SMS Notifications**: Automatic thank you messages via Twilio integration
- **Audit Trail**: Complete tracking of who added/updated each donation and when
- **Admin Authentication**: Secure login system for administrators
- **Mobile Responsive**: Optimized for all devices (phones, tablets, desktops)

### 🎨 User Experience
- **Festival Theming**: Beautiful Ganesh Utsav-inspired design with orange/red gradients
- **Sacred Terminology**: Uses respectful language (offerings, devotees, blessings)
- **Intuitive Interface**: Easy-to-use forms and navigation
- **Real-time Updates**: Live status updates and notifications

### 📊 Dashboard Features
- **Statistics Overview**: Total devotees, offerings, recent contributions
- **Recent Donations**: Quick view of latest contributions
- **SMS Status Tracking**: Monitor message delivery status
- **Quick Actions**: Fast access to common tasks

## 🏗️ Architecture

### Technology Stack
- **Backend**: Flask (Python) with SQLAlchemy ORM
- **Frontend**: React with Tailwind CSS
- **Database**: PostgreSQL
- **SMS Service**: Twilio API
- **Authentication**: JWT tokens with bcrypt password hashing
- **Deployment**: Docker containers with Nginx reverse proxy

### Security Features
- **Password Hashing**: Secure bcrypt encryption
- **JWT Authentication**: Token-based session management
- **Environment Variables**: Secure credential storage
- **CORS Protection**: Cross-origin request security
- **Input Validation**: Form validation and sanitization

## 🚀 Deployment Options

### Option 1: Simple AWS Deployment (Recommended)
**Single EC2 instance with Docker Compose - Most cost-effective**

#### Cost: ~$11-14/month (Free for first 12 months)
- 1x EC2 t3.micro instance
- PostgreSQL in Docker container
- All services containerized

#### Quick Deploy:
```bash
# 1. Update parameters
cp aws-simple-parameters.json my-parameters.json
# Edit my-parameters.json with your values

# 2. Deploy
chmod +x deploy-simple-aws.sh
./deploy-simple-aws.sh
```

### Option 2: Full AWS Deployment
**Separate RDS database + EC2 instance - Production ready**

#### Cost: ~$27-32/month (Free for first 12 months)
- 1x EC2 t3.micro instance
- 1x RDS PostgreSQL db.t3.micro
- Enhanced reliability and backup

#### Deploy:
```bash
# 1. Update parameters
cp aws-parameters.json my-parameters.json
# Edit my-parameters.json with your values

# 2. Deploy
chmod +x deploy-to-aws.sh
./deploy-to-aws.sh
```

### Option 3: Local Development
```bash
# 1. Clone repository
git clone <repository-url>
cd BalapurGanesh

# 2. Set up environment
cp backend/.env.example backend/.env
# Edit backend/.env with your configuration

# 3. Run with Docker Compose
docker-compose up -d --build

# 4. Access application
# Frontend: http://localhost:3000
# Backend API: http://localhost:5000
```

## 📋 Prerequisites

### For AWS Deployment:
- AWS Account with appropriate permissions
- AWS CLI installed and configured (`aws configure`)
- EC2 Key Pair created in your target region
- Twilio account with SMS capabilities

### For Local Development:
- Docker and Docker Compose installed
- Node.js 18+ (for frontend development)
- Python 3.9+ (for backend development)

## ⚙️ Configuration

### Required Environment Variables:
```bash
# Database
DATABASE_URL=postgresql://user:password@host:port/database

# JWT Security
JWT_SECRET_KEY=your-secret-key

# Twilio SMS
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_FROM_NUMBER=+1234567890
```

### Default Admin Credentials:
- **Email**: admin@balapurganesh.org
- **Password**: admin123
- ⚠️ **Change immediately after first login**

## 📱 Mobile Optimization

The application is fully optimized for mobile devices:

### Responsive Design Features:
- **Single View Logic**: Desktop shows full table, mobile shows compact list
- **Touch-Friendly**: Proper button sizes and spacing for mobile interaction
- **Compact Layouts**: Efficient use of screen space on small devices
- **Festival Theming**: Beautiful design maintained across all screen sizes

### Mobile-Specific Optimizations:
- Responsive navigation with collapsible sidebar
- Mobile-optimized forms and input fields
- Touch-friendly action buttons
- Efficient information display without clutter

## 🔧 Management Commands

### Check Application Status:
```bash
ssh -i your-key.pem ec2-user@your-ip 'sudo docker ps'
```

### View Logs:
```bash
ssh -i your-key.pem ec2-user@your-ip 'sudo docker-compose -f /opt/balapur-ganesh/docker-compose.yml logs -f'
```

### Restart Services:
```bash
ssh -i your-key.pem ec2-user@your-ip 'cd /opt/balapur-ganesh && sudo docker-compose restart'
```

### Update Application:
```bash
ssh -i your-key.pem ec2-user@your-ip 'cd /opt/balapur-ganesh && git pull && sudo docker-compose up -d --build'
```

## 🔒 Security Best Practices

### Production Deployment:
1. **Change Default Password**: Update admin credentials immediately
2. **SSL Certificate**: Configure HTTPS for production use
3. **Firewall Rules**: Restrict access to necessary ports only
4. **Regular Updates**: Keep system and dependencies updated
5. **Backup Strategy**: Regular database and application backups

### Data Protection:
- Environment variables for sensitive data
- Encrypted database storage
- Secure password hashing
- JWT token expiration

## 📊 Monitoring and Maintenance

### Health Checks:
- Application health endpoint: `/health`
- Database connectivity monitoring
- SMS service status tracking

### Backup Procedures:
```bash
# Database backup (for Docker setup)
docker exec balapur-postgres pg_dump -U postgres balapur_ganesh > backup.sql

# Application backup
tar -czf app-backup.tar.gz /opt/balapur-ganesh
```

### Log Monitoring:
- Application logs via Docker Compose
- System logs via CloudWatch (AWS)
- SMS delivery logs via Twilio console

## 🛠️ Development

### Local Development Setup:
```bash
# Backend development
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py

# Frontend development
cd frontend
npm install
npm start
```

### API Documentation:
- **Base URL**: `/api`
- **Authentication**: JWT Bearer token
- **Endpoints**:
  - `POST /api/auth/login` - Admin login
  - `GET /api/donations` - List donations
  - `POST /api/donations` - Create donation
  - `PUT /api/donations/<id>` - Update donation
  - `DELETE /api/donations/<id>` - Delete donation
  - `GET /api/donations/stats` - Get statistics

## 🐛 Troubleshooting

### Common Issues:

#### Application Not Accessible:
```bash
# Check security groups (AWS)
# Verify Docker containers are running
sudo docker ps

# Check application logs
sudo docker-compose logs
```

#### Database Connection Issues:
```bash
# Verify PostgreSQL container
sudo docker exec -it balapur-postgres psql -U postgres -d balapur_ganesh

# Check environment variables
cat /opt/balapur-ganesh/.env
```

#### SMS Not Working:
```bash
# Verify Twilio credentials
# Check backend logs for SMS errors
sudo docker-compose logs backend | grep -i twilio
```

## 📞 Support

### Documentation:
- [AWS Deployment Guide](aws-deployment-guide.md)
- [Twilio Setup Guide](TWILIO_SETUP.md)
- [Troubleshooting Guide](TWILIO_TROUBLESHOOTING.md)

### Getting Help:
1. Check the troubleshooting section
2. Review application logs
3. Verify configuration settings
4. Check AWS service status (for cloud deployment)

## 🙏 Acknowledgments

This sacred donation management system is built with devotion for the Balapur Ganesh Utsav Samithi community. May Lord Ganesha bless all devotees and their generous contributions.

## 📄 License

This project is created for the Balapur Ganesh Utsav Samithi community. Please respect the sacred nature of this application and use it responsibly.

---

**🕉️ Ganpati Bappa Morya! 🕉️**

*"Vakratunda Mahakaya Suryakoti Samaprabha*  
*Nirvighnam Kuru Me Deva Sarva-Karyeshu Sarvada"*

---

### Quick Start Commands:

```bash
# Simple AWS Deployment (Recommended)
./deploy-simple-aws.sh

# Local Development
docker-compose up -d --build

# Check Status
sudo docker ps
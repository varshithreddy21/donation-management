from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import bcrypt

# Create db instance
db = SQLAlchemy()

class Admin(db.Model):
    __tablename__ = 'admins'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(128), nullable=False)
    full_name = db.Column(db.String(100), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def set_password(self, password):
        """Hash and set password"""
        self.password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    def check_password(self, password):
        """Check if provided password matches hash"""
        return bcrypt.checkpw(password.encode('utf-8'), self.password_hash.encode('utf-8'))
    
    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'full_name': self.full_name,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class Donation(db.Model):
    __tablename__ = 'donations'
    
    id = db.Column(db.Integer, primary_key=True)
    donor_name = db.Column(db.String(100), nullable=False)
    phone_number = db.Column(db.String(20), nullable=False)
    email = db.Column(db.String(120), nullable=True)
    donation_amount = db.Column(db.Numeric(10, 2), nullable=False)
    payment_method = db.Column(db.String(50), nullable=False)
    donation_date = db.Column(db.DateTime, default=datetime.utcnow)
    notes = db.Column(db.Text, nullable=True)
    
    # SMS tracking
    sms_sent = db.Column(db.Boolean, default=False)
    sms_sent_at = db.Column(db.DateTime, nullable=True)
    sms_error = db.Column(db.Text, nullable=True)
    
    # Audit trail
    created_by = db.Column(db.Integer, db.ForeignKey('admins.id'), nullable=False)
    updated_by = db.Column(db.Integer, db.ForeignKey('admins.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    creator = db.relationship('Admin', foreign_keys=[created_by], backref='created_donations')
    updater = db.relationship('Admin', foreign_keys=[updated_by], backref='updated_donations')
    
    def to_dict(self):
        return {
            'id': self.id,
            'donor_name': self.donor_name,
            'phone_number': self.phone_number,
            'email': self.email,
            'donation_amount': float(self.donation_amount),
            'payment_method': self.payment_method,
            'donation_date': self.donation_date.isoformat() if self.donation_date else None,
            'notes': self.notes,
            'sms_sent': self.sms_sent,
            'sms_sent_at': self.sms_sent_at.isoformat() if self.sms_sent_at else None,
            'sms_error': self.sms_error,
            'created_by': self.created_by,
            'updated_by': self.updated_by,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'creator_name': self.creator.full_name if self.creator else None,
            'updater_name': self.updater.full_name if self.updater else None
        }
    
    def __repr__(self):
        return f'<Donation {self.donor_name}: ₹{self.donation_amount}>'
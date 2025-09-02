from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Donation, Admin
from services.sms_service import send_sms
from datetime import datetime, timedelta
from sqlalchemy import func, desc

donations_bp = Blueprint('donations', __name__, url_prefix='/api/donations')

@donations_bp.route('', methods=['GET'])
@donations_bp.route('/', methods=['GET'])
@jwt_required()
def get_donations():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        search = request.args.get('search', '', type=str)
        
        # Build query
        query = Donation.query
        
        # Apply search filter
        if search:
            search_filter = f"%{search}%"
            query = query.filter(
                db.or_(
                    Donation.donor_name.ilike(search_filter),
                    Donation.phone_number.ilike(search_filter),
                    Donation.email.ilike(search_filter)
                )
            )
        
        # Order by creation date (newest first)
        query = query.order_by(desc(Donation.created_at))
        
        # Paginate
        donations = query.paginate(
            page=page, 
            per_page=per_page, 
            error_out=False
        )
        
        return jsonify({
            'donations': [donation.to_dict() for donation in donations.items],
            'pagination': {
                'page': page,
                'pages': donations.pages,
                'per_page': per_page,
                'total': donations.total,
                'has_next': donations.has_next,
                'has_prev': donations.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@donations_bp.route('', methods=['POST'])
@donations_bp.route('/', methods=['POST'])
@jwt_required()
def create_donation():
    try:
        admin_id = int(get_jwt_identity())
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['donor_name', 'phone_number', 'donation_amount', 'payment_method']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'{field} is required'}), 400
        
        # Format phone number
        phone_number = data.get('phone_number')
        if not phone_number.startswith('+'):
            if phone_number.startswith('91'):
                phone_number = '+' + phone_number
            elif phone_number.startswith('0'):
                phone_number = '+91' + phone_number[1:]
            else:
                phone_number = '+91' + phone_number
        
        # Create donation
        donation = Donation(
            donor_name=data.get('donor_name'),
            phone_number=phone_number,
            email=data.get('email'),
            donation_amount=float(data.get('donation_amount')),
            payment_method=data.get('payment_method'),
            donation_date=datetime.utcnow(),
            notes=data.get('notes'),
            created_by=admin_id,
            updated_by=admin_id
        )
        
        db.session.add(donation)
        db.session.commit()
        
        # Send SMS notification
        try:
            sms_result = send_sms(
                to_number=phone_number,
                donor_name=data.get('donor_name'),
                amount=float(data.get('donation_amount'))
            )
            
            if sms_result['success']:
                donation.sms_sent = True
                donation.sms_sent_at = datetime.utcnow()
            else:
                donation.sms_error = sms_result['error']
            
            db.session.commit()
            
        except Exception as sms_error:
            donation.sms_error = str(sms_error)
            db.session.commit()
        
        return jsonify({
            'message': 'Donation created successfully',
            'donation': donation.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@donations_bp.route('/<int:donation_id>', methods=['GET'])
@jwt_required()
def get_donation(donation_id):
    try:
        donation = Donation.query.get(donation_id)
        
        if not donation:
            return jsonify({'error': 'Donation not found'}), 404
        
        return jsonify({'donation': donation.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@donations_bp.route('/<int:donation_id>', methods=['PUT'])
@jwt_required()
def update_donation(donation_id):
    try:
        admin_id = int(get_jwt_identity())
        donation = Donation.query.get(donation_id)
        
        if not donation:
            return jsonify({'error': 'Donation not found'}), 404
        
        data = request.get_json()
        
        # Update fields
        if 'donor_name' in data:
            donation.donor_name = data['donor_name']
        if 'phone_number' in data:
            phone_number = data['phone_number']
            if not phone_number.startswith('+'):
                if phone_number.startswith('91'):
                    phone_number = '+' + phone_number
                elif phone_number.startswith('0'):
                    phone_number = '+91' + phone_number[1:]
                else:
                    phone_number = '+91' + phone_number
            donation.phone_number = phone_number
        if 'email' in data:
            donation.email = data['email']
        if 'donation_amount' in data:
            donation.donation_amount = float(data['donation_amount'])
        if 'payment_method' in data:
            donation.payment_method = data['payment_method']
        if 'notes' in data:
            donation.notes = data['notes']
        
        # Update audit fields
        donation.updated_by = admin_id
        donation.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'message': 'Donation updated successfully',
            'donation': donation.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@donations_bp.route('/<int:donation_id>', methods=['DELETE'])
@jwt_required()
def delete_donation(donation_id):
    try:
        donation = Donation.query.get(donation_id)
        
        if not donation:
            return jsonify({'error': 'Donation not found'}), 404
        
        db.session.delete(donation)
        db.session.commit()
        
        return jsonify({'message': 'Donation deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@donations_bp.route('/<int:donation_id>/resend-sms', methods=['POST'])
@jwt_required()
def resend_sms(donation_id):
    try:
        donation = Donation.query.get(donation_id)
        
        if not donation:
            return jsonify({'error': 'Donation not found'}), 404
        
        # Send SMS notification
        sms_result = send_sms(
            to_number=donation.phone_number,
            donor_name=donation.donor_name,
            amount=float(donation.donation_amount)
        )
        
        if sms_result['success']:
            donation.sms_sent = True
            donation.sms_sent_at = datetime.utcnow()
            donation.sms_error = None
            db.session.commit()
            
            return jsonify({'message': 'SMS sent successfully'}), 200
        else:
            donation.sms_error = sms_result['error']
            db.session.commit()
            
            return jsonify({'error': f'Failed to send SMS: {sms_result["error"]}'}), 500
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@donations_bp.route('/check-devotee/<phone_number>', methods=['GET'])
@jwt_required()
def check_existing_devotee(phone_number):
    """Check if a devotee with this phone number already exists"""
    try:
        # Format phone number to ensure consistency
        if not phone_number.startswith('+'):
            if phone_number.startswith('91'):
                phone_number = '+' + phone_number
            elif phone_number.startswith('0'):
                phone_number = '+91' + phone_number[1:]
            else:
                phone_number = '+91' + phone_number
        
        # Find existing donations for this phone number
        existing_donations = Donation.query.filter_by(phone_number=phone_number).order_by(desc(Donation.created_at)).all()
        
        if existing_donations:
            # Get the most recent donation for devotee info
            latest_donation = existing_donations[0]
            
            # Calculate total contributions
            total_amount = sum(float(d.donation_amount) for d in existing_donations)
            
            return jsonify({
                'exists': True,
                'devotee_info': {
                    'name': latest_donation.donor_name,
                    'phone_number': latest_donation.phone_number,
                    'email': latest_donation.email,
                    'total_donations': len(existing_donations),
                    'total_amount': total_amount,
                    'last_donation_date': latest_donation.donation_date.isoformat(),
                    'last_donation_amount': float(latest_donation.donation_amount)
                },
                'recent_donations': [d.to_dict() for d in existing_donations[:3]]  # Last 3 donations
            }), 200
        else:
            return jsonify({
                'exists': False,
                'devotee_info': None,
                'recent_donations': []
            }), 200
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@donations_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_stats():
    try:
        # Total donations count
        total_donations = Donation.query.count()
        
        # Total amount
        total_amount = db.session.query(func.sum(Donation.donation_amount)).scalar() or 0
        
        # Recent donations (last 7 days)
        seven_days_ago = datetime.utcnow() - timedelta(days=7)
        recent_donations = Donation.query.filter(Donation.created_at >= seven_days_ago).count()
        
        # SMS stats
        sms_sent = Donation.query.filter(Donation.sms_sent == True).count()
        sms_pending = Donation.query.filter(Donation.sms_sent == False).count()
        
        return jsonify({
            'total_donations': total_donations,
            'total_amount': float(total_amount),
            'recent_donations': recent_donations,
            'sms_sent': sms_sent,
            'sms_pending': sms_pending
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
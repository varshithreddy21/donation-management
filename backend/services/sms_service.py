import os
from twilio.rest import Client
from twilio.base.exceptions import TwilioException

def send_sms(to_number, donor_name, amount):
    """
    Send SMS notification to donor
    
    Args:
        to_number (str): Phone number to send SMS to
        donor_name (str): Name of the donor
        amount (float): Donation amount
    
    Returns:
        dict: Result with success status and message/error
    """
    try:
        # Get Twilio credentials from environment
        account_sid = os.getenv('TWILIO_ACCOUNT_SID')
        auth_token = os.getenv('TWILIO_AUTH_TOKEN')
        from_number = os.getenv('TWILIO_FROM_NUMBER', '+17753693586')
        
        if not account_sid or not auth_token:
            return {
                'success': False,
                'error': 'Twilio credentials not configured'
            }
        
        # Initialize Twilio client
        client = Client(account_sid, auth_token)
        
        # Create optimized message for trial account (under 160 characters)
        message_body = f"🕉️ Namaste {donor_name}! Thank you for your sacred offering of ₹{amount:,.0f} to Balapur Ganesh Utsav. May Lord Ganesha bless you! 🙏"
        
        # Ensure message is under 160 characters for trial account
        if len(message_body) > 160:
            message_body = f"🕉️ Thank you {donor_name} for your ₹{amount:,.0f} donation to Balapur Ganesh Utsav. Ganpati Bappa Morya! 🙏"
        
        # Send SMS
        message = client.messages.create(
            body=message_body,
            from_=from_number,
            to=to_number
        )
        
        return {
            'success': True,
            'message_sid': message.sid,
            'message': 'SMS sent successfully'
        }
        
    except TwilioException as e:
        return {
            'success': False,
            'error': f'Twilio error: {str(e)}'
        }
    except Exception as e:
        return {
            'success': False,
            'error': f'Unexpected error: {str(e)}'
        }

def get_sms_status(message_sid):
    """
    Get SMS delivery status
    
    Args:
        message_sid (str): Twilio message SID
    
    Returns:
        dict: Message status information
    """
    try:
        account_sid = os.getenv('TWILIO_ACCOUNT_SID')
        auth_token = os.getenv('TWILIO_AUTH_TOKEN')
        
        if not account_sid or not auth_token:
            return {
                'success': False,
                'error': 'Twilio credentials not configured'
            }
        
        client = Client(account_sid, auth_token)
        message = client.messages(message_sid).fetch()
        
        return {
            'success': True,
            'status': message.status,
            'error_code': message.error_code,
            'error_message': message.error_message,
            'date_sent': message.date_sent,
            'date_updated': message.date_updated
        }
        
    except TwilioException as e:
        return {
            'success': False,
            'error': f'Twilio error: {str(e)}'
        }
    except Exception as e:
        return {
            'success': False,
            'error': f'Unexpected error: {str(e)}'
        }
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

# Import models and routes
from models import db, Admin
from routes.auth import auth_bp
from routes.donations import donations_bp

def create_app():
    app = Flask(__name__)
    
    # Configuration
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'your-secret-key-change-in-production')
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///donations.db')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'jwt-secret-string-change-in-production')
    
    # JWT Configuration - Set token to expire after 24 hours instead of default 15 minutes
    from datetime import timedelta
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)
    
    # Initialize extensions
    db.init_app(app)
    CORS(app)
    jwt = JWTManager(app)
    
    # Register blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(donations_bp)
    
    # Create tables and default admin user
    with app.app_context():
        db.create_all()
        
        # Create default admin user if it doesn't exist
        if not Admin.query.filter_by(email='admin@balapurganesh.org').first():
            import bcrypt
            password_hash = bcrypt.hashpw('admin123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
            default_admin = Admin(
                email='admin@balapurganesh.org',
                password_hash=password_hash,
                full_name='Default Admin'
            )
            db.session.add(default_admin)
            db.session.commit()
            print("✅ Default admin user created: admin@balapurganesh.org / admin123")
    
    @app.route('/')
    def health_check():
        return {'status': 'healthy', 'message': 'Balapur Ganesh Donation API is running'}
    
    @app.route('/routes')
    def list_routes():
        """Debug endpoint to list all registered routes"""
        routes = []
        for rule in app.url_map.iter_rules():
            routes.append({
                'endpoint': rule.endpoint,
                'methods': list(rule.methods),
                'rule': str(rule)
            })
        return {'routes': routes}
    
    return app

if __name__ == '__main__':
    app = create_app()
    print("🚀 Starting Balapur Ganesh Donation Management Backend...")
    print("📧 Default Admin: admin@balapurganesh.org")
    print("🔑 Default Password: admin123")
    print("🌐 Server running on: http://localhost:5000")
    print("🔗 Frontend should proxy /api requests to this backend")
    app.run(debug=True, host='0.0.0.0', port=5000)
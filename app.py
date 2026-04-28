from flask import Flask, render_template, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime
import json
import sqlite3

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Database configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'your-secret-key-here'

# Initialize database
db = SQLAlchemy(app)

# ========== DATABASE MODELS ==========

class Enquiry(db.Model):
    """Model for contact form enquiries"""
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), nullable=False)
    course_interest = db.Column(db.String(200))
    message = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'course_interest': self.course_interest,
            'message': self.message,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S')
        }

class Subscriber(db.Model):
    """Model for newsletter subscribers"""
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(100), unique=True, nullable=False)
    subscribed_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'subscribed_at': self.subscribed_at.strftime('%Y-%m-%d %H:%M:%S')
        }

class CourseEnrollment(db.Model):
    """Model for course enrollments"""
    id = db.Column(db.Integer, primary_key=True)
    student_name = db.Column(db.String(100), nullable=False)
    student_email = db.Column(db.String(100), nullable=False)
    course_name = db.Column(db.String(100), nullable=False)
    enrollment_date = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(50), default='pending')
    
    def to_dict(self):
        return {
            'id': self.id,
            'student_name': self.student_name,
            'student_email': self.student_email,
            'course_name': self.course_name,
            'enrollment_date': self.enrollment_date.strftime('%Y-%m-%d %H:%M:%S'),
            'status': self.status
        }

# Create database tables
with app.app_context():
    db.create_all()
    print("✅ Database created successfully!")

# ========== API ROUTES ==========

@app.route('/')
def home():
    """Serve the main page"""
    return render_template('index.html')

@app.route('/api/enquiry', methods=['POST'])
def submit_enquiry():
    """Handle contact form submission"""
    try:
        data = request.json
        
        # Validate required fields
        if not data.get('name') or not data.get('email'):
            return jsonify({'success': False, 'message': 'Name and email are required!'}), 400
        
        # Create new enquiry
        enquiry = Enquiry(
            name=data['name'],
            email=data['email'],
            course_interest=data.get('course_interest', ''),
            message=data.get('message', '')
        )
        
        db.session.add(enquiry)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Thank you {data["name"]}! We will contact you soon.',
            'enquiry_id': enquiry.id
        }), 201
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/subscribe', methods=['POST'])
def subscribe_newsletter():
    """Handle newsletter subscription"""
    try:
        data = request.json
        email = data.get('email')
        
        if not email:
            return jsonify({'success': False, 'message': 'Email is required!'}), 400
        
        # Check if email already exists
        existing = Subscriber.query.filter_by(email=email).first()
        if existing:
            return jsonify({'success': False, 'message': 'Email already subscribed!'}), 400
        
        # Create new subscriber
        subscriber = Subscriber(email=email)
        db.session.add(subscriber)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Successfully subscribed to newsletter! 🎉'
        }), 201
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/enroll', methods=['POST'])
def enroll_course():
    """Handle course enrollment"""
    try:
        data = request.json
        
        if not data.get('student_name') or not data.get('student_email') or not data.get('course_name'):
            return jsonify({'success': False, 'message': 'All fields are required!'}), 400
        
        # Create new enrollment
        enrollment = CourseEnrollment(
            student_name=data['student_name'],
            student_email=data['student_email'],
            course_name=data['course_name']
        )
        
        db.session.add(enrollment)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Enrollment request sent for {data["course_name"]}! Our team will contact you.',
            'enrollment_id': enrollment.id
        }), 201
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/enquiries', methods=['GET'])
def get_all_enquiries():
    """Get all enquiries (Admin endpoint)"""
    enquiries = Enquiry.query.order_by(Enquiry.created_at.desc()).all()
    return jsonify({'enquiries': [e.to_dict() for e in enquiries]})

@app.route('/api/subscribers', methods=['GET'])
def get_all_subscribers():
    """Get all subscribers (Admin endpoint)"""
    subscribers = Subscriber.query.all()
    return jsonify({'subscribers': [s.to_dict() for s in subscribers]})

@app.route('/api/enrollments', methods=['GET'])
def get_all_enrollments():
    """Get all enrollments (Admin endpoint)"""
    enrollments = CourseEnrollment.query.all()
    return jsonify({'enrollments': [e.to_dict() for e in enrollments]})
@app.route("/users")
def get_users():
    conn = sqlite3.connect('database.db')
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users")
    data = cursor.fetchall()
    conn.close()
    return str(data)
@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get dashboard statistics"""
    stats = {
        'total_enquiries': Enquiry.query.count(),
        'total_subscribers': Subscriber.query.count(),
        'total_enrollments': CourseEnrollment.query.count(),
        'pending_enrollments': CourseEnrollment.query.filter_by(status='pending').count()
    }
    return jsonify(stats)

if __name__ == '__main__':
    print("🚀 Starting NeoRobotics Server...")
    print("📱 Access at: http://localhost:5000")
    print("📊 Admin API endpoints available at /api/")
    app.run(debug=True, host='0.0.0.0', port=5000)
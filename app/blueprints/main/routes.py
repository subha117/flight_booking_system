from flask import Blueprint, render_template, request, redirect, url_for, flash, jsonify
from flask_login import login_required, current_user
from app.models import Flight, Airport, Booking
from app import db
import pytz
from datetime import datetime, timedelta

bp = Blueprint('main', __name__)

@bp.route('/')
def index():
    """Home page with flight search"""
    return render_template('pages/home.html')

@bp.route('/results')
def results():
    """Flight search results page"""
    return render_template('pages/results.html')

@bp.route('/flight/<int:flight_id>')
def flight_detail(flight_id):
    """Flight details page"""
    flight = Flight.query.get_or_404(flight_id)
    return render_template('pages/flight_detail.html', flight=flight)

@bp.route('/seats/<int:flight_id>')
@login_required
def seat_selection(flight_id):
    """Seat selection page"""
    flight = Flight.query.get_or_404(flight_id)
    return render_template('pages/seats.html', flight=flight)

@bp.route('/passengers')
@login_required
def passengers():
    """Passenger details form"""
    return render_template('pages/passengers.html')

@bp.route('/payment')
@login_required
def payment():
    """Payment page"""
    return render_template('pages/payment.html')

@bp.route('/confirmation/<pnr>')
@login_required
def confirmation(pnr):
    """Booking confirmation page"""
    booking = Booking.query.filter_by(pnr=pnr).first_or_404()
    if booking.user_id != current_user.id:
        flash('You are not authorized to view this booking.', 'error')
        return redirect(url_for('main.dashboard'))
    return render_template('pages/confirmation.html', booking=booking)

@bp.route('/dashboard')
@login_required
def dashboard():
    """User dashboard"""
    bookings = Booking.query.filter_by(user_id=current_user.id).order_by(Booking.created_at.desc()).all()
    return render_template('pages/dashboard.html', bookings=bookings)

@bp.route('/upcoming')
@login_required
def upcoming_flights():
    """Upcoming flights page"""
    return render_template('pages/upcoming_flights.html')

@bp.route('/profile', methods=['GET', 'POST'])
@login_required
def profile():
    """User profile page"""
    if request.method == 'POST':
        current_user.name = request.form.get('name')
        current_user.email = request.form.get('email')
        current_user.phone = request.form.get('phone')
        
        db.session.commit()
        flash('Profile updated successfully!', 'success')
        return redirect(url_for('main.profile'))
    
    return render_template('pages/profile.html')


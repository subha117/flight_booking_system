from flask import Blueprint, render_template, request, redirect, url_for, flash, jsonify
from flask_login import login_required, current_user
from app.models import User, Airport, Flight, Booking, Seat
from app import db
from datetime import datetime, timedelta

bp = Blueprint('admin', __name__)

def admin_required(f):
    """Decorator to require admin access"""
    from functools import wraps
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated or not current_user.is_admin():
            flash('Admin access required.', 'error')
            return redirect(url_for('main.index'))
        return f(*args, **kwargs)
    return decorated_function

@bp.route('/')
@login_required
@admin_required
def admin_dashboard():
    """Admin dashboard"""
    stats = {
        'total_flights': Flight.query.count(),
        'total_bookings': Booking.query.count(),
        'total_users': User.query.count(),
        'total_airports': Airport.query.count()
    }
    return render_template('admin/dashboard.html', stats=stats)

@bp.route('/flights')
@login_required
@admin_required
def admin_flights():
    """Admin flights management"""
    flights = Flight.query.order_by(Flight.depart_dt.desc()).limit(50).all()
    return render_template('admin/flights.html', flights=flights)

@bp.route('/flights/new', methods=['GET', 'POST'])
@login_required
@admin_required
def new_flight():
    """Create new flight"""
    if request.method == 'POST':
        flight_number = request.form.get('flight_number')
        airline = request.form.get('airline')
        origin_id = request.form.get('origin_id')
        destination_id = request.form.get('destination_id')
        depart_dt = request.form.get('depart_dt')
        arrive_dt = request.form.get('arrive_dt')
        duration_min = request.form.get('duration_min')
        aircraft = request.form.get('aircraft')
        base_price = request.form.get('base_price')
        seats_total = request.form.get('seats_total')
        
        flight = Flight(
            flight_number=flight_number,
            airline=airline,
            origin_id=origin_id,
            destination_id=destination_id,
            depart_dt=datetime.fromisoformat(depart_dt),
            arrive_dt=datetime.fromisoformat(arrive_dt),
            duration_min=int(duration_min),
            aircraft=aircraft,
            base_price=float(base_price),
            seats_total=int(seats_total),
            seats_available=int(seats_total)
        )
        
        db.session.add(flight)
        db.session.flush()  # Get flight ID
        
        # Create seats
        create_seats_for_flight(flight.id, int(seats_total))
        
        db.session.commit()
        flash('Flight created successfully!', 'success')
        return redirect(url_for('admin.admin_flights'))
    
    airports = Airport.query.all()
    return render_template('admin/flight_form.html', airports=airports)

@bp.route('/airports')
@login_required
@admin_required
def admin_airports():
    """Admin airports management"""
    airports = Airport.query.all()
    return render_template('admin/airports.html', airports=airports)

@bp.route('/airports/new', methods=['GET', 'POST'])
@login_required
@admin_required
def new_airport():
    """Create new airport"""
    if request.method == 'POST':
        code = request.form.get('code')
        name = request.form.get('name')
        city = request.form.get('city')
        country = request.form.get('country')
        latitude = request.form.get('latitude')
        longitude = request.form.get('longitude')
        timezone = request.form.get('timezone')
        
        airport = Airport(
            code=code.upper(),
            name=name,
            city=city,
            country=country,
            latitude=float(latitude) if latitude else None,
            longitude=float(longitude) if longitude else None,
            timezone=timezone
        )
        
        db.session.add(airport)
        db.session.commit()
        flash('Airport created successfully!', 'success')
        return redirect(url_for('admin.admin_airports'))
    
    return render_template('admin/airport_form.html')

@bp.route('/bookings')
@login_required
@admin_required
def admin_bookings():
    """Admin bookings management"""
    bookings = Booking.query.order_by(Booking.created_at.desc()).limit(50).all()
    return render_template('admin/bookings.html', bookings=bookings)

def create_seats_for_flight(flight_id, total_seats):
    """Create seats for a flight"""
    rows = total_seats // 6  # Assuming 6 seats per row
    seat_letters = ['A', 'B', 'C', 'D', 'E', 'F']
    
    for row in range(1, rows + 1):
        for letter in seat_letters:
            seat_number = f"{row}{letter}"
            cabin_class = 'BUSINESS' if row <= 3 else 'ECONOMY'
            price_modifier = 50 if row <= 3 else 0
            
            seat = Seat(
                flight_id=flight_id,
                seat_number=seat_number,
                cabin_class=cabin_class,
                is_window=letter in ['A', 'F'],
                is_aisle=letter in ['C', 'D'],
                price_modifier=price_modifier,
                is_available=True
            )
            db.session.add(seat)

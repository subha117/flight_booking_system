from flask import Blueprint, request, jsonify, current_app
from flask_login import login_required, current_user
from app.models import User, Airport, Flight, Booking, BookingFlight, Passenger, Payment, Seat
from app import db
from datetime import datetime, timedelta
import pytz
import secrets
from app.services.flight_api import flight_api_service

bp = Blueprint('api', __name__)

@bp.route('/auth/login', methods=['POST'])
def api_login():
    """API login endpoint"""
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    user = User.query.filter_by(email=email).first()
    
    if user and user.check_password(password):
        return jsonify({
            'success': True,
            'user': {
                'id': user.id,
                'name': user.name,
                'email': user.email
            }
        })
    else:
        return jsonify({'success': False, 'message': 'Invalid credentials'}), 401

@bp.route('/auth/signup', methods=['POST'])
def api_signup():
    """API signup endpoint"""
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    phone = data.get('phone')
    
    if User.query.filter_by(email=email).first():
        return jsonify({'success': False, 'message': 'Email already registered'}), 400
    
    user = User(name=name, email=email, phone=phone)
    user.set_password(password)
    
    db.session.add(user)
    db.session.commit()
    
    return jsonify({'success': True, 'message': 'Registration successful'})

@bp.route('/airports')
def airports():
    """Get airports with search query"""
    query = request.args.get('query', '').strip()
    
    if query:
        airports = Airport.query.filter(
            Airport.code.ilike(f'%{query}%') |
            Airport.name.ilike(f'%{query}%') |
            Airport.city.ilike(f'%{query}%')
        ).limit(10).all()
    else:
        airports = Airport.query.limit(20).all()
    
    return jsonify([airport.to_dict() for airport in airports])

@bp.route('/flights/search')
def search_flights():
    """Search flights from database"""
    origin = request.args.get('origin')
    destination = request.args.get('destination')
    depart_date = request.args.get('date')
    passengers = int(request.args.get('pax', 1))
    cabin_class = request.args.get('class', 'ECONOMY')
    oneway = request.args.get('oneway', 'false').lower() == 'true'
    
    if not all([origin, destination, depart_date]):
        return jsonify({'error': 'Missing required parameters'}), 400
    
    try:
        depart_dt = datetime.fromisoformat(depart_date)
        depart_start = depart_dt.replace(hour=0, minute=0, second=0, microsecond=0)
        depart_end = depart_start + timedelta(days=1)
    except ValueError:
        return jsonify({'error': 'Invalid date format'}), 400
    
    flights = Flight.query.filter(
        Flight.origin_id == origin,
        Flight.destination_id == destination,
        Flight.depart_dt >= depart_start,
        Flight.depart_dt < depart_end,
        Flight.status == 'scheduled',
        Flight.seats_available >= passengers
    ).order_by(Flight.depart_dt).all()
    
    return jsonify([flight.to_dict() for flight in flights])

@bp.route('/flights/live-search')
def live_search_flights():
    """Search flights from external flight data API"""
    origin = request.args.get('origin')
    destination = request.args.get('destination')
    depart_date = request.args.get('date')
    return_date = request.args.get('return_date')
    adults = int(request.args.get('adults', 1))
    cabin_class = request.args.get('class', 'economy')
    
    if not all([origin, destination, depart_date]):
        return jsonify({'error': 'Missing required parameters'}), 400
    
    # Call the flight API service
    result = flight_api_service.search_flights(
        origin=origin,
        destination=destination,
        date=depart_date,
        return_date=return_date,
        adults=adults,
        cabin_class=cabin_class
    )
    
    return jsonify(result)

@bp.route('/flights/status/<flight_number>')
def flight_status(flight_number):
    """Get real-time flight status"""
    date = request.args.get('date')
    
    if not flight_number:
        return jsonify({'error': 'Flight number is required'}), 400
    
    # Call the flight API service
    result = flight_api_service.get_flight_status(
        flight_number=flight_number,
        date=date
    )
    
    return jsonify(result)

@bp.route('/flights/<int:flight_id>')
def get_flight(flight_id):
    """Get flight details"""
    flight = Flight.query.get_or_404(flight_id)
    return jsonify(flight.to_dict())

@bp.route('/flights/<int:flight_id>/seats')
def get_flight_seats(flight_id):
    """Get seats for a flight"""
    flight = Flight.query.get_or_404(flight_id)
    seats = flight.seats.all()
    return jsonify([seat.to_dict() for seat in seats])

@bp.route('/bookings', methods=['POST'])
@login_required
def create_booking():
    """Create a new booking"""
    data = request.get_json()
    
    try:
        # Create booking
        booking = Booking(
            user_id=current_user.id,
            pnr=Booking.generate_pnr(),
            trip_type=data.get('trip_type', 'ONE_WAY'),
            total_price=data.get('total_price', 0),
            currency=data.get('currency', 'USD'),
            status='PENDING'
        )
        
        db.session.add(booking)
        db.session.flush()  # Get booking ID
        
        # Add flights
        for flight_data in data.get('flights', []):
            booking_flight = BookingFlight(
                booking_id=booking.id,
                flight_id=flight_data['flight_id'],
                seat_id=flight_data.get('seat_id'),
                fare_class=flight_data.get('fare_class', 'ECONOMY'),
                price=flight_data.get('price', 0)
            )
            db.session.add(booking_flight)
        
        # Add passengers
        for passenger_data in data.get('passengers', []):
            passenger = Passenger(
                booking_id=booking.id,
                first_name=passenger_data['first_name'],
                last_name=passenger_data['last_name'],
                dob=datetime.fromisoformat(passenger_data['dob']).date(),
                gender=passenger_data['gender'],
                passport_no=passenger_data.get('passport_no'),
                nationality=passenger_data.get('nationality')
            )
            db.session.add(passenger)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'booking': booking.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 400

@bp.route('/payments', methods=['POST'])
@login_required
def process_payment():
    """Process payment (mock)"""
    data = request.get_json()
    booking_id = data.get('booking_id')
    
    booking = Booking.query.get_or_404(booking_id)
    if booking.user_id != current_user.id:
        return jsonify({'success': False, 'message': 'Unauthorized'}), 403
    
    # Mock payment processing
    payment = Payment(
        booking_id=booking_id,
        method=data.get('method', 'MOCK'),
        amount=data.get('amount', booking.total_price),
        currency=booking.currency,
        status='SUCCESS',
        txn_ref=secrets.token_urlsafe(16)
    )
    
    # Update booking status
    booking.status = 'CONFIRMED'
    
    db.session.add(payment)
    db.session.commit()
    
    return jsonify({
        'success': True,
        'payment': payment.to_dict(),
        'booking': booking.to_dict()
    })

@bp.route('/bookings/<pnr>')
@login_required
def get_booking(pnr):
    """Get booking by PNR"""
    booking = Booking.query.filter_by(pnr=pnr).first_or_404()
    if booking.user_id != current_user.id:
        return jsonify({'success': False, 'message': 'Unauthorized'}), 403
    
    return jsonify(booking.to_dict())

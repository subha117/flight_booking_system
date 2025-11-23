import secrets
import string
from datetime import datetime
from app import db

class Booking(db.Model):
    __tablename__ = 'bookings'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    pnr = db.Column(db.String(8), unique=True, nullable=False, index=True)
    trip_type = db.Column(db.String(20), nullable=False)  # ONE_WAY, ROUND_TRIP
    total_price = db.Column(db.Float, nullable=False)
    currency = db.Column(db.String(3), default='INR')
    status = db.Column(db.String(20), default='PENDING')  # PENDING, CONFIRMED, CANCELED
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    booking_flights = db.relationship('BookingFlight', backref='booking', lazy='dynamic', cascade='all, delete-orphan')
    passengers = db.relationship('Passenger', backref='booking', lazy='dynamic', cascade='all, delete-orphan')
    payments = db.relationship('Payment', backref='booking', lazy='dynamic', cascade='all, delete-orphan')
    
    @staticmethod
    def generate_pnr():
        """Generate a unique 6-character alphanumeric PNR"""
        while True:
            pnr = ''.join(secrets.choice(string.ascii_uppercase + string.digits) for _ in range(6))
            if not Booking.query.filter_by(pnr=pnr).first():
                return pnr
    
    def __repr__(self):
        return f'<Booking {self.pnr}: {self.user.email}>'
    
    def to_dict(self):
        return {
            'id': self.id,
            'pnr': self.pnr,
            'trip_type': self.trip_type,
            'total_price': self.total_price,
            'currency': self.currency,
            'status': self.status,
            'created_at': self.created_at.isoformat(),
            'flights': [bf.to_dict() for bf in self.booking_flights],
            'passengers': [p.to_dict() for p in self.passengers]
        }

class BookingFlight(db.Model):
    __tablename__ = 'booking_flights'
    
    id = db.Column(db.Integer, primary_key=True)
    booking_id = db.Column(db.Integer, db.ForeignKey('bookings.id'), nullable=False)
    flight_id = db.Column(db.Integer, db.ForeignKey('flights.id'), nullable=False)
    seat_id = db.Column(db.Integer, db.ForeignKey('seats.id'), nullable=True)
    fare_class = db.Column(db.String(20), nullable=False)  # ECONOMY, PREMIUM, BUSINESS
    price = db.Column(db.Float, nullable=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'flight': self.flight.to_dict(),
            'seat': self.seat.to_dict() if self.seat else None,
            'fare_class': self.fare_class,
            'price': self.price
        }

class Passenger(db.Model):
    __tablename__ = 'passengers'
    
    id = db.Column(db.Integer, primary_key=True)
    booking_id = db.Column(db.Integer, db.ForeignKey('bookings.id'), nullable=False)
    first_name = db.Column(db.String(50), nullable=False)
    last_name = db.Column(db.String(50), nullable=False)
    dob = db.Column(db.Date, nullable=False)
    gender = db.Column(db.String(10), nullable=False)  # M, F, Other
    passport_no = db.Column(db.String(20))
    nationality = db.Column(db.String(50))
    
    def to_dict(self):
        return {
            'id': self.id,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'dob': self.dob.isoformat(),
            'gender': self.gender,
            'passport_no': self.passport_no,
            'nationality': self.nationality
        }

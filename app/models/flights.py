from datetime import datetime
from app import db

class Flight(db.Model):
    __tablename__ = 'flights'
    
    id = db.Column(db.Integer, primary_key=True)
    flight_number = db.Column(db.String(10), nullable=False)
    airline = db.Column(db.String(100), nullable=False)
    origin_id = db.Column(db.Integer, db.ForeignKey('airports.id'), nullable=False, index=True)
    destination_id = db.Column(db.Integer, db.ForeignKey('airports.id'), nullable=False, index=True)
    depart_dt = db.Column(db.DateTime, nullable=False, index=True)
    arrive_dt = db.Column(db.DateTime, nullable=False)
    duration_min = db.Column(db.Integer, nullable=False)
    aircraft = db.Column(db.String(50))
    base_price = db.Column(db.Float, nullable=False)
    currency = db.Column(db.String(3), default='USD')
    status = db.Column(db.String(20), default='scheduled')  # scheduled, canceled
    seats_total = db.Column(db.Integer, nullable=False)
    seats_available = db.Column(db.Integer, nullable=False)
    days_of_week = db.Column(db.Integer, default=127)  # bitmask for days (1=Sunday, 2=Monday, etc.)
    
    # Relationships
    seats = db.relationship('Seat', backref='flight', lazy='dynamic')
    booking_flights = db.relationship('BookingFlight', backref='flight', lazy='dynamic')
    
    def __repr__(self):
        return f'<Flight {self.flight_number}: {self.origin_airport.code} -> {self.destination_airport.code}>'
    
    def to_dict(self):
        return {
            'id': self.id,
            'flight_number': self.flight_number,
            'airline': self.airline,
            'origin': self.origin_airport.to_dict(),
            'destination': self.destination_airport.to_dict(),
            'depart_dt': self.depart_dt.isoformat(),
            'arrive_dt': self.arrive_dt.isoformat(),
            'duration_min': self.duration_min,
            'aircraft': self.aircraft,
            'base_price': self.base_price,
            'currency': self.currency,
            'status': self.status,
            'seats_total': self.seats_total,
            'seats_available': self.seats_available
        }
    
    def get_available_seats_by_class(self, cabin_class):
        return self.seats.filter_by(cabin_class=cabin_class, is_available=True).all()
    
    def update_seat_availability(self):
        self.seats_available = self.seats.filter_by(is_available=True).count()
        db.session.commit()

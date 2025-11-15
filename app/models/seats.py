from app import db

class Seat(db.Model):
    __tablename__ = 'seats'
    
    id = db.Column(db.Integer, primary_key=True)
    flight_id = db.Column(db.Integer, db.ForeignKey('flights.id'), nullable=False)
    seat_number = db.Column(db.String(10), nullable=False)  # e.g., "12A", "1C"
    cabin_class = db.Column(db.String(20), nullable=False)  # ECONOMY, PREMIUM, BUSINESS
    is_window = db.Column(db.Boolean, default=False)
    is_aisle = db.Column(db.Boolean, default=False)
    is_exit_row = db.Column(db.Boolean, default=False)
    price_modifier = db.Column(db.Float, default=0.0)  # Additional cost for premium seats
    is_available = db.Column(db.Boolean, default=True)
    
    # Relationships
    booking_flights = db.relationship('BookingFlight', backref='seat', lazy='dynamic')
    
    def __repr__(self):
        return f'<Seat {self.seat_number} on Flight {self.flight_id}>'
    
    def to_dict(self):
        return {
            'id': self.id,
            'seat_number': self.seat_number,
            'cabin_class': self.cabin_class,
            'is_window': self.is_window,
            'is_aisle': self.is_aisle,
            'is_exit_row': self.is_exit_row,
            'price_modifier': self.price_modifier,
            'is_available': self.is_available
        }
    
    def get_total_price(self, base_price):
        return base_price + self.price_modifier

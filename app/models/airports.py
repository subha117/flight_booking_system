from app import db

class Airport(db.Model):
    __tablename__ = 'airports'
    
    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(3), unique=True, nullable=False, index=True)  # IATA code
    name = db.Column(db.String(200), nullable=False)
    city = db.Column(db.String(100), nullable=False)
    country = db.Column(db.String(100), nullable=False)
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)
    timezone = db.Column(db.String(50), default='UTC')
    
    # Relationships
    origin_flights = db.relationship('Flight', foreign_keys='Flight.origin_id', backref='origin_airport', lazy='dynamic')
    destination_flights = db.relationship('Flight', foreign_keys='Flight.destination_id', backref='destination_airport', lazy='dynamic')
    
    def __repr__(self):
        return f'<Airport {self.code}: {self.name}>'
    
    def to_dict(self):
        return {
            'id': self.id,
            'code': self.code,
            'name': self.name,
            'city': self.city,
            'country': self.country,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'timezone': self.timezone
        }

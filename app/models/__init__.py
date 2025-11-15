# Import all models to ensure they are registered with SQLAlchemy
from app.models.users import User
from app.models.airports import Airport
from app.models.flights import Flight
from app.models.seats import Seat
from app.models.bookings import Booking, BookingFlight, Passenger
from app.models.payments import Payment

__all__ = ['User', 'Airport', 'Flight', 'Seat', 'Booking', 'BookingFlight', 'Passenger', 'Payment']

#!/usr/bin/env python3
"""
Update existing data to Indian context:
- Change currency from USD to INR
- Update prices (multiply by ~83 for current exchange rate)
"""
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app, db
from app.models import Booking, BookingFlight, Flight

def indianize_data():
    app = create_app()
    
    with app.app_context():
        # Update all bookings to INR
        bookings = Booking.query.all()
        for booking in bookings:
            if booking.currency == 'USD':
                booking.currency = 'INR'
                # Convert price (1 USD ≈ 83 INR)
                booking.total_price = round(booking.total_price * 83, 2)
        
        # Update booking flights
        booking_flights = BookingFlight.query.all()
        for bf in booking_flights:
            # Convert flight prices
            bf.price = round(bf.price * 83, 2)
        
        # Update flight prices
        flights = Flight.query.all()
        for flight in flights:
            flight.base_price = round(flight.base_price * 83, 2)
        
        db.session.commit()
        
        print("✓ Updated currency to INR")
        print(f"✓ Updated {len(bookings)} bookings")
        print(f"✓ Updated {len(booking_flights)} booking flights")
        print(f"✓ Updated {len(flights)} flights")
        
        # Show sample prices
        print("\nSample flight prices:")
        for flight in flights[:5]:
            print(f"  {flight.flight_number}: ₹{flight.base_price:,.2f}")

if __name__ == "__main__":
    indianize_data()

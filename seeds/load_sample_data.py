#!/usr/bin/env python3
"""
Seed data script for Flight Booking App
Creates sample airports, flights, seats, and users
"""

import os
import sys
from datetime import datetime, timedelta
import random

# Add the app directory to Python path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import create_app, db
from app.models import User, Airport, Flight, Seat, Booking, BookingFlight, Passenger, Payment

def create_sample_data():
    """Create sample data for the application"""
    
    print("Creating sample data...")
    
    # Create airports - Major Indian Airports
    airports_data = [
        {"code": "DEL", "name": "Indira Gandhi International Airport", "city": "New Delhi", "country": "India", "timezone": "Asia/Kolkata"},
        {"code": "BOM", "name": "Chhatrapati Shivaji Maharaj International Airport", "city": "Mumbai", "country": "India", "timezone": "Asia/Kolkata"},
        {"code": "BLR", "name": "Kempegowda International Airport", "city": "Bengaluru", "country": "India", "timezone": "Asia/Kolkata"},
        {"code": "MAA", "name": "Chennai International Airport", "city": "Chennai", "country": "India", "timezone": "Asia/Kolkata"},
        {"code": "CCU", "name": "Netaji Subhash Chandra Bose International Airport", "city": "Kolkata", "country": "India", "timezone": "Asia/Kolkata"},
        {"code": "HYD", "name": "Rajiv Gandhi International Airport", "city": "Hyderabad", "country": "India", "timezone": "Asia/Kolkata"},
        {"code": "COK", "name": "Cochin International Airport", "city": "Kochi", "country": "India", "timezone": "Asia/Kolkata"},
        {"code": "AMD", "name": "Sardar Vallabhbhai Patel International Airport", "city": "Ahmedabad", "country": "India", "timezone": "Asia/Kolkata"},
        {"code": "GOI", "name": "Dabolim Airport", "city": "Goa", "country": "India", "timezone": "Asia/Kolkata"},
        {"code": "PNQ", "name": "Pune Airport", "city": "Pune", "country": "India", "timezone": "Asia/Kolkata"},
        {"code": "JAI", "name": "Jaipur International Airport", "city": "Jaipur", "country": "India", "timezone": "Asia/Kolkata"},
    ]
    
    airports = []
    for airport_data in airports_data:
        airport = Airport(**airport_data)
        airports.append(airport)
        db.session.add(airport)
    
    db.session.commit()
    print(f"Created {len(airports)} airports")
    
    # Create users
    users_data = [
        {"name": "Rahul Sharma", "email": "rahul@example.com", "phone": "+919876543210", "role": "user"},
        {"name": "Priya Patel", "email": "priya@example.com", "phone": "+919876543211", "role": "user"},
        {"name": "Admin User", "email": "admin@example.com", "phone": "+919876543212", "role": "admin"},
    ]
    
    users = []
    for user_data in users_data:
        user = User(**user_data)
        user.set_password("password123")  # Default password for all users
        users.append(user)
        db.session.add(user)
    
    db.session.commit()
    print(f"Created {len(users)} users")
    
    # Create flights
    airlines = ["IndiGo", "Air India", "Vistara", "SpiceJet", "Air India Express", "Akasa Air"]
    aircraft_types = ["Airbus A320neo", "Boeing 737 MAX", "Airbus A321neo", "Boeing 787 Dreamliner", "Airbus A350"]
    
    flights = []
    base_time = datetime.now().replace(hour=6, minute=0, second=0, microsecond=0)
    
    # Create flights for the next 30 days
    for day in range(30):
        current_date = base_time + timedelta(days=day)
        
        # Create 5-8 flights per day
        num_flights = random.randint(5, 8)
        
        for flight_num in range(num_flights):
            # Random origin and destination
            origin = random.choice(airports)
            destination = random.choice([a for a in airports if a.id != origin.id])
            
            # Random departure time (6 AM to 10 PM)
            depart_hour = random.randint(6, 22)
            depart_minute = random.choice([0, 15, 30, 45])
            depart_time = current_date.replace(hour=depart_hour, minute=depart_minute)
            
            # Random duration (1-4 hours for domestic)
            duration_hours = random.randint(1, 3)
            duration_minutes = random.randint(0, 59)
            duration_total = duration_hours * 60 + duration_minutes
            
            arrive_time = depart_time + timedelta(minutes=duration_total)
            
            # Random pricing (INR)
            base_price = random.randint(3000, 15000)
            
            # Random aircraft and airline
            aircraft = random.choice(aircraft_types)
            airline = random.choice(airlines)
            
            # Random seat count
            seats_total = random.choice([180, 186, 220, 250])
            seats_available = random.randint(10, seats_total)
            
            flight = Flight(
                flight_number=f"{airline[:2].upper()}{random.randint(100, 9999)}",
                airline=airline,
                origin_id=origin.id,
                destination_id=destination.id,
                depart_dt=depart_time,
                arrive_dt=arrive_time,
                duration_min=duration_total,
                aircraft=aircraft,
                base_price=base_price,
                currency="INR",
                status="scheduled",
                seats_total=seats_total,
                seats_available=seats_available
            )
            
            flights.append(flight)
            db.session.add(flight)
    
    db.session.commit()
    print(f"Created {len(flights)} flights")
    
    # Create seats for each flight
    seat_letters = ['A', 'B', 'C', 'D', 'E', 'F']
    total_seats_created = 0
    
    for flight in flights:
        seats_per_row = 6
        total_rows = flight.seats_total // seats_per_row
        
        # Business class (first 2 rows - rare for domestic LCC but adding for variety)
        business_rows = 2 if flight.airline in ["Air India", "Vistara"] else 0
        
        for row in range(1, business_rows + 1):
            for letter in seat_letters:
                seat = Seat(
                    flight_id=flight.id,
                    seat_number=f"{row}{letter}",
                    cabin_class="BUSINESS",
                    is_window=letter in ['A', 'F'],
                    is_aisle=letter in ['C', 'D'],
                    is_exit_row=False,
                    price_modifier=2500.0,
                    is_available=random.choice([True, True, True, False])  # 75% available
                )
                db.session.add(seat)
                total_seats_created += 1
        
        # Economy class (remaining rows)
        for row in range(business_rows + 1, total_rows + 1):
            for letter in seat_letters:
                is_exit_row = row in [12, 13]  # Typical exit rows
                price_modifier = 500.0 if is_exit_row else 0.0
                
                seat = Seat(
                    flight_id=flight.id,
                    seat_number=f"{row}{letter}",
                    cabin_class="ECONOMY",
                    is_window=letter in ['A', 'F'],
                    is_aisle=letter in ['C', 'D'],
                    is_exit_row=is_exit_row,
                    price_modifier=price_modifier,
                    is_available=random.choice([True, True, True, False])  # 75% available
                )
                db.session.add(seat)
                total_seats_created += 1
    
    db.session.commit()
    print(f"Created {total_seats_created} seats")
    
    # Create sample bookings
    sample_bookings = []
    for i in range(5):
        user = random.choice(users)
        flight = random.choice(flights)
        
        # Create booking
        booking = Booking(
            user_id=user.id,
            pnr=Booking.generate_pnr(),
            trip_type="ONE_WAY",
            total_price=flight.base_price + random.randint(0, 500),
            currency="INR",
            status=random.choice(["CONFIRMED", "PENDING"]),
            created_at=datetime.now() - timedelta(days=random.randint(1, 10))
        )
        
        db.session.add(booking)
        db.session.flush()  # Get booking ID
        
        # Create booking flight
        booking_flight = BookingFlight(
            booking_id=booking.id,
            flight_id=flight.id,
            fare_class="ECONOMY",
            price=flight.base_price
        )
        
        db.session.add(booking_flight)
        
        # Create passenger
        passenger = Passenger(
            booking_id=booking.id,
            first_name=user.name.split()[0],
            last_name=user.name.split()[-1],
            dob=datetime.now().date() - timedelta(days=random.randint(18*365, 65*365)),
            gender=random.choice(["M", "F"]),
            passport_no=f"P{random.randint(100000000, 999999999)}",
            nationality="Indian"
        )
        
        db.session.add(passenger)
        
        # Create payment if booking is confirmed
        if booking.status == "CONFIRMED":
            payment = Payment(
                booking_id=booking.id,
                method="UPI",
                amount=booking.total_price,
                currency="INR",
                status="SUCCESS",
                txn_ref=f"TXN{random.randint(100000000, 999999999)}"
            )
            db.session.add(payment)
        
        sample_bookings.append(booking)
    
    db.session.commit()
    print(f"Created {len(sample_bookings)} sample bookings")
    
    print("\nSample data created successfully!")
    print("\nTest users:")
    print("- rahul@example.com / password123")
    print("- priya@example.com / password123")
    print("- admin@example.com / password123 (admin user)")
    print("\nSample PNRs:")
    for booking in sample_bookings:
        print(f"- {booking.pnr}")

def main():
    """Main function to run the seed script"""
    app = create_app()
    
    with app.app_context():
        # Drop all tables and recreate
        print("Dropping existing tables...")
        db.drop_all()
        
        print("Creating tables...")
        db.create_all()
        
        # Create sample data
        create_sample_data()
        
        print("\nDatabase seeded successfully!")

if __name__ == "__main__":
    main()

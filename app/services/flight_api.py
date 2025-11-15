"""
Flight API Service - Integration with external flight data providers
"""
import os
import requests
from datetime import datetime
import json
from flask import current_app

class FlightAPIService:
    """Service for interacting with external flight data APIs"""
    
    def __init__(self):
        self.api_key = os.getenv('FLIGHT_API_KEY', '')
        self.base_url = os.getenv('FLIGHT_API_URL', 'https://api.aviationstack.com/v1')
        
    def search_flights(self, origin, destination, date, return_date=None, 
                      adults=1, cabin_class='economy'):
        """
        Search for flights using external API
        
        Args:
            origin (str): Origin airport code (IATA)
            destination (str): Destination airport code (IATA)
            date (str): Departure date (YYYY-MM-DD)
            return_date (str, optional): Return date for round trips
            adults (int): Number of adult passengers
            cabin_class (str): Cabin class (economy, premium_economy, business, first)
            
        Returns:
            dict: Flight search results
        """
        try:
            params = {
                'access_key': self.api_key,
                'dep_iata': origin,
                'arr_iata': destination,
                'flight_date': date
            }
            
            response = requests.get(f"{self.base_url}/flights", params=params)
            response.raise_for_status()
            
            data = response.json()
            
            # Format the response to match our application's structure
            return self._format_flight_data(data)
            
        except requests.exceptions.RequestException as e:
            current_app.logger.error(f"Flight API error: {str(e)}")
            return {"error": "Unable to fetch flight data", "details": str(e)}
    
    def _format_flight_data(self, api_data):
        """Format external API data to match our application structure"""
        if not api_data.get('data'):
            return {"flights": []}
            
        formatted_flights = []
        
        for flight in api_data.get('data', []):
            try:
                departure = flight.get('departure', {})
                arrival = flight.get('arrival', {})
                airline = flight.get('airline', {})
                flight_info = flight.get('flight', {})
                
                formatted_flight = {
                    "flight_number": flight_info.get('iata'),
                    "airline": airline.get('name'),
                    "airline_code": airline.get('iata'),
                    "origin": {
                        "code": departure.get('iata'),
                        "airport": departure.get('airport'),
                        "terminal": departure.get('terminal'),
                        "gate": departure.get('gate')
                    },
                    "destination": {
                        "code": arrival.get('iata'),
                        "airport": arrival.get('airport'),
                        "terminal": arrival.get('terminal'),
                        "gate": arrival.get('gate')
                    },
                    "depart_dt": departure.get('scheduled'),
                    "arrive_dt": arrival.get('scheduled'),
                    "status": flight.get('flight_status', 'scheduled'),
                    "aircraft": flight_info.get('aircraft'),
                    "duration_min": self._calculate_duration(
                        departure.get('scheduled'), 
                        arrival.get('scheduled')
                    )
                }
                
                formatted_flights.append(formatted_flight)
            except Exception as e:
                current_app.logger.error(f"Error formatting flight data: {str(e)}")
                continue
                
        return {"flights": formatted_flights}
    
    def _calculate_duration(self, departure_time, arrival_time):
        """Calculate flight duration in minutes"""
        if not departure_time or not arrival_time:
            return None
            
        try:
            depart_dt = datetime.fromisoformat(departure_time.replace('Z', '+00:00'))
            arrive_dt = datetime.fromisoformat(arrival_time.replace('Z', '+00:00'))
            
            duration = arrive_dt - depart_dt
            return int(duration.total_seconds() / 60)
        except Exception:
            return None
            
    def get_flight_status(self, flight_number, date=None):
        """
        Get real-time flight status
        
        Args:
            flight_number (str): Flight number (e.g., 'AA123')
            date (str, optional): Flight date (YYYY-MM-DD)
            
        Returns:
            dict: Flight status information
        """
        try:
            params = {
                'access_key': self.api_key,
                'flight_iata': flight_number
            }
            
            if date:
                params['flight_date'] = date
                
            response = requests.get(f"{self.base_url}/flights", params=params)
            response.raise_for_status()
            
            data = response.json()
            
            # Format the response to match our application's structure
            return self._format_flight_status(data)
            
        except requests.exceptions.RequestException as e:
            current_app.logger.error(f"Flight API error: {str(e)}")
            return {"error": "Unable to fetch flight status", "details": str(e)}
    
    def _format_flight_status(self, api_data):
        """Format flight status data"""
        if not api_data.get('data') or len(api_data['data']) == 0:
            return {"status": "unknown", "details": {}}
            
        flight = api_data['data'][0]
        
        departure = flight.get('departure', {})
        arrival = flight.get('arrival', {})
        
        status_data = {
            "status": flight.get('flight_status', 'unknown'),
            "details": {
                "departure": {
                    "scheduled": departure.get('scheduled'),
                    "actual": departure.get('actual'),
                    "delay": departure.get('delay'),
                    "terminal": departure.get('terminal'),
                    "gate": departure.get('gate')
                },
                "arrival": {
                    "scheduled": arrival.get('scheduled'),
                    "actual": arrival.get('actual'),
                    "delay": arrival.get('delay'),
                    "terminal": arrival.get('terminal'),
                    "gate": arrival.get('gate')
                }
            }
        }
        
        return status_data

# Create a singleton instance
flight_api_service = FlightAPIService()
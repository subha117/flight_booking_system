// API Client for Flight Booking App

class FlightBookingAPI {
    constructor() {
        this.baseURL = '/api';
    }

    // Authentication API
    async login(email, password) {
        return await apiCall(`${this.baseURL}/auth/login`, {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
    }

    async signup(userData) {
        return await apiCall(`${this.baseURL}/auth/signup`, {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    // Airports API
    async searchAirports(query) {
        return await apiCall(`${this.baseURL}/airports?query=${encodeURIComponent(query)}`);
    }

    // Flights API
    async searchFlights(searchParams) {
        const params = new URLSearchParams(searchParams);
        return await apiCall(`${this.baseURL}/flights/search?${params}`);
    }

    async liveSearchFlights(searchParams) {
        const params = new URLSearchParams(searchParams);
        return await apiCall(`${this.baseURL}/flights/live-search?${params}`);
    }

    async getFlight(flightId) {
        return await apiCall(`${this.baseURL}/flights/${flightId}`);
    }

    async getFlightSeats(flightId) {
        return await apiCall(`${this.baseURL}/flights/${flightId}/seats`);
    }

    // Bookings API
    async createBooking(bookingData) {
        return await apiCall(`${this.baseURL}/bookings`, {
            method: 'POST',
            body: JSON.stringify(bookingData)
        });
    }

    async getBooking(pnr) {
        return await apiCall(`${this.baseURL}/bookings/${pnr}`);
    }

    // Payments API
    async processPayment(paymentData) {
        return await apiCall(`${this.baseURL}/payments`, {
            method: 'POST',
            body: JSON.stringify(paymentData)
        });
    }
}

// Create global API instance
const api = new FlightBookingAPI();

// Export API for use in other scripts
window.api = api;

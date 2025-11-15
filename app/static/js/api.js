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

// Search functionality
class FlightSearch {
    constructor() {
        this.searchForm = document.getElementById('searchForm');
        this.originInput = document.getElementById('originInput');
        this.destinationInput = document.getElementById('destinationInput');
        this.originDropdown = document.getElementById('originDropdown');
        this.destinationDropdown = document.getElementById('destinationDropdown');
        this.swapButton = document.getElementById('swapButton');
        this.passengerButton = document.getElementById('passengerButton');
        this.passengerDropdown = document.getElementById('passengerDropdown');
        this.searchTabs = document.querySelectorAll('.search-tab');
        
        this.initializeEventListeners();
        this.setDefaultDates();
    }
    
    initializeEventListeners() {
        // Search form submission
        if (this.searchForm) {
            this.searchForm.addEventListener('submit', this.handleSearch.bind(this));
        }
        
        // Airport autocomplete
        if (this.originInput) {
            this.originInput.addEventListener('input', debounce(this.handleOriginInput.bind(this), 300));
            this.originInput.addEventListener('focus', this.showOriginDropdown.bind(this));
            this.originInput.addEventListener('blur', this.hideOriginDropdown.bind(this));
        }
        
        if (this.destinationInput) {
            this.destinationInput.addEventListener('input', debounce(this.handleDestinationInput.bind(this), 300));
            this.destinationInput.addEventListener('focus', this.showDestinationDropdown.bind(this));
            this.destinationInput.addEventListener('blur', this.hideDestinationDropdown.bind(this));
        }
        
        // Swap airports
        if (this.swapButton) {
            this.swapButton.addEventListener('click', this.swapAirports.bind(this));
        }
        
        // Trip type tabs
        this.searchTabs.forEach(tab => {
            tab.addEventListener('click', this.handleTripTypeChange.bind(this));
        });
        
        // Passenger selector
        if (this.passengerButton) {
            this.passengerButton.addEventListener('click', this.togglePassengerDropdown.bind(this));
        }
        
        // Passenger controls
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('passenger-plus')) {
                this.updatePassengerCount(e.target.dataset.type, 1);
            } else if (e.target.classList.contains('passenger-minus')) {
                this.updatePassengerCount(e.target.dataset.type, -1);
            }
        });
        
        // Close dropdowns when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.passengerButton.contains(e.target) && !this.passengerDropdown.contains(e.target)) {
                this.passengerDropdown.classList.remove('active');
            }
        });
    }
    
    setDefaultDates() {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const departDateInput = document.getElementById('departDate');
        const returnDateInput = document.getElementById('returnDate');
        
        if (departDateInput) {
            departDateInput.min = today.toISOString().split('T')[0];
            departDateInput.value = tomorrow.toISOString().split('T')[0];
        }
        
        if (returnDateInput) {
            const nextWeek = new Date(tomorrow);
            nextWeek.setDate(nextWeek.getDate() + 7);
            returnDateInput.min = tomorrow.toISOString().split('T')[0];
            returnDateInput.value = nextWeek.toISOString().split('T')[0];
        }
    }
    
    async handleSearch(e) {
        e.preventDefault();
        
        if (!validateForm(this.searchForm)) {
            return;
        }
        
        const formData = new FormData(this.searchForm);
        const searchParams = {
            origin: document.getElementById('originId').value,
            destination: document.getElementById('destinationId').value,
            date: formData.get('depart_date'),
            pax: this.getTotalPassengers(),
            class: formData.get('cabin_class'),
            oneway: this.getTripType() === 'oneway' ? 'true' : 'false'
        };
        
        if (this.getTripType() === 'roundtrip') {
            searchParams.return_date = formData.get('return_date');
        }
        
        // Save search data to session
        saveToSession('searchData', {
            ...searchParams,
            passengers: this.getTotalPassengers(),
            tripType: this.getTripType()
        });
        
        // Redirect to results page
        const params = new URLSearchParams(searchParams);
        window.location.href = `/results?${params}`;
    }
    
    async handleOriginInput(e) {
        const query = e.target.value;
        if (query.length < 2) {
            this.hideOriginDropdown();
            return;
        }
        
        try {
            const airports = await api.searchAirports(query);
            this.renderAirportDropdown(this.originDropdown, airports, 'origin');
        } catch (error) {
            console.error('Error searching airports:', error);
        }
    }
    
    async handleDestinationInput(e) {
        const query = e.target.value;
        if (query.length < 2) {
            this.hideDestinationDropdown();
            return;
        }
        
        try {
            const airports = await api.searchAirports(query);
            this.renderAirportDropdown(this.destinationDropdown, airports, 'destination');
        } catch (error) {
            console.error('Error searching airports:', error);
        }
    }
    
    renderAirportDropdown(dropdown, airports, type) {
        if (!airports.length) {
            dropdown.innerHTML = '<div class="autocomplete-item">No airports found</div>';
        } else {
            dropdown.innerHTML = airports.map(airport => `
                <div class="autocomplete-item" data-airport-id="${airport.id}" data-airport-code="${airport.code}">
                    <div class="airport-code">${airport.code}</div>
                    <div class="airport-name">${airport.name}</div>
                    <div class="airport-location">${airport.city}, ${airport.country}</div>
                </div>
            `).join('');
            
            // Add click handlers
            dropdown.querySelectorAll('.autocomplete-item').forEach(item => {
                item.addEventListener('click', () => {
                    this.selectAirport(item, type);
                });
            });
        }
        
        dropdown.classList.add('active');
    }
    
    selectAirport(item, type) {
        const airportId = item.dataset.airportId;
        const airportCode = item.dataset.airportCode;
        const airportName = item.querySelector('.airport-name').textContent;
        
        const input = type === 'origin' ? this.originInput : this.destinationInput;
        const hiddenInput = document.getElementById(type === 'origin' ? 'originId' : 'destinationId');
        const dropdown = type === 'origin' ? this.originDropdown : this.destinationDropdown;
        
        input.value = `${airportCode} - ${airportName}`;
        hiddenInput.value = airportId;
        dropdown.classList.remove('active');
    }
    
    showOriginDropdown() {
        if (this.originInput.value.length >= 2) {
            this.originDropdown.classList.add('active');
        }
    }
    
    hideOriginDropdown() {
        setTimeout(() => {
            this.originDropdown.classList.remove('active');
        }, 200);
    }
    
    showDestinationDropdown() {
        if (this.destinationInput.value.length >= 2) {
            this.destinationDropdown.classList.add('active');
        }
    }
    
    hideDestinationDropdown() {
        setTimeout(() => {
            this.destinationDropdown.classList.remove('active');
        }, 200);
    }
    
    swapAirports() {
        const originValue = this.originInput.value;
        const destinationValue = this.destinationInput.value;
        const originId = document.getElementById('originId').value;
        const destinationId = document.getElementById('destinationId').value;
        
        this.originInput.value = destinationValue;
        this.destinationInput.value = originValue;
        document.getElementById('originId').value = destinationId;
        document.getElementById('destinationId').value = originId;
        
        // Animate swap button
        this.swapButton.style.transform = 'rotate(180deg)';
        setTimeout(() => {
            this.swapButton.style.transform = '';
        }, 300);
    }
    
    handleTripTypeChange(e) {
        const tripType = e.target.dataset.trip;
        
        this.searchTabs.forEach(tab => tab.classList.remove('active'));
        e.target.classList.add('active');
        
        const returnDateGroup = document.getElementById('returnDateGroup');
        if (returnDateGroup) {
            returnDateGroup.style.display = tripType === 'roundtrip' ? 'block' : 'none';
        }
    }
    
    getTripType() {
        const activeTab = document.querySelector('.search-tab.active');
        return activeTab ? activeTab.dataset.trip : 'roundtrip';
    }
    
    togglePassengerDropdown() {
        this.passengerDropdown.classList.toggle('active');
    }
    
    updatePassengerCount(type, change) {
        const valueElement = document.querySelector(`[data-type="${type}"]`);
        const currentValue = parseInt(valueElement.textContent);
        const newValue = Math.max(0, currentValue + change);
        
        // Enforce limits
        if (type === 'adults' && newValue < 1) return;
        if (type === 'children' && newValue > 8) return;
        if (type === 'infants' && newValue > 8) return;
        
        valueElement.textContent = newValue;
        this.updatePassengerButton();
    }
    
    updatePassengerButton() {
        const total = this.getTotalPassengers();
        const passengerCount = document.getElementById('passengerCount');
        if (passengerCount) {
            passengerCount.textContent = total;
        }
    }
    
    getTotalPassengers() {
        const adults = parseInt(document.querySelector('[data-type="adults"]').textContent);
        const children = parseInt(document.querySelector('[data-type="children"]').textContent);
        const infants = parseInt(document.querySelector('[data-type="infants"]').textContent);
        
        return adults + children + infants;
    }
}

// Initialize search functionality when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('searchForm')) {
        new FlightSearch();
    }
});

// Export API for use in other scripts
window.api = api;
window.FlightSearch = FlightSearch;

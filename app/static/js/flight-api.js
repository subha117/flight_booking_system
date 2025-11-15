// Flight API Integration
const flightAPI = {
    // Search for flights using the live API
    searchLiveFlights: async function(params) {
        try {
            const queryParams = new URLSearchParams({
                origin: params.origin,
                destination: params.destination,
                date: params.departDate,
                return_date: params.returnDate || '',
                adults: params.adults || 1,
                class: params.cabinClass || 'economy'
            });
            
            const response = await fetch(`/api/flights/live-search?${queryParams}`);
            
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error searching live flights:', error);
            showToast('Error searching flights. Please try again.', 'error');
            return { error: error.message };
        }
    },
    
    // Get flight status
    getFlightStatus: async function(flightNumber, date) {
        try {
            let url = `/api/flights/status/${flightNumber}`;
            if (date) {
                url += `?date=${date}`;
            }
            
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error getting flight status:', error);
            showToast('Error retrieving flight status. Please try again.', 'error');
            return { error: error.message };
        }
    },
    
    // Format flight data for display
    formatFlightData: function(flight) {
        const departTime = new Date(flight.depart_dt);
        const arriveTime = new Date(flight.arrive_dt);
        
        return {
            flightNumber: flight.flight_number,
            airline: flight.airline,
            origin: flight.origin.code,
            destination: flight.destination.code,
            departTime: departTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            arriveTime: arriveTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            duration: flight.duration_min ? `${Math.floor(flight.duration_min / 60)}h ${flight.duration_min % 60}m` : 'N/A',
            status: flight.status
        };
    }
};

// Initialize live search functionality
function initializeLiveSearch() {
    const searchForm = document.getElementById('searchForm');
    const searchTabs = document.querySelectorAll('.search-tab');
    
    if (!searchForm || !searchTabs.length) return;
    
    // Handle tab switching
    searchTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active class from all tabs
            searchTabs.forEach(t => t.classList.remove('active'));
            
            // Add active class to clicked tab
            this.classList.add('active');
            
            // Update form behavior based on selected tab
            const tripType = this.getAttribute('data-trip');
            updateFormForTripType(tripType);
        });
    });
    
    // Update form submission based on selected tab
    searchForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const activeTab = document.querySelector('.search-tab.active');
        if (!activeTab) return;
        
        const tripType = activeTab.getAttribute('data-trip');
        
        // Get form data
        const formData = {
            origin: document.getElementById('originId').value,
            destination: document.getElementById('destinationId').value,
            departDate: document.getElementById('departDate').value,
            returnDate: document.getElementById('returnDate')?.value,
            adults: parseInt(document.querySelector('.passenger-value[data-type="adults"]').textContent),
            cabinClass: document.getElementById('cabinClass').value
        };
        
        // Show loading state
        document.body.classList.add('loading');
        
        if (tripType === 'live') {
            // Use live search API
            const results = await flightAPI.searchLiveFlights(formData);
            
            // Store results in session storage for results page
            sessionStorage.setItem('flightSearchResults', JSON.stringify(results));
            sessionStorage.setItem('searchType', 'live');
            
            // Navigate to results page
            window.location.href = '/results';
        } else {
            // Use regular search (existing functionality)
            const queryParams = new URLSearchParams({
                origin: formData.origin,
                destination: formData.destination,
                date: formData.departDate,
                pax: formData.adults,
                class: formData.cabinClass,
                oneway: tripType === 'oneway' ? 'true' : 'false'
            });
            
            if (tripType === 'roundtrip' && formData.returnDate) {
                queryParams.append('return_date', formData.returnDate);
            }
            
            // Navigate to results page with query parameters
            window.location.href = `/results?${queryParams.toString()}`;
        }
    });
}

// Update form based on selected trip type
function updateFormForTripType(tripType) {
    const returnDateGroup = document.getElementById('returnDateGroup');
    const returnDate = document.getElementById('returnDate');
    
    if (tripType === 'oneway' || tripType === 'live') {
        returnDateGroup.style.display = 'none';
        returnDate.removeAttribute('required');
    } else {
        returnDateGroup.style.display = 'block';
        returnDate.setAttribute('required', 'required');
    }
    
    // Update search button text
    const searchButton = document.querySelector('.search-button');
    if (searchButton) {
        if (tripType === 'live') {
            searchButton.innerHTML = '<i class="fas fa-bolt"></i> Live Search';
        } else {
            searchButton.innerHTML = '<i class="fas fa-search"></i> Search Flights';
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeLiveSearch();
});
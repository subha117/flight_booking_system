// Flight Results Page Functionality
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('resultsContainer')) {
        initializeResults();
    }
});

function initializeResults() {
    loadSearchSummary();
    loadFlightResults();
    initializeFilters();
    initializeSorting();
}

function loadSearchSummary() {
    const urlParams = new URLSearchParams(window.location.search);
    const searchSummary = document.getElementById('searchSummary');
    
    if (searchSummary && urlParams.has('origin') && urlParams.has('destination')) {
        const origin = urlParams.get('origin');
        const destination = urlParams.get('destination');
        const date = urlParams.get('date');
        const passengers = urlParams.get('pax') || 1;
        
        searchSummary.innerHTML = `
            <div class="search-summary-content">
                <div class="summary-route">
                    <span class="summary-origin">${origin}</span>
                    <i class="fas fa-plane"></i>
                    <span class="summary-destination">${destination}</span>
                </div>
                <div class="summary-details">
                    <span class="summary-date">${formatDate(date)}</span>
                    <span class="summary-passengers">${passengers} passenger(s)</span>
                </div>
            </div>
        `;
    }
}

async function loadFlightResults() {
    const searchData = getFromSession('searchData');
    const liveResults = getFromSession('liveSearchResults');
    const resultsContainer = document.getElementById('resultsContainer');
    const loadingSkeleton = document.getElementById('loadingSkeleton');
    const noResults = document.getElementById('noResults');

    // Show loading skeleton
    if (loadingSkeleton) {
        loadingSkeleton.style.display = 'block';
    }

    try {
        let flights;
        if (searchData.tripType === 'live' && liveResults) {
            flights = liveResults.flights;
            // Clear live results from session storage so it's not used on a subsequent page load
            removeFromSession('liveSearchResults');
        } else {
            const urlParams = new URLSearchParams(window.location.search);
            const searchParams = {
                origin: urlParams.get('origin'),
                destination: urlParams.get('destination'),
                date: urlParams.get('date'),
                pax: urlParams.get('pax') || 1,
                class: urlParams.get('class') || 'ECONOMY',
                oneway: urlParams.get('oneway') || 'false'
            };
            flights = await api.searchFlights(searchParams);
        }
        
        // Hide loading skeleton
        if (loadingSkeleton) {
            loadingSkeleton.style.display = 'none';
        }
        
        if (flights.length === 0) {
            if (noResults) {
                noResults.style.display = 'block';
            }
            updateResultsCount(0);
            return;
        }
        
        // Render flight results
        renderFlightResults(flights);
        updateResultsCount(flights.length);
        
        // Update airline filters
        updateAirlineFilters(flights);
        
    } catch (error) {
        console.error('Error loading flights:', error);
        showToast('Error loading flight results', 'error');
        
        if (loadingSkeleton) {
            loadingSkeleton.style.display = 'none';
        }
        if (noResults) {
            noResults.style.display = 'block';
        }
    }
}

function renderFlightResults(flights) {
    const resultsContainer = document.getElementById('resultsContainer');
    const template = document.getElementById('flightCardTemplate');
    
    if (!template) {
        console.error('Flight card template not found');
        return;
    }
    
    resultsContainer.innerHTML = '';
    
    flights.forEach((flight, index) => {
        const card = template.content.cloneNode(true);
        const flightCard = card.querySelector('.flight-card');
        
        // Set flight data
        flightCard.setAttribute('data-flight-id', flight.id);
        
        // Populate flight information
        populateFlightCard(flightCard, flight);
        
        // Add staggered animation
        flightCard.style.animationDelay = `${index * 0.1}s`;
        flightCard.classList.add('fade-in-up');
        
        resultsContainer.appendChild(card);
    });
    
    // Add click handlers
    addFlightCardHandlers();
}

function populateFlightCard(card, flight) {
    // Airline info
    const airlineName = card.querySelector('.airline-name');
    const flightNumber = card.querySelector('.flight-number');
    if (airlineName) airlineName.textContent = flight.airline;
    if (flightNumber) flightNumber.textContent = flight.flight_number;
    
    // Price
    const priceAmount = card.querySelector('.price-amount');
    if (priceAmount) priceAmount.textContent = formatCurrency(flight.base_price);
    
    // Times
    const departureTime = card.querySelector('.departure-time');
    const arrivalTime = card.querySelector('.arrival-time');
    if (departureTime) departureTime.textContent = formatTime(flight.depart_dt);
    if (arrivalTime) arrivalTime.textContent = formatTime(flight.arrive_dt);
    
    // Airports
    const departureAirport = card.querySelector('.departure-airport');
    const arrivalAirport = card.querySelector('.arrival-airport');
    if (departureAirport) departureAirport.textContent = flight.origin.code;
    if (arrivalAirport) arrivalAirport.textContent = flight.destination.code;
    
    // Dates
    const departureDate = card.querySelector('.departure-date');
    const arrivalDate = card.querySelector('.arrival-date');
    if (departureDate) departureDate.textContent = formatDate(flight.depart_dt);
    if (arrivalDate) arrivalDate.textContent = formatDate(flight.arrive_dt);
    
    // Duration
    const duration = card.querySelector('.duration');
    if (duration) {
        const hours = Math.floor(flight.duration_min / 60);
        const minutes = flight.duration_min % 60;
        duration.textContent = `${hours}h ${minutes}m`;
    }
    
    // Aircraft
    const aircraft = card.querySelector('.aircraft');
    if (aircraft) aircraft.textContent = flight.aircraft || 'Boeing 737';
    
    // Seats
    const seatsAvailable = card.querySelector('.seats-available');
    if (seatsAvailable) seatsAvailable.textContent = `${flight.seats_available} available`;
}

function addFlightCardHandlers() {
    document.querySelectorAll('.flight-card').forEach(card => {
        const viewDetailsBtn = card.querySelector('.view-details');
        const selectFlightBtn = card.querySelector('.select-flight');
        
        if (viewDetailsBtn) {
            viewDetailsBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const flightId = card.dataset.flightId;
                window.location.href = `/flight/${flightId}`;
            });
        }
        
        if (selectFlightBtn) {
            selectFlightBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const flightId = card.dataset.flightId;
                selectFlight(flightId);
            });
        }
        
        // Card click handler
        card.addEventListener('click', () => {
            const flightId = card.dataset.flightId;
            window.location.href = `/flight/${flightId}`;
        });
    });
}

function selectFlight(flightId) {
    // Store selected flight in session storage
    const flightCard = document.querySelector(`[data-flight-id="${flightId}"]`);
    const flightData = {
        id: flightId,
        flight_number: flightCard.querySelector('.flight-number').textContent,
        airline: flightCard.querySelector('.airline-name').textContent,
        price: parseFloat(flightCard.querySelector('.price-amount').textContent.replace('$', ''))
    };
    
    saveToSession('selectedFlight', flightData);
    
    // Redirect to seat selection
    window.location.href = `/seats/${flightId}`;
}

function initializeFilters() {
    // Sort options
    document.querySelectorAll('input[name="sort"]').forEach(radio => {
        radio.addEventListener('change', handleSortChange);
    });
    
    // Filter options
    document.querySelectorAll('input[name="stops"]').forEach(checkbox => {
        checkbox.addEventListener('change', handleFilterChange);
    });
    
    // Price range
    const priceRange = document.getElementById('priceRange');
    if (priceRange) {
        priceRange.addEventListener('input', handlePriceRangeChange);
    }
}

function initializeSorting() {
    // View toggle
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', handleViewToggle);
    });
}

function handleSortChange() {
    const selectedSort = document.querySelector('input[name="sort"]:checked').value;
    sortFlights(selectedSort);
}

function handleFilterChange() {
    applyFilters();
}

function handlePriceRangeChange() {
    const priceRange = document.getElementById('priceRange');
    const maxPrice = document.getElementById('maxPrice');
    
    if (maxPrice) {
        maxPrice.textContent = `$${priceRange.value}`;
    }
    
    applyFilters();
}

function handleViewToggle(e) {
    document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    
    const view = e.target.dataset.view;
    const resultsContainer = document.getElementById('resultsContainer');
    
    if (view === 'grid') {
        resultsContainer.classList.add('grid-view');
    } else {
        resultsContainer.classList.remove('grid-view');
    }
}

function sortFlights(sortBy) {
    const flights = Array.from(document.querySelectorAll('.flight-card'));
    
    flights.sort((a, b) => {
        switch (sortBy) {
            case 'price':
                const priceA = parseFloat(a.querySelector('.price-amount').textContent.replace('$', ''));
                const priceB = parseFloat(b.querySelector('.price-amount').textContent.replace('$', ''));
                return priceA - priceB;
                
            case 'duration':
                const durationA = a.querySelector('.duration').textContent;
                const durationB = b.querySelector('.duration').textContent;
                return durationA.localeCompare(durationB);
                
            case 'departure':
                const timeA = a.querySelector('.departure-time').textContent;
                const timeB = b.querySelector('.departure-time').textContent;
                return timeA.localeCompare(timeB);
                
            default:
                return 0;
        }
    });
    
    // Re-append sorted flights
    const resultsContainer = document.getElementById('resultsContainer');
    flights.forEach(flight => {
        resultsContainer.appendChild(flight);
    });
}

function applyFilters() {
    const flights = document.querySelectorAll('.flight-card');
    const selectedStops = Array.from(document.querySelectorAll('input[name="stops"]:checked')).map(cb => cb.value);
    const maxPrice = parseInt(document.getElementById('priceRange').value);
    
    flights.forEach(flight => {
        let show = true;
        
        // Price filter
        const price = parseFloat(flight.querySelector('.price-amount').textContent.replace('$', ''));
        if (price > maxPrice) {
            show = false;
        }
        
        // Stops filter (simplified - assuming all flights are direct for demo)
        if (selectedStops.length > 0 && !selectedStops.includes('0')) {
            show = false;
        }
        
        flight.style.display = show ? 'block' : 'none';
    });
    
    updateResultsCount(document.querySelectorAll('.flight-card[style*="block"], .flight-card:not([style])').length);
}

function updateAirlineFilters(flights) {
    const airlineFilters = document.getElementById('airlineFilters');
    if (!airlineFilters) return;
    
    const airlines = [...new Set(flights.map(flight => flight.airline))];
    
    airlineFilters.innerHTML = airlines.map(airline => `
        <label class="filter-option">
            <input type="checkbox" name="airline" value="${airline}" checked>
            <span>${airline}</span>
        </label>
    `).join('');
    
    // Add event listeners
    airlineFilters.querySelectorAll('input[name="airline"]').forEach(checkbox => {
        checkbox.addEventListener('change', handleAirlineFilterChange);
    });
}

function handleAirlineFilterChange() {
    const selectedAirlines = Array.from(document.querySelectorAll('input[name="airline"]:checked')).map(cb => cb.value);
    const flights = document.querySelectorAll('.flight-card');
    
    flights.forEach(flight => {
        const airline = flight.querySelector('.airline-name').textContent;
        const show = selectedAirlines.includes(airline);
        flight.style.display = show ? 'block' : 'none';
    });
    
    updateResultsCount(document.querySelectorAll('.flight-card[style*="block"], .flight-card:not([style])').length);
}

function updateResultsCount(count) {
    const resultsCount = document.getElementById('resultsCount');
    if (resultsCount) {
        resultsCount.textContent = count;
    }
}

// Search functionality for home page
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('searchForm')) {
        initializeSearch();
    }
});

function initializeSearch() {
    const searchForm = document.getElementById('searchForm');
    const originInput = document.getElementById('originInput');
    const destinationInput = document.getElementById('destinationInput');
    const originDropdown = document.getElementById('originDropdown');
    const destinationDropdown = document.getElementById('destinationDropdown');
    const swapButton = document.getElementById('swapButton');
    const passengerButton = document.getElementById('passengerButton');
    const passengerDropdown = document.getElementById('passengerDropdown');
    const searchTabs = document.querySelectorAll('.search-tab');
    
    // Search form submission
    searchForm.addEventListener('submit', handleSearch);
    
    // Airport autocomplete
    if (originInput) {
        originInput.addEventListener('input', debounce(handleOriginInput, 300));
        originInput.addEventListener('focus', () => showOriginDropdown());
        originInput.addEventListener('blur', () => hideOriginDropdown());
    }
    
    if (destinationInput) {
        destinationInput.addEventListener('input', debounce(handleDestinationInput, 300));
        destinationInput.addEventListener('focus', () => showDestinationDropdown());
        destinationInput.addEventListener('blur', () => hideDestinationDropdown());
    }
    
    // Swap airports
    if (swapButton) {
        swapButton.addEventListener('click', swapAirports);
    }
    
    // Trip type tabs
    searchTabs.forEach(tab => {
        tab.addEventListener('click', handleTripTypeChange);
    });
    
    // Passenger selector
    if (passengerButton) {
        passengerButton.addEventListener('click', togglePassengerDropdown);
    }
    
    // Passenger controls
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('passenger-plus')) {
            updatePassengerCount(e.target.dataset.type, 1);
        } else if (e.target.classList.contains('passenger-minus')) {
            updatePassengerCount(e.target.dataset.type, -1);
        }
    });
    
    // Set default dates
    setDefaultDates();
}

function handleSearch(e) {
    e.preventDefault();
    
    if (!validateForm(e.target)) {
        return;
    }
    
    const formData = new FormData(e.target);
    const tripType = getTripType();

    if (tripType === 'live') {
        handleLiveSearch(e.target);
    } else {
        handleStandardSearch(e.target);
    }
}

function handleStandardSearch(form) {
    const formData = new FormData(form);
    const searchParams = {
        origin: document.getElementById('originId').value,
        destination: document.getElementById('destinationId').value,
        date: formData.get('depart_date'),
        pax: getTotalPassengers(),
        class: formData.get('cabin_class'),
        oneway: getTripType() === 'oneway' ? 'true' : 'false'
    };

    if (getTripType() === 'roundtrip') {
        searchParams.return_date = formData.get('return_date');
    }

    // Save search data to session
    saveToSession('searchData', {
        ...searchParams,
        passengers: getTotalPassengers(),
        tripType: getTripType()
    });

    // Redirect to results page
    const params = new URLSearchParams(searchParams);
    window.location.href = `/results?${params}`;
}

async function handleLiveSearch(form) {
    const formData = new FormData(form);
    const searchParams = {
        origin: document.getElementById('originId').value,
        destination: document.getElementById('destinationId').value,
        date: formData.get('depart_date'),
        return_date: getTripType() === 'roundtrip' ? formData.get('return_date') : null,
        adults: document.querySelector('[data-type="adults"]').textContent,
        class: formData.get('cabin_class')
    };

    try {
        const results = await api.liveSearchFlights(searchParams);
        saveToSession('liveSearchResults', results);
        saveToSession('searchData', {
            ...searchParams,
            passengers: getTotalPassengers(),
            tripType: 'live'
        });
        window.location.href = '/results';
    } catch (error) {
        console.error('Error during live search:', error);
        // You might want to show an error message to the user here
    }
}

async function handleOriginInput(e) {
    const query = e.target.value;
    if (query.length < 2) {
        hideOriginDropdown();
        return;
    }
    
    try {
        const airports = await api.searchAirports(query);
        renderAirportDropdown(document.getElementById('originDropdown'), airports, 'origin');
    } catch (error) {
        console.error('Error searching airports:', error);
    }
}

async function handleDestinationInput(e) {
    const query = e.target.value;
    if (query.length < 2) {
        hideDestinationDropdown();
        return;
    }
    
    try {
        const airports = await api.searchAirports(query);
        renderAirportDropdown(document.getElementById('destinationDropdown'), airports, 'destination');
    } catch (error) {
        console.error('Error searching airports:', error);
    }
}

function renderAirportDropdown(dropdown, airports, type) {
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
                selectAirport(item, type);
            });
        });
    }
    
    dropdown.classList.add('active');
}

function selectAirport(item, type) {
    const airportId = item.dataset.airportId;
    const airportCode = item.dataset.airportCode;
    const airportName = item.querySelector('.airport-name').textContent;
    
    const input = type === 'origin' ? document.getElementById('originInput') : document.getElementById('destinationInput');
    const hiddenInput = document.getElementById(type === 'origin' ? 'originId' : 'destinationId');
    const dropdown = type === 'origin' ? document.getElementById('originDropdown') : document.getElementById('destinationDropdown');
    
    input.value = `${airportCode} - ${airportName}`;
    hiddenInput.value = airportId;
    dropdown.classList.remove('active');
}

function showOriginDropdown() {
    const originInput = document.getElementById('originInput');
    if (originInput.value.length >= 2) {
        document.getElementById('originDropdown').classList.add('active');
    }
}

function hideOriginDropdown() {
    setTimeout(() => {
        document.getElementById('originDropdown').classList.remove('active');
    }, 200);
}

function showDestinationDropdown() {
    const destinationInput = document.getElementById('destinationInput');
    if (destinationInput.value.length >= 2) {
        document.getElementById('destinationDropdown').classList.add('active');
    }
}

function hideDestinationDropdown() {
    setTimeout(() => {
        document.getElementById('destinationDropdown').classList.remove('active');
    }, 200);
}

function swapAirports() {
    const originValue = document.getElementById('originInput').value;
    const destinationValue = document.getElementById('destinationInput').value;
    const originId = document.getElementById('originId').value;
    const destinationId = document.getElementById('destinationId').value;
    
    document.getElementById('originInput').value = destinationValue;
    document.getElementById('destinationInput').value = originValue;
    document.getElementById('originId').value = destinationId;
    document.getElementById('destinationId').value = originId;
    
    // Animate swap button
    const swapButton = document.getElementById('swapButton');
    swapButton.style.transform = 'rotate(180deg)';
    setTimeout(() => {
        swapButton.style.transform = '';
    }, 300);
}

function handleTripTypeChange(e) {
    const tripType = e.target.dataset.trip;
    
    document.querySelectorAll('.search-tab').forEach(tab => tab.classList.remove('active'));
    e.target.classList.add('active');
    
    const returnDateGroup = document.getElementById('returnDateGroup');
    if (returnDateGroup) {
        returnDateGroup.style.display = tripType === 'roundtrip' ? 'block' : 'none';
    }
}

function getTripType() {
    const activeTab = document.querySelector('.search-tab.active');
    return activeTab ? activeTab.dataset.trip : 'roundtrip';
}

function togglePassengerDropdown() {
    const passengerDropdown = document.getElementById('passengerDropdown');
    passengerDropdown.classList.toggle('active');
}

function updatePassengerCount(type, change) {
    const valueElement = document.querySelector(`[data-type="${type}"]`);
    const currentValue = parseInt(valueElement.textContent);
    const newValue = Math.max(0, currentValue + change);
    
    // Enforce limits
    if (type === 'adults' && newValue < 1) return;
    if (type === 'children' && newValue > 8) return;
    if (type === 'infants' && newValue > 8) return;
    
    valueElement.textContent = newValue;
    updatePassengerButton();
}

function updatePassengerButton() {
    const total = getTotalPassengers();
    const passengerCount = document.getElementById('passengerCount');
    if (passengerCount) {
        passengerCount.textContent = total;
    }
}

function getTotalPassengers() {
    const adults = parseInt(document.querySelector('[data-type="adults"]').textContent);
    const children = parseInt(document.querySelector('[data-type="children"]').textContent);
    const infants = parseInt(document.querySelector('[data-type="infants"]').textContent);
    
    return adults + children + infants;
}

function setDefaultDates() {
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


// ========================================
// ⚠️ REPLACE THIS WITH YOUR ACTUAL API KEY!
const API_KEY = 'e44b50a6b047225e7a9ae804cac5cba1';  // Example: 'abcd1234efgh5678ijkl9012mnop3456'

// Base URL for OpenWeatherMap API
const API_BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// ========================================
// SELECT DOM ELEMENTS
// ========================================

// Input and buttons
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');

// Display containers
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const errorMessage = document.getElementById('errorMessage');
const weatherDisplay = document.getElementById('weatherDisplay');

// Weather data elements
const cityName = document.getElementById('cityName');
const country = document.getElementById('country');
const weatherIcon = document.getElementById('weatherIcon');
const temp = document.getElementById('temp');
const description = document.getElementById('description');
const feelsLike = document.getElementById('feelsLike');
const windSpeed = document.getElementById('windSpeed');
const humidity = document.getElementById('humidity');
const pressure = document.getElementById('pressure');
const visibility = document.getElementById('visibility');
const sunrise = document.getElementById('sunrise');
const sunset = document.getElementById('sunset');
const lastUpdated = document.getElementById('lastUpdated');

console.log('🌤️ Weather Dashboard initialized!');

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Show loading spinner
 */
function showLoading() {
    loading.classList.remove('hidden');
    error.classList.add('hidden');
    weatherDisplay.classList.add('hidden');
}

/**
 * Hide loading spinner
 */
function hideLoading() {
    loading.classList.add('hidden');
}

/**
 * Show error message
 * @param {string} message - Error message to display
 */
function showError(message) {
    error.classList.remove('hidden');
    weatherDisplay.classList.add('hidden');
    errorMessage.textContent = message;
}

/**
 * Show weather display
 */
function showWeather() {
    error.classList.add('hidden');
    weatherDisplay.classList.remove('hidden');
}

/**
 * Convert Unix timestamp to readable time
 * @param {number} timestamp - Unix timestamp
 * @returns {string} Formatted time (HH:MM AM/PM)
 */
function formatTime(timestamp) {
    const date = new Date(timestamp * 1000);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes < 10 ? '0' + minutes : minutes;
    return `${displayHours}:${displayMinutes} ${ampm}`;
}

/**
 * Get current date and time
 * @returns {string} Formatted date and time
 */
function getCurrentDateTime() {
    const now = new Date();
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
    };
    return now.toLocaleDateString('en-US', options);
}

// ========================================
// MAIN FUNCTION: FETCH WEATHER DATA
// ========================================

/**
 * Fetch weather data from OpenWeatherMap API
 * @param {string} city - City name to search
 */
async function getWeatherByCity(city) {
    // Validate input
    if (!city || city.trim() === '') {
        showError('Please enter a city name!');
        return;
    }

    // Show loading state
    showLoading();

    try {
        // Build API URL
        const url = `${API_BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
        
        console.log('🔍 Fetching weather for:', city);
        
        // Make API request
        const response = await fetch(url);
        
        // Check if request was successful
        if (!response.ok) {
            // Handle different error codes
            if (response.status === 404) {
                throw new Error('City not found! Please check spelling.');
            } else if (response.status === 401) {
                throw new Error('Invalid API key! Please check your API key.');
            } else {
                throw new Error('Failed to fetch weather data!');
            }
        }

        // Parse JSON response
        const data = await response.json();
        
        console.log('✅ Weather data received:', data);
        
        // Display the weather
        displayWeather(data);

    } catch (err) {
        // Handle errors
        console.error('❌ Error:', err);
        hideLoading();
        showError(err.message);
    }
}

/**
 * Fetch weather data by coordinates (latitude, longitude)
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 */
async function getWeatherByCoords(lat, lon) {
    showLoading();

    try {
        // Build API URL with coordinates
        const url = `${API_BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        
        console.log('📍 Fetching weather for coordinates:', lat, lon);
        
        // Make API request
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Failed to fetch weather data for your location!');
        }

        // Parse JSON response
        const data = await response.json();
        
        console.log('✅ Weather data received:', data);
        
        // Display the weather
        displayWeather(data);

    } catch (err) {
        console.error('❌ Error:', err);
        hideLoading();
        showError(err.message);
    }
}

// ========================================
// DISPLAY WEATHER DATA
// ========================================

/**
 * Display weather data on the page
 * @param {Object} data - Weather data from API
 */
function displayWeather(data) {
    hideLoading();
    showWeather();

    // Location info
    cityName.textContent = data.name;
    country.textContent = data.sys.country;

    // Temperature
    temp.textContent = Math.round(data.main.temp);
    feelsLike.textContent = `Feels like: ${Math.round(data.main.feels_like)}°C`;

    // Weather description
    description.textContent = data.weather[0].description;

    // Weather icon
    const iconCode = data.weather[0].icon;
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    weatherIcon.alt = data.weather[0].description;

    // Wind speed (convert m/s to km/h)
    windSpeed.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;

    // Humidity
    humidity.textContent = `${data.main.humidity}%`;

    // Pressure
    pressure.textContent = `${data.main.pressure} hPa`;

    // Visibility (convert meters to kilometers)
    visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;

    // Sunrise and sunset times
    sunrise.textContent = formatTime(data.sys.sunrise);
    sunset.textContent = formatTime(data.sys.sunset);

    // Last updated time
    lastUpdated.textContent = getCurrentDateTime();

    console.log('🎉 Weather displayed successfully!');
}

// ========================================
// GEOLOCATION - GET USER'S LOCATION
// ========================================

/**
 * Get weather for user's current location
 */
function getWeatherByLocation() {
    // Check if browser supports geolocation
    if (!navigator.geolocation) {
        showError('Geolocation is not supported by your browser!');
        return;
    }

    showLoading();

    // Get user's coordinates
    navigator.geolocation.getCurrentPosition(
        // Success callback
        (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            console.log('📍 User location:', lat, lon);
            getWeatherByCoords(lat, lon);
        },
        // Error callback
        (error) => {
            hideLoading();
            let message = 'Unable to retrieve your location!';
            
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    message = 'Location permission denied! Please allow location access.';
                    break;
                case error.POSITION_UNAVAILABLE:
                    message = 'Location information unavailable!';
                    break;
                case error.TIMEOUT:
                    message = 'Location request timed out!';
                    break;
            }
            
            showError(message);
            console.error('❌ Geolocation error:', error);
        }
    );
}

// ========================================
// EVENT LISTENERS
// ========================================

/**
 * Search button click
 */
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    getWeatherByCity(city);
});

/**
 * Enter key press in input field
 */
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        getWeatherByCity(city);
    }
});

/**
 * Location button click
 */
locationBtn.addEventListener('click', () => {
    getWeatherByLocation();
});

// ========================================
// LOAD DEFAULT CITY ON PAGE LOAD
// ========================================

/**
 * Load weather for default city when page loads
 */
window.addEventListener('load', () => {
    // Load weather for Lucknow (your location!)
    getWeatherByCity('Lucknow');
    console.log('🌍 Loading default city: Lucknow');
});

// ========================================
// KEYBOARD SHORTCUTS
// ========================================

document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K: Focus search input
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        cityInput.focus();
        cityInput.select();
    }
    
    // Ctrl/Cmd + L: Use current location
    if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
        e.preventDefault();
        getWeatherByLocation();
    }
});

console.log('⌨️ Keyboard shortcuts:');
console.log('  • Ctrl/Cmd + K: Focus search');
console.log('  • Ctrl/Cmd + L: Use location');
console.log('  • Enter: Search');
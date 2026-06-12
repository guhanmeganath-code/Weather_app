// OpenWeather API Key
const API_KEY = '5affd9ebd6c231f04655e91ea612cefa'; 
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// DOM Elements
const searchBtn = document.getElementById('search-btn');
const cityInput = document.getElementById('city-input');
const weatherInfo = document.getElementById('weather-info');
const loadingIndicator = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');

// Weather Data Elements
const cityNameEl = document.getElementById('city-name');
const temperatureEl = document.getElementById('temperature');
const conditionEl = document.getElementById('weather-condition');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('wind-speed');
const weatherIconEl = document.getElementById('weather-icon');

// Event Listeners
searchBtn.addEventListener('click', handleSearch);

// Allow searching by pressing the 'Enter' key
cityInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        handleSearch();
    }
});

/**
 * Handles the search action. Validates input and triggers the API call.
 */
function handleSearch() {
    const city = cityInput.value.trim();
    if (city === '') {
        alert('Please enter a city name.');
        return;
    }
    
    // Clear input field after search is triggered
    cityInput.value = '';
    
    // Fetch data
    fetchWeatherData(city);
}

/**
 * Fetches real-time weather data from OpenWeather API
 * @param {string} city - The name of the city to search for
 */
async function fetchWeatherData(city) {
    // 1. Update UI for Loading State
    toggleVisibility(loadingIndicator, true);
    toggleVisibility(weatherInfo, false);
    toggleVisibility(errorMessage, false);

    // Provide helpful alert if API key is not set
    if (API_KEY === 'YOUR_API_KEY_HERE') {
        alert('Please add your OpenWeather API Key in script.js to make it work!');
        toggleVisibility(loadingIndicator, false);
        return;
    }

    try {
        // 2. Make the API Call using fetch()
        // units=metric gives us Celsius and meters/sec
        const response = await fetch(`${BASE_URL}?q=${city}&appid=${API_KEY}&units=metric`);

        // 3. Handle Errors (e.g., 404 City Not Found)
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error("Invalid API Key. If you just generated it, it can take up to 2 hours to activate.");
            } else if (response.status === 404) {
                throw new Error("City not found. Please check the spelling.");
            } else {
                throw new Error(`API Error: ${response.status}`);
            }
        }

        // 4. Parse the JSON Data
        const data = await response.json();

        // 5. Update the UI with fetched data
        updateUI(data);

    } catch (error) {
        console.error('Failed to fetch weather data:', error);
        
        // Hide loading, show error message
        errorMessage.textContent = error.message;
        toggleVisibility(loadingIndicator, false);
        toggleVisibility(errorMessage, true);
    }
}

/**
 * Updates the DOM elements with parsed JSON data
 * @param {object} data - Parsed JSON object from OpenWeather API
 */
function updateUI(data) {
    // Extract necessary variables from the data object
    const { name, main, weather, wind } = data;

    // Update Text Content
    cityNameEl.textContent = name;
    // Math.round to avoid decimals like 22.34
    temperatureEl.textContent = Math.round(main.temp); 
    conditionEl.textContent = weather[0].description;
    humidityEl.textContent = `${main.humidity}%`;
    
    // Convert m/s to km/h (multiply by 3.6)
    const windSpeedKmh = Math.round(wind.speed * 3.6);
    windSpeedEl.textContent = `${windSpeedKmh} km/h`;

    // Update Weather Icon
    // OpenWeather provides an icon code which we can use to fetch the image URL
    const iconCode = weather[0].icon;
    weatherIconEl.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    weatherIconEl.alt = weather[0].description;

    // Hide Loading, Show Weather Info
    toggleVisibility(loadingIndicator, false);
    toggleVisibility(weatherInfo, true);
}

/**
 * Helper function to toggle the visibility of elements
 * @param {HTMLElement} element 
 * @param {boolean} show 
 */
function toggleVisibility(element, show) {
    if (show) {
        element.classList.remove('hidden');
    } else {
        element.classList.add('hidden');
    }
}

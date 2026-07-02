// Weather API Key and Base URL
const WEATHER_API_KEY = '1456ffee1f774ffb982161334251801';
const WEATHER_API_BASE_URL = 'https://api.weatherapi.com/v1';

// DOM Elements
document.addEventListener('DOMContentLoaded', function() {
    // Set current year in footer
    document.getElementById('current-year').textContent = new Date().getFullYear();

    // Navigation menu toggle for mobile
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            menuToggle.classList.toggle('active');
        });
    }

    // Dropdown toggle for mobile
    const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
    
    dropdownToggles.forEach(toggle => {
        toggle.addEventListener('click', function(e) {
            // Only prevent default if it's a direct click on the dropdown toggle
            // and not a click on a child link within the dropdown menu
            if (window.innerWidth <= 768 && e.target.classList.contains('dropdown-toggle')) {
                e.preventDefault();
                this.parentElement.classList.toggle('active');
            }
        });
    });
    
    // Make sure dropdown menu links work properly
    const dropdownMenuLinks = document.querySelectorAll('.dropdown-menu a');
    dropdownMenuLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Allow the link to work normally
            e.stopPropagation();
        });
    });

    // Calculator form submission
    const calculateBtn = document.getElementById('calculate-btn');
    const locateBtn = document.getElementById('locate-me');
    const zipCodeInput = document.getElementById('zipcode');
    const resultsSection = document.getElementById('results');
    const recalculateBtn = document.getElementById('recalculate-btn');
    const shareBtn = document.getElementById('share-btn');

    // Initialize trends
    loadTrends();

    // Event listeners
    if (calculateBtn) {
        calculateBtn.addEventListener('click', function() {
            const zipCode = zipCodeInput.value.trim();
            if (zipCode) {
                calculateSnowDayChance(zipCode);
            } else {
                showError('Please enter a valid ZIP/Postal code');
            }
        });
    }

    if (locateBtn) {
        locateBtn.addEventListener('click', function() {
            if (navigator.geolocation) {
                locateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
                navigator.geolocation.getCurrentPosition(
                    position => {
                        const { latitude, longitude } = position.coords;
                        reverseGeocode(latitude, longitude);
                        locateBtn.innerHTML = '<i class="fas fa-location-arrow"></i>';
                    },
                    error => {
                        console.error('Geolocation error:', error);
                        showError('Unable to get your location. Please enter ZIP code manually.');
                        locateBtn.innerHTML = '<i class="fas fa-location-arrow"></i>';
                    }
                );
            } else {
                showError('Geolocation is not supported by your browser');
            }
        });
    }

    if (recalculateBtn) {
        recalculateBtn.addEventListener('click', function() {
            resultsSection.classList.add('hidden');
            document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' });
            zipCodeInput.value = '';
            zipCodeInput.focus();
        });
    }

    if (shareBtn) {
        shareBtn.addEventListener('click', function() {
            shareResults();
        });
    }

    // Testimonial slider functionality
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.querySelector('.testimonial-prev');
    const nextBtn = document.querySelector('.testimonial-next');
    const slides = document.querySelectorAll('.testimonial-slide');
    let currentSlide = 0;

    function showSlide(index) {
        slides.forEach((slide, i) => {
            slide.style.display = i === index ? 'block' : 'none';
        });
        
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
        });
    }

    if (dots.length > 0 && slides.length > 0) {
        showSlide(0);

        dots.forEach((dot, i) => {
            dot.addEventListener('click', () => {
                currentSlide = i;
                showSlide(currentSlide);
            });
        });

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                currentSlide = (currentSlide - 1 + slides.length) % slides.length;
                showSlide(currentSlide);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                currentSlide = (currentSlide + 1) % slides.length;
                showSlide(currentSlide);
            });
        }

        // Auto-rotate testimonials
        setInterval(() => {
            currentSlide = (currentSlide + 1) % slides.length;
            showSlide(currentSlide);
        }, 5000);
    }

    // Newsletter form submission
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const emailInput = this.querySelector('input[type="email"]');
            const email = emailInput.value.trim();
            
            if (email) {
                // Simulate API call
                setTimeout(() => {
                    showToast('Thank you for subscribing to our newsletter!');
                    emailInput.value = '';
                }, 1000);
            }
        });
    }
});

// Function to calculate snow day chance
async function calculateSnowDayChance(zipCode) {
    try {
        showLoading();
        
        // Get weather data
        const weatherData = await fetchWeatherData(zipCode);
        
        if (!weatherData) {
            hideLoading();
            return;
        }
        
        // Process weather data
        const current = weatherData.current;
        const forecast = weatherData.forecast.forecastday[0];
        const location = weatherData.location;
        
        // Calculate snow day chance
        const snowDayChance = calculateProbability(current, forecast);
        
        // Update UI with results
        updateResultsUI(snowDayChance, current, forecast, location);
        
        // Show results section
        document.getElementById('results').classList.remove('hidden');
        document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
        
        // Add to trends if high chance
        if (snowDayChance >= 50) {
            addToTrends(location.name, snowDayChance);
        }
        
        hideLoading();
    } catch (error) {
        console.error('Error calculating snow day chance:', error);
        showError('An error occurred while calculating. Please try again.');
        hideLoading();
    }
}

// Function to fetch weather data from API
async function fetchWeatherData(zipCode) {
    try {
        const response = await fetch(`${WEATHER_API_BASE_URL}/forecast.json?key=${WEATHER_API_KEY}&q=${zipCode}&days=2&aqi=no&alerts=yes`);
        
        if (!response.ok) {
            if (response.status === 400) {
                showError('Invalid ZIP/Postal code. Please check and try again.');
            } else {
                showError('Error fetching weather data. Please try again later.');
            }
            return null;
        }
        
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        showError('Unable to connect to weather service. Please check your internet connection and try again.');
        return null;
    }
}

// Function to calculate snow day probability
function calculateProbability(current, forecast) {
    // Extract relevant weather data
    const currentTemp = current.temp_f;
    const feelsLike = current.feelslike_f;
    const windSpeed = current.wind_mph;
    const condition = current.condition.text.toLowerCase();
    
    const forecastHigh = forecast.day.maxtemp_f;
    const forecastLow = forecast.day.mintemp_f;
    const precipitationChance = forecast.day.daily_chance_of_snow || 0;
    const rainChance = forecast.day.daily_chance_of_rain || 0;
    const precipitationAmount = forecast.day.totalprecip_in || 0;
    
    // Base probability
    let probability = 0;
    
    // Temperature factors
    if (forecastLow < 10) probability += 30;
    else if (forecastLow < 20) probability += 20;
    else if (forecastLow < 32) probability += 10;
    
    // Precipitation factors
    if (precipitationChance > 80) probability += 40;
    else if (precipitationChance > 60) probability += 30;
    else if (precipitationChance > 40) probability += 20;
    else if (precipitationChance > 20) probability += 10;
    
    // Precipitation amount
    if (precipitationAmount > 6) probability += 30;
    else if (precipitationAmount > 4) probability += 25;
    else if (precipitationAmount > 2) probability += 20;
    else if (precipitationAmount > 1) probability += 15;
    else if (precipitationAmount > 0.5) probability += 10;
    else if (precipitationAmount > 0.1) probability += 5;
    
    // Wind factors
    if (windSpeed > 35) probability += 15;
    else if (windSpeed > 25) probability += 10;
    else if (windSpeed > 15) probability += 5;
    
    // Current condition factors
    if (condition.includes('snow') || condition.includes('blizzard')) probability += 15;
    if (condition.includes('ice') || condition.includes('sleet')) probability += 10;
    if (condition.includes('freez')) probability += 5;
    
    // Rain chance (could turn to ice if temp drops)
    if (rainChance > 70 && forecastLow < 35) probability += 15;
    
    // Cap at 100%
    return Math.min(Math.round(probability), 100);
}

// Function to update results UI
function updateResultsUI(snowDayChance, current, forecast, location) {
    // Update location
    document.getElementById('location-name').textContent = `${location.name}, ${location.region}`;
    
    // Update chance percentage
    document.getElementById('chance-percentage').textContent = `${snowDayChance}%`;
    
    // Update chance circle
    const chanceCircle = document.getElementById('chance-circle');
    chanceCircle.setAttribute('stroke-dasharray', `${snowDayChance}, 100`);
    
    // Set circle color based on chance
    if (snowDayChance >= 75) {
        chanceCircle.setAttribute('stroke', '#4caf50'); // Green
    } else if (snowDayChance >= 50) {
        chanceCircle.setAttribute('stroke', '#2196f3'); // Blue
    } else if (snowDayChance >= 25) {
        chanceCircle.setAttribute('stroke', '#ff9800'); // Orange
    } else {
        chanceCircle.setAttribute('stroke', '#f44336'); // Red
    }
    
    // Update status indicator
    const statusIndicator = document.getElementById('status-indicator');
    const statusText = document.getElementById('status-text');
    
    statusIndicator.className = 'status-indicator';
    
    if (snowDayChance >= 75) {
        statusIndicator.classList.add('very-likely');
        statusText.textContent = 'Very Likely';
    } else if (snowDayChance >= 50) {
        statusIndicator.classList.add('likely');
        statusText.textContent = 'Likely';
    } else if (snowDayChance >= 25) {
        statusIndicator.classList.add('possible');
        statusText.textContent = 'Possible';
    } else {
        statusIndicator.classList.add('unlikely');
        statusText.textContent = 'Unlikely';
    }
    
    // Update current conditions
    document.getElementById('current-temp').textContent = `${Math.round(current.temp_f)}°F`;
    document.getElementById('feels-like').textContent = `${Math.round(current.feelslike_f)}°F`;
    document.getElementById('wind-speed').textContent = `${Math.round(current.wind_mph)} mph`;
    document.getElementById('condition').textContent = current.condition.text;
    
    // Update forecast
    document.getElementById('forecast-high').textContent = `${Math.round(forecast.day.maxtemp_f)}°F`;
    document.getElementById('forecast-low').textContent = `${Math.round(forecast.day.mintemp_f)}°F`;
    document.getElementById('snow-chance').textContent = `${forecast.day.daily_chance_of_snow || 0}%`;
    document.getElementById('precipitation').textContent = `${forecast.day.totalprecip_in}" expected`;
    
    // Update contributing factors
    const factorsList = document.getElementById('factors-list');
    factorsList.innerHTML = '';
    
    const factors = getContributingFactors(current, forecast);
    factors.forEach(factor => {
        const li = document.createElement('li');
        li.textContent = factor;
        factorsList.appendChild(li);
    });
}

// Function to get contributing factors
function getContributingFactors(current, forecast) {
    const factors = [];
    
    // Temperature factors
    if (forecast.day.mintemp_f < 32) {
        factors.push('Temperature below freezing');
    }
    
    if (forecast.day.maxtemp_f < 32) {
        factors.push('High temperature below freezing all day');
    }
    
    // Precipitation factors
    if (forecast.day.daily_chance_of_snow > 0) {
        factors.push(`${forecast.day.daily_chance_of_snow}% chance of snow`);
    }
    
    if (forecast.day.totalprecip_in > 0.5) {
        factors.push(`Expected precipitation: ${forecast.day.totalprecip_in}"`);
    }
    
    // Wind factors
    if (current.wind_mph > 15) {
        factors.push(`High winds: ${Math.round(current.wind_mph)} mph`);
    }
    
    // Current conditions
    if (current.condition.text.toLowerCase().includes('snow')) {
        factors.push('Currently snowing');
    }
    
    if (current.condition.text.toLowerCase().includes('ice') || 
        current.condition.text.toLowerCase().includes('sleet')) {
        factors.push('Ice or sleet conditions');
    }
    
    // If no factors, add a default one
    if (factors.length === 0) {
        factors.push('Weather conditions are not severe enough for school closure');
    }
    
    return factors;
}

// Function to reverse geocode coordinates to ZIP code
async function reverseGeocode(latitude, longitude) {
    try {
        const response = await fetch(`${WEATHER_API_BASE_URL}/search.json?key=${WEATHER_API_KEY}&q=${latitude},${longitude}`);
        
        if (!response.ok) {
            showError('Error getting location data. Please enter ZIP code manually.');
            return;
        }
        
        const data = await response.json();
        
        if (data && data.length > 0) {
            const zipCode = data[0].name;
            document.getElementById('zipcode').value = zipCode;
            calculateSnowDayChance(zipCode);
        } else {
            showError('Location not found. Please enter ZIP code manually.');
        }
    } catch (error) {
        console.error('Reverse Geocoding Error:', error);
        showError('Unable to get your location. Please enter ZIP code manually.');
    }
}

// Function to load trends
function loadTrends() {
    const trendsList = document.getElementById('trends-list');
    
    if (!trendsList) return;
    
    // Sample trends data (would be loaded from server in production)
    const trends = [
        { rank: 1, location: 'St. John\'s', region: 'Newfoundland', chance: 85, updated: '2025-02-04 05:24:42' },
        { rank: 2, location: 'Middleton', region: 'Wisconsin', chance: 85, updated: '2025-02-11 16:18:41' },
        { rank: 3, location: 'Wyoming', region: 'Michigan', chance: 75, updated: '2025-02-13 03:21:46' },
        { rank: 4, location: 'Peterborough', region: 'Ontario', chance: 60, updated: '2025-01-28 06:22:43' },
        { rank: 5, location: 'Wolfville', region: 'Nova Scotia', chance: 60, updated: '2025-01-30 00:36:42' },
        { rank: 6, location: 'Nepean', region: 'Ontario', chance: 60, updated: '2025-02-06 03:37:40' },
        { rank: 7, location: 'Campbellsport', region: 'Wisconsin', chance: 60, updated: '2025-02-11 20:04:10' },
        { rank: 8, location: 'Valdez', region: 'Alaska', chance: 60, updated: '2025-04-12 19:47:57' },
        { rank: 9, location: 'Adams', region: 'Minnesota', chance: 50, updated: '2025-03-18 15:07:10' },
        { rank: 10, location: 'Oro', region: 'Ontario', chance: 50, updated: '2025-04-10 21:42:15' }
    ];
    
    // Clear loading state
    trendsList.innerHTML = '';
    
    // Add trends to list
    trends.forEach(trend => {
        const trendItem = document.createElement('div');
        trendItem.className = 'trend-item';
        trendItem.innerHTML = `
            <div class="trend-rank">#${trend.rank}</div>
            <div class="trend-info">
                <div class="trend-location">${trend.location}, ${trend.region}</div>
                <div class="trend-updated">Updated: ${formatDate(trend.updated)}</div>
            </div>
            <div class="trend-chance">${trend.chance}%</div>
        `;
        trendsList.appendChild(trendItem);
    });
}

// Function to add a location to trends
function addToTrends(location, chance) {
    // In a real app, this would send data to a server
    console.log(`Added to trends: ${location} (${chance}%)`);
}

// Function to share results
function shareResults() {
    const locationName = document.getElementById('location-name').textContent;
    const chancePercentage = document.getElementById('chance-percentage').textContent;
    const statusText = document.getElementById('status-text').textContent;
    
    const shareText = `School closure for ${locationName} is ${statusText} (${chancePercentage} chance) according to Xufel Snow Day Calculator!`;
    
    // Check if Web Share API is available
    if (navigator.share) {
        navigator.share({
            title: 'Xufel Snow Day Calculator Results',
            text: shareText,
            url: window.location.href
        })
        .then(() => console.log('Shared successfully'))
        .catch(error => console.error('Error sharing:', error));
    } else {
        // Fallback to copying to clipboard
        navigator.clipboard.writeText(shareText)
            .then(() => showToast('Results copied to clipboard!'))
            .catch(err => console.error('Failed to copy text:', err));
    }
}

// Helper function to format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// UI Helper functions
function showLoading() {
    const calculateBtn = document.getElementById('calculate-btn');
    if (calculateBtn) {
        calculateBtn.disabled = true;
        calculateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Calculating...';
    }
}

function hideLoading() {
    const calculateBtn = document.getElementById('calculate-btn');
    if (calculateBtn) {
        calculateBtn.disabled = false;
        calculateBtn.innerHTML = 'Calculate Snow Day Chance';
    }
}

function showError(message) {
    // Create toast notification
    const toast = document.createElement('div');
    toast.className = 'toast toast-error';
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas fa-exclamation-circle"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    // Show toast
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    // Hide toast after 5 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 5000);
}

function showToast(message) {
    // Create toast notification
    const toast = document.createElement('div');
    toast.className = 'toast toast-success';
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    // Show toast
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    // Hide toast after 5 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 5000);
}

// Add toast styles
const toastStyles = document.createElement('style');
toastStyles.textContent = `
    .toast {
        position: fixed;
        bottom: 20px;
        right: 20px;
        background-color: white;
        color: #333;
        padding: 12px 20px;
        border-radius: 4px;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        z-index: 1000;
        transform: translateY(100px);
        opacity: 0;
        transition: all 0.3s ease;
        max-width: 350px;
    }
    
    .toast.show {
        transform: translateY(0);
        opacity: 1;
    }
    
    .toast-content {
        display: flex;
        align-items: center;
    }
    
    .toast-content i {
        margin-right: 10px;
        font-size: 1.2rem;
    }
    
    .toast-success i {
        color: #4caf50;
    }
    
    .toast-error i {
        color: #f44336;
    }
`;

document.head.appendChild(toastStyles);

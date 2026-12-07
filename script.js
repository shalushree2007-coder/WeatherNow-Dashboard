// Get HTML elements
const searchButton = document.getElementById("search-button");
const cityInput = document.getElementById("city-input");
const unitButton = document.getElementById("unit-toggle");

// Sample weather data
const sampleWeather = {
    current: {
        city: "Chennai",
        temperature: 32,
        condition: "sunny",
        humidity: 65,
        windSpeed: 12
    },

    daily: [
        { day: "Monday", temperature: 32, condition: "sunny" },
        { day: "Tuesday", temperature: 30, condition: "cloudy" },
        { day: "Wednesday", temperature: 29, condition: "rainy" },
        { day: "Thursday", temperature: 31, condition: "sunny" },
        { day: "Friday", temperature: 28, condition: "cloudy" },
        { day: "Saturday", temperature: 30, condition: "rainy" },
        { day: "Sunday", temperature: 33, condition: "sunny" }
    ]
};

// Temperature unit
let isCelsius = true;

// Convert Celsius to Fahrenheit
function convertTemperature(celsius) {
    if (isCelsius) {
        return celsius + "°C";
    } else {
        let fahrenheit = (celsius * 9 / 5) + 32;
        return fahrenheit.toFixed(1) + "°F";
    }
}

// Get weather emoji
function getWeatherEmoji(condition) {
    switch (condition.toLowerCase()) {
        case "sunny":
            return "☀️";

        case "cloudy":
            return "☁️";

        case "rainy":
            return "🌧️";

        case "snowy":
            return "❄️";

        case "stormy":
            return "⛈️";

        default:
            return "🌤️";
    }
}

// Display current weather
function renderCurrent(data) {
    const currentCard = document.getElementById("current-weather");

    currentCard.innerHTML = `
        <h2>${data.city}</h2>
        <h1>${convertTemperature(data.temperature)}
        ${getWeatherEmoji(data.condition)}</h1>
        <p>${data.condition}</p>
        <p>Wind Speed: ${data.windSpeed} km/h</p>
        <p>Humidity: ${data.humidity}%</p>
    `;
}

// Display seven-day forecast
function renderForecast(days) {
    const forecastContainer = document.getElementById("forecast-container");

    forecastContainer.innerHTML = "";

    days.forEach(day => {
        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${day.day}</h3>
            <h2>${getWeatherEmoji(day.condition)}</h2>
            <p>${convertTemperature(day.temperature)}</p>
            <p>${day.condition}</p>
        `;

        forecastContainer.appendChild(card);
    });
}

// Initial weather display
renderCurrent(sampleWeather.current);
renderForecast(sampleWeather.daily);

// Search button functionality
searchButton.addEventListener("click", function() {
    const city = cityInput.value.trim();

    if (city === "") {
        alert("Please enter a city name!");
    } else {
        alert("You searched for: " + city);
    }
});

// Celsius / Fahrenheit button functionality
unitButton.addEventListener("click", function() {

    isCelsius = !isCelsius;

    unitButton.textContent = isCelsius
        ? "Switch to °F"
        : "Switch to °C";

    renderCurrent(sampleWeather.current);
    renderForecast(sampleWeather.daily);

});

  

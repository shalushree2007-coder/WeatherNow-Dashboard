
  

// Get HTML elements
const searchButton = document.getElementById("search-button");
const cityInput = document.getElementById("city-input");
const unitButton = document.getElementById("unit-toggle");

// Store weather data
let currentWeatherData = null;

// Temperature unit
let isCelsius = localStorage.getItem("weatherUnit") !== "fahrenheit";

// Store favourite cities
let savedCities = [];

try {
    savedCities = JSON.parse(
        localStorage.getItem("savedCities")
    ) || [];
} catch (error) {
    savedCities = [];
}

// Restore temperature button text
unitButton.textContent = isCelsius
    ? "Switch to °F"
    : "Switch to °C";


// Convert Celsius to Fahrenheit
function convertTemperature(celsius) {
    if (isCelsius) {
        return celsius.toFixed(1) + "°C";
    } else {
        const fahrenheit = (celsius * 9 / 5) + 32;
        return fahrenheit.toFixed(1) + "°F";
    }
}


// Get city coordinates
async function getCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to find city");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        return null;
    }

    return data.results[0];
}


// Get live weather using coordinates
async function getWeather(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather");
    }

    return await response.json();
}


// Format weather data
function formatWeatherData(location, data) {
    const current = {
        city: location.name,
        temperature: data.current.temperature_2m,
        weatherCode: data.current.weather_code,
        humidity: data.current.relative_humidity_2m,
        windSpeed: data.current.wind_speed_10m
    };

    const daily = data.daily.time.map((date, index) => ({
        day: new Date(date + "T00:00:00").toLocaleDateString(
            "en-US",
            { weekday: "long" }
        ),
        maxTemperature: data.daily.temperature_2m_max[index],
        minTemperature: data.daily.temperature_2m_min[index],
        weatherCode: data.daily.weather_code[index]
    }));

    return {
        current: current,
        daily: daily,
        latitude: location.latitude,
        longitude: location.longitude
    };
}


// Get weather emoji
function getWeatherEmoji(code) {
    if (code === 0) return "☀️";
    else if (code === 1) return "🌤️";
    else if (code === 2) return "⛅";
    else if (code === 3) return "☁️";
    else if (code === 45 || code === 48) return "🌫️";
    else if (code >= 51 && code <= 67) return "🌧️";
    else if (code >= 71 && code <= 77) return "❄️";
    else if (code >= 80 && code <= 82) return "🌦️";
    else if (code >= 85 && code <= 86) return "❄️";
    else if (code >= 95 && code <= 99) return "⛈️";
    else return "🌤️";
}


// Display current weather and Save City button
function renderCurrent(data) {
    const currentCard = document.getElementById("current-weather");

    currentCard.innerHTML = `
        <h2>${data.city}</h2>

        <button type="button" id="save-city-button">
            ⭐ Save City
        </button>

        <h1>
            ${convertTemperature(data.temperature)}
            ${getWeatherEmoji(data.weatherCode)}
        </h1>

        <p>Weather Code: ${data.weatherCode}</p>
        <p>Wind Speed: ${data.windSpeed} km/h</p>
        <p>Humidity: ${data.humidity}%</p>
    `;

    document.getElementById("save-city-button")
        .addEventListener("click", saveCurrentCity);
}


// Display seven-day forecast
function renderForecast(days) {
    const forecastContainer =
        document.getElementById("forecast-container");

    forecastContainer.innerHTML = "";

    days.forEach(day => {
        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${day.day}</h3>
            <h2>${getWeatherEmoji(day.weatherCode)}</h2>
            <p>Max: ${convertTemperature(day.maxTemperature)}</p>
            <p>Min: ${convertTemperature(day.minTemperature)}</p>
        `;

        forecastContainer.appendChild(card);
    });
}


// Display saved cities
function renderSavedCities() {
    const container = document.getElementById("favorites-container");

    if (!container) return;

    container.innerHTML = "";

    savedCities.forEach((city, index) => {
        const chip = document.createElement("div");
        chip.className = "favorite-chip";

        const cityButton = document.createElement("button");
        cityButton.type = "button";
        cityButton.textContent = city.name;

        cityButton.addEventListener("click", function() {
            loadSavedCity(city);
        });

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "×";
        removeButton.setAttribute(
            "aria-label",
            "Remove " + city.name
        );

        removeButton.addEventListener("click", function() {
            removeSavedCity(index);
        });

        chip.appendChild(cityButton);
        chip.appendChild(removeButton);

        container.appendChild(chip);
    });
}


// Save current city
function saveCurrentCity() {
    if (!currentWeatherData) return;

    const cityName = currentWeatherData.current.city;

    const alreadySaved = savedCities.some(city =>
        city.name.toLowerCase() === cityName.toLowerCase()
    );

    if (alreadySaved) {
        alert("City is already saved!");
        return;
    }

    savedCities.push({
        name: cityName,
        latitude: currentWeatherData.latitude,
        longitude: currentWeatherData.longitude
    });

    localStorage.setItem(
        "savedCities",
        JSON.stringify(savedCities)
    );

    renderSavedCities();

    alert(cityName + " saved successfully!");
}


// Remove saved city
function removeSavedCity(index) {
    savedCities.splice(index, 1);

    localStorage.setItem(
        "savedCities",
        JSON.stringify(savedCities)
    );

    renderSavedCities();
}


// Load a saved city directly using coordinates
async function loadSavedCity(city) {
    try {
        document.getElementById("current-weather").innerHTML =
            "<h2>Loading...</h2>";

        document.getElementById("forecast-container").innerHTML = "";

        const weather = await getWeather(
            city.latitude,
            city.longitude
        );

        const location = {
            name: city.name,
            latitude: city.latitude,
            longitude: city.longitude
        };

        currentWeatherData = formatWeatherData(location, weather);

        renderCurrent(currentWeatherData.current);
        renderForecast(currentWeatherData.daily);

        cityInput.value = city.name;

        localStorage.setItem("lastCity", city.name);
    } catch (error) {
        document.getElementById("current-weather").innerHTML =
            "<h2>Unable to load weather. Please check your internet connection.</h2>";
    }
}


// Search city
async function searchCity(city) {
    if (city.trim() === "") {
        alert("Please enter a city name!");
        return;
    }

    try {
        searchButton.disabled = true;

        document.getElementById("current-weather").innerHTML =
            "<h2>Loading...</h2>";

        document.getElementById("forecast-container").innerHTML = "";

        const location = await getCoordinates(city);

        if (!location) {
            throw new Error("City not found");
        }

        const weather = await getWeather(
            location.latitude,
            location.longitude
        );

        currentWeatherData = formatWeatherData(location, weather);

        renderCurrent(currentWeatherData.current);
        renderForecast(currentWeatherData.daily);

        cityInput.value = location.name;

        // Remember last searched city
        localStorage.setItem("lastCity", location.name);

    } catch (error) {
        currentWeatherData = null;

        document.getElementById("current-weather").innerHTML =
            `<h2>${error.message === "City not found"
                ? "City not found"
                : "Unable to load weather. Please check your internet connection."}</h2>`;
    } finally {
        searchButton.disabled = false;
    }
}


// Search button functionality
searchButton.addEventListener("click", function() {
    searchCity(cityInput.value);
});


// Press Enter to search
cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchCity(cityInput.value);
    }
});


// Celsius / Fahrenheit button
unitButton.addEventListener("click", function() {
    isCelsius = !isCelsius;

    unitButton.textContent = isCelsius
        ? "Switch to °F"
        : "Switch to °C";

    localStorage.setItem(
        "weatherUnit",
        isCelsius ? "celsius" : "fahrenheit"
    );

    if (currentWeatherData !== null) {
        renderCurrent(currentWeatherData.current);
        renderForecast(currentWeatherData.daily);
    }
});


// Load saved cities and last searched city on page opening
renderSavedCities();

const lastCity = localStorage.getItem("lastCity");

if (lastCity) {
    cityInput.value = lastCity;
    searchCity(lastCity);
}

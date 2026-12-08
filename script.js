


// Get HTML elements
const searchButton = document.getElementById("search-button");
const cityInput = document.getElementById("city-input");
const unitButton = document.getElementById("unit-toggle");

// Store live weather data
let currentWeatherData = null;

// Temperature unit
let isCelsius = true;


// Convert Celsius to Fahrenheit
function convertTemperature(celsius) {
    if (isCelsius) {
        return celsius.toFixed(1) + "°C";
    } else {
        let fahrenheit = (celsius * 9 / 5) + 32;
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


// Get live weather
async function getWeather(lat, lon) {

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather");
    }

    return await response.json();
}


// Convert API data into our format
function formatWeatherData(city, data) {

    const current = {
        city: city,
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
        daily: daily
    };
}


// Get weather emoji using weather codes

function getWeatherEmoji(code) {

    if (code === 0) {
        return "☀️";
    }
    else if (code === 1) {
        return "🌤️";
    }
    else if (code === 2) {
        return "⛅";
    }
    else if (code === 3) {
        return "☁️";
    }
    else if (code === 45 || code === 48) {
        return "🌫️";
    }
    else if (code >= 51 && code <= 67) {
        return "🌧️";
    }
    else if (code >= 71 && code <= 77) {
        return "❄️";
    }
    else if (code >= 80 && code <= 82) {
        return "🌦️";
    }
    else if (code >= 85 && code <= 86) {
        return "❄️";
    }
    else if (code >= 95 && code <= 99) {
        return "⛈️";
    }
    else {
        return "🌤️";
    }
}

// Display current weather
function renderCurrent(data) {

    const currentCard = document.getElementById("current-weather");

    currentCard.innerHTML = `
        <h2>${data.city}</h2>

        <h1>
            ${convertTemperature(data.temperature)}
            ${getWeatherEmoji(data.weatherCode)}
        </h1>

        <p>Weather Code: ${data.weatherCode}</p>
        <p>Wind Speed: ${data.windSpeed} km/h</p>
        <p>Humidity: ${data.humidity}%</p>
    `;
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


// Search button functionality
searchButton.addEventListener("click", async function() {

    const city = cityInput.value.trim();

    if (city === "") {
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

        const formattedData = formatWeatherData(
            location.name,
            weather
        );

        currentWeatherData = formattedData;

        renderCurrent(formattedData.current);

        renderForecast(formattedData.daily);

    }

    catch (error) {

        currentWeatherData = null;

        document.getElementById("current-weather").innerHTML =
            `<h2>${error.message === "City not found"
                ? "City not found"
                : "Unable to load weather. Please check your internet connection."}</h2>`;

    }

    finally {

        searchButton.disabled = false;

    }

});


// Celsius / Fahrenheit button functionality
unitButton.addEventListener("click", function() {

    isCelsius = !isCelsius;

    unitButton.textContent = isCelsius
        ? "Switch to °F"
        : "Switch to °C";

    if (currentWeatherData !== null) {

        renderCurrent(currentWeatherData.current);

        renderForecast(currentWeatherData.daily);

    }

});
  

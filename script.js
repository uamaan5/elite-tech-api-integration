const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const message = document.getElementById("message");
const weatherResult = document.getElementById("weatherResult");
const searchButton = document.getElementById("searchButton");
const cityChoices = document.getElementById("cityChoices");
const unitToggle = document.getElementById("unitToggle");
const locationButton = document.getElementById("locationButton");

let isCelsius = true;
let latestWeather = null;
let latestLocation = null;
let requestController = null;

const weatherCodes = {
    0:["Clear sky","☀️"],1:["Mainly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],
    45:["Fog","🌫️"],48:["Rime fog","🌫️"],51:["Light drizzle","🌦️"],53:["Drizzle","🌦️"],55:["Dense drizzle","🌧️"],
    56:["Freezing drizzle","🌧️"],57:["Freezing drizzle","🌧️"],61:["Slight rain","🌦️"],63:["Moderate rain","🌧️"],65:["Heavy rain","🌧️"],
    66:["Freezing rain","🌧️"],67:["Heavy freezing rain","🌧️"],71:["Slight snow","🌨️"],73:["Snow","❄️"],75:["Heavy snow","❄️"],
    77:["Snow grains","❄️"],80:["Rain showers","🌦️"],81:["Rain showers","🌧️"],82:["Heavy showers","⛈️"],
    85:["Snow showers","🌨️"],86:["Heavy snow showers","❄️"],95:["Thunderstorm","⛈️"],96:["Thunderstorm with hail","⛈️"],99:["Thunderstorm with hail","⛈️"]
};

function showMessage(text, isError = false) {
    message.textContent = text;
    message.classList.toggle("error", isError);
}

function toDisplayTemp(value) {
    return Math.round(isCelsius ? value : value * 9 / 5 + 32);
}

function formatTime(value) {
    return value ? value.slice(-5) : "--";
}

function weatherInfo(code) {
    return weatherCodes[code] || ["Weather conditions","🌡️"];
}

function renderWeather() {
    if (!latestWeather || !latestLocation) return;
    const current = latestWeather.current;
    const daily = latestWeather.daily;
    const [description, icon] = weatherInfo(current.weather_code);

    document.getElementById("cityName").textContent = latestLocation.name;
    document.getElementById("countryName").textContent = [latestLocation.admin1, latestLocation.country].filter(Boolean).join(", ");
    document.getElementById("temperature").textContent = toDisplayTemp(current.temperature_2m);
    document.getElementById("temperatureUnit").textContent = isCelsius ? "°C" : "°F";
    document.getElementById("condition").textContent = description;
    document.getElementById("weatherIcon").textContent = icon;
    document.getElementById("feelsLike").textContent = `Feels like ${toDisplayTemp(current.apparent_temperature)}°${isCelsius ? "C" : "F"}`;
    document.getElementById("humidity").textContent = `${current.relative_humidity_2m}%`;
    document.getElementById("windSpeed").textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    document.getElementById("cloudCover").textContent = `${current.cloud_cover}%`;
    document.getElementById("rainChance").textContent = `${daily.precipitation_probability_max[0] ?? 0}%`;
    document.getElementById("sunrise").textContent = formatTime(daily.sunrise[0]);
    document.getElementById("sunset").textContent = formatTime(daily.sunset[0]);
    document.getElementById("updatedAt").textContent = `Local time · ${formatTime(current.time)} · Open-Meteo live data`;

    document.getElementById("forecast").innerHTML = daily.time.map((date, index) => {
        const day = index === 0 ? "Today" : new Date(date + "T12:00:00").toLocaleDateString("en", {weekday:"short"});
        const [, dayIcon] = weatherInfo(daily.weather_code[index]);
        return `<div class="forecast-day">
            <p class="day">${day}</p>
            <div class="icon">${dayIcon}</div>
            <p class="range">${toDisplayTemp(daily.temperature_2m_max[index])}° <span style="color:#8b9bbc">${toDisplayTemp(daily.temperature_2m_min[index])}°</span></p>
            <p class="rain">☂ ${daily.precipitation_probability_max[index] ?? 0}%</p>
        </div>`;
    }).join("");

    const rain = daily.precipitation_probability_max[0] ?? 0;
    const temp = current.temperature_2m;
    let title = "Enjoy your day";
    let advice = "Conditions look fairly comfortable. Have a great day out!";
    if (rain >= 50) {
        title = "Keep an umbrella handy";
        advice = `There is a ${rain}% chance of precipitation today. Carry an umbrella if you're heading outside.`;
    } else if (temp >= 34) {
        title = "Stay cool and hydrated";
        advice = "It is quite warm outside. Drink water regularly and try to avoid direct midday sunshine.";
    } else if (temp <= 10) {
        title = "Layer up before heading out";
        advice = "It is chilly today. A warm jacket will make your time outdoors more comfortable.";
    } else if (current.wind_speed_10m >= 30) {
        title = "A breezy day ahead";
        advice = "Winds are fairly strong. Secure light outdoor items and take care while cycling.";
    } else if (current.weather_code === 0 || current.weather_code === 1) {
        title = "Great time to get outside";
        advice = "Clear skies are a lovely excuse for a walk or some outdoor plans.";
    }
    document.getElementById("adviceTitle").textContent = title;
    document.getElementById("weatherAdvice").textContent = advice;
}

async function loadWeather(location) {
    if (requestController) requestController.abort();
    requestController = new AbortController();
    const signal = requestController.signal;
    searchButton.disabled = true;
    locationButton.disabled = true;
    cityChoices.classList.add("hidden");
    weatherResult.classList.add("hidden");
    showMessage("Fetching live weather...");
    try {
        const url = new URL("https://api.open-meteo.com/v1/forecast");
        url.search = new URLSearchParams({
            latitude: location.latitude,
            longitude: location.longitude,
            current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,cloud_cover,wind_speed_10m",
            daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",
            timezone: "auto",
            forecast_days: "5"
        });
        const response = await fetch(url, {signal});
        if (!response.ok) throw new Error("Weather service is unavailable. Please try again.");
        latestWeather = await response.json();
        latestLocation = location;
        renderWeather();
        weatherResult.classList.remove("hidden");
        showMessage("Weather updated successfully.");
    } catch (error) {
        if (error.name !== "AbortError") showMessage(error.message || "Something went wrong. Please try again.", true);
    } finally {
        searchButton.disabled = false;
        locationButton.disabled = false;
    }
}

async function searchCity(city) {
    if (!city) return;
    if (requestController) requestController.abort();
    showMessage("Finding your city...");
    cityChoices.classList.add("hidden");
    try {
        const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({name:city,count:5,language:"en",format:"json"})}`);
        if (!response.ok) throw new Error("City search is unavailable. Try again.");
        const data = await response.json();
        if (!data.results?.length) throw new Error("City not found. Check the spelling and try again.");
        if (data.results.length > 1) {
            cityChoices.innerHTML = "";
            data.results.forEach(place => {
                const button = document.createElement("button");
                button.type = "button";
                button.textContent = [place.name, place.admin1, place.country].filter(Boolean).join(", ");
                button.addEventListener("click", () => loadWeather(place));
                cityChoices.appendChild(button);
            });
            cityChoices.classList.remove("hidden");
            showMessage("We found a few matches. Choose the correct city.");
        } else {
            loadWeather(data.results[0]);
        }
    } catch (error) {
        showMessage(error.message || "Unable to search for this city.", true);
    }
}

weatherForm.addEventListener("submit", event => {
    event.preventDefault();
    searchCity(cityInput.value.trim());
});

unitToggle.addEventListener("click", () => {
    isCelsius = !isCelsius;
    unitToggle.innerHTML = isCelsius ? "°C <span>/</span> °F" : "°F <span>/</span> °C";
    renderWeather();
});

locationButton.addEventListener("click", () => {
    if (!navigator.geolocation) {
        showMessage("Geolocation is not supported by this browser.", true);
        return;
    }
    showMessage("Getting your location...");
    navigator.geolocation.getCurrentPosition(async position => {
        try {
            const {latitude, longitude} = position.coords;
            const response = await fetch(`https://geocoding-api.open-meteo.com/v1/reverse?latitude=${latitude}&longitude=${longitude}&language=en&format=json`);
            const data = await response.json();
            const place = data.results?.[0] || {name:"Your location",latitude,longitude,country:"Current location"};
            place.latitude = latitude;
            place.longitude = longitude;
            loadWeather(place);
        } catch {
            loadWeather({name:"Your location",latitude:position.coords.latitude,longitude:position.coords.longitude,country:"Current location"});
        }
    }, () => showMessage("Location access was denied. You can search for a city instead.", true), {timeout:10000});
});

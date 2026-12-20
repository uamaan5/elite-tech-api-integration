# ✦ SkyCast — Weather Dashboard

A responsive weather dashboard built for the **Elite Tech Intern – API Integration** project. SkyCast uses the Open-Meteo Geocoding and Forecast APIs to turn a city search or current location into a live weather experience.

## Features

- Search for a city and choose between multiple matching locations
- Live temperature, feels-like temperature, humidity, wind speed and cloud cover
- Five-day forecast with daily high/low temperatures and precipitation probability
- Sunrise and sunset times
- Celsius/Fahrenheit toggle without another API request
- Browser geolocation to check weather near the user
- Contextual weather suggestions based on rain, temperature and wind
- Responsive dark glass-style dashboard for desktop and mobile
- Loading, empty, invalid-city and API error states
- No API key required

## Technologies

- HTML5 and CSS3
- Vanilla JavaScript (ES6)
- Fetch API, async/await and JSON
- Open-Meteo Geocoding API
- Open-Meteo Forecast API
- Browser Geolocation API

## Project structure

```text
elite-tech-api-integration/
├── index.html
├── style.css
├── script.js
├── README.md
└── .gitignore
```

## How it works

1. The user searches for a city or shares browser location.
2. The Geocoding API finds matching places and their latitude/longitude.
3. The Forecast API receives those coordinates and returns current conditions plus five days of daily forecast data.
4. JavaScript renders the response in the dashboard.
5. The temperature toggle converts Celsius/Fahrenheit locally, while weather suggestions are generated from the returned weather values.

## Run locally

1. Clone or download this repository.
2. Open the folder in VS Code.
3. Run `index.html` with Live Server, or open it in a modern browser.
4. Search for a city such as Delhi, Mumbai, London or Tokyo.

Allow location access if you want to use the current-location feature. Browser geolocation generally requires HTTPS or localhost.

## API endpoints

- Geocoding: https://geocoding-api.open-meteo.com/v1/search
- Forecast: https://api.open-meteo.com/v1/forecast

## Learning outcomes

This project demonstrates external API integration, query parameters, asynchronous requests, JSON parsing, DOM manipulation, responsive UI development, browser geolocation and client-side unit conversion.

**Internship:** Elite Tech Intern  
**Task:** API Integration  
**Project:** SkyCast Weather Dashboard

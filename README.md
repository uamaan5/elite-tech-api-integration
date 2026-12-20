# ✦ SkyCast — Weather Dashboard

A responsive weather dashboard for the **Elite Tech Intern – API Integration** project. SkyCast uses Open-Meteo weather, geocoding and air-quality APIs to provide live conditions and useful forecast insights.

## Features

- Search for cities and choose between matching locations
- Current temperature, feels-like temperature, humidity, wind and cloud cover
- Five-day forecast and sunrise/sunset times
- Celsius/Fahrenheit conversion
- Browser geolocation
- Interactive 24-hour temperature chart drawn with the Canvas API
- Air quality panel with European AQI, PM2.5, PM10 and ozone
- Weather-condition animations for clear, cloudy, rainy and snowy conditions
- Local weather Q&A assistant using the loaded forecast (no LLM/API key)
- Forecast-based condition alerts for rain, wind, heat, cold and thunderstorms
- Dark/light theme with preference saved in local storage
- Responsive glass-style interface for desktop and mobile
- Loading, invalid-city and API error states

## Technologies

HTML5, CSS3, Vanilla JavaScript, Fetch API, Canvas API, Browser Geolocation API, Open-Meteo Geocoding API, Forecast API and Air Quality API.

## Project structure

```text
elite-tech-api-integration/
├── index.html
├── style.css
├── script.js
├── README.md
└── .gitignore
```

## Run locally

1. Clone or download this repository.
2. Open the folder in VS Code.
3. Run `index.html` with Live Server, or open it in a modern browser.
4. Search for a city such as Delhi, Mumbai, London or Tokyo.
5. Allow location access if you want to use the current-location feature.

Browser geolocation generally requires HTTPS or localhost. No API key is required for the Open-Meteo endpoints used here.

## API endpoints

- Geocoding: https://geocoding-api.open-meteo.com/v1/search
- Forecast: https://api.open-meteo.com/v1/forecast
- Air quality: https://air-quality-api.open-meteo.com/v1/air-quality

## Notes and limitations

- The weather assistant is a local rule-based helper, not a connected generative AI/LLM service.
- Weather alerts are simple forecast-derived informational flags, not official government or emergency alerts.
- The AQI panel displays the European Air Quality Index returned by Open-Meteo.
- Data availability and update frequency depend on the upstream Open-Meteo services.

## Internship

**Internship:** Elite Tech Intern  
**Task:** API Integration  
**Project:** SkyCast Weather Dashboard

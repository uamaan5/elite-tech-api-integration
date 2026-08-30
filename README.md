# 🌦️ Weather API Dashboard

A responsive weather dashboard developed for the **Elite Tech Intern – API Integration** project.

The webpage accepts a city name, fetches the city's coordinates from the Open-Meteo Geocoding API, then fetches current weather data from the Open-Meteo Forecast API and displays it dynamically.

## 🚀 Features

- Search weather by city name
- Live API data
- Temperature in Celsius
- Humidity
- Wind speed
- Cloud cover
- Weather condition
- Error handling for invalid cities/API failures
- Responsive design for desktop and mobile
- No API key required

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript (ES6)
- Fetch API
- Open-Meteo Public API

## 📁 Project Structure

```text
elite-tech-api-integration/
│
├── index.html
├── style.css
├── script.js
├── README.md
└── .gitignore
```

## 🔄 How It Works

1. User enters a city name.
2. JavaScript sends a request to the Open-Meteo Geocoding API.
3. The API returns latitude and longitude.
4. JavaScript uses those coordinates to call the Forecast API.
5. The Forecast API returns current weather data in JSON format.
6. JavaScript extracts the required values.
7. DOM elements are updated dynamically.
8. The user sees the live weather information.

## ▶️ How to Run

### Option 1 — VS Code

1. Download or clone this repository.
2. Open the project folder in VS Code.
3. Open `index.html` using Live Server.
4. Search for a city such as `Delhi`, `Mumbai`, or `London`.

### Option 2 — Direct browser

Open `index.html` in a modern browser. If your browser blocks local API requests, use VS Code Live Server.

## 🌐 APIs

- Open-Meteo Geocoding API: `https://geocoding-api.open-meteo.com/v1/search`
- Open-Meteo Forecast API: `https://api.open-meteo.com/v1/forecast`

## 📌 API Integration Concept

The project uses JavaScript's `fetch()` function:

```javascript
const response = await fetch(apiUrl);
const data = await response.json();
```

`fetch()` sends an HTTP request to the API, while `response.json()` converts the JSON response into a JavaScript object.

## 📱 Responsive Design

CSS media queries are used to make the dashboard usable on desktop, tablet, and mobile screens.

## 👨‍💻 Project Type

**Internship Project:** Elite Tech Intern  
**Task:** API Integration  
**Project:** Weather API Dashboard

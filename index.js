// Weather data comes from Open-Meteo (https://open-meteo.com/), which needs no API key.
const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

const form = document.querySelector(".search");
const cityInput = document.querySelector("#city");
const locationBtn = document.querySelector("#locationbtn");
const themeBtn = document.querySelector("#themebtn");
const themeIcon = document.querySelector("#theme-icon");
const statusText = document.querySelector(".status");
const weatherBox = document.querySelector(".weather");
const weatherIcon = document.querySelector(".weather-icon");
const forecastList = document.querySelector(".forecast");

// WMO weather codes used by Open-Meteo -> description and one of our icons.
function describe(code) {
    if (code === 0) return { text: "Clear sky", icon: "clear" };
    if (code === 1 || code === 2) return { text: "Partly cloudy", icon: "clouds" };
    if (code === 3) return { text: "Overcast", icon: "clouds" };
    if (code === 45 || code === 48) return { text: "Fog", icon: "mist" };
    if (code >= 51 && code <= 57) return { text: "Drizzle", icon: "drizzle" };
    if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { text: "Rain", icon: "rain" };
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { text: "Snow", icon: "snow" };
    if (code >= 95) return { text: "Thunderstorm", icon: "rain" };
    return { text: "Unknown", icon: "clouds" };
}

function setStatus(message, isError = false) {
    statusText.textContent = message;
    statusText.classList.toggle("error", isError);
    statusText.hidden = !message;
}

async function getJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`The weather service answered ${response.status}. Please try again.`);
    }
    return response.json();
}

async function findCity(name) {
    const url = `${GEOCODE_URL}?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;
    const data = await getJson(url);
    if (!data.results || data.results.length === 0) {
        throw new Error(`No city called "${name}" was found. Check the spelling and try again.`);
    }
    const place = data.results[0];
    const label = [place.name, place.admin1, place.country].filter(Boolean).join(", ");
    return { latitude: place.latitude, longitude: place.longitude, label };
}

async function showWeather(latitude, longitude, label) {
    const params = new URLSearchParams({
        latitude,
        longitude,
        current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,pressure_msl",
        daily: "weather_code,temperature_2m_max,temperature_2m_min",
        timezone: "auto",
        forecast_days: "6",
    });
    const data = await getJson(`${FORECAST_URL}?${params}`);
    const now = data.current;
    const sky = describe(now.weather_code);

    weatherIcon.src = `images/${sky.icon}.png`;
    weatherIcon.alt = sky.text;
    document.querySelector(".temperature").textContent = `${Math.round(now.temperature_2m)}°C`;
    document.querySelector(".condition").textContent = sky.text;
    document.querySelector(".city").textContent = label;
    document.querySelector(".lat").textContent = `${latitude.toFixed(2)}°`;
    document.querySelector(".lon").textContent = `${longitude.toFixed(2)}°`;
    document.querySelector(".feels-like").textContent = Math.round(now.apparent_temperature);
    document.querySelector(".humidity").textContent = `${now.relative_humidity_2m}%`;
    document.querySelector(".wind").textContent = `${Math.round(now.wind_speed_10m)} km/h`;
    document.querySelector(".pressure").textContent = `${Math.round(now.pressure_msl)} hPa`;

    // Skip today (index 0) and show the next five days.
    forecastList.replaceChildren();
    const days = data.daily;
    for (let i = 1; i < days.time.length; i++) {
        const day = describe(days.weather_code[i]);
        const name = new Date(`${days.time[i]}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short" });
        const item = document.createElement("li");
        const title = document.createElement("span");
        title.className = "day";
        title.textContent = name;
        const icon = document.createElement("img");
        icon.src = `images/${day.icon}.png`;
        icon.alt = day.text;
        icon.title = day.text;
        const temps = document.createElement("span");
        temps.className = "temps";
        temps.textContent = `${Math.round(days.temperature_2m_max[i])}° / ${Math.round(days.temperature_2m_min[i])}°`;
        item.append(title, icon, temps);
        forecastList.append(item);
    }

    weatherBox.hidden = false;
    setStatus("");
}

async function run(task, loadingMessage) {
    setStatus(loadingMessage);
    form.querySelectorAll("button, input").forEach((el) => (el.disabled = true));
    try {
        await task();
    } catch (error) {
        const offline = error instanceof TypeError;
        setStatus(offline ? "Could not reach the weather service. Check your internet connection." : error.message, true);
    } finally {
        form.querySelectorAll("button, input").forEach((el) => (el.disabled = false));
    }
}

function searchCity(name) {
    const city = name.trim();
    if (!city) {
        setStatus("Please type a city name.", true);
        return;
    }
    run(async () => {
        const place = await findCity(city);
        await showWeather(place.latitude, place.longitude, place.label);
        try { localStorage.setItem("lastCity", city); } catch (e) {}
    }, `Looking up ${city}…`);
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    searchCity(cityInput.value);
});

locationBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
        setStatus("Your browser cannot share its location.", true);
        return;
    }
    setStatus("Waiting for location permission…");
    navigator.geolocation.getCurrentPosition(
        (pos) => run(
            () => showWeather(pos.coords.latitude, pos.coords.longitude, "Your location"),
            "Getting the weather for your location…"
        ),
        () => setStatus("Location permission was denied. Search for a city instead.", true),
        { timeout: 10000 }
    );
});

function applyThemeIcon() {
    const dark = document.documentElement.classList.contains("dark-theme");
    themeIcon.src = dark ? "images/sun.png" : "images/moon.png";
}

themeBtn.addEventListener("click", () => {
    const dark = document.documentElement.classList.toggle("dark-theme");
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
    applyThemeIcon();
});

applyThemeIcon();

// Start with the last city searched, or Bhopal.
let startCity = "Bhopal";
try { startCity = localStorage.getItem("lastCity") || startCity; } catch (e) {}
cityInput.value = startCity;
searchCity(startCity);

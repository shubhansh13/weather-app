# Weather App

A small weather app in plain HTML, CSS and JavaScript. Search any city to see the
current weather and a 5-day forecast.

**Live demo:** https://shubhansh13.github.io/weather-app/

![Weather app in light and dark mode](screenshots/light-dark.png)

## Features

- Current temperature, "feels like", humidity, wind speed and pressure
- 5-day forecast with daily highs and lows
- City search with clear messages for a misspelt city or no internet connection
- "Use my location" button (asks the browser for permission)
- Light and dark mode, remembered between visits
- Works on phones as well as desktops
- No API key needed: weather data comes from [Open-Meteo](https://open-meteo.com/)

## How it works

1. The city name goes to the Open-Meteo **geocoding API**, which returns its latitude and
   longitude.
2. Those coordinates go to the Open-Meteo **forecast API**, which returns the current
   conditions and the daily forecast.
3. The app maps the WMO weather code in the response to an icon and a short description.

All of this happens in the browser with `fetch`, so there is no server and nothing to
install.

## Run it locally

```bash
git clone https://github.com/shubhansh13/weather-app.git
cd weather-app
```

Then open `index.html` in a browser. No build step and no API key.

## Tech

HTML · CSS (custom properties for theming, CSS grid) · JavaScript (`fetch`, `async`/`await`,
Geolocation API, `localStorage`)

## Credits

Weather data by [Open-Meteo](https://open-meteo.com/) (free for non-commercial use).

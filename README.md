# Weather CLI App

A simple Node.js command-line weather application using only built-in modules.

## Usage

Run the app with a city name as an argument:

```sh
node index.js "London"
node index.js Paris
```

## API
- Uses [Open-Meteo Geocoding API](https://geocoding-api.open-meteo.com/v1/search) to geocode city names
- Uses [Open-Meteo Weather API](https://open-meteo.com/en/docs) for current weather (no API key required)

## Files
- `index.js`: Main CLI entry point (reads city from arguments)
- `api.js`: Handles API calls and weather formatting

---

**Note:** Handles errors for missing arguments, city not found, and network failures. No API key required.

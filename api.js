// api.js
// Handles weather API calls using built-in Node.js modules only

import https from 'https';

/**
 * Makes an HTTPS GET request and parses the response as JSON.
 * @param {string} url - The URL to request.
 * @returns {Promise<Object>} - Resolves with the parsed JSON object.
 */
function httpsGetJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json);
        } catch (e) {
          reject(new Error('Invalid JSON response.'));
        }
      });
    }).on('error', (err) => {
      reject(err);
    });
  });
}


/**
 * Gets the current weather for a given city using Open-Meteo APIs.
 * @param {string} city - The city name to search for.
 * @returns {Promise<string>} - Resolves with a formatted weather string.
 * @throws {Error} - Throws with code 'CITY_NOT_FOUND', 'NETWORK_ERROR', or 'NO_CITY'.
 */
export async function getWeatherForCity(city) {
  if (!city) {
    const err = new Error('City name is required.');
    err.code = 'NO_CITY';
    throw err;
  }
  // Step 1: Geocode city
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
  let geoData;
  try {
    geoData = await httpsGetJson(geoUrl);
  } catch (e) {
    const err = new Error('Network error during geocoding.');
    err.code = 'NETWORK_ERROR';
    throw err;
  }
  if (!geoData.results || geoData.results.length === 0) {
    const err = new Error(`City not found: ${city}`);
    err.code = 'CITY_NOT_FOUND';
    throw err;
  }
  const { name, country, latitude, longitude } = geoData.results[0];
  // Step 2: Fetch weather
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;
  let weatherData;
  try {
    weatherData = await httpsGetJson(weatherUrl);
  } catch (e) {
    const err = new Error('Network error during weather fetch.');
    err.code = 'NETWORK_ERROR';
    throw err;
  }
  if (!weatherData.current_weather) {
    const err = new Error('Weather data unavailable.');
    err.code = 'NO_WEATHER';
    throw err;
  }
  const temp = weatherData.current_weather.temperature;
  const code = weatherData.current_weather.weathercode;
  const desc = weatherCodeToDescription(code);
  // Use degree symbol and clear labels
  return `\x1b[36mLocation:\x1b[0m ${name}, ${country}\n\x1b[36mTemperature:\x1b[0m ${temp}°C\n\x1b[36mCondition:\x1b[0m ${desc}`;
}

/**
 * Maps Open-Meteo weather codes to human-readable descriptions.
 * @param {number} code - The weather code from Open-Meteo.
 * @returns {string} - The weather description.
 */
function weatherCodeToDescription(code) {
  const map = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Drizzle',
    55: 'Dense drizzle',
    56: 'Light freezing drizzle',
    57: 'Freezing drizzle',
    61: 'Slight rain',
    63: 'Rain',
    65: 'Heavy rain',
    66: 'Light freezing rain',
    67: 'Freezing rain',
    71: 'Slight snow fall',
    73: 'Snow fall',
    75: 'Heavy snow fall',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail',
  };
  return map[code] || 'Unknown';
}

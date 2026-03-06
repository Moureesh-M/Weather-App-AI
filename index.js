// index.js
// Entry point for the CLI weather app
import { getWeatherForCity } from './api.js';

/**
 * Entry point for the weather CLI app.
 * Reads city name from command-line arguments and displays weather info.
 */
async function main() {
  const [, , ...args] = process.argv;
  const city = args.join(' ').trim();
  if (!city) {
    console.error('\n\x1b[31mError:\x1b[0m No city name provided.');
    console.error('Usage: node index.js <city name>');
    process.exit(1);
  }
  try {
    const weather = await getWeatherForCity(city);
    // Add a separating line and use degree symbol
    console.log('\n==============================');
    console.log(weather);
    console.log('==============================\n');
  } catch (err) {
    if (err && err.code === 'CITY_NOT_FOUND') {
      console.error(`\x1b[31mError:\x1b[0m City not found: ${city}`);
    } else if (err && err.code === 'NETWORK_ERROR') {
      console.error('\x1b[31mError:\x1b[0m Network request failed. Please check your connection.');
    } else {
      console.error('\x1b[31mError:\x1b[0m', err.message || err);
    }
    process.exit(1);
  }
}

main();

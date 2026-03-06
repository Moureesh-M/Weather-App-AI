import { getWeatherForCity } from './api.js';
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

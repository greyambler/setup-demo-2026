import { ApiGetWeather, ApiGetGeo } from '../../api';

export class WeatherShowCard {
  #eventBus;
  #element;

  constructor(element, eventBus) {
    this.#eventBus = eventBus;
    this.#element = element;

    this.#element.innerHTML = `
    <section class="weather-section">
      <div class="card">
        <div id="weatherData">
          <div class="weather-header">
            <div>
              <h2 id="cityName">London</h2>
              <p id="currentDateTime">Monday, April 29, 2025</p>
            </div>
            <div class="last-updated">
              <i class="fas fa-history"></i>
              <span id="lastUpdated">Updated just now</span>
            </div>
          </div>
          <div class="weather-content">
            <div class="current-weather">
              <div class="weather-primary">
                <div class="weather-icon">
                  <img src="https://openweathermap.org/img/wn/04d@2x.png" alt="Weather condition" />
                </div>
                <div>
                  <div class="temperature">15°C</div>
                  <div class="weather-description">Broken Clouds</div>
                </div>
              </div>
              <div class="weather-details">
                <div class="weather-detail">
                  <i class="fas fa-wind"></i>
                  <div>
                    <p>Wind</p>
                    <p class="wind_speed">4.1 m/s</p>
                  </div>
                </div>
                <div class="weather-detail">
                  <i class="fas fa-tint"></i>
                  <div>
                    <p>Humidity</p>
                    <p class="humidity">76%</p>
                  </div>
                </div>
                <div class="weather-detail">
                  <i class="fas fa-compress-alt"></i>
                  <div>
                    <p>Pressure</p>
                    <p class="pressure">1015 hPa</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div id="spinner_div" class="state-container hidden">
          <div class="spinner" role="status" aria-label="loading">
            <span class="sr-only">Loading...</span>
          </div>
          <p>Loading weather data...</p>
        </div>
        <div id="error_div" class="state-container hidden">
          <div class="state-icon error">
            <i class="fas fa-exclamation-circle"></i>
          </div>
          <h3>Unable to fetch weather data</h3>
          <p>City not found. Please check the spelling and try again.</p>
          <button id="tryAgaunButton" class="btn-primary">Try Again</button>
        </div>
      </div>
    </section>
      `;

    this.#eventBus.on('CityInputForm:add', async (cityName) => {
      const state_containerEl = element.querySelector('#spinner_div');
      state_containerEl.classList.remove('hidden');
      getWeather(cityName, this.#eventBus, this.#element);
    });

    this.#eventBus.on('MapCard:mapLoad', (isMapLoad) => {
      const state_containerEl = element.querySelector('#spinner_div');
      if (isMapLoad) state_containerEl.classList.add('hidden');
    });
  }
}

const getWeather = async (cityName, eventBus, element) => {
  const spinner = element.querySelector('#spinner_div');
  const errorBox = element.querySelector('#error_div');

  try {
    const dataWeather = await ApiGetWeather(cityName);

    if (!dataWeather) {
      errorBox.classList.remove('hidden');
      return;
    }

    const dataLocation = await ApiGetGeo();

    eventBus.emit(
      'WeatherShowCard:data',
      JSON.stringify({
        dataWeather,
        localUser: {
          lon_mark: dataLocation ? dataLocation.longitude : dataWeather.coord.lon,
          lat_mark: dataLocation ? dataLocation.latitude : dataWeather.coord.lat,
        },
      }),
    );

    element.querySelector('#cityName').textContent = cityName;
    errorBox.classList.add('hidden');
    setControlPage(dataWeather, element);
  } catch {
    errorBox.classList.remove('hidden');
  } finally {
    spinner.classList.add('hidden');
  }
};

const setControlPage = (data, element) => {
  const current_dateTimeEl = element.querySelector('#currentDateTime');
  const temperatureEl = element.querySelector('.temperature');
  const weather_descriptionEl = element.querySelector('.weather-description');
  const wind_speedEl = element.querySelector('.wind_speed');
  const humidityEl = element.querySelector('.humidity');
  const pressureEl = element.querySelector('.pressure');

  if (!data) {
    current_dateTimeEl.textContent = '';
    temperatureEl.textContent = `-°C`;
    weather_descriptionEl.textContent = '';
    wind_speedEl.textContent = `- m/s`;
    humidityEl.textContent = `- %`;
    pressureEl.textContent = `- hPa`;
  } else {
    current_dateTimeEl.textContent =
      new Date().toLocaleTimeString() + ' - ' + new Date().toLocaleDateString();
    temperatureEl.textContent = `${data.main.temp}°C`;
    weather_descriptionEl.textContent = data.weather[0].description;
    wind_speedEl.textContent = `${data.wind.speed} m/s`;
    humidityEl.textContent = `${data.main.humidity} %`;
    pressureEl.textContent = `${data.main.pressure} hPa`;
  }
};

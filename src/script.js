const apiKey = import.meta.env.VITE_API_KEY;
const yandexKey = import.meta.env.VITE_MAP_KEY;

const cityFormEl = document.querySelector('#cityForm');
const input_cityInputEl = document.querySelector('#cityInput');
const cityNameEl = document.querySelector('#cityName');
const searchButtonEl = document.querySelector('#searchButton');
const stateContainerEl = document.querySelector('#spinner_div');
const errorEl = document.querySelector('#error_div');

const clearn_cityInputEl = document.querySelector('#clearn_cityInput');

const mapSectionEl = document.querySelector('.map-section');
const mapContainerEl = document.querySelector('.map-container');

// Находим контейнер div
const historyContainerEl = document.querySelector('.history-container');
const btnSecondaryEl = document.querySelector('.btn-secondary');
const btnTryAgaunButtoEl = document.querySelector('#tryAgaunButton');

btnTryAgaunButtoEl.addEventListener('click', (event) => {
  event.preventDefault();

  errorEl.classList.add('hidden');
  loadDataCity();
});

btnSecondaryEl.addEventListener('click', (event) => {
  event.preventDefault();
  localStorage.removeItem('CITIES');
  GetListHistory();
});

window.addEventListener('load', function () {
  GetListHistory();
});

function GetListHistory() {
  if (historyContainerEl) {
    const divsToRemove = document.querySelectorAll('div.history-item');
    divsToRemove.forEach((div) => {
      div.remove();
    });
  }
  const cities = localStorage.getItem('CITIES');
  if (cities) {
    const citiesMassiv = cities.split(',');
    let i = 0;
    citiesMassiv.forEach((item) => {
      if (item !== '' && i < 10) {
        i++;
        const div_history_item = document.createElement('div');
        div_history_item.classList.add('history-item');

        const div_history_item_city = document.createElement('div');
        div_history_item_city.classList.add('history-item-city');

        const div_city_icon = document.createElement('div');
        div_city_icon.classList.add('city-icon');

        const div_i = document.createElement('i');
        div_i.classList.add('fas');
        div_i.classList.add('fa-map-marker-alt');
        div_city_icon.append(div_i);

        const div_city_info = document.createElement('div');
        div_city_info.classList.add('city-info');

        const h3El = document.createElement('h3');
        h3El.textContent = item; //'London, GB';

        div_city_info.append(h3El);

        div_history_item.append(div_history_item_city);
        div_history_item_city.append(div_city_icon);
        div_history_item_city.append(div_city_info);
        historyContainerEl.prepend(div_history_item);

        div_history_item.addEventListener('click', (event) => {
          event.preventDefault();
          input_cityInputEl.value = item;
        });
      }
    });
  }
}

clearn_cityInputEl.addEventListener('click', (event) => {
  event.preventDefault();
  input_cityInputEl.value = '';
  stateContainerEl.classList.remove('hidden');
});

input_cityInputEl.addEventListener('input', (event) => {
  event.preventDefault();
  const value = event.target.value;
  cityNameEl.textContent = value;
  searchButtonEl.disabled = input_cityInputEl.value === '';
});

cityFormEl.addEventListener('submit', (event) => {
  event.preventDefault();
  loadDataCity();
});

function loadDataCity() {
  const city_name = input_cityInputEl.value.trim();
  cityNameEl.textContent = city_name;
  const cities = localStorage.getItem('CITIES');
  if (city_name !== '') {
    if (cities) {
      const citiesMassiv = cities.split(',');
      if (!citiesMassiv.find((s) => s === city_name)) {
        citiesMassiv.push(city_name);
        localStorage.setItem('CITIES', citiesMassiv);
      }
    } else {
      localStorage.setItem('CITIES', city_name);
    }
  }
  stateContainerEl.classList.remove('hidden');
  GetListHistory();
  getWeather(city_name);
}

const lastUpdatedEl = document.querySelector('.last-updated');

lastUpdatedEl.addEventListener('click', (event) => {
  event.preventDefault();
  const city_name = input_cityInputEl.value;

  stateContainerEl.classList.remove('hidden');
  if (city_name !== '') {
    getWeather(city_name);
  }
});

async function getWeather(city_name) {
  if (city_name !== '') {
    fetch(
      `https://api.openweathermap.org/data/2.5/weather?units=metric&q=${city_name}&appid=${apiKey}`,
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error('Ошибка HTTP: ' + response.status);
        }
        return response.json();
      })
      .then(async (data) => {
        setControlPage(data);

        let dataLocal = undefined;
        try {
          dataLocal = await getGeo();
        } catch (error) {
          console.log(`Error: ${error}`);
        }

        getStaticMap(data, dataLocal);
      })
      .catch((error) => {
        stateContainerEl.classList.add('hidden');
        errorEl.classList.remove('hidden');
        mapSectionEl.classList.add('hidden');
        console.log(`Error: ${error}`);
      });
  }
}

async function getGeo() {
  const endpoints = [
    'https://get.geojs.io/v1/ip/geo.json',
    'https://ipapi.co/json/',
    'https://ipwho.is/',
  ];
  for (const url of endpoints) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (response.ok) return await response.json();
    } catch (e) {
      console.warn('Не удалось получить данные с', url, e);
    }
  }
  throw new Error('Ни один гео-сервис не ответил');
}

function getStaticMap(data, dataLocal) {
  //Карта
  const lon = data.coord.lon;
  const lat = data.coord.lat;

  let lon_mark = data.coord.lon;
  let lat_mark = data.coord.lat;

  if (dataLocal) {
    lon_mark = dataLocal.longitude;
    lat_mark = dataLocal.latitude;
  }

  const size_x = 450;
  const size_y = 450;
  const size_z = 12;

  const mapUrl =
    `https://static-maps.yandex.ru/v1?` +
    // `ll=37.620070,55.753630` +
    `ll=${lon},${lat}` +
    `&lang=ru_RU` +
    //Размер карты
    `&size=${size_x},${size_y}&z=${size_z}` +
    //Метки
    // `&pt=37.620070,55.753630` +
    `&pt=${lon_mark},${lat_mark}` +
    `,pmwtm1` +
    //Ключ
    `&apikey=${yandexKey}`;

  mapContainerEl.innerHTML = `<img src=${mapUrl} alt='Карта' />`;
  if (yandexKey) mapSectionEl.classList.remove('hidden');
}

function setControlPage(data) {
  const currentDateTimeEl = document.querySelector('#currentDateTime');
  const temperatureEl = document.querySelector('.temperature');
  const weather_descriptionEl = document.querySelector('.weather-description');
  const wind_speedEl = document.querySelector('.wind_speed');
  const humidityEl = document.querySelector('.humidity');
  const pressureEl = document.querySelector('.pressure');

  currentDateTimeEl.textContent =
    new Date().toLocaleTimeString() + ' - ' + new Date().toLocaleDateString();
  temperatureEl.textContent = `${data.main.temp}°C`;
  weather_descriptionEl.textContent = data.weather.description;
  wind_speedEl.textContent = `${data.wind.speed} m/s`;
  humidityEl.textContent = `${data.main.humidity} %`;
  pressureEl.textContent = `${data.main.pressure} hPa`;

  stateContainerEl.classList.add('hidden');
}

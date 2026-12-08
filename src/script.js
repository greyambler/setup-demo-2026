const apiKey = import.meta.env.VITE_API_KEY;
const yandexKey = import.meta.env.VITE_MAP_KEY;

const city_formEl = document.querySelector('#cityForm');
const input_city_inputEl = document.querySelector('#cityInput');
const city_nameEl = document.querySelector('#cityName');
const search_buttonEl = document.querySelector('#searchButton');
const state_containerEl = document.querySelector('#spinner_div');
const errorEl = document.querySelector('#error_div');

const clearn_city_inputEl = document.querySelector('#clearn_cityInput');

const map_sectionEl = document.querySelector('.map-section');
const map_containerEl = document.querySelector('.map-container');

// Находим контейнер div
const history_containerEl = document.querySelector('.history-container');
const btn_secondaryEl = document.querySelector('.btn-secondary');
const btn_try_agaun_buttoEl = document.querySelector('#tryAgaunButton');

const last_updatedEl = document.querySelector('.last-updated');

btn_try_agaun_buttoEl.addEventListener('click', (event) => {
  event.preventDefault();

  errorEl.classList.add('hidden');
  loadDataCity();
});

btn_secondaryEl.addEventListener('click', (event) => {
  event.preventDefault();
  localStorage.removeItem('CITIES');
  GetListHistory();
});

window.addEventListener('load', function () {
  GetListHistory();
});

clearn_city_inputEl.addEventListener('click', (event) => {
  event.preventDefault();
  input_city_inputEl.value = '';
  state_containerEl.classList.remove('hidden');
});

input_city_inputEl.addEventListener('input', (event) => {
  event.preventDefault();
  const value = event.target.value;
  city_nameEl.textContent = value;
  search_buttonEl.disabled = input_city_inputEl.value === '';
});

city_formEl.addEventListener('submit', (event) => {
  event.preventDefault();
  loadDataCity();
});

last_updatedEl.addEventListener('click', (event) => {
  event.preventDefault();
  const city_name = input_city_inputEl.value;

  state_containerEl.classList.remove('hidden');
  if (city_name) {
    setWeatherLocationMap(city_name);
  }
});

function GetListHistory() {
  if (history_containerEl) {
    const divsToRemove = document.querySelectorAll('div.history-item');
    divsToRemove.forEach((div) => {
      div.remove();
    });
  }
  const cities = localStorage.getItem('CITIES');
  if (cities) {
    const cities_massiv = cities.split(',');
    let i = 0;
    cities_massiv.forEach((item) => {
      if (item && i < 10) {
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
        history_containerEl.prepend(div_history_item);

        div_history_item.addEventListener('click', (event) => {
          event.preventDefault();
          input_city_inputEl.value = item;
        });
      }
    });
  }
}

function loadDataCity() {
  const city_name = input_city_inputEl.value.trim();
  city_nameEl.textContent = city_name;
  const cities = localStorage.getItem('CITIES');
  if (city_name) {
    if (cities) {
      const cities_massiv = cities.split(',');
      if (!cities_massiv.find((s) => s === city_name)) {
        cities_massiv.push(city_name);
        localStorage.setItem('CITIES', cities_massiv);
      }
    } else {
      localStorage.setItem('CITIES', city_name);
    }
  }
  state_containerEl.classList.remove('hidden');
  GetListHistory();
  setWeatherLocationMap(city_name);
}

async function setWeatherLocationMap(city_name) {
  try {
    let dataWeather = await getWeather(city_name);
    if (dataWeather) {
      //получение  погоды
      setControlPage(dataWeather);
      let localUser = {
        lon_mark: dataWeather.coord.lon,
        lat_mark: dataWeather.coord.lat,
      };

      //получение гео позиции пользхователя.
      let dataLocation = await getGeo();
      if (dataLocation) {
        localUser = {
          lon_mark: dataLocation.longitude,
          lat_mark: dataLocation.latitude,
        };
      }

      //Формирование карты.
      getStaticMap(dataWeather, localUser);
    } else {
      setControlPage(undefined);
    }
  } catch (error) {
    console.log(error);
    setControlPage(undefined);
  }
}

async function getWeather(city_name) {
  if (city_name) {
    return fetch(
      `https://api.openweathermap.org/data/2.5/weather?units=metric&q=${city_name}&appid=${apiKey}`,
    ).then((response) => {
      if (!response.ok) {
        throw new Error('Ошибка HTTP: ' + response.status);
      }
      return response.json();
    });
  } else {
    return undefined;
  }
}

async function getGeo() {
  const endpoints = [
    'https://get.geojs.io/v1/ip/geo.json',
    'https://ipapi.co/json',
    'https://ipwho.is',
  ];
  return Promise.allSettled(endpoints.map((url) => fetch(url))).then(async (results) => {
    const data1 = results[0].status === 'fulfilled' ? results[0].value : undefined;
    const data2 = results[1].status === 'fulfilled' ? results[1].value : undefined;
    const data3 = results[2].status === 'fulfilled' ? results[2].value : undefined;
    // console.log('results', results);

    if (data1) {
      return data1.json();
    } else if (data2) {
      return data2.json();
    } else if (data3) {
      return data3.json();
    } else {
      console.log('Ни один гео-сервис не ответил');
    }
  });
}

function getStaticMap(data, dataLocal) {
  //Карта
  const lon = data.coord.lon;
  const lat = data.coord.lat;

  let lon_mark = dataLocal.lon_mark;
  let lat_mark = dataLocal.lat_mark;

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

  map_containerEl.innerHTML = `<img src=${mapUrl} alt='Карта' />`;
  if (yandexKey) map_sectionEl.classList.remove('hidden');
}

function setControlPage(data) {
  const current_dateTimeEl = document.querySelector('#currentDateTime');
  const temperatureEl = document.querySelector('.temperature');
  const weather_descriptionEl = document.querySelector('.weather-description');
  const wind_speedEl = document.querySelector('.wind_speed');
  const humidityEl = document.querySelector('.humidity');
  const pressureEl = document.querySelector('.pressure');

  if (!data) {
    current_dateTimeEl.textContent = '';

    temperatureEl.textContent = `-°C`;
    weather_descriptionEl.textContent = '';
    wind_speedEl.textContent = `- m/s`;
    humidityEl.textContent = `- %`;
    pressureEl.textContent = `- hPa`;

    errorEl.classList.remove('hidden');
    state_containerEl.classList.remove('hidden');
  } else {
    current_dateTimeEl.textContent =
      new Date().toLocaleTimeString() + ' - ' + new Date().toLocaleDateString();
    temperatureEl.textContent = `${data.main.temp}°C`;
    weather_descriptionEl.textContent = data.weather.description;
    wind_speedEl.textContent = `${data.wind.speed} m/s`;
    humidityEl.textContent = `${data.main.humidity} %`;
    pressureEl.textContent = `${data.main.pressure} hPa`;

    errorEl.classList.add('hidden');
    state_containerEl.classList.add('hidden');
  }
}

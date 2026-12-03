const apiKey = import.meta.env.VITE_API_KEY;
// const googleKey = import.meta.env.VITE_GOOGL_KEY;

const cityFormEl = document.querySelector('#cityForm');
const input_cityInputEl = document.querySelector('#cityInput');
const cityNameEl = document.querySelector('#cityName');
const searchButtonEl = document.querySelector('#searchButton');
const stateContainerEl = document.querySelector('.state-container');

const clearn_cityInputEl = document.querySelector('#clearn_cityInput');

const mapContainerEl = document.querySelector('.map-container');

// Находим контейнер div
const historyContainerEl = document.querySelector('.history-container');
const btnSecondaryEl = document.querySelector('.btn-secondary');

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
  stateContainerEl.classList.remove('form_group_hide');
});

input_cityInputEl.addEventListener('input', (event) => {
  event.preventDefault();
  const value = event.target.value;
  cityNameEl.textContent = value;
  searchButtonEl.disabled = input_cityInputEl.value === '';
});

cityFormEl.addEventListener('submit', (event) => {
  event.preventDefault();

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
  stateContainerEl.classList.remove('form_group_hide');
  GetListHistory();
  getWeather(city_name);
});

const lastUpdatedEl = document.querySelector('.last-updated');

lastUpdatedEl.addEventListener('click', (event) => {
  event.preventDefault();
  const city_name = input_cityInputEl.value;

  stateContainerEl.classList.remove('form_group_hide');
  if (city_name !== '') {
    getWeather(city_name);
  }
});

function getWeather(city_name) {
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
      .then((data) => {
        const city_name = input_cityInputEl.value;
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

        stateContainerEl.classList.add('form_group_hide');

        //Карта
        const lon = data.coord.lon;
        const lat = data.coord.lat;
        mapContainerEl.innerHTML = `<img src="https://api.example.com/staticmap?center=40.7128,-74.0060&zoom=16&size=600x400&maptype=streets&markers=color:blue%7Clabel:S%7C${lon},${lat}" alt='Map of ${city_name}'/>`;
        //maps.googleapis.com/maps/api/staticmap?center=ШИРОТА,ДОЛГОТА&zoom=Z&size=WxH&key=ВАШ_API_KEY

        // const mapUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lon}&zoom=16&size=600x400&key=${googleKey}`;
        // mapContainerEl.innerHTML = `<img src=${mapUrl} alt='Map of ${city_name}'/>`;

        // const lat = 55.7558;
        // const lon = 37.6176;

        // const mapUrl = `https://api.example.com/staticmap?center=${lat},${lon}&zoom=14&size=600x400&key=${googleKey}`;

        // mapContainerEl.innerHTML = `<img src=${mapUrl} alt='Карта' />`;

        // const placeholder =
        //   'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="100%" height="100%" fill="#e0e0e0"/><text x="50%" y="50%" text-anchor="middle" fill="#666">Static Map Mock</text></svg>';
        // mapContainerEl.innerHTML = placeholder;
      })
      .catch((error) => {
        console.log(`Error: ${error}`);
      });
  }
}

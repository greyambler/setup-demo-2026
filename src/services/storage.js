export function saveDataLocal(key, value) {
  localStorage.setItem(key, value);
}

export function loadDataLocal(key, fallback) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function deleteDataLocal(key) {
  localStorage.removeItem(key);
}

export function addNewCity(eventBus) {
  eventBus.on('CityInputForm:add', (cityName) => {
    const city_name = cityName.trim();
    const cities = loadDataLocal('CITIES');
    if (!cities) {
      saveDataLocal('CITIES', city_name);
      eventBus.emit('storage:changed', city_name);
    } else {
      if (city_name) {
        const cities_massiv = cities.split(',');
        if (!cities_massiv.find((s) => s === city_name)) {
          cities_massiv.push(city_name);
          saveDataLocal('CITIES', cities_massiv);
          eventBus.emit('storage:changed', cities_massiv);
        }
      }
    }
  });
}

export function cleanCities(eventBus) {
  deleteDataLocal('CITIES');
  eventBus.emit('storage:changed', undefined);
}

export function loadCities(eventBus) {
  eventBus.emit('storage:load', localStorage.getItem('CITIES'));
}

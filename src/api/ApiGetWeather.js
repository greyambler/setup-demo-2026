const apiKey = import.meta.env.VITE_API_KEY;

//получение погоды по имени города
export const ApiGetWeather = async (city_name) => {
  if (!city_name) {
    return undefined;
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?units=metric&q=${city_name}&appid=${apiKey}`;

  const response = await fetch(url);

  if (!response.ok) {
    // Обрабатываем конкретные статусы
    if (response.status === 404) {
      throw new Error('Город не найден');
    }
    if (response.status === 401) {
      throw new Error('Неверный API-ключ');
    }
    throw new Error(`Ошибка HTTP: ${response.status} - ${response.statusText}`);
  }

  return await response.json();
};

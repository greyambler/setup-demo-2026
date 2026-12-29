// //получение геолокации пользователя
export const ApiGetGeo = async () => {
  const endpoints = [
    'https://get.geojs.io/v1/ip/geo.json',
    'https://ipapi.co/json',
    'https://ipwho.is',
  ];

  const results = await Promise.allSettled(endpoints.map((url) => fetch(url)));

  for (const result of results) {
    if (result.status === 'fulfilled') {
      if (result.value) {
        return result.value.json();
      }
    }
  }

  console.error('Все гео-сервисы не ответили');
  return null;
};

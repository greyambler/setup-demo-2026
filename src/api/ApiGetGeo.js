//получение геолокации пользователя
export const ApiGetGeo = async () => {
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
};

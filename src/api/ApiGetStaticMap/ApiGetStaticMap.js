const yandexKey = import.meta.env.VITE_MAP_KEY;

//получить статическую карту города по координатам
export const ApiGetStaticMap = async (data, dataLocal) => {
  //Карта
  const lon = data.coord.lon;
  const lat = data.coord.lat;

  let lon_mark = dataLocal.lon_mark;
  let lat_mark = dataLocal.lat_mark;

  const size_x = 450;
  const size_y = 450;
  const size_z = 12;

  const mapUrl =
    `https://static-maps.yandex.ru/v1?ll=${lon},${lat}&lang=ru_RU` +
    //Размер карты
    `&size=${size_x},${size_y}&z=${size_z}` +
    //Метки
    // `&pt=37.620070,55.753630` +
    `&pt=${lon_mark},${lat_mark}` +
    `,pmwtm1` +
    //Ключ
    `&apikey=${yandexKey}`;
  return `<img src=${mapUrl} alt='Карта' />`;
};

import { ApiGetGeo } from '../../api/ApiGetGeo/ApiGetGeo';

export async function userGeo(eventBus) {
  try {
    const geo = await getUserGeoy();
    eventBus.emit('userGeo:entered', geo);
  } catch (error) {
    console.error('userGeo: failed to get geolocation', error);
    eventBus.emit('userGeo:entered', { lon_mark: undefined, lat_mark: undefined });
  }
}

async function getUserGeoy() {
  let dataLocation = await ApiGetGeo();
  return {
    lon_mark: dataLocation?.longitude,
    lat_mark: dataLocation?.latitude,
  };
}

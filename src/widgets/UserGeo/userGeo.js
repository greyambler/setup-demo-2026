import { ApiGetGeo } from '../../api/ApiGetGeo/ApiGetGeo';

export function userGeo(eventBus) {
  eventBus.emit('userGeo:entered', getUserGeoy);
}

async function getUserGeoy() {
  let dataLocation = await ApiGetGeo();
  return {
    lon_mark: dataLocation?.longitude,
    lat_mark: dataLocation?.latitude,
  };
}

// MapCard.test.js — путь поправьте под своё дерево
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MapCard } from './MapCard';
import { ApiGetStaticMap } from '../../api';

vi.mock('../../api', () => ({
  ApiGetStaticMap: vi.fn(),
}));

const createEventBus = () => {
  const handlers = {};
  return {
    on: (event, cb) => (handlers[event] ??= []).push(cb),
    emit: (event, payload) => (handlers[event] ??= []).forEach((cb) => cb(payload)),
  };
};

const payload = JSON.stringify({
  dataWeather: { coord: { lon: -0.13, lat: 51.5 } },
  localUser: { lon_mark: 37.6, lat_mark: 55.7 },
});

let bus;
let root;

beforeEach(() => {
  document.body.innerHTML = '<div id="root"></div>';
  root = document.getElementById('root');
  bus = createEventBus();
});

afterEach(() => {
  vi.clearAllMocks();
  document.body.innerHTML = '';
});

describe('MapCard', () => {
  it('рендерится скрытым по умолчанию', () => {
    new MapCard(root, bus);
    expect(root.querySelector('.map-section').classList.contains('hidden')).toBe(true);
  });

  it('CityInputForm:add прячет секцию карты', () => {
    new MapCard(root, bus);
    root.querySelector('.map-section').classList.remove('hidden');

    bus.emit('CityInputForm:add');

    expect(root.querySelector('.map-section').classList.contains('hidden')).toBe(true);
  });

  it('при WeatherShowCard:data загружает карту и показывает секцию', async () => {
    ApiGetStaticMap.mockResolvedValue('<img src="map.png">');
    new MapCard(root, bus);

    bus.emit('WeatherShowCard:data', payload);

    const section = root.querySelector('.map-section');
    await vi.waitFor(() => {
      expect(ApiGetStaticMap).toHaveBeenCalledWith(
        { coord: { lon: -0.13, lat: 51.5 } },
        { lon_mark: 37.6, lat_mark: 55.7 },
      );
      expect(root.querySelector('.map-container').innerHTML).toBe('<img src="map.png">');
      expect(section.classList.contains('hidden')).toBe(false);
    });
  });

  it('эмитит MapCard:mapLoad со значением true при успешной загрузке', async () => {
    ApiGetStaticMap.mockResolvedValue('<img src="map.png">');
    const mapLoadSpy = vi.fn();
    bus.on('MapCard:mapLoad', mapLoadSpy);
    new MapCard(root, bus);

    bus.emit('WeatherShowCard:data', payload);

    await vi.waitFor(() => {
      expect(mapLoadSpy).toHaveBeenCalledWith(true);
    });
  });

  it('при пустой карте не эмитит MapCard:mapLoad, но показывает секцию', async () => {
    ApiGetStaticMap.mockResolvedValue('');
    const mapLoadSpy = vi.fn();
    bus.on('MapCard:mapLoad', mapLoadSpy);
    new MapCard(root, bus);

    bus.emit('WeatherShowCard:data', payload);

    await vi.waitFor(() => {
      expect(mapLoadSpy).not.toHaveBeenCalled();
      expect(root.querySelector('.map-section').classList.contains('hidden')).toBe(false);
    });
  });

  it('при ошибке ApiGetStaticMap логирует и прячет секцию', async () => {
    ApiGetStaticMap.mockRejectedValue(new Error('network down'));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    new MapCard(root, bus);

    bus.emit('WeatherShowCard:data', payload);

    await vi.waitFor(() => {
      expect(errorSpy).toHaveBeenCalled();
      expect(root.querySelector('.map-section').classList.contains('hidden')).toBe(true);
    });
  });
});

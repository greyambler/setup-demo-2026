// WeatherShowCard.test.js — путь поправьте под своё дерево
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { WeatherShowCard } from './WeatherShowCard';
import { ApiGetWeather, ApiGetGeo } from '../../api';

vi.mock('../../api', () => ({
  ApiGetWeather: vi.fn(),
  ApiGetGeo: vi.fn(),
}));

const createEventBus = () => {
  const handlers = {};
  return {
    on: (event, cb) => (handlers[event] ??= []).push(cb),
    emit: (event, payload) => (handlers[event] ??= []).forEach((cb) => cb(payload)),
  };
};

const weatherData = {
  coord: { lon: -0.13, lat: 51.5 },
  weather: [{ description: 'broken clouds' }],
  main: { temp: 15, humidity: 76, pressure: 1015 },
  wind: { speed: 4.1 },
};

const geoData = { longitude: 37.6, latitude: 55.7 };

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

describe('WeatherShowCard', () => {
  it('рендерится с дефолтными данными, spinner и error скрыты', () => {
    new WeatherShowCard(root, bus);

    expect(root.querySelector('#cityName').textContent).toBe('London');
    expect(root.querySelector('#spinner_div').classList.contains('hidden')).toBe(true);
    expect(root.querySelector('#error_div').classList.contains('hidden')).toBe(true);
  });

  it('CityInputForm:add показывает spinner и прячет error', () => {
    ApiGetWeather.mockReturnValue(new Promise(() => {})); // вечно ждём, spinner не спрячется
    new WeatherShowCard(root, bus);

    bus.emit('CityInputForm:add', 'London');

    expect(root.querySelector('#spinner_div').classList.contains('hidden')).toBe(false);
    expect(root.querySelector('#error_div').classList.contains('hidden')).toBe(true);
  });

  it('при успешном ответе эмитит WeatherShowCard:data и заполняет DOM', async () => {
    ApiGetWeather.mockResolvedValue(weatherData);
    ApiGetGeo.mockResolvedValue(geoData);
    const dataSpy = vi.fn();
    bus.on('WeatherShowCard:data', dataSpy);
    new WeatherShowCard(root, bus);

    bus.emit('CityInputForm:add', 'London');

    await vi.waitFor(() => {
      const payload = JSON.parse(dataSpy.mock.calls[0][0]);
      expect(ApiGetWeather).toHaveBeenCalledWith('London');
      expect(payload.localUser).toEqual({ lon_mark: 37.6, lat_mark: 55.7 });
      expect(root.querySelector('#cityName').textContent).toBe('London');
      expect(root.querySelector('.temperature').textContent).toBe('15°C');
      expect(root.querySelector('.weather-description').textContent).toBe('broken clouds');
      expect(root.querySelector('.wind_speed').textContent).toBe('4.1 m/s');
      expect(root.querySelector('.humidity').textContent).toBe('76 %');
      expect(root.querySelector('.pressure').textContent).toBe('1015 hPa');
      expect(root.querySelector('#spinner_div').classList.contains('hidden')).toBe(true);
    });
  });

  it('при ApiGetGeo = null берёт координаты из погоды', async () => {
    ApiGetWeather.mockResolvedValue(weatherData);
    ApiGetGeo.mockResolvedValue(null);
    const dataSpy = vi.fn();
    bus.on('WeatherShowCard:data', dataSpy);
    new WeatherShowCard(root, bus);

    bus.emit('CityInputForm:add', 'London');

    await vi.waitFor(() => {
      const payload = JSON.parse(dataSpy.mock.calls[0][0]);
      expect(payload.localUser).toEqual({ lon_mark: -0.13, lat_mark: 51.5 });
    });
  });

  it('при falsy-ответе показывает error и прячет spinner', async () => {
    ApiGetWeather.mockResolvedValue(undefined);
    new WeatherShowCard(root, bus);

    bus.emit('CityInputForm:add', 'Nowhere');

    await vi.waitFor(() => {
      expect(root.querySelector('#error_div').classList.contains('hidden')).toBe(false);
      expect(root.querySelector('#spinner_div').classList.contains('hidden')).toBe(true);
    });
  });

  it('при исключении из ApiGetWeather показывает error и прячет spinner', async () => {
    ApiGetWeather.mockRejectedValue(new Error('network down'));
    new WeatherShowCard(root, bus);

    bus.emit('CityInputForm:add', 'London');

    await vi.waitFor(() => {
      expect(root.querySelector('#error_div').classList.contains('hidden')).toBe(false);
      expect(root.querySelector('#spinner_div').classList.contains('hidden')).toBe(true);
    });
  });

  it('MapCard:mapLoad = true прячет spinner', () => {
    new WeatherShowCard(root, bus);
    root.querySelector('#spinner_div').classList.remove('hidden');

    bus.emit('MapCard:mapLoad', true);

    expect(root.querySelector('#spinner_div').classList.contains('hidden')).toBe(true);
  });

  it('MapCard:mapLoad = false не трогает spinner', () => {
    new WeatherShowCard(root, bus);
    root.querySelector('#spinner_div').classList.remove('hidden');

    bus.emit('MapCard:mapLoad', false);

    expect(root.querySelector('#spinner_div').classList.contains('hidden')).toBe(false);
  });
});

// ApiGetStaticMap.test.ts
import { afterEach, describe, expect, it, vi } from 'vitest';
const yandexKey = import.meta.env.VITE_MAP_KEY;

vi.stubEnv('VITE_MAP_KEY', yandexKey);

import { ApiGetStaticMap } from './ApiGetStaticMap';

const weatherData = { coord: { lon: 37.62007, lat: 55.75363 } };
const localData = { lon_mark: 37.62007, lat_mark: 55.75363 };

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ApiGetStaticMap', () => {
  it('возвращает строку с <img>, содержащую координаты и метку', async () => {
    const html = await ApiGetStaticMap(weatherData, localData);
    expect(html).toContain('<img');

    expect(typeof html).toBe('string');
    expect(html).toContain('<img');
    expect(html).toContain('src=https://static-maps.yandex.ru/v1');
    expect(html).toContain('ll=37.62007,55.75363'); // JS отбрасывает ведущие нули в числах
    expect(html).toContain('pt=37.62007,55.75363,pmwtm1');
    expect(html).toContain('size=450,450');
    expect(html).toContain('z=12');
    expect(html).toContain('lang=ru_RU');
  });

  it('подставляет API-ключ из окружения', async () => {
    const html = await ApiGetStaticMap(weatherData, localData);

    expect(html).toContain(`apikey=${yandexKey}`);
  });

  it('различает координаты карты и координаты метки', async () => {
    const local = { lon_mark: 37.5, lat_mark: 55.7 };
    const html = await ApiGetStaticMap(weatherData, local);

    expect(html).toContain('ll=37.62007,55.75363'); // центр — из weatherData
    expect(html).toContain('pt=37.5,55.7,pmwtm1'); // метка — из localData
  });

  it('функция не делает сетевых запросов', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await ApiGetStaticMap(weatherData, localData);

    expect(fetchMock).not.toHaveBeenCalled();
  });
});

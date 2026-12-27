// ApiGetWeather.test.ts
const apiKey = import.meta.env.VITE_API_KEY;
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiGetWeather } from './ApiGetWeather';

vi.stubEnv('VITE_API_KEY', 'test-key-123');

const okResponse = (data) => ({
  ok: true,
  status: 200,
  json: () => Promise.resolve(data),
});

const errorResponse = (status, statusText = '') => ({
  ok: false,
  status,
  statusText,
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ApiGetWeather', () => {
  it('возвращает undefined без имени города', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(ApiGetWeather('')).resolves.toBeUndefined();
    await expect(ApiGetWeather(undefined)).resolves.toBeUndefined();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('возвращает данные погоды при успешном ответе', async () => {
    const weather = { name: 'Moscow', main: { temp: 5 } };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okResponse(weather)));

    await expect(ApiGetWeather('Moscow')).resolves.toEqual(weather);
  });

  it('формирует правильный URL с ключом и units=metric', async () => {
    const fetchMock = vi.fn().mockResolvedValue(okResponse({}));
    vi.stubGlobal('fetch', fetchMock);

    await ApiGetWeather('Moscow');

    expect(fetchMock).toHaveBeenCalledWith(
      `https://api.openweathermap.org/data/2.5/weather?units=metric&q=Moscow&appid=${apiKey}`,
    );
  });

  it('бросает "Город не найден" при 404', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(errorResponse(404)));

    await expect(ApiGetWeather('NoSuchCity')).rejects.toThrow('Город не найден');
  });

  it('бросает "Неверный API-ключ" при 401', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(errorResponse(401)));

    await expect(ApiGetWeather('Moscow')).rejects.toThrow('Неверный API-ключ');
  });

  it('бросает общую ошибку для остальных статусов (500)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(errorResponse(500, 'Internal Server Error')));

    await expect(ApiGetWeather('Moscow')).rejects.toThrow(
      'Ошибка HTTP: 500 - Internal Server Error',
    );
  });

  it('пробрасывает сетевую ошибку fetch', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(ApiGetWeather('Moscow')).rejects.toThrow('Failed to fetch');
  });
});

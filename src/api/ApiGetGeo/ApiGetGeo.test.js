// ApiGetGeo.test.ts
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiGetGeo } from './ApiGetGeo';

const jsonOk = (data) => ({ ok: true, json: () => Promise.resolve(data) });
// const networkFail = () => Promise.reject(new Error('network fail'));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ApiGetGeo', () => {
  it('возвращает данные первого успешного эндпоинта', async () => {
    const geo = { ip: '1.1.1.1', country: 'RU' };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonOk(geo)));

    await expect(ApiGetGeo()).resolves.toEqual(geo);
  });

  it('переходит ко второму эндпоинту, если первый недоступен', async () => {
    const geo = { city: 'Moscow' };
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockRejectedValueOnce(new Error('fail'))
        .mockResolvedValueOnce(jsonOk(geo))
        .mockRejectedValueOnce(new Error('fail')),
    );

    await expect(ApiGetGeo()).resolves.toEqual(geo);
  });

  it('переходит к третьему эндпоинту, если первые два недоступны', async () => {
    const geo = { ip: '2.2.2.2' };
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockRejectedValueOnce(new Error('fail'))
        .mockRejectedValueOnce(new Error('fail'))
        .mockResolvedValueOnce(jsonOk(geo)),
    );

    await expect(ApiGetGeo()).resolves.toEqual(geo);
  });

  it('возвращает null и логирует ошибку, если не ответил ни один сервис', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('fail')));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(ApiGetGeo()).resolves.toBeNull();
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it('вызывает все три эндпоинта параллельно', async () => {
    let started = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() => {
        started += 1;
        return jsonOk({ n: started });
      }),
    );

    await ApiGetGeo();
    expect(started).toBe(3);
  });

  it('не бросает исключение при падении всех fetchей (allSettled)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('boom')));
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(ApiGetGeo()).resolves.toBeNull();
  });
});

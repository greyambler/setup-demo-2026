import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../api/ApiGetGeo/ApiGetGeo', () => ({
  ApiGetGeo: vi.fn(),
}));

import { ApiGetGeo } from '../../api/ApiGetGeo/ApiGetGeo';
import { userGeo } from './userGeo'; // путь подставьте свой

describe('userGeo', () => {
  let eventBus;

  beforeEach(() => {
    vi.clearAllMocks();
    eventBus = { emit: vi.fn() };
  });

  it('эмитит userGeo:entered с координатами при успехе', async () => {
    ApiGetGeo.mockResolvedValue({ longitude: 37.61, latitude: 55.75 });

    await userGeo(eventBus);

    expect(ApiGetGeo).toHaveBeenCalledTimes(1);
    expect(eventBus.emit).toHaveBeenCalledWith('userGeo:entered', {
      lon_mark: 37.61,
      lat_mark: 55.75,
    });
  });

  it('эмитит userGeo:entered с undefined при ошибке запроса', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    ApiGetGeo.mockRejectedValue(new Error('network down'));

    await userGeo(eventBus);

    expect(eventBus.emit).toHaveBeenCalledWith('userGeo:entered', {
      lon_mark: undefined,
      lat_mark: undefined,
    });
    expect(consoleError).toHaveBeenCalledWith(
      'userGeo: failed to get geolocation',
      expect.any(Error),
    );

    consoleError.mockRestore();
  });

  it('подставляет undefined для отсутствующих полей ответа', async () => {
    ApiGetGeo.mockResolvedValue({}); // нет ни longitude, ни latitude

    await userGeo(eventBus);

    expect(eventBus.emit).toHaveBeenCalledWith('userGeo:entered', {
      lon_mark: undefined,
      lat_mark: undefined,
    });
  });

  it('отклоняется, если emit бросил ошибку дважды', async () => {
    ApiGetGeo.mockResolvedValue({ longitude: 1, latitude: 2 });
    eventBus.emit = vi.fn(() => {
      throw new Error('listener crashed');
    });
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(userGeo(eventBus)).rejects.toThrow('listener crashed');
    expect(consoleError).toHaveBeenCalledTimes(1);

    consoleError.mockRestore();
  });
});

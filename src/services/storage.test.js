import { describe, it, expect, vi, beforeEach } from 'vitest';

import {
  saveDataLocal,
  loadDataLocal,
  deleteDataLocal,
  addNewCity,
  cleanCities,
  loadCities,
} from './storage'; // путь подставьте свой

// In-memory localStorage — работает и в node, и в jsdom
function createStorage() {
  let store = {};
  return {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => {
      store[k] = String(v);
    },
    removeItem: (k) => {
      delete store[k];
    },
    clear: () => {
      store = {};
    },
  };
}

describe('saveDataLocal / loadDataLocal / deleteDataLocal', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createStorage());
  });

  it('сохраняет и читает значение', () => {
    saveDataLocal('KEY', 'value');
    expect(loadDataLocal('KEY', 'default')).toBe('value');
  });

  it('loadDataLocal возвращает fallback, если ключа нет', () => {
    expect(loadDataLocal('MISSING', 'fallback')).toBe('fallback');
  });

  it('loadDataLocal возвращает fallback при ошибке чтения', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('storage blocked');
      },
    });
    expect(loadDataLocal('KEY', 'safe')).toBe('safe');
  });

  it('saveDataLocal не кидает исключение при ошибке записи', () => {
    const consoleLog = vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.stubGlobal('localStorage', {
      setItem: () => {
        throw new Error('quota exceeded');
      },
    });

    expect(() => saveDataLocal('KEY', 'value')).not.toThrow();
    expect(consoleLog).toHaveBeenCalledWith(expect.any(Error));

    consoleLog.mockRestore();
  });

  it('deleteDataLocal удаляет ключ', () => {
    saveDataLocal('KEY', 'value');
    deleteDataLocal('KEY');
    expect(loadDataLocal('KEY', null)).toBeNull();
  });
});

describe('addNewCity', () => {
  let eventBus;

  beforeEach(() => {
    vi.stubGlobal('localStorage', createStorage());
    eventBus = { on: vi.fn(), emit: vi.fn() };
    addNewCity(eventBus);
  });

  // дергаем обработчик, который подписался через on
  const fireAdd = (cityName) => eventBus.on.mock.calls[0][1](cityName);

  it('первый город сохраняется строкой и эмитит storage:changed', () => {
    fireAdd('Москва');

    expect(localStorage.getItem('CITIES')).toBe('Москва');
    expect(eventBus.emit).toHaveBeenCalledWith('storage:changed', 'Москва');
  });

  it('добавляет новый город в начало списка', () => {
    fireAdd('Москва');
    eventBus.emit.mockClear();
    fireAdd('Сочи');

    expect(localStorage.getItem('CITIES')).toBe('Сочи,Москва');
    expect(eventBus.emit).toHaveBeenCalledWith('storage:changed', ['Сочи', 'Москва']);
  });

  it('не добавляет дубликат', () => {
    fireAdd('Москва');
    eventBus.emit.mockClear();
    fireAdd('Москва');

    expect(localStorage.getItem('CITIES')).toBe('Москва');
    expect(eventBus.emit).not.toHaveBeenCalled();
  });

  it('пустая строка в непустом списке ничего не делает', () => {
    fireAdd('Москва');
    eventBus.emit.mockClear();
    fireAdd('   ');

    expect(localStorage.getItem('CITIES')).toBe('Москва');
    expect(eventBus.emit).not.toHaveBeenCalled();
  });

  it('пустая строка в пустом хранилище записывает пустую строку — известный баг', () => {
    fireAdd('   ');

    expect(localStorage.getItem('CITIES')).toBe('');
    expect(eventBus.emit).toHaveBeenCalledWith('storage:changed', '');
  });

  it('обрезает пробелы по краям имени города', () => {
    fireAdd('  Казань  ');
    expect(localStorage.getItem('CITIES')).toBe('Казань');
  });
});

describe('addNewCity с невалидным eventBus', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createStorage());
  });

  it.each([null, undefined, '', {}, { emit: vi.fn() }, { on: vi.fn() }])(
    'не кидает исключение и не подписывается при eventBus = %j',
    (badBus) => {
      expect(() => addNewCity(badBus)).not.toThrow();
      if (badBus && typeof badBus.on === 'function') {
        expect(badBus.on).not.toHaveBeenCalled();
      }
    },
  );
});

describe('cleanCities', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createStorage());
  });

  it('удаляет CITIES и эмитит storage:changed с undefined', () => {
    localStorage.setItem('CITIES', 'Москва');
    const eventBus = { emit: vi.fn() };

    cleanCities(eventBus);

    expect(localStorage.getItem('CITIES')).toBeNull();
    expect(eventBus.emit).toHaveBeenCalledWith('storage:changed', undefined);
  });
});

describe('loadCities', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createStorage());
  });

  it('эмитит storage:load со значением из localStorage', () => {
    localStorage.setItem('CITIES', 'Москва,Сочи');
    const eventBus = { emit: vi.fn() };

    loadCities(eventBus);

    expect(eventBus.emit).toHaveBeenCalledWith('storage:load', 'Москва,Сочи');
  });
});

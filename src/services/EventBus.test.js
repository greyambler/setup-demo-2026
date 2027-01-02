import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import { EventBus } from './EventBus'; // путь подставьте свой

describe('EventBus.on / emit', () => {
  it('вызывает подписанный обработчик с переданными данными', () => {
    const bus = new EventBus();
    const handler = vi.fn();

    bus.on('city:add', handler);
    bus.emit('city:add', 'Москва');

    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith('Москва');
  });

  it('вызывает несколько обработчиков в порядке подписки', () => {
    const bus = new EventBus();
    const order = [];

    bus.on('e', () => order.push('первый'));
    bus.on('e', () => order.push('второй'));
    bus.emit('e');

    expect(order).toEqual(['первый', 'второй']);
  });

  it('не вызывает обработчики других событий', () => {
    const bus = new EventBus();
    const handler = vi.fn();

    bus.on('a', handler);
    bus.emit('b');

    expect(handler).not.toHaveBeenCalled();
  });

  it('emit по несуществующему событию не кидает исключение', () => {
    const bus = new EventBus();

    expect(() => bus.emit('ничего не подписано', 42)).not.toThrow();
  });

  it('не добавляет один и тот же обработчик дважды (Set)', () => {
    const bus = new EventBus();
    const handler = vi.fn();

    bus.on('e', handler);
    bus.on('e', handler);
    bus.emit('e');

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('падение одного обработчика не мешает другим', () => {
    const bus = new EventBus();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const after = vi.fn();

    bus.on('e', () => {
      throw new Error('listener crashed');
    });
    bus.on('e', after);

    expect(() => bus.emit('e')).not.toThrow();

    expect(after).toHaveBeenCalledTimes(1);
    expect(consoleError).toHaveBeenCalledWith('Error on handling e', expect.any(Error));

    consoleError.mockRestore();
  });
});

describe('EventBus.off', () => {
  it('снимает подписку — обработчик больше не вызывается', () => {
    const bus = new EventBus();
    const handler = vi.fn();

    bus.on('e', handler);
    bus.off('e', handler);
    bus.emit('e');

    expect(handler).not.toHaveBeenCalled();
  });

  it('снимает только конкретный обработчик, остальные работают', () => {
    const bus = new EventBus();
    const first = vi.fn();
    const second = vi.fn();

    bus.on('e', first);
    bus.on('e', second);
    bus.off('e', first);
    bus.emit('e');

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('off по несуществующему событию или обработчику не кидает исключение', () => {
    const bus = new EventBus();

    expect(() => bus.off('нет такого', vi.fn())).not.toThrow();
  });

  it('повторный off того же обработчика безопасен', () => {
    const bus = new EventBus();
    const handler = vi.fn();

    bus.on('e', handler);
    bus.off('e', handler);
    bus.off('e', handler);

    expect(() => bus.emit('e')).not.toThrow();
  });
});

describe('EventBus: изоляция экземпляров', () => {
  it('события не протекают между шинами', () => {
    const busA = new EventBus();
    const busB = new EventBus();
    const handler = vi.fn();

    busA.on('e', handler);
    busB.emit('e', 'данные B');

    expect(handler).not.toHaveBeenCalled();

    busA.emit('e', 'данные A');
    expect(handler).toHaveBeenCalledWith('данные A');
  });
});

describe('EventBus: отписка во время emit', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('обработчик может отписать сам себя во время обработки', () => {
    const bus = new EventBus();
    const handler = vi.fn(() => bus.off('e', handler));

    bus.on('e', handler);
    bus.emit('e'); // вызывается
    bus.emit('e'); // уже нет

    expect(handler).toHaveBeenCalledTimes(1);
  });
});

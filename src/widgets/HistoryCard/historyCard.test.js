// HistoryCard.test.js — путь поправьте под своё дерево
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import { loadDataLocal, cleanCities } from '../../services/storage';
import { historyCard } from './historyCard';

vi.mock('../../services/storage', () => ({
  cleanCities: vi.fn(),
  loadDataLocal: vi.fn(),
}));

const createEventBus = () => {
  const handlers = {};
  return {
    on: (event, cb) => (handlers[event] ??= []).push(cb),
    emit: (event, payload) => (handlers[event] ??= []).forEach((cb) => cb(payload)),
  };
};

let bus;
let root;
let consoleErrorSpy;

beforeEach(() => {
  document.body.innerHTML = '<div id="root"></div>';
  root = document.getElementById('root');
  bus = createEventBus();
  consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.clearAllMocks();
  consoleErrorSpy.mockRestore();
  document.body.innerHTML = '';
});

const getCities = () => [...root.querySelectorAll('.history-item h3')].map((el) => el.textContent);

describe('historyCard', () => {
  it('рендерит сайдбар с кнопкой Clear History', () => {
    historyCard(root, bus);

    expect(root.querySelector('.history-section')).toBeTruthy();
    expect(root.querySelector('.btn-clear-history')).toBeTruthy();
  });

  it('по storage:load рисует элементы истории в порядке prepend (свежие сверху)', () => {
    loadDataLocal.mockReturnValue('London,Paris,Tokyo');
    historyCard(root, bus);

    bus.emit('storage:load');

    // prepend кладёт каждый новый город наверх
    expect(getCities()).toEqual(['Tokyo', 'Paris', 'London']);
  });

  it('фильтрует пустые элементы из строки', () => {
    loadDataLocal.mockReturnValue('London,,Paris,');
    historyCard(root, bus);

    bus.emit('storage:load');

    expect(getCities()).toEqual(['Paris', 'London']);
  });

  it('ограничивает историю десятью записями', () => {
    const cities = Array.from({ length: 15 }, (_, i) => `City${i}`).join(',');
    loadDataLocal.mockReturnValue(cities);
    historyCard(root, bus);

    bus.emit('storage:load');

    expect(getCities()).toHaveLength(10);
    expect(getCities()[0]).toBe('City9'); // первые 10 по порядку строки
    expect(getCities()[9]).toBe('City0');
  });

  it('повторный storage:changed не дублирует элементы', () => {
    loadDataLocal.mockReturnValue('London,Paris');
    historyCard(root, bus);

    bus.emit('storage:load');
    bus.emit('storage:changed');

    expect(getCities()).toEqual(['Paris', 'London']);
  });

  it('клик по элементу истории эмитит historyCard:choosed с городом', () => {
    loadDataLocal.mockReturnValue('London,Paris');
    const choosedSpy = vi.fn();
    bus.on('historyCard:choosed', choosedSpy);
    historyCard(root, bus);

    bus.emit('storage:load');
    root.querySelectorAll('.history-item')[1].click(); // второй в DOM = London

    expect(choosedSpy).toHaveBeenCalledWith('London');
  });

  it('клик по Clear History вызывает cleanCities с eventBus', () => {
    historyCard(root, bus);
    const preventDefaultSpy = vi.spyOn(Event.prototype, 'preventDefault');

    root.querySelector('.btn-clear-history').click();

    expect(cleanCities).toHaveBeenCalledWith(bus);
    expect(preventDefaultSpy).toHaveBeenCalled();
    preventDefaultSpy.mockRestore();
  });

  it('когда истории нет — элементов не появляется', () => {
    loadDataLocal.mockReturnValue(null);
    historyCard(root, bus);

    bus.emit('storage:load');

    expect(getCities()).toEqual([]);
  });
});

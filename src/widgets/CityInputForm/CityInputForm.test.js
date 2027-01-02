// CityInputForm.test.js
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { CityInputForm } from './CityInputForm';

describe('CityInputForm', () => {
  let element;
  let eventBus;

  beforeEach(() => {
    document.body.innerHTML = '';
    element = document.createElement('div');
    document.body.appendChild(element);

    eventBus = { on: vi.fn(), emit: vi.fn() };
    new CityInputForm(element, eventBus);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('рендерит форму, инпут и обе кнопки', () => {
    expect(element.querySelector('#cityForm')).not.toBeNull();
    expect(element.querySelector('#cityInput')).not.toBeNull();
    expect(element.querySelector('#clearButton')).not.toBeNull();
    expect(element.querySelector('h2').textContent).toContain('Search for a city');
  });

  it('подписывается на historyCard:choosed', () => {
    expect(eventBus.on).toHaveBeenCalledWith('historyCard:choosed', expect.any(Function));
  });

  it('historyCard:choosed записывает город в инпут', () => {
    const [, handler] = eventBus.on.mock.calls.find(([name]) => name === 'historyCard:choosed');
    handler('Berlin');

    expect(element.querySelector('#cityInput').value).toBe('Berlin');
  });

  it('submit эмитит CityInputForm:add со значением инпута', () => {
    const input = element.querySelector('#cityInput');
    input.value = 'Prague';

    const form = element.querySelector('#cityForm');
    form.dispatchEvent(new Event('submit', { cancelable: true }));

    expect(eventBus.emit).toHaveBeenCalledWith('CityInputForm:add', 'Prague');
  });

  it('submit не перезагружает страницу (preventDefault вызван)', () => {
    const form = element.querySelector('#cityForm');
    const event = new Event('submit', { cancelable: true });
    const preventDefaultSpy = vi.spyOn(event, 'preventDefault');

    form.dispatchEvent(event);

    expect(preventDefaultSpy).toHaveBeenCalled();
  });

  it('submit с пустым инпутом эмитит пустую строку', () => {
    // браузер заблокирует submit через required, jsdom — нет.
    // Это ловит регресс: валидацию нельзя «случайно» потерять.
    const input = element.querySelector('#cityInput');
    expect(input.hasAttribute('required')).toBe(true);

    element.querySelector('#cityForm').dispatchEvent(new Event('submit', { cancelable: true }));

    expect(eventBus.emit).toHaveBeenCalledWith('CityInputForm:add', '');
  });

  it('clearButton очищает инпут', () => {
    const input = element.querySelector('#cityInput');
    input.value = 'Oslo';

    element.querySelector('#clearButton').click();

    expect(input.value).toBe('');
  });

  it('input эмитит CityInputForm:Input с текущим значением', () => {
    const input = element.querySelector('#cityInput');
    input.value = 'Oslo';

    input.dispatchEvent(new Event('input'));

    expect(eventBus.emit).toHaveBeenCalledWith('CityInputForm:Input', 'Oslo');
  });

  it('эмитит input на каждый ввод символа', () => {
    const input = element.querySelector('#cityInput');

    input.value = 'K';
    input.dispatchEvent(new Event('input'));
    input.value = 'Ky';
    input.dispatchEvent(new Event('input'));

    expect(eventBus.emit).toHaveBeenCalledTimes(2);
    expect(eventBus.emit).toHaveBeenNthCalledWith(1, 'CityInputForm:Input', 'K');
    expect(eventBus.emit).toHaveBeenNthCalledWith(2, 'CityInputForm:Input', 'Ky');
  });
});

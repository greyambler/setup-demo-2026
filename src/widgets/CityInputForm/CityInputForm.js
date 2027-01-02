export class CityInputForm {
  #eventBus;
  #element;
  constructor(element, eventBus) {
    this.#eventBus = eventBus;
    this.#element = element;

    element.innerHTML = `<section>
      <div class="card">
        <h2>Search for a city</h2>
          <form id="cityForm">
            <div class="input-wrapper">
              <input required
                type="text"
                id="cityInput"
                placeholder="Enter city name"
                aria-label="City name"
              />
            <button
              type="button"
              id="clearButton"
              class="clear-button"
              aria-label="Clear input"
            >
              <i class="fas fa-times-circle"></i>
            </button>
          </div>
          <button type="submit" class="btn-primary">Search</button>
        </form>
      </div>
    </section>
`;

    this.#eventBus.on('historyCard:choosed', (cityName) => {
      element.querySelector('#cityInput').value = cityName;
    });

    element.querySelector('#cityForm').addEventListener('submit', this.obSubmit.bind(this));
    element.querySelector('#clearButton').addEventListener('click', this.onClean.bind(this));
    element.querySelector('#cityInput').addEventListener('input', this.onInput.bind(this));
  }

  obSubmit(event) {
    event.preventDefault();
    this.#eventBus.emit('CityInputForm:add', event.target.querySelector('#cityInput').value);
  }

  onClean(event) {
    event.preventDefault();
    document.querySelector('#cityInput').value = '';
  }

  onInput(event) {
    event.preventDefault();
    this.#eventBus.emit('CityInputForm:Input', this.#element.querySelector('#cityInput').value);
  }
}

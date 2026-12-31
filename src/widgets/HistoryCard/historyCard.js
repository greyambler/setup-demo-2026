import { cleanCities, loadDataLocal } from '../../services/storage';

export function historyCard(element, eventBus) {
  element.innerHTML = `
  <div class="sidebar">
  <!-- Search History -->
    <section class="history-section">
      <div class="card">
        <div class="section-header">
          <h2>
            <i class="fas fa-history"></i>
            Search History
          </h2>
        </div>
               
        <div class="history-container">
          <div class="history-actions">
            <button class="btn-clear-history">
              <i class="fas fa-trash-alt"></i>
              Clear History
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
`;

  const loadCities = () => {
    const history_containerEl = element.querySelector('.history-container');

    if (history_containerEl) {
      const divsToRemove = document.querySelectorAll('div.history-item');
      divsToRemove.forEach((div) => {
        div.remove();
      });
    }

    const cities = loadDataLocal('CITIES', console.error('error'));

    if (cities) {
      const cities_massiv = cities.split(',');
      let i = 0;
      cities_massiv.forEach((item) => {
        if (item && i < 10) {
          i++;
          const div_history_item = document.createElement('div');
          div_history_item.classList.add('history-item');

          const div_history_item_city = document.createElement('div');
          div_history_item_city.classList.add('history-item-city');

          const div_city_icon = document.createElement('div');
          div_city_icon.classList.add('city-icon');

          const div_i = document.createElement('i');
          div_i.classList.add('fas');
          div_i.classList.add('fa-map-marker-alt');
          div_city_icon.append(div_i);

          const div_city_info = document.createElement('div');
          div_city_info.classList.add('city-info');

          const h3El = document.createElement('h3');
          h3El.textContent = item; //'London, GB';

          div_city_info.append(h3El);

          div_history_item.append(div_history_item_city);
          div_history_item_city.append(div_city_icon);
          div_history_item_city.append(div_city_info);

          history_containerEl.prepend(div_history_item);

          div_history_item.addEventListener('click', (event) => {
            event.preventDefault();
            eventBus.emit('historyCard:choosed', event.target.innerText);
          });
        }
      });
    }
  };

  eventBus.on('storage:load', loadCities);
  eventBus.on('storage:changed', loadCities);

  const btn_El = element.querySelector('.btn-clear-history');
  btn_El.addEventListener('click', (event) => {
    event.preventDefault();
    cleanCities(eventBus);
  });
}

import { EventBus } from './services/eventBus';
import { CityInputForm } from './widgets';

import { historyCard } from './widgets/HistoryCard/historyCard';
import { addNewCity, loadCities } from './services/storage';
import { MapCard } from './widgets/MapCard/MapCard';
import { WeatherShowCard } from './widgets';

const eventBus = new EventBus();
new CityInputForm(document.querySelector('#city_input_widget'), eventBus);
new WeatherShowCard(document.querySelector('#weather_show_widget'), eventBus);

new MapCard(document.querySelector('#map_widget'), eventBus);

historyCard(document.querySelector('#history_widget'), eventBus);
addNewCity(eventBus);
loadCities(eventBus);

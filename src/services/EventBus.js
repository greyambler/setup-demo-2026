const eventsKey = Symbol('events');

export class EventBus {
  constructor() {
    this[eventsKey] = new Map();
  }
  on(eventName, handler) {
    const set = this[eventsKey].get(eventName) ?? new Set([]);
    set.add(handler);
    this[eventsKey].set(eventName, set);
  }

  off(eventName, handler) {
    this[eventsKey].get(eventName)?.delete(handler);
  }

  emit(eventName, meta) {
    const set = this[eventsKey].get(eventName);
    if (set) {
      set.forEach((element) => {
        try {
          element(meta);
        } catch (error) {
          console.error(`Error on handling ${eventName}`, error);
        }
      });
    }
  }
}

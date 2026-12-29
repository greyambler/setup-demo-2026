export function saveDataLocal(key, value) {
  localStorage.setItem(key, value);
}

export function loadDataLocal(key, fallback) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function deleteDataLocal(key) {
  localStorage.setItem(key);
}

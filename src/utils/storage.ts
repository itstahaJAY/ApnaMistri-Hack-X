import Storage from 'expo-sqlite/kv-store';

/** Reads a value saved on this phone, or null when there is none that can be read. */
export function readSaved<T>(key: string): T | null {
  try {
    const text = Storage.getItemSync(key);
    return text === null ? null : (JSON.parse(text) as T);
  } catch {
    return null;
  }
}

/** Saves a value on this phone. When that fails, the app goes on with what it has in memory. */
export function save(key: string, value: unknown) {
  try {
    Storage.setItemSync(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Could not save ${key}`, error);
  }
}

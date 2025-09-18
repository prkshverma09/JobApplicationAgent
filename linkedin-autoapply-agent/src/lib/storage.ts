import type { LocalStorageData, UserProfile, JobPreferences, ParsedResume, ApplicationHistoryEntry } from './types';

type StorageKey = keyof LocalStorageData;

/**
 * A generic function to get data from chrome.storage.local.
 * @param key The key of the data to retrieve.
 * @returns A promise that resolves with the retrieved data, or a default value.
 */
async function get<T>(key: StorageKey, defaultValue: T): Promise<T> {
  return new Promise((resolve) => {
    chrome.storage.local.get(key, (result) => {
      resolve((result[key] as T) || defaultValue);
    });
  });
}

/**
 * A generic function to set data in chrome.storage.local.
 * @param key The key of the data to set.
 * @param value The value to set.
 * @returns A promise that resolves when the data has been set.
 */
async function set<T>(key: StorageKey, value: T): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [key]: value }, () => {
      resolve();
    });
  });
}

// --- Specific getters and setters for our data models ---

export const storage = {
  getUserProfile: (): Promise<UserProfile | null> => get('userProfile', null),
  setUserProfile: (profile: UserProfile): Promise<void> => set('userProfile', profile),

  getJobPreferences: (): Promise<JobPreferences | null> => get('jobPreferences', null),
  setJobPreferences: (prefs: JobPreferences): Promise<void> => set('jobPreferences', prefs),

  getParsedResume: (): Promise<ParsedResume | null> => get('parsedResume', null),
  setParsedResume: (resume: ParsedResume): Promise<void> => set('parsedResume', resume),

  getApplicationHistory: (): Promise<ApplicationHistoryEntry[]> => get('applicationHistory', []),
  setApplicationHistory: (history: ApplicationHistoryEntry[]): Promise<void> => set('applicationHistory', history),

  // A helper to add a new entry to the history
  addApplicationHistoryEntry: async (entry: ApplicationHistoryEntry): Promise<void> => {
    const history = await get('applicationHistory', []);
    history.unshift(entry); // Add to the beginning of the list
    await set('applicationHistory', history);
  },
};

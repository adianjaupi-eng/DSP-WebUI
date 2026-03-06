import { writable } from 'svelte/store';
import { browser } from '$app/environment';

export type UserSession = {
    name: string;
    email: string;
    org?: string;
} | null;

function persistentAuthStore(key: string, defaultValue: UserSession) {
    const initial = browser ? (() => {
        try {
            const stored = localStorage.getItem(key);
            return stored ? JSON.parse(stored) : defaultValue;
        } catch {
            return defaultValue;
        }
    })() : defaultValue;

    const store = writable<UserSession>(initial);

    if (browser) {
        store.subscribe((value) => {
            if (value) {
                localStorage.setItem(key, JSON.stringify(value));
            } else {
                localStorage.removeItem(key);
            }
        });
    }

    return store;
}

export const authUser = persistentAuthStore('acousense_user', null);

import { writable, derived } from 'svelte/store';
import { browser } from '$app/environment';
import { MODE_PRESETS, type Mode, type Units } from '$lib/types';

function persistentWritable<T>(key: string, defaultValue: T) {
    const initial = browser ? (() => {
        try {
            const stored = localStorage.getItem(key);
            return stored ? JSON.parse(stored) : defaultValue;
        } catch {
            return defaultValue;
        }
    })() : defaultValue;

    const store = writable<T>(initial);

    if (browser) {
        store.subscribe((value) => {
            localStorage.setItem(key, JSON.stringify(value));
        });
    }

    return store;
}

export const mode = persistentWritable<Mode>('acousense-mode', 'school');
export const units = persistentWritable<Units>('acousense-units', 'dB');
export const notificationsEnabled = persistentWritable<boolean>('acousense-notifications', true);
export const alertSoundEnabled = persistentWritable<boolean>('acousense-alert-sound', true);
export const theme = persistentWritable<'dark' | 'light'>('acousense-theme', 'dark');

export const currentPreset = derived(mode, ($mode) => MODE_PRESETS[$mode]);

export const thresholds = derived(currentPreset, ($preset) => ({
    green: $preset.thresholdGreen,
    yellow: $preset.thresholdYellow,
    red: $preset.thresholdRed
}));

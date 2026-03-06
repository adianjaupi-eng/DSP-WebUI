import { writable, derived, get } from 'svelte/store';
import { browser } from '$app/environment';
import type { Reading, ConnectionStatus } from '$lib/types';

export const connectionStatus = writable<ConnectionStatus>('DISCONNECTED');
export const liveReading = writable<Reading>({
    leq: 0,
    peak: 0,
    zone: 'GREEN',
    alert_active: false,
    timestamp: Date.now() / 1000
});

const SPARKLINE_SIZE = 60;
export const sparklineBuffer = writable<number[]>([]);
export const alertStart = writable<number | null>(null);

export const peakHold = (() => {
    const peaks: { value: number; time: number }[] = [];
    const store = writable<number>(0);

    function update(peak: number, timestamp: number) {
        peaks.push({ value: peak, time: timestamp });
        const cutoff = timestamp - 10;
        while (peaks.length > 0 && peaks[0].time < cutoff) peaks.shift();
        store.set(Math.max(...peaks.map((p) => p.value), 0));
    }

    return { subscribe: store.subscribe, update };
})();

// --- Mock WebSocket for development ---
let mockInterval: ReturnType<typeof setInterval> | null = null;
let currentLeq = 52;

function generateMockReading(): Reading {
    const drift = (Math.random() - 0.48) * 4;
    currentLeq = Math.max(25, Math.min(105, currentLeq + drift));

    if (Math.random() < 0.03) {
        currentLeq = Math.min(105, currentLeq + 15 + Math.random() * 15);
    }

    const peak = currentLeq + Math.random() * 12;
    const zone = currentLeq >= 80 ? 'RED' as const : currentLeq >= 65 ? 'YELLOW' as const : 'GREEN' as const;
    const alert_active = currentLeq >= 80 && Math.random() > 0.3;

    return {
        leq: Math.round(currentLeq * 10) / 10,
        peak: Math.round(peak * 10) / 10,
        zone,
        alert_active,
        timestamp: Date.now() / 1000
    };
}

// --- Connection management ---
let reconnectAttempts = 0;
let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;

function getBackoffDelay(): number {
    const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), 30000);
    return delay + Math.random() * 1000;
}

export function connect() {
    if (!browser) return;

    connectionStatus.set('CONNECTING');

    // Simulate connection delay
    setTimeout(() => {
        connectionStatus.set('CONNECTED');
        reconnectAttempts = 0;

        mockInterval = setInterval(() => {
            const reading = generateMockReading();
            liveReading.set(reading);
            peakHold.update(reading.peak, reading.timestamp);

            sparklineBuffer.update((buf) => {
                const next = [...buf, reading.leq];
                if (next.length > SPARKLINE_SIZE) next.shift();
                return next;
            });

            if (reading.alert_active) {
                alertStart.update((v) => v ?? reading.timestamp);
            } else {
                alertStart.set(null);
            }
        }, 1000);
    }, 500);
}

export function disconnect() {
    if (mockInterval) {
        clearInterval(mockInterval);
        mockInterval = null;
    }
    if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
        reconnectTimeout = null;
    }
    connectionStatus.set('DISCONNECTED');
}

export function simulateDisconnect() {
    if (mockInterval) {
        clearInterval(mockInterval);
        mockInterval = null;
    }
    connectionStatus.set('DISCONNECTED');
    reconnectAttempts++;
    const delay = getBackoffDelay();
    reconnectTimeout = setTimeout(() => {
        connect();
    }, delay);
}

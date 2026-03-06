import type { Zone } from '$lib/types';

export function formatTimestamp(ts: number): string {
    return new Date(ts * 1000).toISOString();
}

export function formatTime(ts: number): string {
    return new Date(ts * 1000).toLocaleTimeString();
}

export function formatDate(ts: number): string {
    return new Date(ts * 1000).toLocaleDateString();
}

export function formatDuration(seconds: number): string {
    if (seconds < 60) return `${Math.floor(seconds)}s`;
    if (seconds < 3600) {
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m}m ${s}s`;
    }
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
}

export function formatHour(hour: number): string {
    if (hour === 0) return '12 AM';
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return '12 PM';
    return `${hour - 12} PM`;
}

export function zoneColor(zone: Zone): string {
    switch (zone) {
        case 'GREEN': return 'var(--zone-green)';
        case 'YELLOW': return 'var(--zone-yellow)';
        case 'RED': return 'var(--zone-red)';
    }
}

export function zoneClass(zone: Zone): string {
    switch (zone) {
        case 'GREEN': return 'zone-green';
        case 'YELLOW': return 'zone-yellow';
        case 'RED': return 'zone-red';
    }
}

export function relativeTime(ts: number): string {
    const diff = Date.now() / 1000 - ts;
    if (diff < 10) return 'Just now';
    if (diff < 60) return `${Math.floor(diff)}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
}

export function csvExport(headers: string[], rows: (string | number)[][], filename: string) {
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

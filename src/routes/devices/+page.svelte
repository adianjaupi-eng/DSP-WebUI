<script lang="ts">
    import { relativeTime } from "$lib/utils/format";
    import { MODE_PRESETS } from "$lib/types";
    import type { Device, Mode } from "$lib/types";

    export let data: { devices: Device[] };

    let devices = data.devices;

    function updateDevice(id: string, field: string, value: any) {
        devices = devices.map((d) => {
            if (d.id === id) return { ...d, [field]: value };
            return d;
        });
    }
</script>

<svelte:head>
    <title>Devices — AcouSense</title>
</svelte:head>

<div class="devices-page">
    <div class="page-header">
        <div>
            <h1 class="page-title">Device Manager</h1>
            <p class="page-subtitle">
                Monitor and configure connected noise sensors
            </p>
        </div>
        <div class="device-summary">
            <span class="summary-stat">
                <span class="stat-dot online"></span>
                {devices.filter((d) => d.online).length} Online
            </span>
            <span class="summary-stat">
                <span class="stat-dot offline"></span>
                {devices.filter((d) => !d.online).length} Offline
            </span>
        </div>
    </div>

    <div class="device-grid">
        {#each devices as device (device.id)}
            <div class="card device-card" class:offline={!device.online}>
                <div class="device-header">
                    <div class="device-status">
                        <span class="device-dot" class:online={device.online}
                        ></span>
                        <span class="device-name">{device.name}</span>
                    </div>
                    <span class="device-id">{device.id}</span>
                </div>

                <div class="device-location">{device.location}</div>

                <div class="device-details">
                    <div class="detail-row">
                        <span class="detail-label">Status</span>
                        <span
                            class="detail-value"
                            class:zone-green={device.online}
                            class:zone-red={!device.online}
                        >
                            {device.online ? "Online" : "Offline"}
                        </span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Last Seen</span>
                        <span class="detail-value mono"
                            >{relativeTime(device.lastSeen)}</span
                        >
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Firmware</span>
                        <span class="detail-value mono">{device.firmware}</span>
                    </div>
                </div>

                <div class="device-controls">
                    <div class="control-group">
                        <label class="control-label">Mode</label>
                        <select
                            value={device.mode}
                            on:change={(e) =>
                                updateDevice(
                                    device.id,
                                    "mode",
                                    e.currentTarget.value,
                                )}
                        >
                            {#each Object.values(MODE_PRESETS) as preset}
                                <option value={preset.mode}
                                    >{preset.label}</option
                                >
                            {/each}
                        </select>
                    </div>
                    <div class="control-group">
                        <label class="control-label">Threshold (dB)</label>
                        <input
                            type="number"
                            value={device.threshold}
                            min="30"
                            max="120"
                            on:change={(e) =>
                                updateDevice(
                                    device.id,
                                    "threshold",
                                    Number(e.currentTarget.value),
                                )}
                        />
                    </div>
                </div>
            </div>
        {/each}
    </div>
</div>

<style>
    .devices-page {
        display: flex;
        flex-direction: column;
        gap: var(--space-lg);
    }

    .page-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        flex-wrap: wrap;
        gap: var(--space-md);
    }

    .device-summary {
        display: flex;
        gap: var(--space-lg);
    }

    .summary-stat {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: var(--text-sm);
        color: var(--text-secondary);
    }

    .stat-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
    }
    .stat-dot.online {
        background: var(--status-online);
    }
    .stat-dot.offline {
        background: var(--status-offline);
    }

    .device-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
        gap: var(--space-lg);
    }

    .device-card {
        display: flex;
        flex-direction: column;
        gap: var(--space-md);
        transition: all var(--transition-base);
    }

    .device-card.offline {
        opacity: 0.6;
    }

    .device-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
    }

    .device-status {
        display: flex;
        align-items: center;
        gap: var(--space-sm);
    }

    .device-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--status-offline);
        flex-shrink: 0;
    }
    .device-dot.online {
        background: var(--status-online);
        box-shadow: 0 0 8px rgba(0, 230, 118, 0.5);
    }

    .device-name {
        font-weight: 600;
        font-size: var(--text-base);
        color: var(--text-primary);
    }

    .device-id {
        font-family: var(--font-mono);
        font-size: var(--text-xs);
        color: var(--text-muted);
    }

    .device-location {
        font-size: var(--text-sm);
        color: var(--text-secondary);
    }

    .device-details {
        display: flex;
        flex-direction: column;
        gap: var(--space-xs);
        padding: var(--space-sm) 0;
        border-top: 1px solid var(--border-subtle);
        border-bottom: 1px solid var(--border-subtle);
    }

    .detail-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .detail-label {
        font-size: var(--text-xs);
        color: var(--text-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }

    .detail-value {
        font-size: var(--text-sm);
        color: var(--text-secondary);
    }

    .mono {
        font-family: var(--font-mono);
    }

    .device-controls {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--space-md);
    }

    .control-group {
        display: flex;
        flex-direction: column;
        gap: var(--space-xs);
    }

    .control-label {
        font-size: var(--text-xs);
        color: var(--text-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }

    select,
    input[type="number"] {
        width: 100%;
    }
</style>

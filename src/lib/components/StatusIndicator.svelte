<script lang="ts">
    import { connectionStatus } from "$lib/stores/websocket";
    import { relativeTime } from "$lib/utils/format";

    export let online: boolean = true;
    export let lastSeen: number = Date.now() / 1000;
    export let showWsStatus: boolean = false;
</script>

<div class="status-row">
    {#if showWsStatus}
        <div class="status-item">
            <span
                class="ws-dot"
                class:connected={$connectionStatus === "CONNECTED"}
                class:connecting={$connectionStatus === "CONNECTING"}
            ></span>
            <span class="status-label">
                {#if $connectionStatus === "CONNECTED"}WS Connected
                {:else if $connectionStatus === "CONNECTING"}Connecting...
                {:else}WS Disconnected
                {/if}
            </span>
        </div>
    {/if}

    <div class="status-item">
        <span class="device-dot" class:online></span>
        <span class="status-label">
            {online ? "Device Online" : "Device Offline"}
        </span>
        <span class="status-time">{relativeTime(lastSeen)}</span>
    </div>
</div>

<style>
    .status-row {
        display: flex;
        align-items: center;
        gap: var(--space-lg);
        flex-wrap: wrap;
    }

    .status-item {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: var(--text-xs);
        color: var(--text-muted);
    }

    .ws-dot,
    .device-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        flex-shrink: 0;
    }

    .ws-dot {
        background: var(--status-offline);
    }
    .ws-dot.connected {
        background: var(--status-online);
        box-shadow: 0 0 6px rgba(0, 230, 118, 0.5);
    }
    .ws-dot.connecting {
        background: var(--status-warning);
        animation: pulse-glow 1s ease-in-out infinite;
    }

    .device-dot {
        background: var(--status-offline);
    }
    .device-dot.online {
        background: var(--status-online);
        box-shadow: 0 0 6px rgba(0, 230, 118, 0.5);
    }

    .status-time {
        color: var(--text-muted);
        opacity: 0.7;
    }

    @keyframes pulse-glow {
        0%,
        100% {
            opacity: 1;
        }
        50% {
            opacity: 0.4;
        }
    }
</style>

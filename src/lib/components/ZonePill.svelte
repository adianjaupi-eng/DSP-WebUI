<script lang="ts">
    import type { Zone } from "$lib/types";

    export let zone: Zone = "GREEN";

    const labels: Record<Zone, string> = {
        GREEN: "GREEN",
        YELLOW: "YELLOW",
        RED: "RED",
    };
</script>

<div class="pill zone-{zone.toLowerCase()}">
    <span class="pill-dot"></span>
    <span class="pill-label">{labels[zone]}</span>
</div>

<style>
    .pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 14px 4px 10px;
        border-radius: var(--radius-full);
        font-family: var(--font-display);
        font-size: var(--text-sm);
        font-weight: 600;
        letter-spacing: 0.08em;
        transition: all 0.4s ease;
    }

    .pill-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        animation: pulse-glow 2s ease-in-out infinite;
    }

    .pill-label {
        line-height: 1;
    }

    .zone-green {
        background: var(--zone-green-dim);
        color: var(--zone-green);
        box-shadow: var(--shadow-glow-green);
    }
    .zone-green .pill-dot {
        background: var(--zone-green);
        box-shadow: 0 0 8px var(--zone-green-glow);
    }

    .zone-yellow {
        background: var(--zone-yellow-dim);
        color: var(--zone-yellow);
        box-shadow: var(--shadow-glow-yellow);
    }
    .zone-yellow .pill-dot {
        background: var(--zone-yellow);
        box-shadow: 0 0 8px var(--zone-yellow-glow);
    }

    .zone-red {
        background: var(--zone-red-dim);
        color: var(--zone-red);
        box-shadow: var(--shadow-glow-red);
    }
    .zone-red .pill-dot {
        background: var(--zone-red);
        box-shadow: 0 0 8px var(--zone-red-glow);
    }

    @keyframes pulse-glow {
        0%,
        100% {
            opacity: 1;
            transform: scale(1);
        }
        50% {
            opacity: 0.5;
            transform: scale(0.85);
        }
    }
</style>

<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { alertStart } from "$lib/stores/websocket";
    import { formatDuration } from "$lib/utils/format";

    export let active: boolean = false;

    let elapsed = 0;
    let timer: ReturnType<typeof setInterval> | null = null;

    $: if (active && $alertStart) {
        startTimer();
    } else {
        stopTimer();
        elapsed = 0;
    }

    function startTimer() {
        if (timer) return;
        timer = setInterval(() => {
            if ($alertStart) {
                elapsed = Date.now() / 1000 - $alertStart;
            }
        }, 100);
    }

    function stopTimer() {
        if (timer) {
            clearInterval(timer);
            timer = null;
        }
    }

    onDestroy(stopTimer);
</script>

{#if active}
    <div class="alert-banner animate-slide-in">
        <div class="alert-content">
            <span class="alert-icon">⚠</span>
            <span class="alert-text">NOISE THRESHOLD EXCEEDED</span>
            <span class="alert-duration">{formatDuration(elapsed)}</span>
        </div>
        <div class="alert-progress"></div>
    </div>
{/if}

<style>
    .alert-banner {
        background: linear-gradient(
            135deg,
            rgba(255, 23, 68, 0.15),
            rgba(255, 23, 68, 0.08)
        );
        border: 1px solid rgba(255, 23, 68, 0.3);
        border-radius: var(--radius-lg);
        overflow: hidden;
        position: relative;
    }

    .alert-content {
        display: flex;
        align-items: center;
        gap: var(--space-md);
        padding: var(--space-md) var(--space-lg);
    }

    .alert-icon {
        font-size: 1.2rem;
        color: var(--zone-red);
        animation: pulse-glow 1s ease-in-out infinite;
    }

    .alert-text {
        font-family: var(--font-display);
        font-size: var(--text-sm);
        font-weight: 600;
        color: var(--zone-red);
        letter-spacing: 0.1em;
        flex: 1;
    }

    .alert-duration {
        font-family: var(--font-display);
        font-size: var(--text-lg);
        font-weight: 700;
        color: var(--zone-red);
    }

    .alert-progress {
        height: 2px;
        background: linear-gradient(
            90deg,
            transparent,
            var(--zone-red),
            transparent
        );
        animation: scan-line 2s linear infinite;
    }

    @keyframes pulse-glow {
        0%,
        100% {
            opacity: 1;
        }
        50% {
            opacity: 0.5;
        }
    }

    @keyframes scan-line {
        0% {
            transform: translateX(-100%);
        }
        100% {
            transform: translateX(100%);
        }
    }
</style>

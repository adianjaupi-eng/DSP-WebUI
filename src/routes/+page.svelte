<script lang="ts">
    import DbGauge from "$lib/components/DbGauge.svelte";
    import ZonePill from "$lib/components/ZonePill.svelte";
    import ModeBadge from "$lib/components/ModeBadge.svelte";
    import Sparkline from "$lib/components/Sparkline.svelte";
    import StatusIndicator from "$lib/components/StatusIndicator.svelte";
    import AlertBanner from "$lib/components/AlertBanner.svelte";
    import {
        liveReading,
        sparklineBuffer,
        peakHold,
        connectionStatus,
    } from "$lib/stores/websocket";
    import { currentPreset } from "$lib/stores/settings";
</script>

<svelte:head>
    <title>Live Monitor — AcouSense</title>
    <meta
        name="description"
        content="Real-time acoustic noise monitoring dashboard"
    />
</svelte:head>

<div class="live-monitor">
    <div class="monitor-header">
        <div>
            <h1 class="page-title">Live Monitor</h1>
            <p class="page-subtitle">Real-time acoustic noise readings</p>
        </div>
        <div class="header-controls">
            <ModeBadge />
            <StatusIndicator
                online={true}
                lastSeen={$liveReading.timestamp}
                showWsStatus={true}
            />
        </div>
    </div>

    <AlertBanner active={$liveReading.alert_active} />

    <div class="monitor-grid">
        <!-- Gauge -->
        <div class="gauge-section card">
            <div class="gauge-center">
                <DbGauge
                    value={$liveReading.leq}
                    peak={$peakHold}
                    zone={$liveReading.zone}
                    size={300}
                />
            </div>
            <div class="zone-row">
                <ZonePill zone={$liveReading.zone} />
                <span class="threshold-label">
                    Threshold: {$currentPreset.thresholdYellow} dB
                </span>
            </div>
        </div>

        <!-- Readouts -->
        <div class="readouts-section">
            <div class="card readout-card">
                <span class="card-title">Current Leq (1s)</span>
                <div
                    class="readout readout-lg zone-{$liveReading.zone.toLowerCase()}"
                >
                    {$liveReading.leq.toFixed(1)}<span class="readout-unit"
                        >dB</span
                    >
                </div>
                <span class="readout-meta">Equivalent continuous level</span>
            </div>

            <div class="card readout-card">
                <span class="card-title">Peak Hold (10s)</span>
                <div class="readout readout-lg zone-red">
                    {$peakHold.toFixed(1)}<span class="readout-unit">dB</span>
                </div>
                <span class="readout-meta">Maximum in last 10 seconds</span>
            </div>

            <div class="card readout-card">
                <span class="card-title">Instantaneous Peak</span>
                <div class="readout readout-md">
                    {$liveReading.peak.toFixed(1)}<span class="readout-unit"
                        >dB</span
                    >
                </div>
                <span class="readout-meta">Current sample peak</span>
            </div>

            <div class="card readout-card">
                <span class="card-title">Active Mode</span>
                <div
                    class="readout readout-md"
                    style="color: var(--accent-amber);"
                >
                    {$currentPreset.label}
                </div>
                <span class="readout-meta">
                    G: {$currentPreset.thresholdGreen} / Y: {$currentPreset.thresholdYellow}
                    / R: {$currentPreset.thresholdRed} dB
                </span>
            </div>
        </div>
    </div>

    <!-- Sparkline -->
    <div class="card sparkline-card">
        <div class="card-header">
            <span class="card-title">Last 60 Seconds</span>
            <span class="sparkline-count"
                >{$sparklineBuffer.length}/60 samples</span
            >
        </div>
        <Sparkline data={$sparklineBuffer} width={900} height={80} />
    </div>
</div>

<style>
    .live-monitor {
        display: flex;
        flex-direction: column;
        gap: var(--space-lg);
    }

    .monitor-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: var(--space-md);
    }

    .header-controls {
        display: flex;
        align-items: center;
        gap: var(--space-lg);
        flex-wrap: wrap;
    }

    .monitor-grid {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: var(--space-lg);
        align-items: start;
    }

    .gauge-section {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--space-lg);
        overflow: visible;
    }

    .gauge-center {
        padding: var(--space-sm);
        overflow: visible;
    }

    .zone-row {
        display: flex;
        align-items: center;
        gap: var(--space-lg);
    }

    .threshold-label {
        font-size: var(--text-xs);
        color: var(--text-muted);
        font-family: var(--font-display);
    }

    .readouts-section {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--space-md);
    }

    .readout-card {
        display: flex;
        flex-direction: column;
        gap: var(--space-sm);
    }

    .readout-meta {
        font-size: var(--text-xs);
        color: var(--text-muted);
    }

    .sparkline-card {
        overflow: hidden;
    }

    .sparkline-count {
        font-family: var(--font-display);
        font-size: var(--text-xs);
        color: var(--text-muted);
    }

    .zone-green {
        color: var(--zone-green);
    }
    .zone-yellow {
        color: var(--zone-yellow);
    }
    .zone-red {
        color: var(--zone-red);
    }

    @media (max-width: 900px) {
        .monitor-grid {
            grid-template-columns: 1fr;
        }
        .readouts-section {
            grid-template-columns: 1fr;
        }
    }
</style>

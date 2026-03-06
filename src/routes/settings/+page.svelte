<script lang="ts">
    import {
        mode,
        units,
        notificationsEnabled,
        alertSoundEnabled,
    } from "$lib/stores/settings";
    import { MODE_PRESETS, type Mode } from "$lib/types";

    const modes: Mode[] = ["school", "workplace", "home"];
</script>

<svelte:head>
    <title>Settings — AcouSense</title>
</svelte:head>

<div class="settings-page">
    <div class="page-header">
        <h1 class="page-title">Settings</h1>
        <p class="page-subtitle">Configure monitoring preferences</p>
    </div>

    <!-- Mode Presets -->
    <div class="card">
        <div class="card-header">
            <span class="card-title">Mode Presets</span>
        </div>
        <div class="presets-grid">
            {#each modes as m}
                <button
                    class="preset-card"
                    class:active={$mode === m}
                    on:click={() => ($mode = m)}
                >
                    <div class="preset-icon">
                        {#if m === "school"}🏫
                        {:else if m === "workplace"}🏢
                        {:else}🏠
                        {/if}
                    </div>
                    <div class="preset-info">
                        <span class="preset-name">{MODE_PRESETS[m].label}</span>
                        <span class="preset-desc"
                            >{MODE_PRESETS[m].description}</span
                        >
                    </div>
                    <div class="preset-thresholds">
                        <div class="threshold-row">
                            <span class="threshold-dot zone-green"></span>
                            <span>≤ {MODE_PRESETS[m].thresholdGreen} dB</span>
                        </div>
                        <div class="threshold-row">
                            <span class="threshold-dot zone-yellow"></span>
                            <span>≤ {MODE_PRESETS[m].thresholdYellow} dB</span>
                        </div>
                        <div class="threshold-row">
                            <span class="threshold-dot zone-red"></span>
                            <span>≥ {MODE_PRESETS[m].thresholdRed} dB</span>
                        </div>
                    </div>
                    {#if $mode === m}
                        <span class="active-badge">Active</span>
                    {/if}
                </button>
            {/each}
        </div>
    </div>

    <!-- Notifications -->
    <div class="card">
        <div class="card-header">
            <span class="card-title">Notifications</span>
        </div>
        <div class="settings-list">
            <label class="setting-row">
                <div class="setting-info">
                    <span class="setting-name">Push Notifications</span>
                    <span class="setting-desc"
                        >Receive alerts when noise threshold is exceeded</span
                    >
                </div>
                <label class="switch">
                    <input
                        type="checkbox"
                        bind:checked={$notificationsEnabled}
                    />
                    <span class="slider"></span>
                </label>
            </label>
            <label class="setting-row">
                <div class="setting-info">
                    <span class="setting-name">Alert Sound</span>
                    <span class="setting-desc"
                        >Play an audible alert for threshold breaches</span
                    >
                </div>
                <label class="switch">
                    <input type="checkbox" bind:checked={$alertSoundEnabled} />
                    <span class="slider"></span>
                </label>
            </label>
        </div>
    </div>

    <!-- Units -->
    <div class="card">
        <div class="card-header">
            <span class="card-title">Display Units</span>
        </div>
        <div class="units-select">
            <button
                class="unit-option"
                class:active={$units === "dB"}
                on:click={() => ($units = "dB")}
            >
                <span class="unit-label">dB</span>
                <span class="unit-desc">Unweighted decibels</span>
            </button>
            <button
                class="unit-option"
                class:active={$units === "dBA"}
                on:click={() => ($units = "dBA")}
            >
                <span class="unit-label">dBA</span>
                <span class="unit-desc"
                    >A-weighted decibels (adjusted for human hearing)</span
                >
            </button>
        </div>
    </div>
</div>

<style>
    .settings-page {
        display: flex;
        flex-direction: column;
        gap: var(--space-lg);
        max-width: 800px;
    }

    .presets-grid {
        display: flex;
        flex-direction: column;
        gap: var(--space-md);
    }

    .preset-card {
        display: grid;
        grid-template-columns: auto 1fr auto;
        gap: var(--space-md);
        padding: var(--space-lg);
        background: var(--bg-elevated);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-lg);
        cursor: pointer;
        text-align: left;
        transition: all var(--transition-fast);
        position: relative;
        color: var(--text-secondary);
    }

    .preset-card:hover {
        border-color: var(--border-default);
        background: var(--bg-hover);
    }

    .preset-card.active {
        border-color: var(--accent-amber);
        box-shadow: 0 0 20px rgba(255, 171, 0, 0.1);
    }

    .preset-icon {
        font-size: 2rem;
        padding-top: 2px;
    }

    .preset-info {
        display: flex;
        flex-direction: column;
        gap: var(--space-xs);
    }

    .preset-name {
        font-weight: 600;
        font-size: var(--text-base);
        color: var(--text-primary);
    }

    .preset-desc {
        font-size: var(--text-sm);
        color: var(--text-muted);
    }

    .preset-thresholds {
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: var(--text-xs);
        font-family: var(--font-display);
        color: var(--text-muted);
    }

    .threshold-row {
        display: flex;
        align-items: center;
        gap: 6px;
    }

    .threshold-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
    }
    .threshold-dot.zone-green {
        background: var(--zone-green);
    }
    .threshold-dot.zone-yellow {
        background: var(--zone-yellow);
    }
    .threshold-dot.zone-red {
        background: var(--zone-red);
    }

    .active-badge {
        position: absolute;
        top: var(--space-sm);
        right: var(--space-sm);
        font-size: var(--text-xs);
        font-weight: 600;
        color: var(--accent-amber);
        background: rgba(255, 171, 0, 0.1);
        padding: 2px 10px;
        border-radius: var(--radius-full);
    }

    .settings-list {
        display: flex;
        flex-direction: column;
    }

    .setting-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: var(--space-md) 0;
        border-bottom: 1px solid var(--border-subtle);
        cursor: pointer;
    }

    .setting-row:last-child {
        border-bottom: none;
    }

    .setting-info {
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    .setting-name {
        font-size: var(--text-sm);
        font-weight: 600;
        color: var(--text-primary);
    }

    .setting-desc {
        font-size: var(--text-xs);
        color: var(--text-muted);
    }

    /* Toggle Switch */
    .switch {
        position: relative;
        display: inline-block;
        width: 44px;
        height: 24px;
        flex-shrink: 0;
    }

    .switch input {
        opacity: 0;
        width: 0;
        height: 0;
    }

    .slider {
        position: absolute;
        cursor: pointer;
        inset: 0;
        background: var(--bg-hover);
        border-radius: 24px;
        transition: all var(--transition-fast);
    }

    .slider::before {
        content: "";
        position: absolute;
        width: 18px;
        height: 18px;
        left: 3px;
        bottom: 3px;
        background: var(--text-muted);
        border-radius: 50%;
        transition: all var(--transition-fast);
    }

    input:checked + .slider {
        background: var(--accent-amber);
    }

    input:checked + .slider::before {
        transform: translateX(20px);
        background: var(--text-inverse);
    }

    /* Units */
    .units-select {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--space-md);
    }

    .unit-option {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--space-sm);
        padding: var(--space-lg);
        background: var(--bg-elevated);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-lg);
        cursor: pointer;
        transition: all var(--transition-fast);
        color: var(--text-secondary);
    }

    .unit-option:hover {
        border-color: var(--border-default);
    }

    .unit-option.active {
        border-color: var(--accent-amber);
        box-shadow: 0 0 20px rgba(255, 171, 0, 0.1);
    }

    .unit-label {
        font-family: var(--font-display);
        font-size: var(--text-2xl);
        font-weight: 700;
    }

    .unit-option.active .unit-label {
        color: var(--accent-amber);
    }

    .unit-desc {
        font-size: var(--text-xs);
        color: var(--text-muted);
        text-align: center;
    }
</style>

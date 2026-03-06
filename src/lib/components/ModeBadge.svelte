<script lang="ts">
    import { mode } from "$lib/stores/settings";
    import { MODE_PRESETS, type Mode } from "$lib/types";

    let open = false;

    const modes: Mode[] = ["school", "workplace", "home"];

    function selectMode(m: Mode) {
        $mode = m;
        open = false;
    }

    function toggle() {
        open = !open;
    }

    function handleKeydown(e: KeyboardEvent) {
        if (e.key === "Escape") open = false;
    }
</script>

<svelte:window on:keydown={handleKeydown} />

<div class="mode-wrapper">
    <button class="mode-badge" on:click={toggle} aria-expanded={open}>
        <span class="mode-icon">
            {#if $mode === "school"}🏫
            {:else if $mode === "workplace"}🏢
            {:else}🏠
            {/if}
        </span>
        <span class="mode-label">{MODE_PRESETS[$mode].label}</span>
        <span class="mode-chevron" class:open>▾</span>
    </button>

    {#if open}
        <div class="mode-dropdown animate-fade-in">
            {#each modes as m}
                <button
                    class="mode-option"
                    class:active={$mode === m}
                    on:click={() => selectMode(m)}
                >
                    <span class="option-icon">
                        {#if m === "school"}🏫
                        {:else if m === "workplace"}🏢
                        {:else}🏠
                        {/if}
                    </span>
                    <div class="option-info">
                        <span class="option-label">{MODE_PRESETS[m].label}</span
                        >
                        <span class="option-desc"
                            >{MODE_PRESETS[m].description}</span
                        >
                    </div>
                </button>
            {/each}
        </div>
        <button
            class="mode-backdrop"
            on:click={() => (open = false)}
            aria-label="Close menu"
        ></button>
    {/if}
</div>

<style>
    .mode-wrapper {
        position: relative;
        display: inline-block;
    }

    .mode-badge {
        display: flex;
        align-items: center;
        gap: var(--space-sm);
        padding: 6px 14px;
        background: var(--bg-elevated);
        border: 1px solid var(--border-default);
        border-radius: var(--radius-md);
        color: var(--text-primary);
        font-size: var(--text-sm);
        font-weight: 500;
        cursor: pointer;
        transition: all var(--transition-fast);
    }

    .mode-badge:hover {
        background: var(--bg-hover);
        border-color: var(--text-muted);
    }

    .mode-icon {
        font-size: 1rem;
    }

    .mode-chevron {
        font-size: 0.7rem;
        color: var(--text-muted);
        transition: transform var(--transition-fast);
    }
    .mode-chevron.open {
        transform: rotate(180deg);
    }

    .mode-dropdown {
        position: absolute;
        top: 100%;
        left: 0;
        margin-top: 4px;
        min-width: 280px;
        background: var(--bg-elevated);
        border: 1px solid var(--border-default);
        border-radius: var(--radius-lg);
        padding: var(--space-xs);
        z-index: 200;
        box-shadow: var(--shadow-lg);
    }

    .mode-option {
        display: flex;
        align-items: flex-start;
        gap: var(--space-sm);
        width: 100%;
        padding: var(--space-sm) var(--space-md);
        border: none;
        border-radius: var(--radius-md);
        background: transparent;
        color: var(--text-secondary);
        cursor: pointer;
        text-align: left;
        transition: all var(--transition-fast);
    }
    .mode-option:hover {
        background: var(--bg-hover);
        color: var(--text-primary);
    }
    .mode-option.active {
        background: rgba(255, 171, 0, 0.1);
        color: var(--accent-amber);
    }

    .option-icon {
        font-size: 1.1rem;
        margin-top: 2px;
    }

    .option-info {
        display: flex;
        flex-direction: column;
    }

    .option-label {
        font-weight: 600;
        font-size: var(--text-sm);
    }

    .option-desc {
        font-size: var(--text-xs);
        color: var(--text-muted);
        margin-top: 2px;
    }

    .mode-backdrop {
        position: fixed;
        inset: 0;
        background: transparent;
        border: none;
        z-index: 199;
        cursor: default;
    }
</style>

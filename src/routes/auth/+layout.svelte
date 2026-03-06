<script lang="ts">
    import { page } from "$app/stores";
    import { fade } from "svelte/transition";
    import { onMount } from "svelte";
    import { theme } from "$lib/stores/settings";

    let scrollY = 0;
    let mounted = false;
    let sloganVisible = false;
    let scrollCueVisible = false;

    let authPanelRef: HTMLElement;
    let panelVisible = false;

    onMount(() => {
        // Entrance animation timings
        setTimeout(() => (mounted = true), 100);
        setTimeout(() => (sloganVisible = true), 500);
        setTimeout(() => (scrollCueVisible = true), 900);

        // Intersection Observer for the Auth Panel
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && !panelVisible) {
                    panelVisible = true;
                    // Disconnect after it reveals once
                    observer.disconnect();
                }
            },
            { threshold: 0.1 },
        );

        if (authPanelRef) {
            observer.observe(authPanelRef);
        }

        return () => observer.disconnect();
    });
</script>

<svelte:window bind:scrollY />

<div class="auth-landing-wrapper">
    <!-- SECTION 1: HERO -->
    <section class="hero-section">
        <div class="hero-ambient-bg">
            <img
                src="/images/auth-wave-overlay.png"
                alt=""
                class="hero-wave-overlay"
                class:visible={mounted}
            />
        </div>
        <div class="hero-content">
            <h1 class="hero-title" class:visible={mounted}>AcouSense</h1>
            <p class="hero-slogan" class:visible={sloganVisible}>
                Listen to your space. Protect the people in it.
            </p>
        </div>
        <div
            class="scroll-cue"
            class:visible={scrollCueVisible}
            class:hidden={scrollY > 100}
        >
            <span class="cue-text">Scroll</span>
            <span class="cue-arrow">↓</span>
        </div>
    </section>

    <!-- SECTION 2: AUTH PANEL -->
    <section class="auth-panel-section" bind:this={authPanelRef}>
        <div class="auth-split-layout">
            <!-- Left Column: Image -->
            <div class="split-left" class:slide-in={panelVisible}>
                <img
                    src="/images/auth-illustration.jpg"
                    alt="AcouSense Workspace"
                    class="split-image"
                />
                <div class="image-gradient-overlay"></div>
            </div>

            <!-- Right Column: Form -->
            <div class="split-right" class:slide-in={panelVisible}>
                <div class="auth-header-mini">
                    <div class="mini-brand">
                        <span class="brand-icon-mini">∿</span>
                        <span class="brand-name-mini">AcouSense</span>
                    </div>

                    <button
                        class="theme-toggle-simple"
                        on:click={() =>
                            ($theme = $theme === "dark" ? "light" : "dark")}
                    >
                        <span class="theme-icon"
                            >{$theme === "dark" ? "☼" : "☾"}</span
                        >
                    </button>
                </div>

                <div class="auth-form-container">
                    {#key $page.url.pathname}
                        <div
                            class="auth-slot"
                            in:fade={{ duration: 300, delay: 150 }}
                            out:fade={{ duration: 150 }}
                        >
                            <slot />
                        </div>
                    {/key}
                </div>
            </div>
        </div>
    </section>
</div>

<style>
    /* 
      LAYOUT & SCROLL SNAP 
    */
    .auth-landing-wrapper {
        height: 100vh;
        overflow-y: auto;
        overflow-x: hidden;
        scroll-snap-type: y mandatory;
        background: #0f0f0f;
        scroll-behavior: smooth;
    }

    section {
        height: 100vh;
        width: 100%;
        scroll-snap-align: start;
        position: relative;
    }

    /* 
      HERO SECTION 
    */
    .hero-section {
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
    }

    .hero-ambient-bg {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 0;
        overflow: hidden;
    }

    .hero-ambient-bg::before,
    .hero-ambient-bg::after {
        content: "";
        position: absolute;
        width: 150vmax;
        height: 150vmax;
        border: 1px solid rgba(34, 197, 94, 0.05);
        border-radius: 50%;
        animation: hero-wave 20s linear infinite;
    }

    .hero-ambient-bg::after {
        width: 100vmax;
        height: 100vmax;
        animation-duration: 25s;
        animation-direction: reverse;
        border-color: rgba(34, 197, 94, 0.03);
    }

    @keyframes hero-wave {
        from {
            transform: rotate(0deg);
        }
        to {
            transform: rotate(360deg);
        }
    }

    .hero-wave-overlay {
        position: absolute;
        width: 160%;
        height: 160%;
        left: -30%;
        top: -30%;
        object-fit: contain;
        object-position: left center;
        opacity: 0;
        transform: scale(1.05);
        filter: brightness(0.6) contrast(1.4);
        mix-blend-mode: screen;
        transition: all 2.5s cubic-bezier(0.2, 0.8, 0.2, 1);
        z-index: 1;
        pointer-events: none;
        -webkit-mask-image: radial-gradient(
            circle at center,
            black 40%,
            transparent 85%
        );
        mask-image: radial-gradient(
            circle at center,
            black 40%,
            transparent 85%
        );
    }

    .hero-wave-overlay.visible {
        opacity: 0.14;
        transform: scale(1) translateX(-15%);
    }

    .hero-content {
        position: relative;
        z-index: 10;
        text-align: center;
        padding: 0 var(--space-xl);
    }

    .hero-title {
        font-family: var(--font-display);
        font-size: clamp(72px, 12vw, 140px);
        font-weight: 700;
        color: #e0e6f0;
        letter-spacing: 0.02em;
        margin: 0;
        line-height: 1;
        opacity: 0;
        transform: translateY(40px);
        transition: all 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    .hero-title.visible {
        opacity: 1;
        transform: translateY(0);
    }

    .hero-slogan {
        font-family: var(--font-body);
        font-size: clamp(16px, 2vw, 22px);
        font-weight: 300;
        color: #888;
        margin-top: var(--space-md);
        opacity: 0;
        transform: translateY(20px);
        transition: all 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    .hero-slogan.visible {
        opacity: 1;
        transform: translateY(0);
    }

    .scroll-cue {
        position: absolute;
        bottom: 40px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        color: #666;
        opacity: 0;
        transition: opacity 0.5s ease;
        z-index: 10;
        pointer-events: none;
    }

    .scroll-cue.visible {
        opacity: 1;
        animation: cue-bounce 2s infinite ease-in-out;
    }

    .scroll-cue.hidden {
        opacity: 0;
    }

    .cue-text {
        font-size: var(--text-xs);
        text-transform: uppercase;
        letter-spacing: 0.1em;
    }

    .cue-arrow {
        font-size: var(--text-lg);
    }

    @keyframes cue-bounce {
        0%,
        100% {
            transform: translate(-50%, 0);
        }
        50% {
            transform: translate(-50%, 8px);
        }
    }

    /* 
      AUTH PANEL SECTION 
    */
    .auth-split-layout {
        display: flex;
        width: 100%;
        height: 100%;
        background: var(--bg-primary); /* Fallback */
    }

    .split-left {
        flex: 1;
        position: relative;
        overflow: hidden;
        opacity: 0;
        transform: translateX(-40px);
        transition: all 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    .split-left.slide-in {
        opacity: 1;
        transform: translateX(0);
    }

    .split-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
    }

    .image-gradient-overlay {
        position: absolute;
        inset: 0;
        /* Blends smoothly into the right column */
        background: linear-gradient(
            to right,
            transparent 60%,
            var(--bg-surface) 100%
        );
        pointer-events: none;
    }

    .split-right {
        flex: 1;
        background: var(--bg-surface);
        display: flex;
        flex-direction: column;
        padding: 48px;
        opacity: 0;
        transform: translateX(40px);
        transition: all 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
        overflow-y: auto; /* allows scrolling if form is long */
    }

    .split-right.slide-in {
        opacity: 1;
        transform: translateX(0);
    }

    .auth-header-mini {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: auto; /* pushes form to center */
    }

    .mini-brand {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .brand-icon-mini {
        font-size: 1.5rem;
        color: var(--accent-amber);
        line-height: 1;
    }

    .brand-name-mini {
        font-family: var(--font-display);
        font-size: 28px;
        font-weight: 700;
        color: var(--text-primary);
        letter-spacing: 0.05em;
    }

    .theme-toggle-simple {
        background: none;
        border: none;
        color: var(--text-secondary);
        font-size: 1.2rem;
        cursor: pointer;
        padding: 8px;
        transition: color var(--transition-fast);
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .theme-toggle-simple:hover {
        color: var(--text-primary);
    }

    .auth-form-container {
        width: 100%;
        max-width: 420px;
        margin: auto; /* Centers vertically and horizontally in the remaining space */
        position: relative;
    }

    .auth-slot {
        width: 100%;
    }

    @media (max-width: 768px) {
        .auth-split-layout {
            flex-direction: column;
        }

        .split-left {
            flex: none;
            height: 25vh; /* Just a header image on mobile */
            transform: translateY(-20px);
        }

        .split-left.slide-in {
            transform: translateY(0);
        }

        .image-gradient-overlay {
            background: linear-gradient(
                to bottom,
                transparent 40%,
                var(--bg-surface) 100%
            );
        }

        .split-right {
            flex: 1;
            padding: 24px;
            transform: translateY(20px);
        }

        .split-right.slide-in {
            transform: translateY(0);
        }

        .auth-header-mini {
            margin-bottom: var(--space-xl);
            justify-content: center;
        }
    }

    /* 
      GLOBAL FORM STYLES FOR AUTH PAGES
    */
    :global(.auth-title) {
        font-size: var(--text-xl);
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: var(--space-md);
    }

    :global(.auth-subtitle) {
        font-size: var(--text-sm);
        color: var(--text-secondary);
        margin-bottom: var(--space-xl);
    }

    :global(.form-group) {
        display: flex;
        flex-direction: column;
        gap: var(--space-xs);
        margin-bottom: var(--space-lg);
        position: relative;
    }

    :global(.form-label) {
        font-size: var(--text-xs);
        color: var(--text-secondary);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        font-weight: 600;
    }

    :global(.form-input) {
        width: 100%;
        background: var(--bg-input);
        border: 1px solid var(--border-default);
        border-radius: var(--radius-md);
        padding: 12px 14px;
        color: var(--text-primary);
        font-family: var(--font-body);
        font-size: var(--text-sm);
        outline: none;
        transition: all var(--transition-fast);
    }

    :global(.form-input:focus) {
        border-color: var(--zone-green);
        box-shadow: 0 0 0 1px var(--zone-green);
    }

    :global(.form-input.error) {
        border-color: var(--zone-red);
    }
    :global(.form-input.success) {
        border-color: var(--zone-green);
    }

    :global(.input-error) {
        font-size: var(--text-xs);
        color: var(--zone-red);
        margin-top: 4px;
        animation: fade-in 0.2s ease-out;
    }

    :global(.password-wrapper) {
        position: relative;
    }

    :global(.password-toggle) {
        position: absolute;
        right: 12px;
        top: 50%;
        transform: translateY(-50%);
        background: none;
        border: none;
        color: var(--text-muted);
        cursor: pointer;
        padding: 4px;
    }

    :global(.password-toggle:hover) {
        color: var(--text-primary);
    }

    :global(.auth-btn) {
        width: 100%;
        background: var(--zone-green);
        color: #000;
        border: none;
        border-radius: var(--radius-md);
        padding: 12px;
        font-family: var(--font-body);
        font-size: var(--text-sm);
        font-weight: 600;
        cursor: pointer;
        transition:
            transform var(--transition-fast),
            background var(--transition-fast),
            opacity var(--transition-fast);
        margin-top: var(--space-sm);
    }

    :global(.auth-btn:hover:not(:disabled)) {
        transform: scale(1.02);
        background: #20b958;
    }

    :global(.auth-btn:disabled) {
        opacity: 0.5;
        cursor: not-allowed;
    }

    :global(.auth-link) {
        color: var(--text-secondary);
        font-size: var(--text-sm);
        text-decoration: none;
        transition: color var(--transition-fast);
    }

    :global(.auth-link:hover) {
        color: var(--zone-green);
    }

    :global(.link-right) {
        text-align: right;
        display: block;
        margin-top: -10px;
        margin-bottom: var(--space-lg);
        font-size: var(--text-xs);
    }

    :global(.auth-footer) {
        margin-top: var(--space-xl);
        text-align: center;
    }

    :global(.auth-banner) {
        padding: var(--space-sm) var(--space-md);
        border-radius: var(--radius-md);
        font-size: var(--text-sm);
        margin-bottom: var(--space-lg);
        text-align: center;
        animation: fade-in 0.2s ease-out;
    }

    :global(.auth-banner.error) {
        background: var(--zone-red-dim);
        color: var(--zone-red);
        border: 1px solid rgba(239, 68, 68, 0.3);
    }

    :global(.auth-banner.success) {
        background: var(--zone-green-dim);
        color: var(--zone-green);
        border: 1px solid rgba(34, 197, 94, 0.3);
    }
</style>

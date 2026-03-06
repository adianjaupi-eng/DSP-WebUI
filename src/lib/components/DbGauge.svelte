<script lang="ts">
    import { onMount } from "svelte";
    import type { Zone } from "$lib/types";

    export let value: number = 0;
    export let peak: number = 0;
    export let zone: Zone = "GREEN";
    export let size: number = 280;

    let canvas: HTMLCanvasElement;
    let animatedValue = 0;
    let animationFrame: number;

    const MIN_DB = 0;
    const MAX_DB = 120;
    const START_ANGLE = 0.75 * Math.PI;
    const END_ANGLE = 2.25 * Math.PI;

    function getZoneColor(z: Zone): string {
        switch (z) {
            case "GREEN":
                return "#00e676";
            case "YELLOW":
                return "#ffab00";
            case "RED":
                return "#ff1744";
        }
    }

    function getGlowColor(z: Zone): string {
        switch (z) {
            case "GREEN":
                return "rgba(0, 230, 118, 0.3)";
            case "YELLOW":
                return "rgba(255, 171, 0, 0.3)";
            case "RED":
                return "rgba(255, 23, 68, 0.3)";
        }
    }

    function draw() {
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        canvas.width = size * dpr;
        canvas.height = size * dpr;
        canvas.style.width = size + "px";
        canvas.style.height = size + "px";
        ctx.scale(dpr, dpr);

        const cx = size / 2;
        const cy = size * 0.65;

        // Pad safely inside the canvas bounds:
        // stroke width (16) + shadow blur (20) = ~36px padding needed from the edge.
        // We use 45px padding to be completely safe against any clipping at the corners.
        const padding = 45;
        const radius = size / 2 - padding;

        ctx.clearRect(0, 0, size, size);

        // Background arc
        ctx.beginPath();
        ctx.arc(cx, cy, radius, START_ANGLE, END_ANGLE);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
        ctx.lineWidth = 16;
        ctx.lineCap = "round";
        ctx.stroke();

        // Zone sections
        const greenEnd =
            START_ANGLE + (65 / MAX_DB) * (END_ANGLE - START_ANGLE);
        const yellowEnd =
            START_ANGLE + (80 / MAX_DB) * (END_ANGLE - START_ANGLE);

        // Green zone
        ctx.beginPath();
        ctx.arc(cx, cy, radius, START_ANGLE, greenEnd);
        ctx.strokeStyle = "rgba(0, 230, 118, 0.15)";
        ctx.lineWidth = 16;
        ctx.lineCap = "round";
        ctx.stroke();

        // Yellow zone
        ctx.beginPath();
        ctx.arc(cx, cy, radius, greenEnd, yellowEnd);
        ctx.strokeStyle = "rgba(255, 171, 0, 0.15)";
        ctx.lineWidth = 16;
        ctx.lineCap = "butt";
        ctx.stroke();

        // Red zone
        ctx.beginPath();
        ctx.arc(cx, cy, radius, yellowEnd, END_ANGLE);
        ctx.strokeStyle = "rgba(255, 23, 68, 0.15)";
        ctx.lineWidth = 16;
        ctx.lineCap = "round";
        ctx.stroke();

        // Value arc (active)
        const valueRatio = Math.max(0, Math.min(1, animatedValue / MAX_DB));
        const valueAngle = START_ANGLE + valueRatio * (END_ANGLE - START_ANGLE);

        if (valueRatio > 0) {
            const gradient = ctx.createLinearGradient(0, size, size, 0);
            gradient.addColorStop(0, "#00e676");
            gradient.addColorStop(0.5, "#ffab00");
            gradient.addColorStop(1, "#ff1744");

            ctx.beginPath();
            ctx.arc(cx, cy, radius, START_ANGLE, valueAngle);
            ctx.strokeStyle = getZoneColor(zone);
            ctx.lineWidth = 16;
            ctx.lineCap = "round";

            // Glow effect
            ctx.shadowColor = getGlowColor(zone);
            ctx.shadowBlur = 20;
            ctx.stroke();
            ctx.shadowBlur = 0;
        }

        // Tick marks
        for (let db = 0; db <= MAX_DB; db += 10) {
            const angle =
                START_ANGLE + (db / MAX_DB) * (END_ANGLE - START_ANGLE);
            const isMajor = db % 20 === 0;
            const innerR = radius - (isMajor ? 24 : 20);
            const outerR = radius - 14;

            ctx.beginPath();
            ctx.moveTo(
                cx + innerR * Math.cos(angle),
                cy + innerR * Math.sin(angle),
            );
            ctx.lineTo(
                cx + outerR * Math.cos(angle),
                cy + outerR * Math.sin(angle),
            );
            ctx.strokeStyle = isMajor
                ? "rgba(255, 255, 255, 0.3)"
                : "rgba(255, 255, 255, 0.12)";
            ctx.lineWidth = isMajor ? 2 : 1;
            ctx.stroke();

            if (isMajor) {
                const labelR = radius - 34;
                ctx.font = '10px "JetBrains Mono", monospace';
                ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(
                    String(db),
                    cx + labelR * Math.cos(angle),
                    cy + labelR * Math.sin(angle),
                );
            }
        }

        // Peak indicator
        if (peak > 0) {
            const peakRatio = Math.max(0, Math.min(1, peak / MAX_DB));
            const peakAngle =
                START_ANGLE + peakRatio * (END_ANGLE - START_ANGLE);
            const peakR = radius;

            ctx.beginPath();
            ctx.arc(
                cx + peakR * Math.cos(peakAngle),
                cy + peakR * Math.sin(peakAngle),
                3,
                0,
                Math.PI * 2,
            );
            ctx.fillStyle = "#ff1744";
            ctx.shadowColor = "rgba(255, 23, 68, 0.6)";
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        // Needle (longer and more prominent)
        const needleAngle =
            START_ANGLE + valueRatio * (END_ANGLE - START_ANGLE);
        const needleLen = radius - 15;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(
            cx + needleLen * Math.cos(needleAngle),
            cy + needleLen * Math.sin(needleAngle),
        );
        ctx.strokeStyle = getZoneColor(zone);
        ctx.lineWidth = 2.5;
        ctx.shadowColor = getGlowColor(zone);
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Center dot
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fillStyle = getZoneColor(zone);
        ctx.shadowColor = getGlowColor(zone);
        ctx.shadowBlur = 15;
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    function animate() {
        const diff = value - animatedValue;
        animatedValue += diff * 0.15;
        if (Math.abs(diff) > 0.1) {
            draw();
            animationFrame = requestAnimationFrame(animate);
        } else {
            animatedValue = value;
            draw();
        }
    }

    $: if (canvas && value !== undefined) {
        cancelAnimationFrame(animationFrame);
        animate();
    }

    onMount(() => {
        draw();
        return () => cancelAnimationFrame(animationFrame);
    });
</script>

<div class="gauge-container">
    <canvas bind:this={canvas}></canvas>
    <div class="gauge-readout">
        <span class="gauge-value zone-{zone.toLowerCase()}"
            >{value.toFixed(1)}</span
        >
        <span class="gauge-unit">dB</span>
        <span class="gauge-label">Leq</span>
    </div>
</div>

<style>
    .gauge-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1.5rem;
    }

    canvas {
        display: block;
    }

    .gauge-readout {
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
    }

    .gauge-value {
        font-family: var(--font-display);
        font-size: 2.6rem;
        font-weight: 700;
        letter-spacing: -0.02em;
        line-height: 1;
        font-feature-settings: "tnum";
        font-variant-numeric: tabular-nums;
    }

    .gauge-unit {
        font-family: var(--font-display);
        font-size: 0.85rem;
        color: var(--text-muted);
        font-weight: 400;
    }

    .gauge-label {
        font-size: 0.7rem;
        color: var(--text-muted);
        text-transform: uppercase;
        letter-spacing: 0.15em;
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
</style>

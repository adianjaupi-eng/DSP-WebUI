<script lang="ts">
    import { onMount } from "svelte";
    import { browser } from "$app/environment";
    import { formatDuration } from "$lib/utils/format";
    import type { HealthReport } from "$lib/types";

    export let data: { report: HealthReport };

    let scoreCanvas: HTMLCanvasElement;

    function riskColor(level: string): string {
        switch (level) {
            case "Low":
                return "var(--zone-green)";
            case "Moderate":
                return "var(--zone-yellow)";
            case "High":
                return "var(--zone-red)";
            case "Severe":
                return "#ff0040";
            default:
                return "var(--text-muted)";
        }
    }

    function drawScoreGauge() {
        if (!scoreCanvas || !browser) return;
        const ctx = scoreCanvas.getContext("2d");
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const size = 200;
        scoreCanvas.width = size * dpr;
        scoreCanvas.height = size * dpr;
        scoreCanvas.style.width = size + "px";
        scoreCanvas.style.height = size + "px";
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, size, size);

        const cx = size / 2;
        const cy = size / 2;
        const radius = 80;
        const startAngle = 0.75 * Math.PI;
        const endAngle = 2.25 * Math.PI;

        // Background arc
        ctx.beginPath();
        ctx.arc(cx, cy, radius, startAngle, endAngle);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
        ctx.lineWidth = 12;
        ctx.lineCap = "round";
        ctx.stroke();

        // Score arc
        const ratio = data.report.score / 100;
        const scoreAngle = startAngle + ratio * (endAngle - startAngle);

        let color: string;
        if (data.report.score >= 80) color = "#00e676";
        else if (data.report.score >= 60) color = "#ffab00";
        else if (data.report.score >= 40) color = "#ff6d00";
        else color = "#ff1744";

        ctx.beginPath();
        ctx.arc(cx, cy, radius, startAngle, scoreAngle);
        ctx.strokeStyle = color;
        ctx.lineWidth = 12;
        ctx.lineCap = "round";
        ctx.shadowColor = color;
        ctx.shadowBlur = 15;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Score text
        ctx.fillStyle = color;
        ctx.font = 'bold 36px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(data.report.score), cx, cy - 5);

        ctx.fillStyle = "#556a8a";
        ctx.font = '11px "Inter", sans-serif';
        ctx.fillText("out of 100", cx, cy + 20);
    }

    onMount(drawScoreGauge);
</script>

<svelte:head>
    <title>Health Report — AcouSense</title>
</svelte:head>

<div class="health-page">
    <div class="page-header">
        <div>
            <h1 class="page-title">Health Report</h1>
            <p class="page-subtitle">
                Space noise compliance and risk assessment
            </p>
        </div>
        <button class="btn" on:click={() => window.print()}>
            🖨 Print Report
        </button>
    </div>

    <div class="health-top">
        <!-- Score Gauge -->
        <div class="card score-card">
            <span class="card-title">Space Noise Score</span>
            <div class="score-gauge">
                <canvas bind:this={scoreCanvas}></canvas>
            </div>
        </div>

        <!-- Risk Level -->
        <div class="card risk-card">
            <span class="card-title">Risk Classification</span>
            <div
                class="risk-badge"
                style="color: {riskColor(data.report.riskLevel)}"
            >
                {data.report.riskLevel}
            </div>
            <div class="risk-desc">
                {#if data.report.riskLevel === "Low"}
                    Noise levels are within acceptable limits for this space
                    type.
                {:else if data.report.riskLevel === "Moderate"}
                    Some periods of elevated noise detected. Monitoring
                    recommended.
                {:else if data.report.riskLevel === "High"}
                    Significant noise exposure detected. Mitigation recommended.
                {:else}
                    Dangerous noise levels detected. Immediate action required.
                {/if}
            </div>

            <div class="exposure-bars">
                {#each data.report.weeklyExposure as exp}
                    <div class="exposure-row">
                        <span class="exp-zone zone-{exp.zone.toLowerCase()}"
                            >{exp.zone}</span
                        >
                        <div class="exp-bar-track">
                            <div
                                class="exp-bar zone-bg-{exp.zone.toLowerCase()}"
                                style="width: {Math.min(
                                    100,
                                    (exp.minutes / 3000) * 100,
                                )}%"
                            ></div>
                        </div>
                        <span class="exp-time"
                            >{formatDuration(exp.minutes * 60)}</span
                        >
                    </div>
                {/each}
            </div>
        </div>
    </div>

    <!-- Narrative -->
    <div class="card">
        <div class="card-header">
            <span class="card-title">Weekly Summary</span>
        </div>
        <p class="narrative">{data.report.narrative}</p>
    </div>

    <!-- Recommendations -->
    <div class="card">
        <div class="card-header">
            <span class="card-title">Recommendations</span>
        </div>
        <ul class="recommendations">
            {#each data.report.recommendations as rec, i}
                <li class="rec-item">
                    <span class="rec-number">{i + 1}</span>
                    <span class="rec-text">{rec}</span>
                </li>
            {/each}
        </ul>
    </div>
</div>

<style>
    .health-page {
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

    .health-top {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: var(--space-lg);
        align-items: start;
    }

    .score-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--space-md);
    }

    .score-gauge {
        padding: var(--space-sm);
    }

    .risk-card {
        display: flex;
        flex-direction: column;
        gap: var(--space-md);
    }

    .risk-badge {
        font-family: var(--font-display);
        font-size: var(--text-3xl);
        font-weight: 700;
        letter-spacing: 0.05em;
        text-transform: uppercase;
    }

    .risk-desc {
        font-size: var(--text-sm);
        color: var(--text-secondary);
        line-height: 1.6;
    }

    .exposure-bars {
        display: flex;
        flex-direction: column;
        gap: var(--space-sm);
        margin-top: var(--space-sm);
    }

    .exposure-row {
        display: flex;
        align-items: center;
        gap: var(--space-sm);
    }

    .exp-zone {
        font-family: var(--font-display);
        font-size: var(--text-xs);
        font-weight: 600;
        width: 60px;
        text-align: right;
    }

    .exp-bar-track {
        flex: 1;
        height: 8px;
        background: rgba(255, 255, 255, 0.04);
        border-radius: var(--radius-full);
        overflow: hidden;
    }

    .exp-bar {
        height: 100%;
        border-radius: var(--radius-full);
        transition: width 0.5s ease;
    }

    .exp-time {
        font-family: var(--font-mono);
        font-size: var(--text-xs);
        color: var(--text-muted);
        width: 60px;
    }

    .narrative {
        font-size: var(--text-base);
        color: var(--text-secondary);
        line-height: 1.8;
    }

    .recommendations {
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: var(--space-md);
    }

    .rec-item {
        display: flex;
        align-items: flex-start;
        gap: var(--space-md);
    }

    .rec-number {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background: var(--bg-hover);
        color: var(--accent-amber);
        font-family: var(--font-display);
        font-size: var(--text-sm);
        font-weight: 700;
        flex-shrink: 0;
    }

    .rec-text {
        font-size: var(--text-sm);
        color: var(--text-secondary);
        line-height: 1.6;
        padding-top: 3px;
    }

    @media (max-width: 768px) {
        .health-top {
            grid-template-columns: 1fr;
        }
    }
</style>

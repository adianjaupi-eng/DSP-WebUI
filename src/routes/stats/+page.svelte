<script lang="ts">
    import { onMount } from "svelte";
    import { browser } from "$app/environment";
    import {
        formatDuration,
        formatTimestamp,
        formatHour,
    } from "$lib/utils/format";
    import type { DailySummary, BreachEntry } from "$lib/types";

    export let data: {
        weeklyTrend: DailySummary[];
        breachLog: BreachEntry[];
        summary: {
            avgDb: number;
            peakDb: number;
            totalBreaches: number;
            totalExposure: number;
        };
        quietestHour: number;
        loudestHour: number;
    };

    let barCanvas: HTMLCanvasElement;

    const whoGuidelines = [
        {
            environment: "Classroom",
            who: 35,
            yours: data.summary.avgDb,
            unit: "dB Leq",
        },
        {
            environment: "Office",
            who: 45,
            yours: data.summary.avgDb,
            unit: "dB Leq",
        },
        {
            environment: "Hospital ward",
            who: 30,
            yours: data.summary.avgDb,
            unit: "dB Leq",
        },
        {
            environment: "Residential (day)",
            who: 50,
            yours: data.summary.avgDb,
            unit: "dB Leq",
        },
        {
            environment: "Residential (night)",
            who: 30,
            yours: Math.max(30, data.summary.avgDb - 15),
            unit: "dB Leq",
        },
    ];

    function drawBarChart() {
        if (!barCanvas || !browser) return;
        const ctx = barCanvas.getContext("2d");
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const w = barCanvas.parentElement?.clientWidth || 600;
        const h = 220;
        barCanvas.width = w * dpr;
        barCanvas.height = h * dpr;
        barCanvas.style.width = w + "px";
        barCanvas.style.height = h + "px";
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, w, h);

        const padding = { top: 10, right: 20, bottom: 40, left: 40 };
        const cw = w - padding.left - padding.right;
        const ch = h - padding.top - padding.bottom;
        const barW = Math.min(50, cw / data.weeklyTrend.length - 10);
        const gap =
            (cw - barW * data.weeklyTrend.length) /
            (data.weeklyTrend.length + 1);
        const maxVal = Math.max(...data.weeklyTrend.map((d) => d.avgDb), 80);

        // Grid lines
        for (let v = 0; v <= maxVal; v += 20) {
            const y = padding.top + ch - (v / maxVal) * ch;
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(padding.left + cw, y);
            ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.fillStyle = "#556a8a";
            ctx.font = '10px "JetBrains Mono", monospace';
            ctx.textAlign = "right";
            ctx.fillText(`${v}`, padding.left - 5, y + 3);
        }

        // Bars
        data.weeklyTrend.forEach((day, i) => {
            const x = padding.left + gap + i * (barW + gap);
            const barH = (day.avgDb / maxVal) * ch;
            const y = padding.top + ch - barH;

            let color: string;
            if (day.zone === "RED") color = "#ff1744";
            else if (day.zone === "YELLOW") color = "#ffab00";
            else color = "#00e676";

            // Bar shadow glow
            ctx.shadowColor = color;
            ctx.shadowBlur = 8;
            ctx.fillStyle = color;

            // Rounded top
            const radius = 4;
            ctx.beginPath();
            ctx.moveTo(x, y + radius);
            ctx.arcTo(x, y, x + barW, y, radius);
            ctx.arcTo(x + barW, y, x + barW, y + barH, radius);
            ctx.lineTo(x + barW, padding.top + ch);
            ctx.lineTo(x, padding.top + ch);
            ctx.closePath();
            ctx.fill();
            ctx.shadowBlur = 0;

            // Value label
            ctx.fillStyle = "#e8ecf4";
            ctx.font = '10px "JetBrains Mono", monospace';
            ctx.textAlign = "center";
            ctx.fillText(day.avgDb.toFixed(0), x + barW / 2, y - 6);

            // Day label
            ctx.fillStyle = "#556a8a";
            ctx.fillText(day.date, x + barW / 2, h - 12);
        });
    }

    onMount(drawBarChart);
</script>

<svelte:head>
    <title>Statistics — AcouSense</title>
</svelte:head>

<div class="stats-page">
    <div class="page-header">
        <h1 class="page-title">Statistics</h1>
        <p class="page-subtitle">Noise exposure summary and analysis</p>
    </div>

    <!-- Summary Cards -->
    <div class="grid-4">
        <div class="card summary-card">
            <span class="card-title">Avg. dB</span>
            <div class="readout readout-md">
                {data.summary.avgDb}<span class="readout-unit">dB</span>
            </div>
            <span class="summary-label">7-day average</span>
        </div>
        <div class="card summary-card">
            <span class="card-title">Peak dB</span>
            <div class="readout readout-md zone-red">
                {data.summary.peakDb}<span class="readout-unit">dB</span>
            </div>
            <span class="summary-label">7-day maximum</span>
        </div>
        <div class="card summary-card">
            <span class="card-title">Breaches</span>
            <div class="readout readout-md zone-yellow">
                {data.summary.totalBreaches}
            </div>
            <span class="summary-label">Threshold crossings</span>
        </div>
        <div class="card summary-card">
            <span class="card-title">Exposure</span>
            <div class="readout readout-md">
                {formatDuration(data.summary.totalExposure * 60)}
            </div>
            <span class="summary-label">Above threshold</span>
        </div>
    </div>

    <!-- Hour indicators -->
    <div class="grid-2">
        <div class="card hour-card">
            <span class="card-title">Quietest Hour</span>
            <div class="hour-display">
                <span class="hour-icon zone-green">🔇</span>
                <span class="readout readout-md"
                    >{formatHour(data.quietestHour)}</span
                >
            </div>
        </div>
        <div class="card hour-card">
            <span class="card-title">Loudest Hour</span>
            <div class="hour-display">
                <span class="hour-icon zone-red">🔊</span>
                <span class="readout readout-md"
                    >{formatHour(data.loudestHour)}</span
                >
            </div>
        </div>
    </div>

    <!-- 7-day Bar Chart -->
    <div class="card">
        <div class="card-header">
            <span class="card-title">7-Day Trend</span>
        </div>
        <div class="chart-container">
            <canvas bind:this={barCanvas}></canvas>
        </div>
    </div>

    <!-- WHO Guidelines Comparison -->
    <div class="card">
        <div class="card-header">
            <span class="card-title">WHO Guideline Comparison</span>
        </div>
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Environment</th>
                        <th>WHO Limit</th>
                        <th>Your Average</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {#each whoGuidelines as row}
                        <tr>
                            <td>{row.environment}</td>
                            <td
                                ><span class="readout-sm"
                                    >{row.who} {row.unit}</span
                                ></td
                            >
                            <td
                                ><span class="readout-sm"
                                    >{row.yours.toFixed(1)} {row.unit}</span
                                ></td
                            >
                            <td>
                                {#if row.yours <= row.who}
                                    <span
                                        class="status-badge zone-bg-green zone-green"
                                        >✓ Compliant</span
                                    >
                                {:else if row.yours <= row.who * 1.2}
                                    <span
                                        class="status-badge zone-bg-yellow zone-yellow"
                                        >⚠ Near Limit</span
                                    >
                                {:else}
                                    <span
                                        class="status-badge zone-bg-red zone-red"
                                        >✗ Exceeds</span
                                    >
                                {/if}
                            </td>
                        </tr>
                    {/each}
                </tbody>
            </table>
        </div>
    </div>

    <!-- Breach Log -->
    <div class="card">
        <div class="card-header">
            <span class="card-title">Breach Log</span>
            <span class="breach-count">{data.breachLog.length} events</span>
        </div>
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Timestamp</th>
                        <th>Duration</th>
                        <th>Peak dB</th>
                        <th>Zone</th>
                    </tr>
                </thead>
                <tbody>
                    {#each data.breachLog.slice(0, 10) as entry}
                        <tr>
                            <td class="mono"
                                >{formatTimestamp(entry.timestamp)}</td
                            >
                            <td class="mono"
                                >{formatDuration(entry.duration)}</td
                            >
                            <td class="readout-sm zone-red">{entry.peakDb}</td>
                            <td>
                                <span
                                    class="mini-pill zone-{entry.zone.toLowerCase()}"
                                    >{entry.zone}</span
                                >
                            </td>
                        </tr>
                    {/each}
                </tbody>
            </table>
        </div>
    </div>
</div>

<style>
    .stats-page {
        display: flex;
        flex-direction: column;
        gap: var(--space-lg);
    }

    .summary-card {
        display: flex;
        flex-direction: column;
        gap: var(--space-sm);
    }

    .summary-label {
        font-size: var(--text-xs);
        color: var(--text-muted);
    }

    .hour-card {
        display: flex;
        flex-direction: column;
        gap: var(--space-sm);
    }

    .hour-display {
        display: flex;
        align-items: center;
        gap: var(--space-md);
    }

    .hour-icon {
        font-size: 1.5rem;
    }

    .chart-container {
        width: 100%;
        overflow: hidden;
    }

    .chart-container canvas {
        display: block;
        width: 100%;
    }

    .status-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 10px;
        border-radius: var(--radius-full);
        font-size: var(--text-xs);
        font-weight: 600;
    }

    .mono {
        font-family: var(--font-mono);
        font-size: var(--text-xs);
    }

    .readout-sm {
        font-family: var(--font-mono);
        font-weight: 600;
    }

    .mini-pill {
        display: inline-block;
        padding: 2px 8px;
        border-radius: var(--radius-full);
        font-size: var(--text-xs);
        font-family: var(--font-mono);
        font-weight: 600;
    }

    .mini-pill.zone-red {
        background: var(--zone-red-dim);
        color: var(--zone-red);
    }
    .mini-pill.zone-yellow {
        background: var(--zone-yellow-dim);
        color: var(--zone-yellow);
    }
    .mini-pill.zone-green {
        background: var(--zone-green-dim);
        color: var(--zone-green);
    }

    .breach-count {
        font-size: var(--text-xs);
        color: var(--text-muted);
        font-family: var(--font-mono);
    }
</style>

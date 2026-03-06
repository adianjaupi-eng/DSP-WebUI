<script lang="ts">
    import { onMount } from "svelte";
    import type { HistoryEntry } from "$lib/types";
    import { formatTimestamp, csvExport } from "$lib/utils/format";
    import { units } from "$lib/stores/settings";
    import { browser } from "$app/environment";

    export let data: { history: HistoryEntry[] };

    let selectedPreset = "today";
    let historyData = data.history;
    let chartCanvas: HTMLCanvasElement;
    let heatmapCanvas: HTMLCanvasElement;

    // Date range presets
    const presets = [
        { id: "hour", label: "Last Hour" },
        { id: "today", label: "Today" },
        { id: "week", label: "This Week" },
        { id: "custom", label: "Custom" },
    ];

    function filterByPreset(preset: string) {
        selectedPreset = preset;
        const now = Date.now() / 1000;
        switch (preset) {
            case "hour":
                historyData = data.history.filter(
                    (e) => e.timestamp > now - 3600,
                );
                break;
            case "today":
                historyData = data.history.filter(
                    (e) => e.timestamp > now - 86400,
                );
                break;
            case "week":
                historyData = data.history;
                break;
            default:
                historyData = data.history;
        }
        drawChart();
        drawHeatmap();
    }

    function drawChart() {
        if (!chartCanvas || !browser) return;
        const ctx = chartCanvas.getContext("2d");
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const w = chartCanvas.parentElement?.clientWidth || 800;
        const h = 300;
        chartCanvas.width = w * dpr;
        chartCanvas.height = h * dpr;
        chartCanvas.style.width = w + "px";
        chartCanvas.style.height = h + "px";
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, w, h);

        if (historyData.length === 0) {
            ctx.fillStyle = "#556a8a";
            ctx.font = "14px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("No data for selected range", w / 2, h / 2);
            return;
        }

        const padding = { top: 20, right: 20, bottom: 40, left: 50 };
        const cw = w - padding.left - padding.right;
        const ch = h - padding.top - padding.bottom;

        const minDb = 20;
        const maxDb = 110;
        const range = maxDb - minDb;
        const threshold = 65;

        // Threshold breach regions (red shading)
        historyData.forEach((entry, i) => {
            if (entry.leq >= threshold && i < historyData.length - 1) {
                const x1 = padding.left + (i / (historyData.length - 1)) * cw;
                const x2 =
                    padding.left + ((i + 1) / (historyData.length - 1)) * cw;
                ctx.fillStyle = "rgba(255, 23, 68, 0.08)";
                ctx.fillRect(x1, padding.top, x2 - x1, ch);
            }
        });

        // Threshold line
        const threshY = padding.top + ch - ((threshold - minDb) / range) * ch;
        ctx.beginPath();
        ctx.moveTo(padding.left, threshY);
        ctx.lineTo(padding.left + cw, threshY);
        ctx.strokeStyle = "rgba(255, 171, 0, 0.4)";
        ctx.lineWidth = 1;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "rgba(255, 171, 0, 0.6)";
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = "right";
        ctx.fillText(`${threshold} dB`, padding.left - 5, threshY + 3);

        // Grid lines
        for (let db = 20; db <= 100; db += 20) {
            const y = padding.top + ch - ((db - minDb) / range) * ch;
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(padding.left + cw, y);
            ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.fillStyle = "#556a8a";
            ctx.font = '10px "JetBrains Mono", monospace';
            ctx.textAlign = "right";
            ctx.fillText(`${db}`, padding.left - 8, y + 3);
        }

        // Leq line
        ctx.beginPath();
        historyData.forEach((entry, i) => {
            const x = padding.left + (i / (historyData.length - 1)) * cw;
            const y = padding.top + ch - ((entry.leq - minDb) / range) * ch;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = "#00e676";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Peak dots
        historyData.forEach((entry, i) => {
            if (entry.peak >= threshold + 10) {
                const x = padding.left + (i / (historyData.length - 1)) * cw;
                const y =
                    padding.top + ch - ((entry.peak - minDb) / range) * ch;
                ctx.beginPath();
                ctx.arc(x, y, 3, 0, Math.PI * 2);
                ctx.fillStyle = "#ff1744";
                ctx.fill();
            }
        });

        // Time labels
        const labelCount = 6;
        for (let i = 0; i < labelCount; i++) {
            const idx = Math.floor(
                (i / (labelCount - 1)) * (historyData.length - 1),
            );
            const x = padding.left + (idx / (historyData.length - 1)) * cw;
            const time = new Date(historyData[idx].timestamp * 1000);
            ctx.fillStyle = "#556a8a";
            ctx.font = '10px "JetBrains Mono", monospace';
            ctx.textAlign = "center";
            ctx.fillText(
                time.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                }),
                x,
                h - 10,
            );
        }
    }

    function drawHeatmap() {
        if (!heatmapCanvas || !browser) return;
        const ctx = heatmapCanvas.getContext("2d");
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const w = 500;
        const h = 200;
        heatmapCanvas.width = w * dpr;
        heatmapCanvas.height = h * dpr;
        heatmapCanvas.style.width = w + "px";
        heatmapCanvas.style.height = h + "px";
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, w, h);

        const padding = { top: 20, right: 10, bottom: 30, left: 50 };
        const cols = 24;
        const rows = 7;
        const cellW = (w - padding.left - padding.right) / cols;
        const cellH = (h - padding.top - padding.bottom) / rows;

        // Generate heatmap data
        const heatData: number[][] = [];
        for (let day = 0; day < rows; day++) {
            heatData[day] = [];
            for (let hour = 0; hour < cols; hour++) {
                const isActive = hour >= 8 && hour <= 18;
                const isWeekend = day >= 5;
                const base = isActive && !isWeekend ? 55 : 35;
                heatData[day][hour] = base + Math.random() * 25;
            }
        }

        const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

        // Draw cells
        for (let day = 0; day < rows; day++) {
            for (let hour = 0; hour < cols; hour++) {
                const val = heatData[day][hour];
                const norm = Math.max(0, Math.min(1, (val - 30) / 60));
                const x = padding.left + hour * cellW;
                const y = padding.top + day * cellH;

                let color: string;
                if (norm < 0.4)
                    color = `rgba(0, 230, 118, ${0.1 + norm * 0.6})`;
                else if (norm < 0.7)
                    color = `rgba(255, 171, 0, ${0.2 + norm * 0.5})`;
                else color = `rgba(255, 23, 68, ${0.3 + norm * 0.5})`;

                ctx.fillStyle = color;
                ctx.fillRect(x + 1, y + 1, cellW - 2, cellH - 2);
            }
        }

        // Day labels
        ctx.fillStyle = "#556a8a";
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = "right";
        for (let day = 0; day < rows; day++) {
            ctx.fillText(
                dayLabels[day],
                padding.left - 5,
                padding.top + day * cellH + cellH / 2 + 3,
            );
        }

        // Hour labels
        ctx.textAlign = "center";
        for (let hour = 0; hour < cols; hour += 3) {
            ctx.fillText(
                `${hour}`,
                padding.left + hour * cellW + cellW / 2,
                h - 10,
            );
        }
    }

    function handleExport() {
        if (historyData.length === 0) {
            alert("No data to export");
            return;
        }
        const headers = ["Timestamp", "Leq (dB)", "Peak (dB)", "Zone"];
        const rows = historyData.map((e) => [
            formatTimestamp(e.timestamp),
            e.leq,
            e.peak,
            e.zone,
        ]);
        const dateStr = new Date().toISOString().split("T")[0];
        csvExport(headers, rows, `AcouSense-noise-log-${dateStr}.csv`);
    }

    onMount(() => {
        drawChart();
        drawHeatmap();
    });
</script>

<svelte:head>
    <title>History — AcouSense</title>
</svelte:head>

<div class="history-page">
    <div class="page-header">
        <div>
            <h1 class="page-title">History Explorer</h1>
            <p class="page-subtitle">
                Browse and analyze historical noise data
            </p>
        </div>
        <div class="header-actions">
            <div class="toggle-group">
                <button
                    class="toggle-btn"
                    class:active={$units === "dB"}
                    on:click={() => ($units = "dB")}>dB</button
                >
                <button
                    class="toggle-btn"
                    class:active={$units === "dBA"}
                    on:click={() => ($units = "dBA")}>dBA</button
                >
            </div>
            <button class="btn" on:click={handleExport}> ↓ Export CSV </button>
        </div>
    </div>

    <!-- Date Range Picker -->
    <div class="card">
        <div class="range-picker">
            {#each presets as preset}
                <button
                    class="btn btn-sm"
                    class:btn-active={selectedPreset === preset.id}
                    on:click={() => filterByPreset(preset.id)}
                    >{preset.label}</button
                >
            {/each}
        </div>
    </div>

    <!-- Line Chart -->
    <div class="card">
        <div class="card-header">
            <span class="card-title">dB Leq Over Time</span>
            <span class="chart-meta">{historyData.length} data points</span>
        </div>
        <div class="chart-container">
            <canvas bind:this={chartCanvas}></canvas>
        </div>
    </div>

    <!-- Heatmap -->
    <div class="card">
        <div class="card-header">
            <span class="card-title">Weekly Noise Heatmap</span>
            <span class="chart-meta">Hour of day × Day of week</span>
        </div>
        <div class="heatmap-container">
            <canvas bind:this={heatmapCanvas}></canvas>
        </div>
    </div>
</div>

<style>
    .history-page {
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

    .header-actions {
        display: flex;
        align-items: center;
        gap: var(--space-md);
    }

    .range-picker {
        display: flex;
        gap: var(--space-sm);
        flex-wrap: wrap;
    }

    .chart-container {
        width: 100%;
        overflow: hidden;
    }

    .chart-container canvas {
        display: block;
        width: 100%;
    }

    .heatmap-container {
        display: flex;
        justify-content: center;
    }

    .chart-meta {
        font-size: var(--text-xs);
        color: var(--text-muted);
        font-family: var(--font-mono);
    }
</style>

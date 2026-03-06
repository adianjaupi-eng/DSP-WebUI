<script lang="ts">
    import { onMount } from "svelte";

    export let data: number[] = [];
    export let width: number = 300;
    export let height: number = 60;
    export let color: string = "var(--zone-green)";

    let canvas: HTMLCanvasElement;

    function draw() {
        if (!canvas || data.length < 2) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);

        ctx.clearRect(0, 0, width, height);

        const padding = 2;
        const w = width - padding * 2;
        const h = height - padding * 2;

        const min = Math.min(...data) - 5;
        const max = Math.max(...data) + 5;
        const range = max - min || 1;

        const step = w / (data.length - 1);

        // Gradient fill
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, "rgba(0, 230, 118, 0.2)");
        gradient.addColorStop(1, "rgba(0, 230, 118, 0)");

        ctx.beginPath();
        ctx.moveTo(padding, height);

        for (let i = 0; i < data.length; i++) {
            const x = padding + i * step;
            const y = padding + h - ((data[i] - min) / range) * h;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }

        // Close for fill
        ctx.lineTo(padding + (data.length - 1) * step, height);
        ctx.lineTo(padding, height);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Line
        ctx.beginPath();
        for (let i = 0; i < data.length; i++) {
            const x = padding + i * step;
            const y = padding + h - ((data[i] - min) / range) * h;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "#00e676";
        ctx.lineWidth = 1.5;
        ctx.lineJoin = "round";
        ctx.stroke();

        // End dot
        const lastX = padding + (data.length - 1) * step;
        const lastY = padding + h - ((data[data.length - 1] - min) / range) * h;
        ctx.beginPath();
        ctx.arc(lastX, lastY, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#00e676";
        ctx.shadowColor = "rgba(0, 230, 118, 0.6)";
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    $: if (canvas && data) draw();

    onMount(draw);
</script>

<div class="sparkline" style="width: {width}px; height: {height}px;">
    <canvas bind:this={canvas} style="width: {width}px; height: {height}px;"
    ></canvas>
    {#if data.length === 0}
        <div class="sparkline-empty">Waiting for data...</div>
    {/if}
</div>

<style>
    .sparkline {
        position: relative;
        border-radius: var(--radius-md);
        overflow: hidden;
    }

    canvas {
        display: block;
    }

    .sparkline-empty {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: var(--text-xs);
        color: var(--text-muted);
        font-family: var(--font-display);
    }
</style>

import fs from 'fs';
import path from 'path';

const routesDir = 'd:/DSP-WebUI/src/routes';
const files = [
    'stats/+page.svelte',
    'settings/+page.svelte',
    'history/+page.svelte',
    'health/+page.svelte',
    'devices/+page.svelte',
    '+page.svelte'
];

for (const file of files) {
    const p = path.join(routesDir, file);
    let content = fs.readFileSync(p, 'utf8');
    content = content.replace(/— DSP Noise Monitor/g, '— AcouSense');
    fs.writeFileSync(p, content);
}

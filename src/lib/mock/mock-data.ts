import type { Zone, HistoryEntry, DailySummary, BreachEntry, Device, HealthReport } from '$lib/types';

function randomBetween(min: number, max: number): number {
    return min + Math.random() * (max - min);
}

function pickZone(leq: number): Zone {
    if (leq >= 80) return 'RED';
    if (leq >= 65) return 'YELLOW';
    return 'GREEN';
}

export function generateHistory(hoursBack: number = 24, intervalMinutes: number = 5): HistoryEntry[] {
    const entries: HistoryEntry[] = [];
    const now = Date.now() / 1000;
    const totalPoints = (hoursBack * 60) / intervalMinutes;
    let leq = 50;

    for (let i = 0; i < totalPoints; i++) {
        const timestamp = now - (totalPoints - i) * intervalMinutes * 60;

        const hourOfDay = new Date(timestamp * 1000).getHours();
        const isActive = hourOfDay >= 8 && hourOfDay <= 18;
        const baseline = isActive ? 55 : 35;
        const variance = isActive ? 20 : 8;

        leq = leq * 0.7 + (baseline + (Math.random() - 0.5) * variance) * 0.3;

        if (Math.random() < 0.05) {
            leq = Math.min(100, leq + randomBetween(10, 25));
        }

        leq = Math.max(20, Math.min(105, leq));
        const peak = leq + randomBetween(3, 15);

        entries.push({
            timestamp,
            leq: Math.round(leq * 10) / 10,
            peak: Math.round(peak * 10) / 10,
            zone: pickZone(leq)
        });
    }

    return entries;
}

export function generateWeeklyTrend(): DailySummary[] {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map((day) => {
        const isWeekend = day === 'Sat' || day === 'Sun';
        const avgDb = isWeekend ? randomBetween(35, 55) : randomBetween(50, 72);
        const peakDb = avgDb + randomBetween(10, 25);
        const breachCount = avgDb > 65 ? Math.floor(randomBetween(1, 12)) : 0;

        return {
            date: day,
            avgDb: Math.round(avgDb * 10) / 10,
            peakDb: Math.round(peakDb * 10) / 10,
            breachCount,
            exposureMinutes: breachCount * Math.floor(randomBetween(5, 30)),
            zone: pickZone(avgDb)
        };
    });
}

export function generateBreachLog(count: number = 15): BreachEntry[] {
    const now = Date.now() / 1000;
    const entries: BreachEntry[] = [];

    for (let i = 0; i < count; i++) {
        const timestamp = now - randomBetween(0, 7 * 24 * 3600);
        entries.push({
            timestamp,
            duration: Math.floor(randomBetween(30, 1800)),
            peakDb: Math.round(randomBetween(78, 102) * 10) / 10,
            zone: Math.random() > 0.4 ? 'RED' : 'YELLOW'
        });
    }

    return entries.sort((a, b) => b.timestamp - a.timestamp);
}

export function generateDevices(): Device[] {
    return [
        {
            id: 'acousense-001',
            name: 'Main Hall Sensor',
            location: 'Building A — Main Hall',
            online: true,
            lastSeen: Date.now() / 1000,
            mode: 'school',
            threshold: 65,
            firmware: 'v2.4.1'
        },
        {
            id: 'acousense-002',
            name: 'Classroom 101',
            location: 'Building A — Room 101',
            online: true,
            lastSeen: Date.now() / 1000 - 45,
            mode: 'school',
            threshold: 60,
            firmware: 'v2.4.1'
        },
        {
            id: 'acousense-003',
            name: 'Library Monitor',
            location: 'Building B — Library',
            online: true,
            lastSeen: Date.now() / 1000 - 120,
            mode: 'school',
            threshold: 50,
            firmware: 'v2.3.8'
        },
        {
            id: 'acousense-004',
            name: 'Cafeteria',
            location: 'Building A — Cafeteria',
            online: false,
            lastSeen: Date.now() / 1000 - 3600,
            mode: 'school',
            threshold: 70,
            firmware: 'v2.4.0'
        },
        {
            id: 'acousense-005',
            name: 'Workshop Bay',
            location: 'Building C — Workshop',
            online: true,
            lastSeen: Date.now() / 1000 - 10,
            mode: 'workplace',
            threshold: 85,
            firmware: 'v2.4.1'
        }
    ];
}

export function generateHealthReport(): HealthReport {
    const score = Math.floor(randomBetween(45, 88));
    let riskLevel: HealthReport['riskLevel'];
    if (score >= 80) riskLevel = 'Low';
    else if (score >= 60) riskLevel = 'Moderate';
    else if (score >= 40) riskLevel = 'High';
    else riskLevel = 'Severe';

    return {
        score,
        riskLevel,
        narrative: `This space experienced elevated noise levels during peak hours this week. The average daily exposure was approximately ${Math.round(randomBetween(55, 72))} dB, with ${Math.floor(randomBetween(3, 18))} threshold breaches recorded. The most significant periods of noise occurred between 10:00–12:00 and 14:00–16:00. Overall compliance with WHO guidelines was at ${score}%.`,
        recommendations: [
            'Consider installing acoustic panels on the east wall to reduce reverberation',
            'Schedule noisy activities during designated "active hours" to protect quiet periods',
            'Implement a visual noise indicator for occupants to self-regulate',
            'Review HVAC system — mechanical noise may be contributing 5–8 dB to baseline levels',
            'Consider soft-close mechanisms on doors to reduce impulse noise events'
        ],
        weeklyExposure: [
            { zone: 'GREEN', minutes: Math.floor(randomBetween(1800, 3000)) },
            { zone: 'YELLOW', minutes: Math.floor(randomBetween(300, 900)) },
            { zone: 'RED', minutes: Math.floor(randomBetween(30, 200)) }
        ]
    };
}

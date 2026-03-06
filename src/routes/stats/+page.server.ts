import type { PageServerLoad } from './$types';
import { generateWeeklyTrend, generateBreachLog } from '$lib/mock/mock-data';

export const load: PageServerLoad = async () => {
    const weeklyTrend = generateWeeklyTrend();
    const breachLog = generateBreachLog(20);

    const avgDb = Math.round(weeklyTrend.reduce((s, d) => s + d.avgDb, 0) / weeklyTrend.length * 10) / 10;
    const peakDb = Math.round(Math.max(...weeklyTrend.map(d => d.peakDb)) * 10) / 10;
    const totalBreaches = weeklyTrend.reduce((s, d) => s + d.breachCount, 0);
    const totalExposure = weeklyTrend.reduce((s, d) => s + d.exposureMinutes, 0);

    return {
        weeklyTrend,
        breachLog,
        summary: { avgDb, peakDb, totalBreaches, totalExposure },
        quietestHour: 3,
        loudestHour: 11
    };
};

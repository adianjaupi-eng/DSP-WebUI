import { json } from '@sveltejs/kit';
import { generateWeeklyTrend, generateBreachLog } from '$lib/mock/mock-data';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
    const weeklyTrend = generateWeeklyTrend();
    const breachLog = generateBreachLog(15);
    const todaySummary = weeklyTrend[weeklyTrend.length - 1];

    const quietestHour = 3;
    const loudestHour = 11;

    return json({
        daily: todaySummary,
        weeklyTrend,
        breachLog,
        quietestHour,
        loudestHour
    });
};

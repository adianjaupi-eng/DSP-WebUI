import { json } from '@sveltejs/kit';
import { generateHistory } from '$lib/mock/mock-data';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
    const hoursBack = Number(url.searchParams.get('hours') || '24');
    const data = generateHistory(hoursBack, 5);
    return json(data);
};

import { json } from '@sveltejs/kit';
import { generateHealthReport } from '$lib/mock/mock-data';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
    return json(generateHealthReport());
};

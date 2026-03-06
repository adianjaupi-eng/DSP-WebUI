import type { PageServerLoad } from './$types';
import { generateHealthReport } from '$lib/mock/mock-data';

export const load: PageServerLoad = async () => {
    return { report: generateHealthReport() };
};

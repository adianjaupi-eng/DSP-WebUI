import type { PageServerLoad } from './$types';
import { generateHistory } from '$lib/mock/mock-data';

export const load: PageServerLoad = async () => {
    const history = generateHistory(24, 5);
    return { history };
};

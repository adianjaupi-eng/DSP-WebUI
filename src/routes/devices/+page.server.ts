import type { PageServerLoad } from './$types';
import { generateDevices } from '$lib/mock/mock-data';

export const load: PageServerLoad = async () => {
    return { devices: generateDevices() };
};

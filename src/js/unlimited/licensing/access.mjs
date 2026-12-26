import { cachedLicense } from './client.mjs';

let expires = 0;
export const hasVerifiedLease = () => Date.now() < expires * 1000;

export async function loadVerifiedLease() {
	try {
		expires = (await cachedLicense())?.expires ?? 0;
	} catch {
		expires = 0;
	}
}

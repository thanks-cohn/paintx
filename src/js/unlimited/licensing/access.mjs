import { cachedLicense } from './client.mjs';

let expires = 0;
let revision = 0;
export const hasVerifiedLease = () => Date.now() < expires * 1000;

export async function loadVerifiedLease() {
	const current = ++revision;
	const lease = await cachedLicense().catch(() => null);
	if (current === revision) expires = lease?.expires ?? 0;
}

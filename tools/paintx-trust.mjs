// Run only on an offline machine with a private output directory outside the checkout.
import { generateKeyPairSync } from 'node:crypto';
import { mkdir, writeFile, realpath } from 'node:fs/promises';
import { resolve, dirname, basename } from 'node:path';
import { outsideCheckout } from './trust-path.mjs';
import { fileURLToPath } from 'node:url';
import { audience, now, profile, seal, leaf } from '../src/js/unlimited/licensing/premium-contract.mjs';
import { b64 } from '../src/js/unlimited/licensing/premium-crypto.mjs';

const [directory, price, mode = 'sandbox'] = process.argv.slice(2);
const live = mode === 'live';
if (live && price !== 'price_1UrndpIEPFzcNfEOrqMYdELG') throw Error('Invalid live price');
if ((!live && mode !== 'sandbox') || !directory || !/^price_[A-Za-z0-9]+$/.test(price)) {
	throw Error('Usage: node tools/paintx-trust.mjs NEW_PRIVATE_DIRECTORY PRICE_ID [sandbox|live]');
}
const target = resolve(directory);
const out = resolve(await realpath(dirname(target)), basename(target));
const rootPath = fileURLToPath(new URL('../', import.meta.url));
if (!outsideCheckout(await realpath(rootPath), out)) throw Error('Choose a directory outside the repository');
await mkdir(out, { mode: 0o700 });
const create = () => generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const root = create();
const signer = create();
const publicKey = key => key.publicKey.export({ format: 'jwk' });
const privateKey = key => key.privateKey.export({ type: 'pkcs8', format: 'der' });
const p = profile(mode, live ? 'baracrmlfizliuujmdez' : 'symmutvipaafyreltxuq', publicKey(root));
const key = await crypto.subtle.importKey('pkcs8', privateKey(root),
	{ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
const start = now();
const certificate = await seal({
	kind: 'leaf', iss: p.issuer, env: p.mode, aud: audience,
	kid: mode + '-es256-v1', seq: 1, jwk: publicKey(signer), start, end: start + 365 * 86400,
}, key);
await leaf(p, certificate);
const save = (name, text) => writeFile(resolve(out, name), text, { mode: 0o600, flag: 'wx' });
await save('offline-root.pk8', privateKey(root));
await save(mode + '-trust.json', JSON.stringify({ root: p.root, price }, null, 2) + '\n');
await save('edge-signing.json', JSON.stringify({
	PAINTX_V2_PUBLIC_ROOT: JSON.stringify(p.root),
	PAINTX_V2_LEAF_CERTIFICATE: JSON.stringify(certificate),
	PAINTX_V2_LEASE_SIGNER: b64(privateKey(signer)),
}));

import assert from 'node:assert/strict';
import { audience, authorized, checkout, now, profile, seal } from '../../src/js/unlimited/licensing/premium-contract.mjs';
import { issueLease, pair, thumb } from '../../src/js/unlimited/licensing/premium-crypto.mjs';
import { canUse } from '../../src/js/unlimited/features.mjs';

const root = await pair();
const signer = await pair();
const installation = await pair();
const p = profile('sandbox', 'abcdefghijklmnopqrst', root.jwk);
const t = now();
const kid = 'sandbox-es256-v1';
const certificate = await seal({
	kind: 'leaf', iss: p.issuer, aud: audience, env: p.mode,
	seq: 1, kid, start: t - 300000, end: t + 300000, jwk: signer.jwk,
}, root.privateKey);
const claims = {
	v: 1, kid, iss: p.issuer, aud: audience, env: p.mode,
	license: crypto.randomUUID(), activation: crypto.randomUUID(),
	cnf: await thumb(installation.jwk), generation: 1, policy_version: 1,
	jti: crypto.randomUUID(), iat: t - 1, refresh_after: t - 1 + 86400, exp: t - 1 + 259200,
};
const saved = { certificate, license: claims.license, activation: claims.activation };
async function signed(overrides = {}) {
	return { ...saved, lease: await issueLease({ ...claims, ...overrides }, signer.privateKey, kid) };
}
const valid = await signed();
assert.equal((await authorized(p, valid, installation)).license, claims.license);
await assert.rejects(authorized(p, valid, await pair()));
await assert.rejects(authorized(p, { ...valid, activation: crypto.randomUUID() }, installation));
await assert.rejects(authorized(p, await signed({ aud: 'different-product' }), installation));
await assert.rejects(authorized(p, await signed({ env: 'live' }), installation));
await assert.rejects(authorized(p, await signed({
	iat: t - 259201, refresh_after: t - 172801, exp: t - 1,
}), installation));
await assert.rejects(authorized(p, { ...valid, lease: valid.lease + 'A' }, installation));
assert.equal(canUse('tool/brush'), true);
assert.equal(canUse('tool/lasso'), false);
assert.equal(checkout('https://checkout.stripe.com/c/pay/cs_test_example', 'sandbox'),
	'https://checkout.stripe.com/c/pay/cs_test_example');
assert.throws(() => checkout('https://checkout.stripe.com/c/pay/cs_live_example', 'sandbox'));
assert.throws(() => checkout('https://example.test/c/pay/cs_test_example', 'sandbox'));
console.log('Installation-bound leases, expiry, cross-product rejection and Checkout URL checks passed');

const { service } = await import('../../supabase/functions/paintx-licensing/service.mjs');
const closedService = service({
	p, amount: 599, enabled: false, certificate, key: signer.privateKey,
}, async sql => {
	assert.match(sql, /licensing\.(origin|admission|nonces)/);
	return [{ deadline: now() + 600 }];
}, async () => assert.fail('Closed checkout queried Stripe'),
async () => assert.fail('Closed checkout sent email'));
const request = action => seal({
	kind: 'installation', iss: p.issuer, env: p.mode, jwk: installation.jwk,
	time: now(), request: crypto.randomUUID(), action,
}, installation.privateKey);
await assert.rejects(closedService.call(await request('quote')), /CLOSED/);
const { response } = await import('../../src/js/unlimited/licensing/premium-contract.mjs');
const enrollment = await request('enroll');
const reply = await closedService.call(enrollment);
assert.ok(await response(p, reply, enrollment.body.request, installation, 1));
await assert.rejects(response(p, reply, crypto.randomUUID(), installation, 1));
console.log('Closed checkout and signed request-bound enrollment checks passed');

const { openCheckout } = await import('../../src/js/unlimited/licensing/client.mjs');
const calls = [];
const resumeCheckout = async (action, arg) => {
	calls.push(action);
	assert.equal(arg.resume, true);
	return { amount: 599, currency: 'usd', resume: true };
};
await openCheckout(true, resumeCheckout);
assert.deepEqual(calls, ['quote', 'buy']);
await assert.rejects(openCheckout(false, async () => ({
	amount: 699, currency: 'usd', resume: false,
})), /REQUOTE/);
await navigator.locks.request('paintx-checkout', async () => {
	await assert.rejects(openCheckout(true, resumeCheckout), /BUSY/);
});
console.log('Pending checkout resume, price mismatch and concurrent checkout checks passed');

// Exercise signed terminal transitions without touching an actual license.
const {rpc}=await import('../../src/js/unlimited/licensing/client.mjs');
for(const transition of ['zero','disputed']){
	const transport=async (_,options)=>{
		const packet=JSON.parse(options.body);
		const reply=await seal({
			kind:'reply',request:packet.body.request,fp:claims.cnf,iss:p.issuer,env:p.mode,
			until:now()+60,license:claims.license,transition,checkedAt:now(),
		},signer.privateKey);
		return Response.json({certificate,reply});
	};
	await assert.rejects(rpc(p,{...installation,saved},'claim',undefined,undefined,transport),
		error=>error.message==='REVOKED' && error.transition===transition);
}
console.log('Signed revocation and dispute responses rejected');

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
	p, amount: 299, enabled: false, certificate, key: signer.privateKey,
}, async sql => {
	assert.match(sql, /licensing\.(origin|admission|nonces|public_budget)/);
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

const { openCheckout, checkPrice } = await import('../../src/js/unlimited/licensing/client.mjs');
const calls = [];
const resumeCheckout = async (action, arg) => {
	calls.push(action);
	assert.equal(arg.resume, true);
	return { amount: 299, currency: 'usd', resume: true };
};
await openCheckout(true, resumeCheckout);
assert.deepEqual(calls, ['resume']);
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

// The same signed enrollment precedes purchases and recovery in the packaged client.
const fixturePrice = 'price_fixture';

const fixtureCode = 'PDX-' + 'A'.repeat(43);
async function admissionFixture({ developer, enabled, listed, mode = 'sandbox', publicAdmission = false, pending, limit, storageError, override }) {
	const profile = { ...p, mode };
	const livemode = mode === 'live';
	const fixtureProduct = livemode ? 'dearpaint_plus_lifetime' : 'prod_fixture';
	const cert = await seal({ ...certificate.body, kid: mode+'-es256-v1', env: mode }, root.privateKey);
	const seen = new Set();
	let stripeCalls = 0, order, session, creates = 0;
	const app = service({
		keks:{v1:'A'.repeat(43)}, version:'v1', p: profile, key: signer.privateKey, certificate: cert, enabled, publicAdmission,
		successUrl: 'https://dearpaint.online/', cancelUrl: 'https://dearpaint.online/',
		sandboxDeveloperAdmission: developer, account: 'fixture', price: fixturePrice,
		product: fixtureProduct, amount: 299,
	}, async (sql, args) => {
		if (sql.includes('licensing.admission')) return listed ? [{ deadline: now()+60 }] : [];
		if (sql.includes('public_budget')) {
			assert.ok(args[0].startsWith('sb:') === !livemode && args[0].length <= 64);
			if (storageError) throw Error('storage');
			if (args[0].includes(limit)) return [];
		}
		if (sql.includes('nonces')) {
			if (seen.has(args[0])) return [];
			seen.add(args[0]);
		}
		if (pending && (sql.includes('licensing.slots') || sql.includes('legacy_installations'))) return [];
		if (pending && sql.startsWith('with created')) {
			order = {id:args[0], fp:args[2], issuer:profile.issuer, price:fixturePrice, amount:299,
				state:'pending', recovery:pending, created:new Date().toISOString()};
			return [order];
		}
		if (pending && sql.startsWith('update licensing.orders')) order.session = args[0];
		if (pending && sql.startsWith('select * from licensing.orders')) return order ? [order] : [];
		if (sql.includes('orders')) return [{ state: 'expired', fp: claims.cnf }];
		return [{}];
	}, async (path, form, idempotency) => {
		stripeCalls++;
		if (session && path === 'checkout/sessions/'+session.id) return session;
		if (session && path.endsWith('/line_items?limit=2')) return {has_more:false,data:[{
			quantity:1,price:{id:fixturePrice,product:fixtureProduct,livemode},amount_total:299,currency:'usd',
		}]};
		if (path === 'checkout/sessions') {
			assert.equal(++creates,1);
			assert.equal(form['managed_payments[enabled]'], livemode ? 'false' : undefined);
			assert.equal(form['payment_method_types[0]'], 'card');
			assert.equal(form['line_items[0][price]'], fixturePrice);
			assert.equal(form['line_items[0][quantity]'], '1');
			assert.equal(form.mode, 'payment');
			assert.equal(form.success_url, 'https://dearpaint.online/');
			assert.equal(form.cancel_url, form.success_url);
			assert.equal(idempotency, (livemode ? 'paintx-live-standard-v1-' : 'paintx-sandbox-')+order.id);
			const id = livemode ? 'cs_live_fixture' : 'cs_test_fixture';
			return session = {id, livemode, mode:'payment', client_reference_id:order.id, amount_total:299,
				currency:'usd', status:'open', payment_status:'unpaid', url:'https://checkout.stripe.com/c/pay/'+id};
		}
		return {
			account: { id: 'fixture' }, balance: { livemode },
			['prices/'+fixturePrice]: { id: fixturePrice, active: true, livemode,
				product: fixtureProduct, currency: 'usd', type: 'one_time', unit_amount: 299, billing_scheme: "per_unit", ...override },
			['products/'+fixtureProduct]: { id: fixtureProduct, active: true, livemode },
		}[path];
	});
	const call = async action => app.call(await seal({
		...(await request(action)).body, env: mode, code: action === 'claim' ? fixtureCode : undefined,
	}, installation.privateKey));
	return { app, call, seen, stripeCalls: () => stripeCalls };
}
for (const developer of [true, false]) {
	for (const enabled of [true, false]) {
		for (const listed of [true, false]) {
			const f = await admissionFixture({ developer, enabled, listed });
			await f.call('enroll');
			assert.equal((await f.call('claim')).reply.body.expired, true);
			if (enabled && (developer || listed)) {
				const packet = await request('quote');
				assert.equal((await f.app.call(packet)).reply.body.amount, 299);
				await assert.rejects(f.app.call(packet), /INVALID/);
			} else {
				for (const action of ['quote','buy'])
					await assert.rejects(f.call(action), enabled ? /DENIED/ : /CLOSED/);
				assert.equal(f.stripeCalls(), 0);
			}
		}
	}
}
for (const options of [{limit:'global:'},{limit:'fp:'},{storageError:true}]) {
	const f = await admissionFixture({ developer:true, enabled:true, ...options });
	for (const action of ['enroll','claim','quote','buy'])
		await assert.rejects(f.call(action), options.storageError ? /storage/ : /UNAVAILABLE/);
	assert.equal(f.seen.size + f.stripeCalls(), 0);
}
const liveFixture = await admissionFixture({ developer:true, enabled:true, mode:'live' });
await assert.rejects(liveFixture.call('quote'), /DENIED/);
await liveFixture.call('enroll');
const closedRecovery = await admissionFixture({mode:'live',enabled:false});
assert.equal((await closedRecovery.call('claim')).reply.body.expired,true);
await assert.rejects(closedRecovery.call('buy'), /DENIED/);
const limitedLive = await admissionFixture({mode:'live',enabled:false,limit:'global:'});
await assert.rejects(limitedLive.call('claim'), /DENIED/);
const livePublic = await admissionFixture({mode:'live', enabled:true, publicAdmission:true});
assert.equal((await livePublic.call('quote')).reply.body.amount, 299);
const liveLimited = await admissionFixture({mode:'live', enabled:true, publicAdmission:true, limit:'global:'});
await assert.rejects(liveLimited.call('quote'), /DENIED/);
assert.equal(liveLimited.stripeCalls(), 0);
const livePrivate = await admissionFixture({mode:'live', listed:true, enabled:true});
assert.equal((await livePrivate.call('quote')).reply.body.amount, 299);
const mixed = await admissionFixture({mode:'live', listed:true, enabled:true, override:{livemode:false}});
await assert.rejects(mixed.call('quote'), /INVALID/);
const liveClosed = await admissionFixture({mode:'live', listed:true, enabled:false});
await assert.rejects(liveClosed.call('quote'), /CLOSED/);
console.log('Admission matrix, expired recovery, replay, budget failure and live isolation passed');
for (const override of [{id:'price_wrong'}, {unit_amount:599}, {currency:'eur'}, {livemode:true}, {type:'recurring'}]) {
	const f = await admissionFixture({developer:true, enabled:true, override});
	await assert.rejects(f.call('quote'), /INVALID/);
}
console.log('Incorrect catalog ID, amount, currency, mode and cadence rejected');
const { licensingProfile } = await import('../../src/js/unlimited/licensing/release-profile.mjs');
const previous = { price: licensingProfile.previousPrice, amount: 599, currency: 'usd' };
checkPrice(licensingProfile,previous,true);
await assert.rejects(openCheckout(false, async () => ({...previous, resume:false})), /REQUOTE/);
assert.throws(()=>checkPrice(licensingProfile,{...previous,price:licensingProfile.price},true), /REQUOTE/);
console.log('Previous sandbox price limited to matched resumes');


// Only the initial request creates a session. Old-client retries must reuse it.
const {hex, sha, utf8} = await import('../../src/js/unlimited/licensing/premium-crypto.mjs');
for (const mode of ['sandbox','live']) {
	const pending = hex(await sha(utf8(fixtureCode)));
	const f = await admissionFixture({mode, enabled:true, listed:true, pending});
	for (let attempt=0; attempt<2; attempt++) {
		const packet = await seal({...(await request('buy')).body, env:mode, code:fixtureCode,
			offer:{price:fixturePrice, amount:299, currency:'usd', resume:attempt>0}}, installation.privateKey);
		const result = await f.app.call(packet);
		assert.equal(checkout(result.reply.body.url, mode),result.reply.body.url);
	}
}
console.log('Standard live Checkout, unchanged sandbox form, retry keys and returns passed');

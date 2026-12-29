import assert from 'node:assert/strict';
import { createMailer } from '../../supabase/functions/paintx-licensing/mail.mjs';

const config = { from: 'paintx@example.invalid', mailKey: 'fixture', mode: 'sandbox', approvedRecipient: 'recipient@example.invalid' };
const messages = [];
const send = createMailer(config, async (url, options) => {
	assert.equal(url, 'https://api.resend.com/emails');
	assert.equal(options.redirect, 'error');
	messages.push(options);
	return Response.json(messages.length === 1 ? {} : { id: 'fixture-id' },
		{ status: messages.length === 1 ? 503 : 200 });
});
const args = ['recipient@example.invalid', 'PDX-fixture', 'paintx-sandbox-fixture'];
await assert.rejects(send(...args), /MAIL_UNAVAILABLE/);
await send(...args);
assert.equal(messages[0].body, messages[1].body);
assert.equal(messages[1].headers['Idempotency-Key'], args[2]);
const body = JSON.parse(messages[1].body);
assert.deepEqual(body.to, [args[0]]);
assert.equal(body.from, config.from);
assert.match(body.subject, /^\[Sandbox\]/);
assert.ok(body.text.includes(args[1]));
await assert.rejects(send('other@example.invalid', ...args.slice(1)), /UNAPPROVED_RECIPIENT/);
assert.equal(messages.length, 2);
const liveMail = createMailer({...config, mode:'live'}, async (_, options) => {
	const mail = JSON.parse(options.body);
	assert.equal(mail.subject, 'Your DearPaint+ license');
	assert.match(mail.text, /Open DearPaint and choose Restore purchase/);
	assert.doesNotMatch(mail.text, /sandbox|PaintX/i);
	return Response.json({id:'fixture'});
});
await liveMail(...args);

// Exercise the real worker's escrow verification, settlement checks and job progression.
import { service } from '../../supabase/functions/paintx-licensing/service.mjs';
import { b64, utf8, sha, hex } from '../../src/js/unlimited/licensing/premium-crypto.mjs';
const p = { issuer: 'https://example.invalid', mode: 'sandbox' };
const account = 'fixture';
const raw = crypto.getRandomValues(new Uint8Array(32));
const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
const jobs = [];
for (const email of ['other@example.invalid', args[0]]) {
	const id = crypto.randomUUID();
	const iv = crypto.getRandomValues(new Uint8Array(12));
	const encrypted = await crypto.subtle.encrypt({
		name: 'AES-GCM', iv, additionalData: utf8(JSON.stringify([p.issuer,p.mode,account,id,'v1'])),
	}, key, utf8(args[1]));
	jobs.push({ id, email, issuer:p.issuer, amount:299, session:'cs_test_fixture',
		price:'price_fixture', license:crypto.randomUUID(), recovery:hex(await sha(utf8(args[1]))),
		cipher:'v1.'+b64(iv)+'.'+b64(encrypted) });
}
const updates = [];
messages.length = 0;
const worker = service({ p, account, product:'prod_fixture', keks:{v1:b64(raw)} },
	async (sql, params) => {
		if (sql.includes('with job')) return jobs.slice(0,1);
		if (sql.startsWith('update licensing.mail')) {
			assert.equal(params[0], jobs.shift().id);
			updates.push(sql);
		}
		return [{}];
	}, async path => {
		const job = jobs[0];
		const common = { livemode:false, currency:'usd' };
		if (path === 'account') return { id:account };
		if (path === 'balance') return common;
		if (path.includes('line_items')) return { has_more:false, data:[{
			...common, amount_total:299, quantity:1, price:{id:job.price, product:'prod_fixture',livemode:false},
		}] };
		if (path.startsWith('payment_intents/')) return {
			...common, id:'pi_fixture', status:'succeeded', amount_received:299,
			latest_charge:{...common, payment_intent:'pi_fixture', paid:true, amount:299,
				refunded:false, amount_refunded:0, disputed:false},
		};
		return { ...common, id:job.session, client_reference_id:job.id, mode:'payment',
			payment_status:'paid', status:'complete', amount_total:299, payment_intent:'pi_fixture',
			customer_details:{email:job.email} };
	}, send);
await worker.drain();
assert.match(updates[0], /next_at='infinity'/);
assert.equal(messages.length, 0);
await assert.rejects(worker.drain(), /MAIL_UNAVAILABLE/);
assert.equal(jobs.length, 1);
await worker.drain();
await worker.drain();
assert.match(updates[1], /sent=true/);
assert.equal(messages.length, 2);
assert.equal(messages[0].headers['Idempotency-Key'],messages[1].headers['Idempotency-Key']);
console.log('Recipient restriction, worker progression and idempotent retry passed');

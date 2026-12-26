import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { createReceiver } from '../../supabase/functions/paintx-sandbox-webhook/receiver.mjs';

const secret = 'whsec_local_fixture';
const timestamp = 1800000000;
const receive = createReceiver(secret, () => timestamp * 1000);
const event = {
	id: 'evt_local123', object: 'event', livemode: false,
	type: 'checkout.session.completed', data: { object: { description: 'café' } },
};
const payload = JSON.stringify(event, null, 2);
function sign(body, time = timestamp, key = secret) {
	return 't=' + time + ',v1=' + createHmac('sha256', key).update(time + '.' + body).digest('hex');
}
function request(body, signature = sign(body)) {
	return new Request('https://example.test/webhook', {
		method: 'POST', body, headers: { 'Stripe-Signature': signature },
	});
}

for (let repeat = 0; repeat < 2; repeat++) {
	const response = await receive(request(payload));
	assert.equal(response.status, 200);
	assert.deepEqual(await response.json(), { result: 'verified' });
}
assert.deepEqual(await (await receive(request(JSON.stringify({ ...event, type: 'other.event' })))).json(),
	{ result: 'ignored' });
assert.equal((await receive(request(payload, sign(payload, timestamp, 'wrong')))).status, 400);
assert.equal((await receive(request(payload + ' ', sign(payload)))).status, 400);
assert.equal((await receive(request(payload, sign(payload, timestamp - 301)))).status, 400);
assert.equal((await receive(request(payload, sign(payload, timestamp + 301)))).status, 400);
assert.equal((await receive(request(payload, 't=' + timestamp + ',' + sign(payload)))).status, 400);
assert.equal((await receive(request(payload, sign(payload) + ',v1=' + '0'.repeat(64)))).status, 200);
assert.equal((await receive(request(payload, ''))).status, 400);
assert.equal((await receive(request('{'))).status, 400);
assert.equal((await receive(request(JSON.stringify({ ...event, livemode: true })))).status, 400);
assert.equal((await receive(request(JSON.stringify({ ...event, account: 'acct_fixture' })))).status, 400);
assert.equal((await receive(request('x'.repeat(1024 * 1024 + 1)))).status, 413);
assert.equal((await receive(new Request('https://example.test/webhook'))).status, 405);
assert.equal((await createReceiver()(request(payload))).status, 503);
console.log('Sandbox webhook checks passed');

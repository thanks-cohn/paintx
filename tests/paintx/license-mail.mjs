import assert from 'node:assert/strict';
import { createMailer } from '../../supabase/functions/paintx-licensing/mail.mjs';

const config = { from: 'paintx@example.invalid', mailKey: 'fixture', mode: 'sandbox' };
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

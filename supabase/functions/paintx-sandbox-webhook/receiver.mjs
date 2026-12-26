const eventTypes = new Set([
	'checkout.session.completed',
	'checkout.session.expired',
	'checkout.session.async_payment_succeeded',
	'checkout.session.async_payment_failed',
	'charge.refunded',
	'refund.created',
	'refund.updated',
	'refund.failed',
	'charge.dispute.created',
	'charge.dispute.updated',
	'charge.dispute.closed',
	'charge.dispute.funds_withdrawn',
	'charge.dispute.funds_reinstated',
]);

const maxBodyBytes = 1024 * 1024;
const toleranceSeconds = 300;
const encoder = new TextEncoder();

async function readBody(stream) {
	if (!stream) return new Uint8Array();
	const reader = stream.getReader();
	const chunks = [];
	let length = 0;
	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			length += value.byteLength;
			if (length > maxBodyBytes) {
				await reader.cancel();
				return null;
			}
			chunks.push(value);
		}
	} finally {
		reader.releaseLock();
	}
	const body = new Uint8Array(length);
	let offset = 0;
	for (const chunk of chunks) {
		body.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return body;
}

export function createReceiver(secret, now = Date.now, deliver = null) {
	const key = /^whsec_\S+$/.test(secret ?? '')
		? crypto.subtle.importKey(
			'raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'],
		)
		: null;

	return async request => {
		if (request.method !== 'POST') {
			return new Response(null, { status: 405, headers: { Allow: 'POST' } });
		}
		if (!key) return new Response(null, { status: 503 });

		const header = request.headers.get('stripe-signature') ?? '';
		if (header.length > 4096) return new Response(null, { status: 400 });
		const fields = header.split(',').map(field => field.trim());
		const timestamps = fields.filter(field => field.startsWith('t='));
		const signatures = fields.filter(field => /^v1=[a-f0-9]{64}$/.test(field));
		const timestamp = timestamps[0]?.slice(2);
		if (timestamps.length !== 1 || !/^\d{1,12}$/.test(timestamp) || !signatures.length ||
			Math.abs(Math.floor(now() / 1000) - Number(timestamp)) > toleranceSeconds) {
			return new Response(null, { status: 400 });
		}

		const body = await readBody(request.body);
		if (!body) return new Response(null, { status: 413 });
		const prefix = encoder.encode(timestamp + '.');
		const signed = new Uint8Array(prefix.length + body.length);
		signed.set(prefix);
		signed.set(body, prefix.length);
		const verificationKey = await key;
		const valid = await Promise.all(signatures.map(signature => {
			const digest = Uint8Array.from(signature.slice(3).match(/../g), byte => parseInt(byte, 16));
			return crypto.subtle.verify('HMAC', verificationKey, digest, signed);
		}));
		if (!valid.includes(true)) return new Response(null, { status: 400 });

		let event;
		try {
			event = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(body));
		} catch {
			return new Response(null, { status: 400 });
		}
		if (event?.object !== 'event' || event.livemode !== false || event.account !== undefined ||
			typeof event.id !== 'string' || !/^evt_[A-Za-z0-9]+$/.test(event.id) ||
			typeof event.type !== 'string' || !event.data?.object ||
			typeof event.data.object !== 'object' || Array.isArray(event.data.object)) {
			return new Response(null, { status: 400 });
		}

		if (deliver && eventTypes.has(event.type)) return deliver(body, header);
		return Response.json({ result: eventTypes.has(event.type) ? 'verified' : 'ignored' });
	};
}

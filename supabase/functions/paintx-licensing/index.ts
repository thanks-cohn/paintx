import postgres from 'npm:postgres@3.4.7';
import { service } from './service.mjs';
import { need, profile } from '../../../src/js/unlimited/licensing/premium-contract.mjs';
import { unb64 } from '../../../src/js/unlimited/licensing/premium-crypto.mjs';

function get(name: string) {
  const value = Deno.env.get(name === 'SUPABASE_URL' ? name : 'PAINTX_V2_' + name);
  need(value);
  return value!;
}
const mode = get('LICENSING_ENVIRONMENT');
need(mode === 'sandbox');
need(get('PROJECT_REF') === 'symmutvipaafyreltxuq');
need(get('STRIPE_ACCOUNT_ID') === 'acct_1NA0gfFrNlGgfku0');
const p = profile(mode, get('PROJECT_REF'), JSON.parse(get('PUBLIC_ROOT')));
need(p.issuer === get('SUPABASE_URL') + '/functions/v1/paintx-licensing');
const sql = postgres(get('LICENSING_DB_URL'), {
  max: 2,
  prepare: false,
  ssl: 'verify-full',
  idle_timeout: 10,
  connect_timeout: 5,
});
const token = get('STRIPE_SECRET_KEY');
need(new RegExp('^(sk|rk)_' + (mode === 'sandbox' ? 'test' : 'live') + '_').test(token));
const from = get('MAIL_FROM');
const mailKey = get('RESEND_API_KEY');
function checkoutReturn(name: string) {
  const url = new URL(get(name));
  need(url.protocol === 'https:' && !url.username && !url.password);
  return url.href;
}
const worker = get('MAIL_WORKER_TOKEN');
need(worker.length >= 32);
const key = await crypto.subtle.importKey(
  'pkcs8',
  unb64(get('LEASE_SIGNER')),
  { name: 'ECDSA', namedCurve: 'P-256' },
  false,
  ['sign'],
);
const conf = {
  p,
  key,
  certificate: JSON.parse(get('LEAF_CERTIFICATE')),
  account: get('STRIPE_ACCOUNT_ID'),
  product: get('STRIPE_PRODUCT_ID'),
  price: get('STRIPE_PRICE_ID'),
  amount: 599,
  successUrl: checkoutReturn('SUCCESS_URL'),
  cancelUrl: checkoutReturn('CANCEL_URL'),
  // Sales and public admission require a separately approved build.
  enabled: false,
  publicAdmission: false,
  hooks: [mode === 'sandbox'
    ? Deno.env.get('PAINTX_SANDBOX_STRIPE_WEBHOOK_SECRET')
    : get('STRIPE_WEBHOOK_SECRET'), Deno.env.get('PAINTX_V2_PREVIOUS_WEBHOOK_SECRET')].filter(Boolean),
  keks: JSON.parse(get('RECOVERY_KEK')),
  version: get('KEK_VERSION'),
};
need(conf.hooks.length && conf.hooks.every((value) => value && /^whsec_[A-Za-z0-9]+$/.test(value)));
need(/^v[1-9][0-9]*$/.test(conf.version) && unb64(conf.keks[conf.version]).length === 32);
async function stripe(path: string, form?: Record<string, string>, idem?: string) {
  const headers = new Headers({ 'Stripe-Version': '2025-04-30.basil', Authorization: 'Bearer ' + token });
  if (idem) headers.set('Idempotency-Key', idem);
  const r = await fetch('https://api.stripe.com/v1/' + path, {
    headers,
    method: form ? 'POST' : 'GET',
    body: form ? new URLSearchParams(form) : undefined,
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  });
  need(r.ok);
  return r.json();
}
async function send(to: string, code: string, id: string) {
  const subject = (mode === 'sandbox' ? '[Sandbox] ' : '') + 'Your PaintX Unlimited license';
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
    headers: {
      Authorization: 'Bearer ' + mailKey,
      'Content-Type': 'application/json',
      'Idempotency-Key': id,
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      text:
        subject +
        '\n\n' +
        code +
        '\n\nOpen PaintX and choose Restore. Keep this code private.',
    }),
  });
  need(r.ok && (await r.json()).id);
}
const app = service(conf, (s: string, args: string[]) => sql.unsafe(s, args), stripe, send);
Deno.serve(async (req) => {
  const path = new URL(req.url).pathname.split('/').pop();
  try {
    need(req.method === 'POST');
    if (path === 'health') {
      need(req.headers.get('authorization') === 'Bearer ' + worker);
      return Response.json(await app.health());
    }
    const stream = req.body!.getReader(),
      buf = new Uint8Array(path === 'stripe' ? 1048576 : 8192);
    let n = 0;
    for (;;) {
      const { value, done } = await stream.read();
      if (done) break;
      need(n + value.length <= buf.length);
      buf.set(value, n);
      n += value.length;
    }
    const bytes = buf.subarray(0, n);
    if (path === 'stripe') await app.webhook(bytes, req.headers.get('stripe-signature'));
    else if (path === 'mail') {
      need(req.headers.get('authorization') === 'Bearer ' + worker);
      await app.drain();
    } else {
      need(path === 'paintx-licensing');
      return Response.json(await app.call(JSON.parse(new TextDecoder().decode(bytes))), {
        headers: { 'Cache-Control': 'no-store' },
      });
    }
    return Response.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : '';
    const code = ['REVIEW', 'REVOKED', 'SLOTS', 'DENIED', 'PENDING', 'CLOSED', 'REQUOTE'].includes(msg)
      ? msg
      : 'UNAVAILABLE';
    return Response.json({ code }, { status: code === 'UNAVAILABLE' ? 503 : 409 });
  }
});

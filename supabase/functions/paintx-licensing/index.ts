import { createMailer } from './mail.mjs';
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
const live = mode === 'live';
need(live || mode === 'sandbox');
const project = get('PROJECT_REF');
need(project === (live ? 'baracrmlfizliuujmdez' : 'symmutvipaafyreltxuq'));
need(get('STRIPE_ACCOUNT_ID') === (live ? 'acct_1UrP1xIEPFzcNfEO' : 'acct_1NA0gfFrNlGgfku0'));
if (live) {
  need(get('STRIPE_PRODUCT_ID') === 'dearpaint_plus_lifetime');
  need(get('STRIPE_PRICE_ID') === 'price_1UrndpIEPFzcNfEOrqMYdELG');
  const db = new URL(get('LICENSING_DB_URL'));
  need(db.protocol === 'postgres:' && db.username === 'paintx_live.' + project &&
    db.host === 'aws-2-us-east-1.pooler.supabase.com:6543' && db.pathname === '/postgres' && !db.search);
}
// The worker and webhook never issue leases. Block all client calls until offline trust is provisioned.
const settlementOnly = live && Deno.env.get('PAINTX_V2_SETTLEMENT') === 'only';
const p = settlementOnly
  ? { mode, issuer: 'https://' + project + '.supabase.co/functions/v1/paintx-licensing' }
  : profile(mode, project, JSON.parse(get('PUBLIC_ROOT')));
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
  if (live) need(url.href === 'https://dearpaint.online/');
  return url.href;
}
const worker = get('MAIL_WORKER_TOKEN');
need(worker.length >= 32);
const key = settlementOnly ? null : await crypto.subtle.importKey(
  'pkcs8',
  unb64(get('LEASE_SIGNER')),
  { name: 'ECDSA', namedCurve: 'P-256' },
  false,
  ['sign'],
);
// Live admission is independent of the sandbox switches and defaults to closed.
const liveCheckout = live && !settlementOnly ? Deno.env.get('PAINTX_V2_LIVE_CHECKOUT') : undefined;
const conf = {
  p,
  key,
  certificate: settlementOnly ? null : JSON.parse(get('LEAF_CERTIFICATE')),
  account: get('STRIPE_ACCOUNT_ID'),
  product: get('STRIPE_PRODUCT_ID'),
  price: get('STRIPE_PRICE_ID'),
  amount: live ? 299 : 599,
  successUrl: checkoutReturn('SUCCESS_URL'),
  cancelUrl: checkoutReturn('CANCEL_URL'),
  enabled: live
    ? liveCheckout === 'private' || liveCheckout === 'public'
    : Deno.env.get('PAINTX_V2_PRIVATE_CHECKOUT') === 'true',
  sandboxDeveloperAdmission: mode === 'sandbox' && Deno.env.get('PAINTX_V2_SANDBOX_DEVELOPER_ADMISSION') === 'true',
  publicAdmission: liveCheckout === 'public',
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
const send = createMailer({ from, mailKey, mode, approvedRecipient: live ? undefined : get('TEST_RECIPIENT') });
const query = (s: string, args: string[]) => sql.unsafe(s, args);
const app = service(conf, query, stripe, send);
const candidate = live ? null : service({ ...conf, price: 'price_1UrldeFrNlGgfku0cprZoBqB', amount: 299 }, query, stripe, send);
Deno.serve(async (req) => {
  const path = new URL(req.url).pathname.split('/').pop();
  try {
    if (!live && req.method === 'GET' && (path === 'return' || path === 'cancel')) {
      return new Response('Return to PaintX and choose Check license.', {
        headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' },
      });
    }
    need(req.method === 'POST');
    if (path === 'database-check') {
      need(req.headers.get('authorization') === 'Bearer ' + worker);
      const marker = crypto.randomUUID();
      const rollback = new Error('rollback fixture');
      try {
        await sql.begin(async tx => {
          await tx`insert into licensing.nonces(id) values (${marker})`;
          throw rollback;
        });
      } catch (error) {
        if (error !== rollback) throw error;
      }
      need(!(await sql`select id from licensing.nonces where id = ${marker}`).length);
      await sql.begin(async tx => { await tx`insert into licensing.nonces(id) values (${marker})`; });
      need((await sql`delete from licensing.nonces where id = ${marker} returning id`).length === 1);
      return Response.json({ transactions: true });
    }
    if (path === 'health') {
      need(req.headers.get('authorization') === 'Bearer ' + worker);
      need(!settlementOnly, 'CLOSED');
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
      need(!settlementOnly, 'CLOSED');
      need(path === 'paintx-licensing' || (!live && path === 'paintx-sandbox-299'));
      const handler = path === 'paintx-sandbox-299' ? candidate : app;
      return Response.json(await handler!.call(JSON.parse(new TextDecoder().decode(bytes))), {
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

import { createReceiver } from './receiver.mjs';

const project = 'https://symmutvipaafyreltxuq.supabase.co';
async function settle(body: Uint8Array, signature: string) {
  if (Deno.env.get('SUPABASE_URL') !== project) return new Response(null, { status: 503 });
  const result = await fetch(project + '/functions/v1/paintx-licensing/stripe', {
    method: 'POST', redirect: 'error', body, signal: AbortSignal.timeout(30000),
    headers: { 'Stripe-Signature': signature },
  });
  return new Response(null, { status: result.status });
}

Deno.serve(createReceiver(Deno.env.get('PAINTX_SANDBOX_STRIPE_WEBHOOK_SECRET'), Date.now,
  Deno.env.get('PAINTX_V2_SETTLEMENT') === 'enabled' ? settle : null));

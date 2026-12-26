import { createReceiver } from "./receiver.mjs";

Deno.serve(createReceiver(Deno.env.get("PAINTX_SANDBOX_STRIPE_WEBHOOK_SECRET")));

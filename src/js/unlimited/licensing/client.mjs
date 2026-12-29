import { thumb, pair, b64, hex, sha, utf8 } from './premium-crypto.mjs';
import { licensingProfile } from './release-profile.mjs';
import { need, now, seal, response, authorized, checkout } from './premium-contract.mjs';
export function keyStore(p) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(
      'paintx-installation-' + p.mode,
      1,
    );
    req.onupgradeneeded = () => req.result.createObjectStore('keys');
    req.onerror = () => reject(Error('LAB_KEY_STORE_UNAVAILABLE'));
    req.onsuccess = () => {
      const db = req.result;
      resolve({
        read: () =>
          new Promise((ok, no) => {
            const t = db.transaction('keys', 'readonly');
            const r = t.objectStore('keys').get('installation');
            r.onsuccess = () => ok(r.result);
            r.onerror = () => no(r.error);
          }),
        write: (value) =>
          new Promise((ok, no) => {
            const t = db.transaction('keys', 'readwrite');
            t.objectStore('keys').put(value, 'installation');
            t.oncomplete = () => ok();
            t.onerror = () => no(t.error);
            t.onabort = () => no(t.error);
          }),
        close: () => db.close(),
      });
    };
  });
}
export async function rpc(p, k, action, code, offer, transport = fetch) {
  const request = crypto.randomUUID();
  const body = { kind: 'installation', iss: p.issuer, env: p.mode, jwk: k.jwk, time: now(), request, action };
  const prior = k.saved?.license ?? k.transition?.license;
  if (action === 'claim' && prior) body.transition = prior;
  if (code) body.code = code;
  if (offer) body.offer = offer;
  const packet = await seal(body, k.privateKey);
  // Keep the qualified issuer and installation keys for both sandbox catalogs.
  const sale = action === 'quote' || action === 'buy';
  const endpoint = sale && p.mode === 'sandbox' && p.candidate ? new URL('paintx-sandbox-299', p.issuer).href : p.issuer;
  const r = await transport(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(packet),
    redirect: 'error',
    signal: AbortSignal.timeout(20000),
  });
  const data = await r.json();
  if (!r.ok)
    throw Error(
      ['DENIED', 'SLOTS', 'PENDING', 'REVOKED', 'CLOSED', 'REVIEW', 'REQUOTE'].includes(data.code)
        ? data.code
        : 'UNAVAILABLE',
    );
  const out = await response(p, data, request, k, k.seq || 1);
  if (action === 'claim' && out.transition) {
    need(prior && out.license === prior && ['zero','disputed'].includes(out.transition) &&
      Number.isSafeInteger(out.checkedAt) && out.checkedAt <= now()+120);
    throw Object.assign(Error('REVOKED'), {transition:out.transition, checkedAt:out.checkedAt});
  }
  k.seq = out.seq;
  if (action === 'enroll' || action === 'claim') k.admission = data;
  return { ...out, certificate: data.certificate };
}
async function run(p, action, arg) {
  const db = await keyStore(p);
  try {
    const k = (await db.read()) || (await pair());
    need(k.privateKey.extractable === false);
    if (!k.recoveryCode) k.recoveryCode = 'PDX-' + b64(crypto.getRandomValues(new Uint8Array(32)));
    await db.write(k);
    if (action === 'id') return thumb(k.jwk);
    // Idle Free installations never need enrollment or a network request.
    if (['status', 'tick'].includes(action) && !k.pending && !k.saved && k.transition?.kind !== 'disputed') {
      return { verified: false };
    }
    if (p.mode === 'sandbox' && ['quote', 'buy', 'redeem'].includes(action)) {
      try {
        const proof = await response(p, k.admission, k.admission.reply.body.request, k, k.seq || 1);
        k.assignment = proof.until;
      } catch {
        const fresh = await rpc(p, k, 'enroll');
        k.assignment = fresh.until;
        await db.write(k);
      }
    }
    if (action === 'enroll') {
      const proof = await rpc(p, k, 'enroll');
      k.assignment = proof.until;
      await db.write(k);
      return;
    }
    let claims;
    if (k.saved)
      try {
        claims = await authorized(p, k.saved, k);
      } catch {
        claims = undefined;
      }
    if (action === 'key') {
      need(
        claims &&
          claims.recovery_hash === hex(await sha(utf8(k.recoveryCode))) &&
          /^PDX-[A-Za-z0-9_-]{43}$/.test(k.recoveryCode),
        'NO_KEY',
      );
      return k.recoveryCode;
    }
    if (action === 'quote' || action === 'buy') {
      // A stale editor tab must not silently turn a new buy into a retry.
      need(!!k.pending === !!arg?.resume, 'PENDING');
      need(!k.saved, 'REVIEW');
    }
    if (action === 'status' || action === 'tick') {
      if (claims && claims.refresh_after > now())
        return { verified: true, expires: claims.exp };
      if (k.next > now())
        return claims
          ? { verified: true, expires: claims.exp, offline: true }
          : { verified: false, pending: !!k.pending, unavailable: !!k.saved };
    }
    if (action === 'buy') {
      need(arg?.issuer === p.issuer, 'REQUOTE');
      need(!k.saved, 'REVIEW');
      k.pending = true;
      await db.write(k);
      let result;
      try {
        result = await rpc(p, k, 'buy', k.recoveryCode, arg);
      } catch (e) {
        if (!arg.resume && ['REQUOTE', 'DENIED', 'CLOSED'].includes(e.message)) {
          k.pending = false;
          await db.write(k);
        }
        throw e;
      }
      await db.write(k);
      await chrome.tabs.create({ url: checkout(result.url, p.mode) });
      return { verified: false, pending: true };
    }
    if (action === 'quote') {
      const v = await rpc(p, k, 'quote', k.pending ? k.recoveryCode : undefined);
      need(v.currency === 'usd' && ((v.amount === 299 && v.price === p.price) ||
        (p.mode === 'sandbox' && k.pending && v.amount === 599 && v.price === p.previousPrice)), 'REQUOTE');
      await db.write(k);
      return { resume: !!k.pending, issuer: p.issuer, amount: v.amount, price: v.price, currency: v.currency };
    }
    const code = action === 'redeem' ? arg : k.recoveryCode;
    if (action === 'redeem' && k.pending) need(code === k.recoveryCode, 'PENDING');
    if (action === 'redeem' && k.saved) need(code === k.recoveryCode, 'REVIEW');
    need(/^PDX-[A-Za-z0-9_-]{43}$/.test(code), 'INVALID');
    try {
      const result = await rpc(p, k, 'claim', code);
      // Only a signed, installation-bound terminal expiry can release an abandoned attempt.
      if (result.expired && k.pending && !k.saved && action !== 'redeem') {
        k.pending = false;
        k.next = 0;
        delete k.recoveryCode;
        await db.write(k);
        return { verified: false, error: 'Unpaid checkout expired. Unlock DearPaint+ to start again.' };
      }
      const issued = await authorized(p, result, k);
      need(issued.recovery_hash === hex(await sha(utf8(code))));
      if (k.saved) need(k.saved.license === result.license && k.saved.activation === result.activation);
      delete k.transition;
      k.saved = result;
      k.assignment = result.until;
      k.pending = false;
      k.recoveryCode = code;
      k.next = 0;
      await db.write(k);
      return { verified: true, expires: issued.exp };
    } catch (e) {
      if (action !== 'redeem' || (k.saved && ['REVIEW','REVOKED','SLOTS','DENIED'].includes(e.message))) {
        k.next = now() + (k.pending ? 10 : 900);
        if (['DENIED', 'REVOKED', 'SLOTS', 'REVIEW'].includes(e.message)) {
          if (e.transition) k.transition = {
            kind:e.transition, checkedAt:e.checkedAt,
            ...(e.transition==='disputed' && {license:k.saved?.license ?? k.transition?.license})
          };
          delete k.saved;
          k.assignment = 0;
        }
        await db.write(k);
        if (k.saved && claims)
          return { verified: true, expires: claims.exp, offline: true };
        if (k.pending && e.message === 'PENDING') return { verified: false, pending: true };
      }
      throw e;
    }
  } finally {
    db.close();
  }
}

export function license(action, arg) {
  return navigator.locks.request('paintx-licensing', async () => {
    // Installation IDs can be shared with the sandbox operator before trust is configured.
    if (action === 'id') return run(licensingProfile ?? { mode: 'sandbox' }, action);
    need(licensingProfile, 'CLOSED');
    return run(licensingProfile, action, arg);
  });
}

export async function cachedLicense() {
  if (!licensingProfile) return null;
  const db = await keyStore(licensingProfile);
  try {
    const k = await db.read();
    if (!k?.saved) return null;
    const claims = await authorized(licensingProfile, k.saved, k);
    return {
      expires: claims.exp,
    };
  } finally {
    db.close();
  }
}

export function openCheckout(resume, perform = license) {
  return navigator.locks.request('paintx-checkout', { ifAvailable: true }, async lock => {
    need(lock, 'BUSY');
    const offer = await perform('quote', { resume });
    need((offer.amount === 299 || (licensingProfile.mode === 'sandbox' && resume && offer.amount === 599 && offer.price === licensingProfile.previousPrice)) && offer.currency === 'usd' && offer.resume === resume, 'REQUOTE');
    return perform('buy', offer);
  });
}

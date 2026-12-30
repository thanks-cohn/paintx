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
  const sale = ['quote','buy','resume','cancel','inspect'].includes(action);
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
export function checkPrice(p, v, resume) {
  need(v.currency === 'usd' && ((v.amount === 299 && v.price === p.price) ||
    (p.mode === 'sandbox' && resume && v.amount === 599 && v.price === p.previousPrice)), 'REQUOTE');
}
// A non-secret generation survives restarts. Legacy pending records get a
// generation under the same lock; the original signed code still binds the order.
async function retire(db,k) {
  delete k.recoveryCode;
  delete k.checking;
  k.pending = false;
  k.next = 0;
  k.attempt = crypto.randomUUID();
  await db.write(k);
}
export async function localState() {
  const db = await keyStore(licensingProfile);
  try {
    const k = await db.read();
    return {pending:!!k?.pending, attempt:k?.attempt};
  } finally {
    db.close();
  }
}
async function run(p, action, arg, notify) {
  if (action === 'redeem') need(/^PDX-[A-Za-z0-9_-]{43}$/.test(arg.code), 'INVALID');
  const db = await keyStore(p);
  try {
    const k = (await db.read()) || (await pair());
    need(k.privateKey.extractable === false);
    k.attempt ??= crypto.randomUUID();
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
    const attempt = k.attempt;
    const pending = {pending:true, attempt};
    const recovery = async () => hex(await sha(utf8(k.recoveryCode)));
    const view = () => arg?.attempt === attempt;
    const redeem = action === 'redeem';
    if (redeem) {
      need(/^PDX-[A-Za-z0-9_-]{43}$/.test(arg.code), 'INVALID');
      need(view() && arg.current(), 'STALE');
      if (k.saved) need(arg.code === k.recoveryCode, 'REVIEW');
      if (k.pending && arg.code !== k.recoveryCode) return { ...pending, confirm:true };
    }
    if (action === 'quote') {
      need(!k.saved && !k.pending && view(), 'STALE');
      const v = await rpc(p, k, 'quote');
      checkPrice(p, v, false);
      await db.write(k);
      return { resume:false, attempt, issuer:p.issuer, amount:v.amount, price:v.price, currency:v.currency };
    }
    if (action === 'buy') {
      need(!k.pending && !k.saved && view() && !arg.resume, 'STALE');
      need(arg.issuer === p.issuer, 'REQUOTE');
      checkPrice(p,arg,false);
      k.pending = true;
      k.next = now() + 10;
      await db.write(k);
      notify();
      const result = await rpc(p, k, 'buy', k.recoveryCode, arg);
      // Legacy servers bind the signed response to this unique buy request.
      if (result.recovery !== undefined) need(result.recovery === await recovery(), 'UNCERTAIN');
      await db.write(k);
      await chrome.tabs.create({ url: checkout(result.url, p.mode) });
      return pending;
    }
    const explicit = action === 'cancel' || action === 'resume';
    if (explicit) need(view() && k.pending && !k.saved && (!arg.current || arg.current()), 'STALE');
    if (action === 'status' || action === 'tick') {
      if (claims && claims.refresh_after > now())
        return { verified: true, expires: claims.exp };
      if (k.next > now() && action === 'tick')
        return claims
          ? { verified: true, expires: claims.exp, offline: true }
          : { verified: false, pending: !!k.pending, unavailable: !!k.saved, attempt };
    }
    let code = redeem ? arg.code : k.recoveryCode;
    let cleared = false;
    if (k.pending && (explicit || k.checking)) {
      const check = async operation => {
        const r = await rpc(p, k, operation, k.recoveryCode);
        need(r.recovery === await recovery() &&
          [r.paid,r.active,r.expired,r.unresolved].filter(v => v === true).length === 1, 'UNCERTAIN');
        return r;
      };
      let result;
      try {
        if (k.checking) result = await check('inspect');
        if (!result || ((result.active || (result.unresolved && action === 'cancel')) && explicit && (!arg.current || arg.current()))) {
          if (action === 'cancel') {
            k.checking = true;
            await db.write(k);
            if (!arg.current()) throw Error('STALE');
          }
          result = await check(action);
        }
        need(!result.unresolved, 'UNCERTAIN');
      } catch {
        k.next = now() + 15;
        await db.write(k);
        throw Error('UNCERTAIN');
      }
      if (result.expired === true) {
        await retire(db,k);
        cleared = action === 'cancel';
        if (!cleared || !arg.code || !arg.current()) return { cleared, expired:true };
        code = arg.code;
      } else {
        delete k.checking;
        k.next = now() + 10;
        await db.write(k);
        if (result.active === true) {
          if (action === 'resume') {
            checkPrice(p,result,true);
            await chrome.tabs.create({url:checkout(result.url,p.mode)});
          }
          return {...pending, uncertain:action === 'cancel'};
        }
        // Payment won. Only claim the original purchase.
        code = k.recoveryCode;
      }
    }
    need(/^PDX-[A-Za-z0-9_-]{43}$/.test(code), 'INVALID');
    try {
      if (cleared) {
        const latest = await db.read();
        need(latest.attempt === k.attempt && !latest.pending && !latest.saved, 'STALE');
      }
      if ((redeem || cleared) && !arg.current()) return {cleared};
      const result = await rpc(p, k, 'claim', code);
      // Only a signed, installation-bound terminal expiry can release an abandoned attempt.
      if (result.expired === true && k.pending && !k.saved) {
        // The original sandbox claim endpoint signs only the request nonce.
        // Confirm the exact attempt on the sale endpoint before retiring it.
        const proof = result.recovery === undefined ? await rpc(p,k,'inspect',code) : result;
        need(proof.expired === true && proof.recovery === await recovery(), 'UNCERTAIN');
        await retire(db,k);
        return { verified: false, error: 'Unpaid checkout expired. Unlock DearPaint+ to start again.' };
      }
      const issued = await authorized(p, result, k);
      need(issued.recovery_hash === hex(await sha(utf8(code))));
      if (k.saved) need(k.saved.license === result.license && k.saved.activation === result.activation);
      delete k.transition;
      k.attempt = crypto.randomUUID();
      k.saved = result;
      k.assignment = result.until;
      k.pending = false;
      k.recoveryCode = code;
      k.next = 0;
      await db.write(k);
      return { verified: true, expires: issued.exp, cleared };
    } catch (e) {
      if (e.message === 'STALE') throw e;
      if (cleared || (redeem && !k.pending && !k.saved)) {
        throw Object.assign(Error(['SLOTS','REVOKED'].includes(e.message) ? e.message : 'CORRECT'), {cleared});
      }
      if (!redeem || k.saved) {
        k.next = now() + (k.pending ? 10 : 900);
        if (e.message === 'REVOKED' || e.transition) {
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
        if (k.pending && e.message === 'PENDING') return pending;
      }
      throw e;
    }
  } finally {
    db.close();
  }
}

export function license(action, arg, notify = () => {}) {
  return navigator.locks.request('paintx-licensing', async () => {
    // Installation IDs can be shared with the sandbox operator before trust is configured.
    if (action === 'id') return run(licensingProfile ?? { mode: 'sandbox' }, action);
    need(licensingProfile, 'CLOSED');
    return run(licensingProfile, action, arg, notify);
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

export function openCheckout(resume, perform = license, attempt, notify) {
  return navigator.locks.request('paintx-checkout', { ifAvailable: true }, async lock => {
    need(lock, 'BUSY');
    if (resume) return perform('resume', { resume, attempt });
    const offer = await perform('quote', { resume, attempt });
    need(offer.amount === 299 && offer.currency === 'usd' && !offer.resume && offer.attempt === attempt, 'REQUOTE');
    return perform('buy', offer, notify);
  });
}

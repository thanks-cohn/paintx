export function createMailer({ from, mailKey, mode }, transport = fetch) {
  return async function send(to, code, id) {
    const subject = (mode === 'sandbox' ? '[Sandbox] ' : '') + 'Your PaintX Unlimited license';
    const r = await transport('https://api.resend.com/emails', {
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
    if (!r.ok || typeof (await r.json()).id !== 'string') throw Error('MAIL_UNAVAILABLE');
  };
}

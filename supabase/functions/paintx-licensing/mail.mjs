export function createMailer({ from, mailKey, mode, approvedRecipient }, transport = fetch) {
  return async function send(to, code, id) {
    if (mode === 'sandbox' && (!approvedRecipient || to.toLowerCase() !== approvedRecipient.toLowerCase())) throw Error('UNAPPROVED_RECIPIENT');
    const subject = mode === 'sandbox' ? '[Sandbox] Your PaintX Unlimited license' : 'Your DearPaint+ license';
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
          '\n\nOpen DearPaint and choose Restore purchase. Keep this code private.',
      }),
    });
    if (!r.ok || typeof (await r.json()).id !== 'string') throw Error('MAIL_UNAVAILABLE');
  };
}

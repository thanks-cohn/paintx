import { license, openCheckout } from './client.mjs';
import { hasVerifiedLease, loadVerifiedLease } from './access.mjs';
import { licensingProfile } from './release-profile.mjs';

export function mountLicensing() {
	const dialog = document.createElement('dialog');
	dialog.innerHTML = `
		<h2>PaintX Unlimited</h2>
		<p>US $5.99 one-time purchase</p>
		<p role="status"></p>
		<button type="button" data-action="buy">Unlock</button>
		<button type="button" data-action="status">Check license</button>
		<label>Recovery code <input type="password" autocomplete="off" spellcheck="false"></label>
		<button type="button" data-action="redeem">Restore</button>
		<button type="button" data-action="key">Show recovery code</button>
		<button type="button" data-action="id">Show installation ID</button>
		<form method="dialog"><button>Close</button></form>`;
	const open = document.createElement('button');
	open.type = 'button';
	open.textContent = hasVerifiedLease() ? 'Manage PaintX Unlimited' : 'Unlock or restore PaintX Unlimited';
	const status = dialog.querySelector('[role="status"]');
	const input = dialog.querySelector('input');
	const buy = dialog.querySelector('[data-action="buy"]');
	const showKey = dialog.querySelector('[data-action="key"]');
	const updates = new BroadcastChannel('paintx-license-revision');
	let pending = false;
	let revision = 0;

	function render(state) {
		if (state) pending = !!state.pending;
		const paid = hasVerifiedLease();
		buy.hidden = paid;
		showKey.hidden = !paid;
		buy.textContent = pending ? 'Resume checkout' : 'Unlock';
		open.textContent = paid ? 'Manage PaintX Unlimited' : 'Unlock or restore PaintX Unlimited';
	}

	async function refresh() {
		if (dialog.dataset.busy || document.hidden || !licensingProfile) return;
		const current = ++revision;
		const state = await license('tick').catch(() => null);
		if (current !== revision) return;
		await loadVerifiedLease();
		if (current === revision) render(state);
	}
	render();
	window.addEventListener('pagehide', () => {
		input.value = '';
		status.textContent = '';
	});
	open.addEventListener('click', () => {
		status.textContent = hasVerifiedLease() ? 'Unlimited is active.' : 'Free edition';
		dialog.showModal();
	});
	dialog.addEventListener('close', () => {
		status.textContent = '';
		input.value = '';
	});
	dialog.addEventListener('click', async event => {
		const action = event.target.dataset.action;
		if (!action || dialog.dataset.busy) return;
		dialog.dataset.busy = 'true';
		revision++;
		const code = input.value.trim();
		input.value = '';
		status.textContent = 'Checking license…';
		try {
			if (action === 'buy') {
				render(await openCheckout(pending));
				status.textContent = 'Checkout opened. Return here and check your license after payment.';
			} else {
				const result = await license(action, code);
				if (typeof result === 'object') render(result);
				if (typeof result === 'string') status.textContent = result;
				else if (result.verified) {
					await loadVerifiedLease();
					status.textContent = 'Unlimited is active. Reopen the editor to refresh the available tools.';
				} else status.textContent = result.error || (result.pending ? 'Checkout is still pending.' : 'Free edition');
			}
		} catch (error) {
			await loadVerifiedLease();
			status.textContent = ({
				CLOSED: 'Purchases and online activation are unavailable in this build.',
				BUSY: 'Checkout is already opening in another tab.',
				REVIEW: 'Check your existing purchase before starting another.',
				REVOKED: 'This payment is no longer eligible.',
				REQUOTE: 'The price could not be confirmed. Try again later.',
				PENDING: 'Check the pending payment before trying again.',
				SLOTS: 'This license has reached its installation limit.',
				DENIED: 'This installation or recovery code was denied.',
				NO_KEY: 'No verified recovery code is available on this installation.',
				INVALID: 'Check the recovery code and try again.',
			})[error.message] ?? 'License service unavailable. Try again later.';
		} finally {
			delete dialog.dataset.busy;
			render();
			if (action !== 'key' && action !== 'id') updates.postMessage('refresh');
			if (!dialog.open) status.textContent = '';
		}
	});
	document.querySelector('.px-actions').prepend(open);
	document.body.append(dialog);
	if (licensingProfile) {
		updates.onmessage = refresh;
		window.addEventListener('focus', refresh);
		document.addEventListener('visibilitychange', refresh);
		void refresh();
		setInterval(refresh, 15_000);
	}
}

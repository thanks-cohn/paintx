import { license, openCheckout } from './client.mjs';
import { hasVerifiedLease, loadVerifiedLease } from './access.mjs';
import { licensingProfile } from './release-profile.mjs';

function message(error) {
	return ({
				CLOSED: 'Checkout is closed. You can still check an existing license.',
				BUSY: 'Checkout is already opening in another tab.',
				REVIEW: 'Check your existing purchase before starting another.',
				REVOKED: 'This payment is no longer eligible.',
				REQUOTE: 'The price could not be confirmed. Try again later.',
				PENDING: 'Check the pending payment before trying again.',
				SLOTS: 'This license has reached its installation limit.',
				DENIED: licensingProfile?.mode === 'live' ? 'Access denied. Check your purchase or try again later.' : 'This installation or recovery code is not approved for this sandbox.',
				NO_KEY: 'No verified recovery code is available on this installation.',
				INVALID: 'Check the recovery code and try again.',
			})[error.message] ?? 'License service unavailable. Try again later.';
}

export function mountLicensing() {
	const actions = document.querySelector('.px-actions');
	const buy = document.createElement('button');
	buy.id = 'dp-buy';
	buy.title = 'DearPaint+ · USD $2.99 one-time purchase';
	const manage = document.createElement('button');
	manage.id = 'dp-license';
	manage.setAttribute('aria-haspopup', 'dialog');
	const notice = document.createElement('div');
	notice.className = 'dp-notice';
	notice.setAttribute('role', 'status');
	const dialog = document.createElement('dialog');
	dialog.className = 'dp-dialog';
	dialog.setAttribute('aria-labelledby', 'dp-license-title');
	dialog.innerHTML = `
		<h2 id="dp-license-title"></h2>
		<p role="status"></p>
		<section><label>Recovery code<input type="password" autocomplete="off" spellcheck="false"></label>
		<button data-action="redeem">Restore</button></section>
		<button data-action="status">Check license</button>
		<button data-action="key">Show recovery code</button>
		<details><summary>Advanced support</summary><button data-action="id">Show installation ID</button></details>
		<output hidden></output><button data-action="copy" hidden>Copy</button>
		<form method="dialog"><button>Close</button></form>`;
	actions.prepend(buy, manage);
	document.body.append(dialog, notice);
	const input = dialog.querySelector('input');
	const output = dialog.querySelector('output');
	const copy = dialog.querySelector('[data-action=copy]');
	const status = dialog.querySelector('p');
	const updates = new BroadcastChannel('paintx-license-revision');
	const initiallyPaid = hasVerifiedLease();
	let pending = false;
	let busy = false;
	let revision = 0;
	let dialogSession = 0;
	let timer;

	function announce(text) {
		status.textContent = text;
		clearTimeout(timer);
		notice.textContent = dialog.open ? '' : text;
		timer = setTimeout(() => { notice.textContent = ''; }, 9000);
	}
	function clearSensitive() {
		input.value = '';
		output.textContent = '';
		output.hidden = copy.hidden = true;
	}
	function render(state) {
		if (state && !state.unavailable) pending = !!state.pending;
		const paid = hasVerifiedLease();
		buy.hidden = paid;
		buy.textContent = pending ? 'Resume checkout' : 'DearPaint+ $2.99';
		manage.textContent = paid ? 'Manage license' : 'Restore purchase';
		dialog.querySelector('h2').textContent = paid ? 'DearPaint+' : 'Restore purchase';
		dialog.querySelector('section').hidden = paid;
		dialog.querySelector('[data-action=key]').hidden = !paid;
		if (paid && !initiallyPaid && !buy.dataset.announced) {
			buy.dataset.announced = 'true';
			announce('DearPaint+ activated. Open a new editor tab to use premium tools. Your current work stays open.');
		}
	}
	async function refresh() {
		if (busy || document.hidden || !licensingProfile) return;
		const current = ++revision;
		const state = await license('tick').catch(() => null);
		if (current !== revision) return;
		await loadVerifiedLease();
		if (current !== revision) return;
		render(state);
		if (state?.error) announce(state.error);
	}
	async function perform(action) {
		if (busy) return;
		const session = dialogSession;
		const code = input.value.trim();
		clearSensitive();
		busy = true;
		revision++;
		buy.disabled = manage.disabled = true;
		for (const button of dialog.querySelectorAll('[data-action]')) button.disabled = true;
		announce(action === 'buy' ? 'Opening secure checkout…' : 'Checking license…');
		try {
			const result = action === 'buy' ? await openCheckout(pending) : await license(action, code);
			if (typeof result === 'string') {
				status.textContent = '';
				if (dialog.open && session === dialogSession) {
					output.textContent = result;
					output.hidden = copy.hidden = false;
				}
				return;
			}
			await loadVerifiedLease();
			announce(result.error || (result.verified ? 'DearPaint+ is active.' :
				result.pending ? 'Payment pending. Return here to check your license or resume checkout.' :
				result.unavailable ? 'License verification unavailable. Try again later.' : 'Free edition'));
			render(result);
		} catch (error) {
			await loadVerifiedLease();
			const needsAdmission = action === 'buy' && licensingProfile?.mode === 'sandbox' && error.message === 'DENIED';
			announce(needsAdmission
				? 'This installation is not approved for the sandbox. To request access, choose Restore purchase → Advanced support → Show installation ID → Copy. Share only the ID privately with the sandbox operator.'
				: message(error));
		} finally {
			busy = false;
			buy.disabled = manage.disabled = false;
			for (const button of dialog.querySelectorAll('[data-action]')) button.disabled = false;
			render();
			if (action !== 'key' && action !== 'id') updates.postMessage('refresh');
		}
	}
	buy.onclick = () => perform('buy');
	manage.onclick = () => {
		notice.textContent = '';
		status.textContent = hasVerifiedLease() ? 'DearPaint+ is active.' :
			pending ? 'Payment pending. Check your license before starting again.' : 'Enter the code from your purchase email.';
		dialog.showModal();
	};
	dialog.onclick = event => {
		const action = event.target.dataset.action;
		if (action === 'copy') {
			navigator.clipboard.writeText(output.textContent).then(() => {
				status.textContent = 'Copied.';
			}).catch(() => { status.textContent = 'Select the displayed text to copy it.'; });
		} else if (action) void perform(action);
	};
	dialog.onclose = () => {
		dialogSession++;
		clearSensitive();
		dialog.querySelector('details').open = false;
		status.textContent = '';
	};
	window.addEventListener('pagehide', clearSensitive);
	render();
	updates.onmessage = refresh;
	window.addEventListener('focus', refresh);
	document.addEventListener('visibilitychange', refresh);
	void refresh();
	setInterval(refresh, 15000);
}

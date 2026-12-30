import { license, localState, openCheckout } from './client.mjs';
import { hasVerifiedLease, loadVerifiedLease } from './access.mjs';
import { licensingProfile } from './release-profile.mjs';

function message(error) {
	return ({
				STALE: 'Checkout changed in another tab. Check the current status and try again.',
				UNCERTAIN: 'Checking payment status… Try Check license again before continuing.',
				CORRECT: 'Could not restore. Check the code and your connection, then try again.',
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
	const cancel = document.createElement('button');
	cancel.id = 'dp-cancel';
	cancel.textContent = 'Cancel checkout';
	cancel.setAttribute('aria-haspopup','dialog');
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
		<div class="normal"><section><label>Recovery code<input type="password" autocomplete="off" spellcheck="false"></label>
		<button data-action="redeem">Restore</button></section>
		<button data-action="status">Check license</button>
		<button data-action="key">Show recovery code</button>
		<details><summary>Advanced support</summary><button data-action="id">Show installation ID</button></details>
		<output hidden></output><button data-action="copy" hidden>Copy</button>
		</div><div class="choices" hidden><button data-action="keep">Keep checkout</button>
		<button data-action="cancel">Cancel checkout</button></div>
		<form method="dialog"><button>Close</button></form>`;
	actions.prepend(buy, manage);
	const normal = dialog.querySelector('.normal');
	const choices = dialog.querySelector('.choices');
	const keep = choices.querySelector('[data-action=keep]');
	const confirmButton = choices.querySelector('[data-action=cancel]');
	document.body.append(dialog, notice);
	const input = dialog.querySelector('input');
	const output = dialog.querySelector('output');
	const copy = dialog.querySelector('[data-action=copy]');
	const status = dialog.querySelector('p');
	const updates = new BroadcastChannel('paintx-license-revision');
	const initiallyPaid = hasVerifiedLease();
	let view = {};
	let confirming = null;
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
	function render() {
		const paid = hasVerifiedLease();
		buy.hidden = paid;
		if (paid || !view.pending) cancel.remove();
		else if (!cancel.isConnected) buy.after(cancel);
		buy.textContent = view.pending ? 'Resume checkout' : 'DearPaint+ $2.99';
		manage.textContent = paid ? 'Manage license' : 'Restore purchase';
		dialog.querySelector('h2').textContent = confirming ? 'Cancel this checkout?' : paid ? 'DearPaint+' : 'Restore purchase';
		normal.hidden = !!confirming;
		choices.hidden = !confirming;
		dialog.querySelector('section').hidden = paid;
		dialog.querySelector('[data-action=key]').hidden = !paid;
		for (const button of [buy,cancel,manage,...dialog.querySelectorAll('[data-action]')])
			button.disabled = busy || !view.attempt;
		input.disabled = busy;
		if (paid && !initiallyPaid && !buy.dataset.announced) {
			buy.dataset.announced = 'true';
			announce('DearPaint+ activated. Open a new editor tab to use premium tools. Your current work stays open.');
		}
	}
	async function sync() {
		const stamp = ++revision;
		const state = await localState();
		await loadVerifiedLease();
		if (stamp !== revision) return;
		if (!busy && dialog.open && view.attempt !== state.attempt) {
			confirming = null;
			clearSensitive();
			announce(message(Error('STALE')));
		}
		view = state;
		render();
	}
	let refreshing = false;
	async function refresh() {
		if (busy || document.hidden || !licensingProfile || refreshing) return;
		refreshing = true;
		try {
			await sync();
			if (busy) return;
			const before = view.attempt;
			const result = await license('tick');
			if (busy) return;
			await sync();
			if (before !== view.attempt) updates.postMessage('refresh');
			if (result.error && !busy) announce(result.error);
		} catch {
			if (!busy && view.pending) announce(message(Error('UNCERTAIN')));
		} finally {
			refreshing = false;
		}
	}
	function ask(code) {
		confirming = {attempt:view.attempt, code};
		confirmButton.textContent = code ? 'Cancel checkout and restore' : 'Cancel checkout';
		render();
		if (!dialog.open) dialog.showModal();
		announce('The current payment link will stop working if the checkout is unpaid.' +
			(code ? ' The recovery code you entered may still be rejected.' : ''));
		keep.focus();
	}
	async function perform(action) {
		if (busy) return;
		const session = dialogSession;
		const current = () => dialog.open && session === dialogSession;
		const target = confirming || {attempt:view.attempt,code:input.value.trim()};
		clearSensitive();
		busy = true;
		revision++;
		render();
		announce(action === 'buy' ? 'Opening secure checkout…' :
			action === 'cancel' ? 'Checking payment status…' : 'Checking license…');
		let prompt = false;
		let text;
		try {
			const result = action === 'buy' ? await openCheckout(view.pending,license,view.attempt,() => {
				view.pending = true;
				render();
				updates.postMessage('refresh');
			}) : await license(action, {...target,current});
			if (typeof result === 'string') {
				if (current()) {
					status.textContent = '';
					output.textContent = result;
					output.hidden = copy.hidden = false;
				}
				return;
			}
			prompt = result.confirm;
			text = result.error || (result.verified ?
					(result.cleared ? 'Checkout cancelled. ' : '') + 'DearPaint+ is active. Open a new editor tab to use premium tools.' :
				result.cleared ? 'Checkout cancelled.' :
				result.expired ? 'Checkout expired. You can start a new purchase.' :
				result.uncertain ? message(Error('UNCERTAIN')) :
				result.pending ? 'Payment pending. You can resume or cancel checkout.' :
				result.unavailable ? 'License verification unavailable. Try again later.' : 'Free edition');
		} catch (error) {
			const needsAdmission = action === 'buy' && !view.pending && licensingProfile?.mode === 'sandbox' && error.message === 'DENIED';
			text = (error.cleared ? 'Checkout cancelled. ' : '') + (needsAdmission
				? 'This installation is not approved for the sandbox. To request access, choose Restore purchase → Advanced support → Show installation ID → Copy. Share only the ID privately with the sandbox operator.'
				: message(error));
		} finally {
			confirming = null;
			await sync().catch(() => { text = message(Error('UNCERTAIN')); });
			busy = false;
			render();
			if (session === dialogSession) {
				if (prompt && current() && view.attempt === target.attempt && view.pending) ask(target.code);
				else if (prompt) announce(message(Error('STALE')));
				else if (text) announce(text);
				if (action === 'cancel' && current() && !hasVerifiedLease()) input.focus();
			}
			if (action !== 'key' && action !== 'id') updates.postMessage('refresh');
		}
	}
	cancel.onclick = () => ask('');
	buy.onclick = () => perform('buy');
	manage.onclick = () => {
		notice.textContent = '';
		status.textContent = hasVerifiedLease() ? 'DearPaint+ is active.' :
			view.pending ? 'Enter your recovery code. You can choose whether to keep the pending checkout.' : 'Enter the code from your purchase email.';
		dialog.showModal();
	};
	dialog.onclick = event => {
		const action = event.target.dataset.action;
		if (action === 'keep') {
			dialog.close();
		} else if (action === 'copy') {
			navigator.clipboard.writeText(output.textContent).then(() => {
				status.textContent = 'Copied.';
			}).catch(() => { status.textContent = 'Select the displayed text to copy it.'; });
		} else if (action) void perform(action);
	};
	function dismiss() {
		confirming = null;
		dialogSession++;
		clearSensitive();
		dialog.querySelector('details').open = false;
		status.textContent = '';
		render();
	}
	dialog.onclose = dismiss;
	window.addEventListener('pagehide', dismiss);
	render();
	updates.onmessage = () => { if (!busy) void sync().catch(() => {}); };
	window.addEventListener('focus', refresh);
	document.addEventListener('visibilitychange', refresh);
	void refresh();
	setInterval(refresh, 15000);
}

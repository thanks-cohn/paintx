import { license } from './client.mjs';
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
		<label>Recovery code <input autocomplete="off" spellcheck="false"></label>
		<button type="button" data-action="redeem">Restore</button>
		<button type="button" data-action="key">Show recovery code</button>
		<button type="button" data-action="id">Show installation ID</button>
		<form method="dialog"><button>Close</button></form>`;
	const open = document.createElement('button');
	open.type = 'button';
	open.textContent = hasVerifiedLease() ? 'Manage PaintX Unlimited' : 'Unlock or restore PaintX Unlimited';
	const status = dialog.querySelector('[role="status"]');
	const input = dialog.querySelector('input');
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
		try {
			if (action === 'buy') {
				const offer = await license('quote');
				await license('buy', offer);
				status.textContent = 'Checkout opened. Return here and check your license after payment.';
			} else {
				const result = await license(action, input.value.trim());
				input.value = '';
				if (typeof result === 'string') status.textContent = result;
				else if (result.verified) {
					await loadVerifiedLease();
					status.textContent = 'Unlimited is active. Reopen the editor to refresh the available tools.';
				} else status.textContent = result.pending ? 'Checkout is still pending.' : 'Free edition';
			}
		} catch (error) {
			await loadVerifiedLease();
			status.textContent = ({
				CLOSED: 'Purchases and online activation are unavailable in this build.',
				SLOTS: 'This license has reached its installation limit.',
				DENIED: 'This installation or recovery code was denied.',
				NO_KEY: 'No verified recovery code is available on this installation.',
				INVALID: 'Check the recovery code and try again.',
			})[error.message] ?? 'License service unavailable. Try again later.';
		} finally {
			delete dialog.dataset.busy;
		}
	});
	document.querySelector('.px-actions').prepend(open);
	document.body.append(dialog);
	if (licensingProfile) {
		const refresh = async () => {
			await license('tick').catch(() => {});
			await loadVerifiedLease();
			open.textContent = hasVerifiedLease() ? 'Manage PaintX Unlimited' : 'Unlock or restore PaintX Unlimited';
		};
		void refresh();
		setInterval(refresh, 60_000);
	}
}

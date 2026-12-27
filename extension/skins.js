const skinKey = 'dearpaint.skin';
function selectSkin(value) {
	const skin = value === 'floppy' ? 'floppy' : 'screen';
	if (document.body.dataset.skin === skin) return;
	document.body.dataset.skin = skin;
	try { localStorage.setItem(skinKey, skin); } catch { /* Storage may be disabled. */ }
	document.dispatchEvent(new Event('dearpaint-skin'));
}
let stored;
try { stored = localStorage.getItem(skinKey); } catch { /* Use Screen Glow. */ }
selectSkin(stored);
{
	const observer = new MutationObserver(() => {
		const actions = document.querySelector('.px-actions');
		if (!actions) return;
		observer.disconnect();
		const button = document.createElement('button');
		button.id = 'dp-skins';
		button.innerHTML = '<svg class="skinHex" aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><path d="M12 12L12 1L21.5 6.5Z" fill="#df9580"/><path d="M12 12L21.5 6.5L21.5 17.5Z" fill="#f0c451"/><path d="M12 12L21.5 17.5L12 23Z" fill="#a8c8a4"/><path d="M12 12L12 23L2.5 17.5Z" fill="#a9c6dd"/><path d="M12 12L2.5 17.5L2.5 6.5Z" fill="#c9b7ed"/><path d="M12 12L2.5 6.5L12 1Z" fill="#f5bfd6"/><path d="M12 1L21.5 6.5V17.5L12 23L2.5 17.5V6.5Z" fill="none" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/></svg> Skins';
		button.setAttribute('aria-haspopup', 'dialog');
		const dialog = document.createElement('dialog');
		dialog.className = 'dp-dialog';
		dialog.innerHTML = `<h2 id="dp-title">Skins</h2>
			<button data-choice="screen">Screen Glow</button>
			<button data-choice="floppy">Floppy Days</button>
			<form method="dialog"><button>Close</button></form>`;
		dialog.setAttribute('aria-labelledby', 'dp-title');
		button.onclick = () => {
			for (const item of dialog.querySelectorAll('[data-choice]')) {
				item.setAttribute('aria-pressed', item.dataset.choice === document.body.dataset.skin);
			}
			dialog.showModal();
		};
		dialog.onclick = event => {
			if (!event.target.dataset.choice) return;
			selectSkin(event.target.dataset.choice);
			dialog.close();
		};
		actions.prepend(button);
		document.body.append(dialog);
		document.querySelector('.logo').insertAdjacentHTML('afterbegin', '<span class="menuEmblem" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16"><path fill="currentColor" d="M1 1h12l2 2v12H1z"/><path fill="var(--emblem-paper,#fffefa)" d="M4 2h7v5H4zM4 10h8v4H4z"/><path fill="currentColor" d="M9 3h1v3H9z"/></svg></span>');
	});
	observer.observe(document.body, {childList:true});
}

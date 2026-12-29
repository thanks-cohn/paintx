// Local editor notices. Preserve the selectors used by skins and accessibility tests.
function show(type, content, seconds = 5) {
	let region = document.querySelector('.alertify-notifier');
	if (!region) {
		region = document.createElement('div');
		region.className = 'alertify-notifier ajs-bottom ajs-right';
		document.body.append(region);
	}
	const item = document.createElement('div');
	item.className = 'ajs-message';
	if (type !== 'message') item.classList.add('ajs-' + type);
	item.setAttribute('role', type === 'error' ? 'alert' : 'status');
	let timer;
	const notice = {
		setContent(value) {
			if (value instanceof Node) {
				item.replaceChildren(value);
				return;
			}
			// Existing callers escape user-provided text. Never parse it as HTML.
			const entities = {amp:'&', lt:'<', gt:'>', quot:'"', '#039':"'"};
			const text = String(value).replace(/&(amp|lt|gt|quot|#039);/g, (_, name) => entities[name]);
			const label = text.match(/^<span class="trn">([^<]+)<\/span>/);
			if (label) {
				const span = document.createElement('span');
				span.className = 'trn';
				span.textContent = label[1];
				item.replaceChildren(span, text.slice(label[0].length));
			}
			else item.textContent = text;
		},
		dismiss() {
			if (!item.classList.contains('ajs-visible') || notice.ondismiss?.() === false) return;
			clearTimeout(timer);
			item.classList.remove('ajs-visible');
			const fallback = setTimeout(() => item.remove(), 1000);
			item.addEventListener('transitionend', event => {
				if (event.target !== item) return;
				clearTimeout(fallback);
				item.remove();
			});
		},
	};
	notice.setContent(content);
	region.append(item);
	// Commit the off-screen position before starting the entrance transition.
	item.getBoundingClientRect();
	item.classList.add('ajs-visible');
	item.addEventListener('click', notice.dismiss);
	if (seconds > 0) timer = setTimeout(notice.dismiss, seconds * 1000);
	return notice;
}

export default {
	message: (value, delay) => show('message', value, delay),
	success: (value, delay) => show('success', value, delay),
	warning: (value, delay) => show('warning', value, delay),
	error: (value, delay) => show('error', value, delay),
};

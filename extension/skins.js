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

const mascot = document.createElement('canvas');
mascot.id = 'dp-mascot';
mascot.setAttribute('aria-hidden', 'true');
mascot.hidden = true;
document.body.append(mascot);
let generation = 0;
const inventory = fetch('mascots/manifest.json').then(response => response.json()).catch(() => []);
function positionMascot() {
	const tools = document.querySelector('#tools_container');
	const bounds = tools.getBoundingClientRect();
	mascot.hidden = !mascot.dataset.ready || innerWidth <= 700 || bounds.bottom + mascot.height + 12 > innerHeight;
}
const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function dither(context, width, height) {
	const pixels = context.getImageData(0,0,width,height);
	const data = pixels.data;
	for (let y=0; y<height; y++) {
		for (let x=0; x<width; x++) {
			const i = (y*width+x)*4;
			const light = data[i]*0.299 + data[i+1]*0.587 + data[i+2]*0.114;
			const threshold = (bayer[(y%4)*4+x%4]+0.5)*16;
			data[i] = data[i+1] = data[i+2] = light > threshold ? 255 : 0;
		}
	}
	context.putImageData(pixels,0,0);
}
async function drawMascot() {
	const current = ++generation;
	const skin = document.body.dataset.skin;
	delete mascot.dataset.ready;
	mascot.hidden = true;
	const files = await inventory;
	for (const prefix of [skin,'generic']) {
		const pool = files.filter(name => name.toLowerCase().startsWith(prefix+'-'));
		while (pool.length && current === generation) {
			const image = new Image();
			image.src = 'mascots/'+pool.splice(Math.floor(Math.random()*pool.length),1)[0];
			try { await image.decode(); } catch { continue; }
			if (current !== generation) return;
			const scale = Math.min(60/image.naturalWidth,82/image.naturalHeight);
			mascot.width = Math.max(1,Math.round(image.naturalWidth*scale));
			mascot.height = Math.max(1,Math.round(image.naturalHeight*scale));
			const context = mascot.getContext('2d');
			context.drawImage(image,0,0,mascot.width,mascot.height);
			if (skin === 'floppy') dither(context,mascot.width,mascot.height);
			mascot.dataset.ready = skin;
			positionMascot();
			return;
		}
	}
}
document.addEventListener('dearpaint-skin',drawMascot);
new ResizeObserver(positionMascot).observe(document.querySelector('#tools_container'));
window.addEventListener('resize',positionMascot);
void drawMascot();

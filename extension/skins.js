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
	mascot.hidden = !mascot.dataset.ready || innerWidth <= 700 || bounds.bottom + (parseFloat(mascot.style.height) || 0) + 18 > innerHeight;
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
// Crop transparent margins on a bounded, high-quality intermediate surface.
function prepareMascot(image) {
	const surface = document.createElement('canvas');
	const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
	surface.width = Math.max(1, Math.round(image.naturalWidth * scale));
	surface.height = Math.max(1, Math.round(image.naturalHeight * scale));
	const ctx = surface.getContext('2d', {willReadFrequently:true});
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = 'high';
	ctx.drawImage(image, 0, 0, surface.width, surface.height);
	const {data} = ctx.getImageData(0, 0, surface.width, surface.height);
	let left = surface.width, top = surface.height, right = -1, bottom = -1;
	for (let y = 0; y < surface.height; y++) {
		for (let x = 0; x < surface.width; x++) {
			if (data[(y * surface.width + x) * 4 + 3] === 0) continue;
			left = Math.min(left, x); right = Math.max(right, x);
			top = Math.min(top, y); bottom = Math.max(bottom, y);
		}
	}
	if (right < left) return null;
	return {surface, left, top, width:right-left+1, height:bottom-top+1};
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
			let art;
			try { art = prepareMascot(image); } catch { continue; }
			if (!art) continue;
			const scale = Math.min(60/art.width,82/art.height);
			const width = Math.max(1,Math.round(art.width*scale));
			const height = Math.max(1,Math.round(art.height*scale));
			// CSS size stays within the existing tool rail; retain extra pixels for
			// Windows display scaling and high-density screens in Screen Glow.
			const density = skin === 'floppy' ? 1 : Math.max(2, Math.min(4, Math.ceil(window.devicePixelRatio || 1)));
			mascot.style.width = width+'px';
			mascot.style.height = height+'px';
			mascot.width = width*density;
			mascot.height = height*density;
			const context = mascot.getContext('2d');
			context.imageSmoothingEnabled = true;
			context.imageSmoothingQuality = 'high';
			context.drawImage(art.surface,art.left,art.top,art.width,art.height,0,0,mascot.width,mascot.height);
			if (skin === 'floppy') dither(context,mascot.width,mascot.height);
			mascot.dataset.ready = skin;
			positionMascot();
			return;
		}
	}
}
document.addEventListener('dearpaint-skin',drawMascot);
function watchTools() {
	new ResizeObserver(positionMascot).observe(document.querySelector('#tools_container'));
	window.addEventListener('resize',positionMascot);
	void drawMascot();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchTools);
else watchTools();

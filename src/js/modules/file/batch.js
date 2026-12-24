import app from '../../app.js';
import {defaults,validate,geometry,filename} from '../../unlimited/recipe.mjs';
import {canUse} from '../../unlimited/features.mjs';

const accept = 'image/png,image/jpeg,image/webp';
const storageKey = 'paintx.recipes.v1';

async function decode(file) {
	if (!file || file.size > 32*1024*1024) throw Error('Select a PNG, JPEG or WebP up to 32 MiB.');
	const bytes = new Uint8Array(await file.slice(0,12).arrayBuffer());
	const tag = String.fromCharCode(...bytes);
	if (!(tag.startsWith('\x89PNG\r\n\x1a\n') || tag.startsWith('\xff\xd8\xff')
		|| tag.startsWith('RIFF') && tag.slice(8) === 'WEBP')) throw Error('Unsupported image signature.');
	const image = await createImageBitmap(file);
	if (image.width*image.height > 16777216 || Math.max(image.width,image.height) > 16384) {
		image.close();
		throw Error('Input exceeds 16 MP or 16384 pixels per side.');
	}
	return image;
}

async function convert(file, recipe, logo) {
	const image = await decode(file);
	const canvas = document.createElement('canvas');
	try {
		const {width,height,dw,dh} = geometry(image.width,image.height,recipe);
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext('2d');
		if (recipe.format === 'JPG') {
			ctx.fillStyle = 'white';
			ctx.fillRect(0,0,width,height);
		}
		ctx.imageSmoothingQuality = 'high';
		ctx.filter = 'brightness('+recipe.brightness+'%) contrast('+recipe.contrast+'%)';
		ctx.drawImage(image,(width-dw)/2,(height-dh)/2,dw,dh);
		ctx.filter = 'none';
		ctx.globalAlpha = 0.8;
		if (logo) {
			const scale = Math.min(width/4/logo.width,height/4/logo.height);
			ctx.drawImage(logo,width*.04,height*.04,logo.width*scale,logo.height*scale);
		}
		if (recipe.text) {
			ctx.fillStyle = 'white';
			ctx.shadowColor = 'black';
			ctx.shadowBlur = 3;
			ctx.textAlign = 'right';
			ctx.font = Math.max(1,Math.round(Math.min(width,height)/18))+'px LiberationSans';
			ctx.fillText(recipe.text,width*.96,height*.94,width*.92);
		}
		return await app.FileSave.encode(canvas,recipe.format,recipe.quality/100);
	} finally {
		image.close();
		canvas.width = 0;
	}
}

export default class Batch {
	open() {
		if (!canUse('file/batch.open')) return;
		const dialog = document.createElement('dialog');
		dialog.className = 'px-batch';
		dialog.innerHTML = `
			<h2>Batch Studio</h2>
			<p>Process up to 100 local images. Originals stay untouched. Download each result separately.</p>
			<fieldset>
			<label>Source images<input type="file" multiple id="sources" accept="${accept}"></label>
			<label>Preset name<input id="name" maxlength="48"></label>
			<label>Resize<select id="mode"><option>Fit</option><option>Fill</option><option>Exact</option></select></label>
			<label>Width (px)<input type="number" id="width"></label>
			<label>Height (px)<input type="number" id="height"></label>
			<p>Fit preserves proportions. Fill crops centrally. Exact stretches.</p>
			<label>Format<select id="format"><option>PNG</option><option>JPG</option><option>WEBP</option></select></label>
			<label>Quality 1–100 (lossy)<input type="number" id="quality"></label>
			<label>Brightness 0–200%<input type="number" id="brightness"></label>
			<label>Contrast 0–200%<input type="number" id="contrast"></label>
			<label>Text watermark<input id="text" maxlength="100"></label>
			<label>Use logo<input type="checkbox" id="watermark"></label>
			<label>Logo (reselect for presets)<input type="file" id="logo" accept="${accept}"></label>
			<label>Saved recipes<select id="saved"><option value="">Choose…</option></select></label>
			<button id="store">Save preset</button><button id="exportRecipe">Export recipe</button>
			<label>Import recipe<input id="importRecipe" type="file" accept=".json"></label>
			<button id="run">Process images</button></fieldset>
			<button id="stop" disabled>Cancel</button><button id="done">Close</button>
			<p role="status"></p><ol></ol>`;
		const find = id => dialog.querySelector('#'+id);
		const status = dialog.querySelector('p[role]');
		const results = dialog.querySelector('ol');
		const fields = dialog.querySelector('fieldset');
		const urls = [];
		let canceled = false;
		function clear() {
			results.replaceChildren();
			for (const url of urls.splice(0)) URL.revokeObjectURL(url);
		}
		function read() {
			const value = {...defaults};
			for (const key of Object.keys(value)) {
				if (key === 'version') continue;
				const el = find(key);
				value[key] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? el.valueAsNumber : el.value;
			}
			return validate(value);
		}
		function apply(value) {
			for (const [key,v] of Object.entries(validate(value))) {
				if (key !== 'version') find(key)[typeof v === 'boolean' ? 'checked' : 'value'] = v;
			}
			find('logo').value = '';
		}
		function handle(id,event,fn) {
			find(id).addEventListener(event,async () => {
				try { await fn(); }
				catch (error) { status.textContent = error.message; }
			});
		}
		const presets = new Map();
		const add = recipe => {
			presets.set(recipe.name,recipe);
			find('saved').add(new Option(recipe.name,recipe.name));
		};
		try {
			for (const preset of JSON.parse(localStorage.getItem(storageKey) || '[]')) add(validate(preset));
		} catch { status.textContent = 'Could not read local presets.'; }
		apply(defaults);
		handle('saved','change',() => apply(presets.get(find('saved').value) || defaults));
		handle('store','click',() => {
			const recipe = read();
			if (presets.has(recipe.name) || presets.size >= 50) throw Error('Use a unique name. Limit 50 presets.');
			localStorage.setItem(storageKey,JSON.stringify([...presets.values(),recipe]));
			add(recipe);
			find('saved').value = recipe.name;
			status.textContent = 'Saved locally.';
		});
		handle('exportRecipe','click',() => {
			const a = document.createElement('a');
			a.download = 'paintx-recipe.json';
			a.href = URL.createObjectURL(new Blob([JSON.stringify(read())],{type:'application/json'}));
			a.click();
			setTimeout(() => URL.revokeObjectURL(a.href),30000);
		});
		handle('importRecipe','change',async () => {
			const file = find('importRecipe').files[0];
			if (!file || file.size > 4096) throw Error('Choose a recipe up to 4 KiB.');
			apply(JSON.parse(await file.text()));
			status.textContent = 'Recipe loaded.';
		});
		handle('run','click',async () => {
			const recipe = read();
			const files = [...find('sources').files].sort((a,b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
			if (!files.length || files.length > 100) throw Error('Choose 1–100 images.');
			let logo, bytes = 0, count = 0, failed = 0;
			fields.disabled = true;
			find('stop').disabled = false;
			canceled = false;
			clear();
			try {
				if (recipe.watermark) logo = await decode(find('logo').files[0]);
				for (const [index,file] of files.entries()) {
					if (canceled) break;
					status.textContent = 'Processing '+(index+1)+' / '+files.length;
					const row = document.createElement('li');
					try {
						const blob = await convert(file,recipe,logo);
						if (canceled) break;
						if (bytes + blob.size > 128*1024*1024) throw Error('128 MiB result limit. Split this batch.');
						bytes += blob.size;
						const link = document.createElement('a');
						link.href = URL.createObjectURL(blob);
						urls.push(link.href);
						link.download = filename(file.name,index,recipe.format);
						link.textContent = link.download+' · '+blob.size+' bytes';
						if (!count) {
							const preview = new Image();
							preview.alt = 'First output';
							preview.src = link.href;
							row.append(preview);
						}
						row.append(link);
						count++;
					} catch (error) {
						row.textContent = file.name+' — '+error.message;
						failed++;
					}
					results.append(row);
				}
				status.textContent = (canceled ? 'Canceled. ' : '')+count+' ready, '+failed+' failed, '+(files.length-count-failed)+' unprocessed.';
			} finally {
				logo?.close();
				fields.disabled = false;
				find('stop').disabled = true;
			}
		});
		handle('stop','click',() => { canceled = true; });
		handle('done','click',() => dialog.close());
		dialog.onclose = () => { canceled = true; clear(); dialog.remove(); };
		document.body.append(dialog);
		dialog.showModal();
	}
}

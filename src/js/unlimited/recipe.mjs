export const defaults = {version:1, name:'Web', width:1600, height:1200, mode:'Fit', format:'WEBP',
	quality:85, brightness:100, contrast:100, text:'', watermark:false};
export function validate(value) {
	const valid = (n,min,max) => Number.isInteger(n) && n >= min && n <= max;
	if (!value || Object.keys(value).length !== Object.keys(defaults).length ||
		!Object.entries(defaults).every(([k,v]) => Object.hasOwn(value,k) && typeof value[k] === typeof v)
		|| value.version !== 1 || !value.name.trim() || value.name.length > 48 || value.text.length > 100
		|| !valid(value.width,1,8192) || !valid(value.height,1,8192) || value.width * value.height > 16777216
		|| !valid(value.quality,1,100) || !valid(value.brightness,0,200) || !valid(value.contrast,0,200)
		|| !['Fit','Fill','Exact'].includes(value.mode) || !['PNG','JPG','WEBP'].includes(value.format)) {
		throw Error('Invalid recipe. Use version 1, a name and dimensions up to 8192 per side and 16 MP.');
	}
	return Object.freeze({...value});
}
export function geometry(w,h,recipe) {
	const {width,height,mode} = recipe;
	const scale = (mode === 'Fill' ? Math.max : Math.min)(width/w,height/h);
	const dw = mode === 'Exact' ? width : Math.max(1,Math.round(w*scale));
	const dh = mode === 'Exact' ? height : Math.max(1,Math.round(h*scale));
	return {width:mode === 'Fit' ? dw : width, height:mode === 'Fit' ? dh : height, dw, dh};
}
export function filename(name,index,format) {
	const stem = name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,80);
	return String(index+1).padStart(3,'0') + '-' + stem + '-paintx.' + format.toLowerCase();
}

// Reject oversized images before allocating the decoded bitmap. Limit metadata
// scanning to the first MiB. Decoders still validate the complete image.
export function checkHeader(buffer) {
	const data = new DataView(buffer);
	const bytes = new Uint8Array(buffer);
	const tag = String.fromCharCode(...bytes.slice(0,16));
	let w, h;
	if (tag.startsWith('\x89PNG\r\n\x1a\n') && tag.slice(12) === 'IHDR') {
		w = data.getUint32(16);
		h = data.getUint32(20);
	} else if (tag.startsWith('RIFF') && tag.slice(8,12) === 'WEBP') {
		const chunk = tag.slice(12);
		if (chunk === 'VP8X') {
			w = 1 + (data.getUint32(23,true) >>> 8);
			h = 1 + (data.getUint32(26,true) >>> 8);
		} else if (chunk === 'VP8L') {
			const dimensions = data.getUint32(21,true);
			w = 1 + (dimensions & 16383);
			h = 1 + ((dimensions >>> 14) & 16383);
		} else if (chunk === 'VP8 ') {
			w = data.getUint16(26,true) & 16383;
			h = data.getUint16(28,true) & 16383;
		}
	} else if (tag.startsWith('\xff\xd8\xff')) {
		let i = 2;
		while (i < bytes.length && bytes[i] === 255) {
			while (bytes[i] === 255) i++;
			const marker = bytes[i++];
			if ([192,193,194].includes(marker)) {
				h = data.getUint16(i+3);
				w = data.getUint16(i+5);
				break;
			}
			const length = data.getUint16(i);
			if (length < 2 || marker === 218) break;
			i += length;
		}
	}
	if (!w || !h) throw Error('Unsupported or incomplete image header.');
	if (w*h > 16777216 || Math.max(w,h) > 16384) throw Error('Input exceeds 16 MP or 16384 pixels per side.');
}

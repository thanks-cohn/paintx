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

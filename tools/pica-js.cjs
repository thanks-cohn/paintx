// Use the locked Pica tiler and its JS kernels without shipping the optional
// Multimath loader, embedded WASM or dynamically generated worker source.
const resize = require('pica/lib/mm_resize/resize');
const unsharp = require('pica/lib/mm_unsharp_mask/unsharp_mask');
module.exports = class PaintXMath {
	constructor() {
		this.features = {js:true, wasm:false};
		this.unsharp_mask = unsharp;
	}
	async init() { return this; }
	resizeAndUnsharp(options) {
		const pixels = resize(options);
		if (options.unsharpAmount) unsharp(pixels, options.toWidth, options.toHeight,
			options.unsharpAmount, options.unsharpRadius, options.unsharpThreshold);
		return pixels;
	}
};

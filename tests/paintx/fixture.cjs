// The same asymmetric transparent image is used at both extension checkpoints.
module.exports = async function fixture(page, width = 480, height = 320, type = 'image/png') {
	const bytes = await page.evaluate(({width, height, type}) => {
		const canvas = Object.assign(document.createElement('canvas'), {width, height});
		const ctx = canvas.getContext('2d');
		ctx.fillStyle = '#27909c';
		ctx.fillRect(0, 0, width, height);
		ctx.fillStyle = '#df4129';
		ctx.fillRect(0, 0, width/4, height/4);
		ctx.clearRect(width-32, height-32, 32, 32);
		return canvas.toDataURL(type).split(',')[1];
	}, {width, height, type});
	return {name: 'asymmetric.' + type.split('/')[1], mimeType: type, buffer: Buffer.from(bytes, 'base64')};
};

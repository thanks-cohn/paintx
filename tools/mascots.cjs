const fs = require('node:fs');
const path = require('node:path');

module.exports = function packageMascots(out) {
	const source = 'assets/mascots';
	const target = path.join(out, 'mascots');
	fs.mkdirSync(target);
	const names = new Set();
	const manifest = [];
	for (const name of fs.readdirSync(source).sort()) {
		if (!/^(screen|floppy|generic)-\d+(?:-[a-z0-9_-]+)?\.(png|webp|svg)$/i.test(name)) continue;
		const file = path.join(source, name);
		if (!fs.lstatSync(file).isFile() || names.has(name.toLowerCase())) throw Error('Invalid or duplicate mascot');
		names.add(name.toLowerCase());
		if (/\.svg$/i.test(name)) {
			const svg = fs.readFileSync(file,'utf8');
			// Only static vector geometry. No links, styles, entities or executable elements.
			if (!/^\s*<svg\s/.test(svg) || !/^[\s]*$/.test(svg.replace(
				/<\/?(?:svg|g|path|circle|ellipse|rect|line|polygon|polyline)\b(?:\s+(?:xmlns|viewBox|width|height|d|x|y|x1|x2|y1|y2|cx|cy|r|rx|ry|points|fill|stroke|stroke-width|opacity)="(?:http:\/\/www.w3.org\/2000\/svg|[a-zA-Z0-9#., +%-]+)")*\s*\/?>/g,''))) {
				throw Error('Unsupported SVG mascot');
			}
		}
		fs.copyFileSync(file, path.join(target,name));
		manifest.push(name);
	}
	fs.writeFileSync(path.join(target,'manifest.json'),JSON.stringify(manifest));
};

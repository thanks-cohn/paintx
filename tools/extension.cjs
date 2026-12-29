const fs = require('node:fs');
const path = require('node:path');
const webpack = require('webpack');
const config = require('../webpack.config.js');
const root = path.resolve(__dirname, '..');
process.chdir(root);
const live = process.env.DEARPAINT_RELEASE === 'live';
if (process.env.DEARPAINT_RELEASE && !live) throw Error('Unknown release');
if (live && process.env.PAINTX_FAST) throw Error('Production requires optimized build');
const out = path.join(root, live ? 'build/live' : process.env.PAINTX_FAST ? 'build/fast' : 'build/paintx');
fs.rmSync(out, {recursive:true, force:true});
fs.cpSync('extension', out, {recursive:true});
if (live) {
	const dir = path.resolve('src/js/unlimited/licensing');
	const trust = require(path.join(dir, 'live-trust.json'));
	if (trust.price !== 'price_1UrndpIEPFzcNfEOrqMYdELG' ||
		Object.keys(trust).sort().join() !== 'price,root' ||
		Object.keys(trust.root).sort().join() !== 'crv,kty,x,y' ||
		trust.root.x === require(path.join(dir, 'sandbox-trust.json')).root.x ||
		require('node:crypto').createPublicKey({key:trust.root,format:'jwk'}).asymmetricKeyDetails.namedCurve !== 'prime256v1')
		throw Error('Invalid production trust');
	config.resolve.alias['./release-profile.mjs$'] = path.join(dir, 'live-profile.mjs');
	const manifest = require('../extension/manifest.json');
	manifest.version = '0.3.0';
	manifest.version_name = '0.3.0 DearPaint';
	const host = 'https://baracrmlfizliuujmdez.supabase.co';
	manifest.content_security_policy.extension_pages = manifest.content_security_policy.extension_pages.replace(
		manifest.host_permissions[0].slice(0,-2), host);
	manifest.host_permissions = [host+'/*'];
	fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2));
}
require('./mascots.cjs')(out);
for (const file of ['images/icons','images/logo.svg','MIT-LICENSE.txt']) {
	fs.cpSync(file, path.join(out,file), {recursive:true});
}
const upstream = fs.readFileSync('index.html','utf8').split('<div class="wrapper">')[1];
const body = upstream?.replace('<a class="logo" href="#">miniPaint</a>', '<a class="logo" href="#">DearPaint</a>');
if (!body || body === upstream) throw Error('Missing editor logo');
fs.writeFileSync(path.join(out,'index.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>DearPaint</title>
<link rel="icon" href="paintx-32.png">
<link rel="stylesheet" href="paintx.css">
<script src="start.js"></script><script src="dist/bundle.js"></script>
</head><body class="theme-dark"><script src="skins.js"></script><div class="wrapper">${body}`);
const notices = [];
for (const [dir,pkg] of Object.entries(require('../package-lock.json').packages)) {
	if (!dir || pkg.dev || !fs.existsSync(dir)) continue;
	for (const file of fs.readdirSync(dir).filter(f=>/^(license|licence|notice|copying)(\.|$)/i.test(f))) {
		if (fs.statSync(path.join(dir,file)).isFile()) notices.push(dir.split('node_modules/').pop()+' '+pkg.version+'\n'+fs.readFileSync(path.join(dir,file),'utf8'));
	}
}
// This dependency publishes its MIT notice at the end of its README.
const gifNotice = fs.readFileSync('node_modules/gif.js.optimized/README.md','utf8');
if (!gifNotice.includes('The MIT License (MIT)')) throw Error('Missing GIF license');
notices.push('gif.js.optimized\n'+gifNotice.slice(gifNotice.indexOf('The MIT License (MIT)')));
fs.writeFileSync(path.join(out,'NOTICES.txt'), notices.join('\n\n'));
config.output.path = path.join(out,'dist');
config.output.environment = { globalThis: true };
config.resolve.alias[path.resolve('src/js/libs/ai/ai.js')] = false;
config.resolve.alias[path.resolve('src/js/libs/avif/avif-worker.js')] = false;
config.resolve.alias[path.resolve("node_modules/pica/dist/pica.js")] = path.resolve("node_modules/pica/index.js");
config.resolve.alias[path.resolve("node_modules/pica/lib/mathlib")] = path.resolve("tools/pica-js.cjs");
config.resolve.alias.webworkify = false;
config.mode = 'production';
if (process.env.PAINTX_FAST) config.optimization = {minimize:false};
config.devtool = false;
delete config.devServer;
// Do not emit the optional AI runtime, unsupported encoders or PSD import chunks.
config.plugins.push(new webpack.IgnorePlugin({resourceRegExp: /^(onnxruntime-web|@jsquash|.*\/psd\/psd-(open|save)\.js)/}));
webpack(config, (error, stats) => {
	if (error) throw error;
	console.log(stats.toString({preset:'errors-warnings'}));
	if (stats.hasErrors()) process.exitCode = 1;
});

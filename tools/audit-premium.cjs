const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const dir = process.argv[2] || 'build/paintx';
const files = fs.readdirSync(dir,{recursive:true}).filter(f=>fs.statSync(path.join(dir,f)).isFile());
const manifest = JSON.parse(fs.readFileSync(path.join(dir,'manifest.json')));
const live = process.argv[3] === 'live';
const sandbox = process.argv[3] === 'sandbox';
assert.equal(manifest.version,live ? '0.3.0' : '0.2.0');
const origin = live ? 'https://baracrmlfizliuujmdez.supabase.co' :
	sandbox ? 'https://symmutvipaafyreltxuq.supabase.co' : '';
if (origin) assert.deepEqual(manifest.host_permissions, [origin+'/*']);
else assert.ok(!manifest.host_permissions);
assert.equal(manifest.manifest_version,3);
assert.equal(manifest.content_security_policy.extension_pages,
	"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' data: blob:"+(origin ? " "+origin : "")+"; object-src 'none'; base-uri 'none'; frame-src 'none'; form-action 'none'");
for (const key of ['permissions','optional_permissions','optional_host_permissions','content_scripts']) {
	assert.ok(!manifest[key],key);
}
for (const file of files) {
	assert.match(file,/\.(js|json|html|css|png|svg|ttf|txt)$/i);
	if (!file.endsWith('.js')) continue;
	const source = fs.readFileSync(path.join(dir,file),'utf8');
	for (const pattern of [/WebAssembly/,/AGFzbQ/,/\.onnx\b/i,/\beval\s*\(/,/\bnew Function\s*\(/,/importScripts\s*\(/]) {
		assert.ok(!pattern.test(source),file+' contains '+pattern);
	}
}
const packages = Object.entries(require('../package-lock.json').packages).filter(([key,p])=>key && !p.dev);
console.log(files.length,'files checked.',packages.length,'production dependency records.');
console.log('Dependency declarations:',[...new Set(packages.map(([folder])=>{
	const p = require(path.resolve(folder,'package.json'));
	return p.license || p.licenses?.map(l=>l.type).join(', ') || 'unlisted';
}))]);

import console from "node:console";
import assert from 'node:assert/strict';
import {createAccess, registry, guardOperations, canUse} from '../../src/js/unlimited/features.mjs';
import {inpaint} from '../../src/js/libs/inpaint/inpaint-core.js';

for (const unlocked of [false, true]) {
	const allowed = createAccess(() => unlocked);
	const modules = {};
	assert.equal(allowed('unknown'), false);
	for (const [id, feature] of registry) {
		assert.equal(allowed(id), unlocked || feature.tier === 'free', id);
		assert.equal(canUse(id), feature.tier === 'free');
		if (!id.includes('.')) continue;
		const [key, method] = id.split('.');
		(modules[key] ??= {})[method] = () => id;
	}
	guardOperations(modules, allowed);
	for (const [key, owner] of Object.entries(modules)) {
		for (const [method, run] of Object.entries(owner)) {
			const id = key + '.' + method;
			assert.equal(run(), allowed(id) ? id : undefined);
		}
	}
}
const input = new Uint8ClampedArray(64 * 64 * 4).fill(255);
const mask = new Uint8Array(4096);
for (let y = 28; y < 36; y++) {
	for (let x = 28; x < 36; x++) {
		mask[y * 64 + x] = 1;
		input[(y * 64 + x) * 4] = 0;
	}
}
const run = () => inpaint(input.slice(), mask.slice(), 64, 64);
const output = run();
assert.deepEqual(output, run());
assert.ok(output.every(value => value === 255));
console.log(registry.size, 'free/unlocked decisions, module dispatch and deterministic fill passed');

import {defaults,validate,geometry,filename} from '../../src/js/unlimited/recipe.mjs';
assert.deepEqual(validate(JSON.parse(JSON.stringify(defaults))),defaults);
for (const patch of [{version:2},{mode:'script'},{url:'https://example.invalid'},{quality:-1},{width:8192,height:8192},{text:{}}]) {
	assert.throws(() => validate({...defaults,...patch}));
}
assert.deepEqual(geometry(400,200,defaults),{width:1600,height:800,dw:1600,dh:800});
assert.equal(geometry(400,200,{...defaults,mode:'Fill'}).dw,2400);
assert.equal(geometry(400,200,{...defaults,mode:'Exact'}).dh,1200);
assert.equal(filename('../photo.png',0,'WEBP'),'001-___photo-paintx.webp');

import {checkHeader} from '../../src/js/unlimited/recipe.mjs';
const png = Uint8Array.from([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82,0,0,16,0,0,0,16,0]);
checkHeader(png.buffer);
png[19] = 1;
assert.throws(()=>checkHeader(png.buffer),/16 MP/);
assert.throws(()=>checkHeader(new ArrayBuffer(64)),/Unsupported/);
for (const [name,id] of [['brush','tool/brush'],['selection','tool/selection'],['brightness','effects/common/brightness.brightness'],
	['contrast','effects/common/contrast.contrast'],['project','file/open.project'],['export','file/save.export']]) {
	assert.ok(createAccess(()=>false)(id),name);
}

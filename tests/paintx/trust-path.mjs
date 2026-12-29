import assert from 'node:assert/strict';
import { win32, posix } from 'node:path';
import { outsideCheckout } from '../../tools/trust-path.mjs';

for (const paths of [win32, posix]) {
	const root = paths.resolve(paths === win32 ? 'C:/Users/Owner/paintx' : '/home/owner/paintx');
	const outside = target => outsideCheckout(root, paths.resolve(root, target), paths);
	for (const target of ['.', 'keys', '..hidden', 'sub/../keys', '../paintx/keys']) assert.equal(outside(target), false);
	for (const target of ['../private keys', '../../private', '../paintx-copy/keys']) assert.equal(outside(target), true);
}
assert.equal(outsideCheckout('C:/Repo', 'c:/REPO/keys', win32), false);
assert.equal(outsideCheckout('C:/Repo', 'D:/Private/keys', win32), true);
assert.equal(outsideCheckout('//host/share/repo', '//host/share/private', win32), true);
console.log('POSIX and Windows path boundaries passed');

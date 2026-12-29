import path from 'node:path';

export function outsideCheckout(root, target, paths = path) {
	const relative = paths.relative(root, target);
	// Different Windows drives yield an absolute path.
	return relative === '..' || relative.startsWith('..' + paths.sep) || paths.isAbsolute(relative);
}

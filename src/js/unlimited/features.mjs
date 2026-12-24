// Stable operation IDs are also the menu dispatch targets.
export const freeTools = 'select text brush crop erase pick_color shape fill selection'.split(' ');
export const families = {
	Cutout: 'tool/lasso tool/magic_wand edit/selection.color_range edit/selection.invert edit/selection.feather edit/selection.expand edit/selection.contract tools/color_to_alpha.color_to_alpha tools/replace_color.replace_color',
	Retouch: 'tool/clone tool/heal tool/remove',
	Color: 'image/adjust.levels image/adjust.curves image/vibrance.vibrance image/auto_adjust.auto_adjust image/auto_adjust.auto_contrast image/histogram.histogram effects/common/blur.blur effects/sharpen.sharpen effects/common/sepia.sepia',
	Mask: 'layer/mask.add layer/mask.add_hidden layer/mask.edit layer/mask.toggle_enabled layer/mask.invert layer/mask.apply layer/mask.delete',
	Adjustment: 'layer/adjustment.levels layer/adjustment.curves layer/adjustment.hue_saturation layer/adjustment.exposure layer/adjustment.color_balance layer/adjustment.edit layer/adjustment.clip',
	Group: 'layer/group.new layer/group.group layer/group.ungroup',
	Style: 'layer/style.drop_shadow layer/style.outer_glow layer/style.stroke layer/style.color_overlay layer/style.gradient_overlay layer/style.copy layer/style.paste layer/style.clear',
	Layout: 'layer/align.left layer/align.center layer/align.right layer/align.top layer/align.middle layer/align.bottom layer/align.distribute_horizontal layer/align.distribute_vertical',
};
export const registry = new Map();
function register(id, family, tier) {
	const tool = id.startsWith('tool/');
	registry.set(id, {id, family, tier, owner: tool ? 'tools/' + id.slice(5) : 'modules/' + id.split('.')[0],
		entries: tool ? ['toolbar','shortcut','Activate_tool_action'] : ['menu','shortcut','select_target','module'],
		tests: ['entitlements', 'extension'], dependencies: ['history','layers'], status: tier === 'free' ? 'foundation' : 'QA'});
}
for (const name of freeTools) register('tool/' + name, 'Tools', 'free');
for (const [family, ids] of Object.entries(families)) {
	for (const id of ids.split(' ')) register(id, family, 'unlimited');
}

export function createAccess(provider) {
	return id => {
		const feature = registry.get(id);
		return !!feature && (feature.tier === 'free' || provider(id) === true);
	};
}
// Developer preview only. Replace at composition time, never via a user preference.
export const canUse = createAccess(() => true);

export function guardOperations(modules, allowed = canUse) {
	for (const {id, tier} of registry.values()) {
		if (tier === 'free' || id.startsWith('tool/')) continue;
		const [key, method] = id.split('.');
		const owner = modules[key];
		const run = owner[method];
		if (typeof run !== 'function') throw Error('Missing operation ' + id);
		owner[method] = function (...args) {
			if (allowed(id)) return run.apply(this, args);
		};
	}
}

export const localMenu = [
	{ name: 'File', children: [
		{ name: 'Import Image', target: 'file/open.open_file' },
		{ name: 'New', target: 'file/new.new' },
		{ name: 'Open Project', target: 'file/open.project' },
		{ name: 'Save Project', target: 'file/save.save_file' },
		{ name: 'Export', target: 'file/save.export' },
	] },
	{ name: 'Edit', children: [
		{ name: 'Undo', target: 'edit/undo.undo' },
		{ name: 'Redo', target: 'edit/redo.redo' },
		{ name: 'Select All', target: 'edit/selection.select_all' },
		{ name: 'Copy', target: 'edit/copy.copy_to_clipboard' },
		{ name: 'Cut', target: 'edit/copy.cut' },
		{ name: 'Delete', target: 'edit/selection.delete' },
		{ name: 'Deselect', target: 'edit/selection.deselect' },
	] },
	{ name: 'Image', children: [
		{ name: 'Rotate Document Right 90°', target: 'image/rotate.clockwise' },
		{ name: 'Rotate Document Left 90°', target: 'image/rotate.counterclockwise' },
		{ name: 'Rotate Document 180°', target: 'image/rotate.half_turn' },
		{ name: 'Resize Image', target: 'image/resize.resize' },
		{ name: 'Canvas Size', target: 'image/size.size' },
		{ name: 'Brightness', target: 'effects/common/brightness.brightness' },
		{ name: 'Contrast', target: 'effects/common/contrast.contrast' },
	] },
	{ name: 'Layer', children: [
		{ name: 'New Layer', target: 'layer/new.new' },
		{ name: 'Rename Layer', target: 'layer/rename.rename' },
		{ name: 'Duplicate Layer', target: 'layer/duplicate.duplicate' },
		{ name: 'Resize Layer', target: 'image/resize.layer' },
		{ name: 'Rotate Layer', target: 'image/rotate.rotate' },
		{ name: 'Flip Layer Horizontally', target: 'image/flip.horizontal' },
		{ name: 'Flip Layer Vertically', target: 'image/flip.vertical' },
		{ name: 'Send to Top', target: 'layer/move.top' },
		{ name: 'Move Up', target: 'layer/move.up' },
		{ name: 'Move Down', target: 'layer/move.down' },
		{ name: 'Send to Bottom', target: 'layer/move.bottom' },
		{ name: 'Delete Layer', target: 'layer/delete.delete' },
	] },
	{ name: 'View', children: [
		{ name: 'Zoom In', target: 'view/zoom.in' },
		{ name: 'Zoom Out', target: 'view/zoom.out' },
		{ name: 'Actual Size', target: 'view/zoom.original' },
		{ name: 'Fit Image', target: 'view/zoom.auto' },
	] },
];
for (const group of localMenu) {
	for (const entry of group.children) register(entry.target, group.name, 'free');
}
for (const id of ['image/rotate.left','image/rotate.right','tool/size_down','tool/size_up','tool/hardness_down','tool/hardness_up','tool/default_color']) register(id, 'Shortcut', 'free');
register('file/batch.open','Batch Studio','unlimited');

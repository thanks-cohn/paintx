import app from './app.js';
import config from './config.js';
import menu from './config-menu.js';

function command(target) {
	app.GUI.GUI_menu.emit('select_target', target, {});
}

function button(label, run) {
	const node = document.createElement('button');
	node.type = 'button';
	node.textContent = label;
	node.addEventListener('click', run);
	return node;
}

// Use the same menu dispatch (including pending edits) from every entry point.
function show_commands(entries, x, y, anchor) {
	const popup = document.createElement('div');
	popup.popover = 'auto';
	popup.className = 'px-commands';
	for (const { name, target, disabled } of entries) {
		const item = button(name, () => {
			popup.hidePopover();
			command(target);
		});
		item.disabled = !!disabled;
		popup.append(item);
	}
	document.body.append(popup);
	popup.addEventListener('toggle', () => {
		if (!popup.matches(':popover-open')) {
			popup.remove();
			if (document.activeElement == document.body) anchor.focus();
		}
	});
	popup.showPopover();
	popup.style.left = Math.max(0, Math.min(x, innerWidth - popup.offsetWidth)) + 'px';
	popup.style.top = Math.max(0, Math.min(y, innerHeight - popup.offsetHeight)) + 'px';
	popup.querySelector('button:enabled')?.focus();
}

function context_actions() {
	const canvas = document.getElementById('canvas_minipaint');
	const layers = document.getElementById('layers');
	const select = app.GUI.GUI_tools.tools_modules.select.object;
	canvas.addEventListener('contextmenu', e => {
		if (!app.Selection.has_selection() || !app.Selection.is_inside(select.get_mouse_info(e))) return;
		e.preventDefault();
		const editable = config.layer.type == 'image' && !app.Layers.is_locked(config.layer);
		const items = menu.find(group => group.name == 'Edit').children.slice(3)
			.filter(item => editable || ['Copy', 'Deselect'].includes(item.name));
		show_commands(items, e.clientX, e.clientY, canvas);
	});
	layers.addEventListener('contextmenu', async e => {
		const row = e.target.closest('.item[data-id]');
		if (!row || e.target.closest('input, textarea, [contenteditable]')) return;
		e.preventDefault();
		const id = Number(row.dataset.id);
		await app.GUI.finish_tool_changes();
		if (!app.Layers.get_selected_layers().some(layer => layer.id == id)) await app.Layers.select(id);
		const items = menu.find(group => group.name == 'Layer').children
			.filter(item => item.target.startsWith('layer/move.'))
			.map(item => ({...item, disabled: document.getElementById(
				/\.(top|up)$/.test(item.target) ? 'layer_up' : 'layer_down').disabled}));
		show_commands(items, e.clientX, e.clientY, layers.querySelector('[aria-current]') || layers);
	});
}

export function setup_paintx() {
	document.querySelector('.logo').textContent = 'DearPaint';
	const quick = document.createElement('div');
	quick.className = 'px-actions';
	for (const [name, target] of [['Undo','edit/undo.undo'], ['Redo','edit/redo.redo'], ['Export','file/save.export']]) {
		quick.append(button(name, () => command(target)));
	}
	document.body.append(quick);
	const tools = document.getElementById('tools_container');
	const labels = {select:'Select / Move', selection:'Pixel Selection', text:'Add Text', brush:'Draw',
		erase:'Eraser', pick_color:'Color Picker', crop:'Crop', shape:'Shapes', fill:'Fill'};
	for (const name of ['lasso','magic_wand','clone','heal','remove']) {
		const tool = config.TOOLS.find(item => item.name == name);
		if (tool.visible !== false) labels[name] = name == 'remove' ? 'Classic Remove · Esc to cancel' : tool.title || 'Clone';
	}
	for (const [id, label] of Object.entries(labels)) {
		const el = tools.querySelector('#' + id);
		el.tabIndex = 0;
		el.setAttribute('role', 'button');
		el.setAttribute('aria-label', label);
		el.title = label + (id == 'text' ? ' · Click the canvas to type' : '');
		el.addEventListener('keydown', e => {
			if (e.key == 'Enter' || e.key == ' ') {
				e.preventDefault();
				el.click();
			}
		});
	}
	const import_image = button('Import', () => command('file/open.open_file'));
	import_image.title = 'Import Image · PNG, JPEG, WebP';
	import_image.setAttribute('aria-label', 'Import Image');
	tools.prepend(import_image);
	const resize = button('Resize', () => command('image/resize.resize'));
	resize.title = 'Resize Image';
	tools.querySelector('#crop').after(resize);
	for (const [label, group, prefix] of [['Rotate','Image','Rotate Document'], ['Flip','Layer','Flip Layer']]) {
		const item = button(label, () => {
			const box = item.getBoundingClientRect();
			show_commands(menu.find(section => section.name == group).children.filter(entry => entry.name.startsWith(prefix)),
				box.right, box.top, item);
		});
		tools.append(item);
	}
	context_actions();
}

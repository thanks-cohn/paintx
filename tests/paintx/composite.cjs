const {expect} = require('@playwright/test');
const fixture = require('./fixture.cjs');

module.exports = async function composite({page,menu}) {
	const [chooser] = await Promise.all([page.waitForEvent('filechooser'),menu('File','Import Image')]);
	await chooser.setFiles(await fixture(page,160,120));
	await page.waitForFunction(()=>AppConfig.layer.type === 'image' && !AppConfig.background_tasks);
	const command = target => page.evaluate(async target=>{
		const [key,method] = target.split('.');
		await Layers.Base_gui.modules[key][method]();
	},target);
	const button = name=>page.locator('[data-id=popup_'+name+']:visible').click();
	const idle = ()=>page.waitForFunction(()=>!AppConfig.background_tasks && !AppConfig.need_render);
	const output = ()=>page.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
	const original = await output();
	for (const target of ['image/adjust.levels','image/adjust.curves','image/vibrance.vibrance',
		'effects/common/blur.blur','effects/common/sepia.sepia','effects/sharpen.sharpen']) {
		await command(target);
		await button('cancel');
		await idle();
		expect(await output()===original,target+' cancel').toBe(true);
		console.log(target,'cancel preserved pixels');
	}
	for (const name of ['drop_shadow','outer_glow','stroke','gradient_overlay','color_overlay']) {
		await command('layer/style.'+name);
		await button('ok');
		await page.waitForFunction(name=>!!AppConfig.layer.styles?.[name],name);
		await idle();
		expect(await output()!==original,name+' render').toBe(true);
		await page.evaluate(()=>State.undo_action());
		await idle();
		expect(await output()===original,name+' undo').toBe(true);
		console.log(name,'apply, export and undo passed');
	}
	await command('layer/style.color_overlay');
	await button('ok');
	await idle();
	await command('layer/mask.add');
	await command('layer/mask.edit');
	for (const kind of ['levels','curves','hue_saturation','exposure','color_balance']) {
		await command('layer/adjustment.'+kind);
		await button('ok');
		await idle();
		expect(await page.evaluate(()=>AppConfig.layer.data.kind)).toBe(kind);
	}
	const rendered = await output();
	const project = await page.evaluate(()=>FileSave.export_as_json());
	if (process.env.DP_FREE_REOPEN) {
		for (const skin of ['floppy','screen','floppy']) {
			await page.click('#dp-skins');
			await page.click('[data-choice='+skin+']');
			await idle();
			expect(await output()===rendered).toBe(true);
			expect(await page.evaluate(()=>FileSave.export_as_json())===project).toBe(true);
		}
	}
	const dir = process.env.DP_FREE_REOPEN;
	const context = dir ? await require('@playwright/test').chromium.launchPersistentContext('', {
		channel:'chromium',headless:true,ignoreDefaultArgs:['--disable-extensions'],
		args:['--load-extension='+dir,'--disable-extensions-except='+dir],
	}) : page.context();
	if (dir) await context.setOffline(true);
	try {
		const other = await context.newPage();
		await other.goto(page.url());
		await other.waitForFunction(()=>window.Layers && !AppConfig.need_render);
		if (dir) {
			await other.waitForSelector('#dp-buy');
			expect(await other.locator('#lasso').isVisible()).toBe(false);
		}
		const [picker] = await Promise.all([other.waitForEvent('filechooser'),other.evaluate(()=>window.FileOpen.project())]);
		await picker.setFiles({name:'layers.json',mimeType:'application/json',buffer:Buffer.from(project)});
		await other.waitForFunction(()=>AppConfig.layers.length===6 && !AppConfig.background_tasks && !AppConfig.need_render);
		expect(await other.evaluate(()=>AppConfig.layers.some(l=>l.mask && l.styles?.color_overlay))).toBe(true);
		expect(await other.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL())===rendered).toBe(true);
		console.log('Reopened mask, style, five adjustment layers and identical composite PNG');
		await other.close();
	} finally { if (dir) await context.close(); }
};

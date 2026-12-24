const {expect} = require('@playwright/test');
const fixture = require('./fixture.cjs');

module.exports = async function unlimited({page,menu,point}) {
	const file = await fixture(page);
	const [chooser] = await Promise.all([page.waitForEvent('filechooser'),menu('File','Import Image')]);
	await chooser.setFiles(file);
	await page.waitForFunction(()=>AppConfig.layer.type === 'image' && !AppConfig.background_tasks);
	for (const tool of ['lasso','clone','heal','remove','magic_wand']) {
		await page.locator('#tools_container #'+tool).click();
		await page.waitForFunction(name => AppConfig.TOOL.name === name,tool);
	}
	await page.evaluate(()=>{AppConfig.TOOL.attributes.anti_aliasing=false;});
	await page.mouse.click(...await point(40,40));
	await page.waitForFunction(()=>Selection.has_selection());
	expect(await page.evaluate(()=>Selection.get_bounds())).toEqual({x:0,y:0,width:120,height:80});
	await page.evaluate(()=>Layers.Base_gui.modules['layer/mask'].add());
	expect(await page.evaluate(()=>!!AppConfig.layer.mask)).toBe(true);
	await page.evaluate(()=>Layers.Base_gui.modules['layer/mask'].toggle_enabled());
	expect(await page.evaluate(()=>AppConfig.layer.mask_enabled)).toBe(false);
	await page.evaluate(()=>State.undo_action());
	expect(await page.evaluate(()=>AppConfig.layer.mask_enabled)).not.toBe(false);
	expect(await page.evaluate(()=>JSON.parse(FileSave.export_as_json()).data.some(d=>d.mask))).toBe(true);
	await page.evaluate(()=>State.undo_action());
	await page.evaluate(()=>Layers.Base_gui.modules['layer/group'].group());
	expect(await page.evaluate(()=>AppConfig.layers.some(l=>l.type==='group'))).toBe(true);
	await page.evaluate(()=>State.undo_action());
	const pica = await page.evaluate(async()=>{
		const pica = await Layers.Base_gui.modules['image/resize'].get_pica();
		const target = Object.assign(document.createElement('canvas'),{width:240,height:160});
		await pica.resize(AppConfig.layer.link,target,{alpha:true});
		return [...target.getContext('2d').getImageData(10,10,1,1).data];
	});
	expect(pica).toEqual([223,65,41,255]);
	console.log('Tool switches, wand pixels, mask history, serialization, grouping and JS Lanczos passed');
	const before = await page.evaluate(()=>FileSave.export_as_json());
	await menu('File','Batch Studio');
	const panel = page.locator('.px-batch');
	await panel.locator('#width').fill('120');
	await panel.locator('#height').fill('120');
	await panel.locator('#format').selectOption('PNG');
	await panel.locator('#text').fill('PaintX');
	await panel.locator('#store').click();
	await expect(panel.getByRole('status')).toHaveText('Saved locally.');
	const input = panel.locator('#sources');
	await input.setInputFiles([file,{...file,name:'broken.png',buffer:Buffer.from('invalid')}]);
	await panel.locator('#run').click();
	await expect(panel.getByRole('status')).toHaveText('1 ready, 1 failed, 0 unprocessed.');
	await expect(panel.locator('a')).toHaveAttribute('download','001-asymmetric-paintx.png');
	await page.waitForFunction(()=>document.querySelector('.px-batch img')?.naturalWidth === 120);
	expect(await panel.locator('img').evaluate(el=>el.naturalHeight)).toBe(80);
	for (const n of [1,10,100]) {
		const small = await fixture(page,64,64);
		await input.setInputFiles(Array.from({length:n},()=>small));
		const start = Date.now();
		await panel.locator('#run').click();
		await expect(panel.getByRole('status')).toHaveText(n+' ready, 0 failed, 0 unprocessed.',{timeout:90000});
		console.log(n,'files',Date.now()-start,'ms',await page.evaluate(()=>performance.memory.usedJSHeapSize),'heap bytes');
	}
	await panel.evaluate(d=>{d.querySelector('#run').click();d.querySelector('#stop').click()});
	await expect(panel.getByRole('status')).toContainText('Canceled.');
	const [download] = await Promise.all([page.waitForEvent('download'),panel.locator('#exportRecipe').click()]);
	const recipeFile = await download.path();
	const exported = JSON.parse(require('node:fs').readFileSync(recipeFile,'utf8'));
	expect(exported).toMatchObject({version:1,name:'Web',width:120,height:120,text:'PaintX',format:'PNG'});
	await panel.locator('#width').fill('99');
	await panel.locator('#importRecipe').setInputFiles({name:'bad.json',mimeType:'application/json',
		buffer:Buffer.from(JSON.stringify({...exported,script:'alert(1)'}))});
	await expect(panel.getByRole('status')).toContainText('Invalid recipe');
	await expect(panel.locator('#width')).toHaveValue('99');
	await panel.locator('#importRecipe').setInputFiles(recipeFile);
	await expect(panel.getByRole('status')).toHaveText('Recipe loaded.');
	await expect(panel.locator('#width')).toHaveValue('120');
	await panel.locator('#watermark').check();
	await panel.locator('#logo').setInputFiles(await fixture(page,64,64));
	for (const [format,mode,mime] of [['JPG','Fill','image/jpeg'],['WEBP','Exact','image/webp']]) {
		await panel.locator('#format').selectOption(format);
		await panel.locator('#mode').selectOption(mode);
		await input.setInputFiles(await fixture(page,180,120,mime));
		await panel.locator('#run').click();
		await expect(panel.getByRole('status')).toHaveText('1 ready, 0 failed, 0 unprocessed.');
		const [output] = await Promise.all([page.waitForEvent('download'),panel.locator('a').click()]);
		const bytes = require('node:fs').readFileSync(await output.path());
		if (format==='JPG') expect(bytes.readUInt16BE(0)).toBe(0xffd8);
		else expect(bytes.toString('ascii',8,12)).toBe('WEBP');
		await page.waitForFunction(()=>document.querySelector('.px-batch img')?.naturalWidth===120);
		expect(await panel.locator('img').evaluate(el=>el.naturalHeight)).toBe(120);
	}
	console.log('Recipe roundtrip, atomic invalid import, logo, JPEG Fill and WebP Exact downloads passed');
	await panel.locator('#done').click();
	expect(await page.evaluate(()=>FileSave.export_as_json())).toBe(before);
	console.log('Batch conversion, partial failure, cancellation and document isolation passed');
};

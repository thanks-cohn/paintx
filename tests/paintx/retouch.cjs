const {expect} = require('@playwright/test');

module.exports = async function retouch({page,menu,point,drag}) {
	const base64 = await page.evaluate(()=>{
		const c = Object.assign(document.createElement('canvas'),{width:240,height:160});
		const ctx = c.getContext('2d');
		ctx.fillStyle = '#408060';
		ctx.fillRect(0,0,240,160);
		ctx.fillStyle = '#ff0000';
		ctx.fillRect(117,77,7,7);
		return c.toDataURL().split(',')[1];
	});
	const [picker] = await Promise.all([page.waitForEvent('filechooser'),menu('File','Import Image')]);
	await picker.setFiles({name:'spot.png',mimeType:'image/png',buffer:Buffer.from(base64,'base64')});
	await page.waitForFunction(()=>AppConfig.layer.type==='image' && !AppConfig.background_tasks);
	const pixels = ()=>page.evaluate(()=>{
		const ctx = FileSave.build_save_canvas('PNG','All').canvas.getContext('2d');
		return [120,20].map(x=>[...ctx.getImageData(x,80,1,1).data]);
	});
	const original = [[255,0,0,255],[64,128,96,255]];
	expect(await pixels()).toEqual(original);
	for (const tool of ['remove','heal','clone']) {
		await page.locator('#tools_container #'+tool).click();
		await page.waitForFunction(name=>AppConfig.TOOL.name===name && !AppConfig.need_render,tool);
		if (tool==='clone') {
			await page.keyboard.down('Alt');
			await page.mouse.click(...await point(40,80));
			await page.keyboard.up('Alt');
		}
		await drag(await point(120,80),await point(122,80));
		await expect.poll(pixels,{timeout:30000}).toEqual([original[1],original[1]]);
		await page.evaluate(()=>State.undo_action());
		await expect.poll(pixels).toEqual(original);
		await page.evaluate(()=>State.redo_action());
		await expect.poll(pixels).toEqual([original[1],original[1]]);
		await page.evaluate(()=>State.undo_action());
		console.log(tool,'spot repaired, reference pixel unchanged, undo and redo passed');
	}
};

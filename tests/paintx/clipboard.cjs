const {expect} = require('@playwright/test');
const fixture = require('./fixture.cjs');

// Synthetic local file transfer. Clipboard interaction below goes through real browser shortcuts.
module.exports = async function clipboard({page,point,drag}) {
	const payload=await fixture(page);
	const transfer=await page.evaluateHandle(data=>{
		const dt=new DataTransfer();
		dt.items.add(new File([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],'dropped.png',{type:'image/png'}));
		return dt;
	},payload.buffer.toString('base64'));
	await page.locator('#canvas_minipaint').dispatchEvent('drop',{dataTransfer:transfer});
	await page.waitForFunction(()=>AppConfig.layer.type=='image' && !AppConfig.background_tasks);
	await page.locator('#tools_container #selection').click();
	await page.locator('#action_attributes #shape').selectOption('Ellipse');
	await drag(await point(20,20),await point(100,70));
	await page.waitForFunction(()=>window.Selection.has_selection());
	const mask=await page.evaluate(()=>window.Selection.get_bounds());
	expect(mask.width).toBeGreaterThan(70);
	await page.keyboard.press('Control+x');
	await page.waitForFunction(()=>!window.Selection.has_selection() && !AppConfig.background_tasks);
	const pixel=()=>page.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.getContext('2d').getImageData(60,45,1,1).data[3]);
	expect(await pixel()).toBe(0);
	await page.keyboard.press('Control+z');
	await page.waitForFunction(()=>window.Selection.has_selection());
	expect(await pixel()).toBe(255);
	await page.keyboard.press('Control+d');
	await page.keyboard.press('Control+v');
	await page.waitForFunction(()=>AppConfig.layers.length==2 && !AppConfig.background_tasks);
	const copy=await page.evaluate(()=>{
		const el=Layers.convert_layer_to_canvas(AppConfig.layer.id,true);
		const ctx=el.getContext('2d');
		return [el.width,el.height,ctx.getImageData(0,0,1,1).data[3],ctx.getImageData(40,25,1,1).data[3]];
	});
	expect(copy).toEqual([mask.width,mask.height,0,255]);
	console.log('Synthetic local drop, ellipse, browser cut, undo and paste passed');
};

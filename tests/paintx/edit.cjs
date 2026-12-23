const {expect} = require('@playwright/test');
module.exports=async({page,menu,point,drag})=>{
	const idle=async()=>{
		await page.waitForFunction(()=>!AppConfig.background_tasks && !AppConfig.need_render);
		await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
	};
	const state=()=>page.evaluate(()=>AppConfig.layers.map(l=>[l.type,l.id,l.x,l.y,l.width,l.height,l.rotate]));
	const initial=await state();
	const [image,text]=initial;
	await page.locator('#action_attributes #font').selectOption('LiberationMono');
	await page.locator('#action_attributes #font').selectOption('LiberationSerif');
	await page.locator('.attributes .ui_color_input input').first().click();
	await page.locator('#dialog_color_hex').fill('#ffdd00');
	await page.locator('.popup [data-id="popup_ok"]').click();
	await idle();
	const meta=await page.evaluate(()=>AppConfig.layer.data[0][0].meta);
	expect(meta.family).toBe('LiberationSerif');
	expect(meta.fill_color).toContain('#ffdd00');
	await drag(await point(70,74),await point(103,105));
	await idle();
	expect(await page.evaluate(()=>AppConfig.layer.type)).toBe('image');
	expect((await state())[0][2]).toBeGreaterThan(0);
	const hit = await page.evaluate(id=>{
		const ctx=Layers.convert_layer_to_canvas(id,false,false).getContext('2d');
		for(let x=120;x<200;x++)for(let y=100;y<124;y++){
			const pixels=ctx.getImageData(x-1,y-1,3,3).data;
			if(pixels.every((v,i)=>i%4!=3 || v>128))return [x,y];
		}
	},text[1]);
	expect(hit).toBeTruthy();
	await page.mouse.click(...await point(...hit));
	await idle();
	expect(await page.evaluate(()=>AppConfig.layer.type)).toBe('text');
	const box = (await state())[1];
	const edge = box[2]+box[4]+7, bottom=box[3]+box[5]+7;
	await drag(await point(edge,bottom),await point(edge+45,bottom+22));
	await idle();
	const larger = (await state())[1];
	expect(larger[4]).toBeGreaterThan(box[4]);
	const rotateX=larger[2]+Math.min(larger[4]*.9,larger[4]-24)+7;
	await drag(await point(rotateX,larger[3]-7),await point(rotateX+5,larger[3]+28));
	await idle();
	expect((await state())[1][6]).not.toBe(0);
	console.log('Text selection and handles passed');
	const order=()=>page.evaluate(()=>Layers.get_sorted_layers().map(l=>l.type));
	const reorder=async(id,label)=>{
		await page.locator('#layers .item[data-id="'+id+'"] .layer_name').click({button:'right'});
		await page.locator('.px-commands').getByText(label,{exact:true}).click();
		await idle();
	};
	await reorder(image[1],'Send to Top');
	expect(await order()).toEqual(['image','text']);
	await page.locator('.px-actions').getByText('Undo').click();
	await idle();
	expect(await order()).toEqual(['text','image']);
	await page.locator('.px-actions').getByText('Redo').click();
	await idle();
	expect(await order()).toEqual(['image','text']);
	await reorder(text[1],'Move Up');
	await reorder(text[1],'Move Down');
	await reorder(image[1],'Send to Bottom');
	expect(await order()).toEqual(['text','image']);
	const before=await state();
	for(let turn=1;turn<=4;turn++){
		await menu('Image','Rotate Document Right 90°');
		await idle();
		expect(await page.evaluate(()=>[AppConfig.WIDTH,AppConfig.HEIGHT])).toEqual(turn%2?[320,480]:[480,320]);
	}
	expect(await state()).toEqual(before);
	console.log('Font, color, direct switch, stacking, undo/redo and four turns passed');
	await page.locator('#tools_container #brush').click();
	await drag(await point(40,220),await point(160,220));
	await idle();
	expect(await page.evaluate(()=>AppConfig.layer.type)).toBe('brush');
	await page.locator('#tools_container #crop').click();
	await drag(await point(20,20),await point(460,300));
	await idle();
	await page.locator('#action_attributes #crop').click();
	await idle();
	expect(await page.evaluate(()=>[AppConfig.WIDTH,AppConfig.HEIGHT])).toEqual([440,280]);
	for(const [action,width] of [['Undo',480],['Redo',440]]){
		await page.locator('.px-actions').getByText(action).click();
		await idle();
		expect(await page.evaluate(()=>AppConfig.WIDTH)).toBe(width);
	}
	console.log('Draw, crop and history passed');
};

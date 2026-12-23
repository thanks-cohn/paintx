const {expect}=require('@playwright/test');
const fs=require('node:fs');
const fixture=require('./fixture.cjs');

async function read_download(page,run){
	const [file]=await Promise.all([page.waitForEvent('download'),run()]);
	return fs.readFileSync(await file.path());
}

module.exports=async ({page,menu,context,url})=>{
	for(const type of ['PNG','JPG','WEBP']){
		await page.locator('.px-actions').getByText('Export').click();
		await page.locator('input[name="type"][value^="'+type+' "]').check();
		if(type!='PNG'){
			await page.locator('#pop_data_quality').press('ArrowLeft');
			await expect(page.locator('#pop_data_quality')).toHaveValue('89');
		}
		const bytes=await read_download(page,()=>page.locator('[data-id=popup_ok]:visible').click());
		if(type=='PNG') expect(bytes.toString('hex',0,8)).toBe('89504e470d0a1a0a');
		if(type=='JPG') expect(bytes.toString('hex',0,3)).toBe('ffd8ff');
		if(type=='WEBP') expect(bytes.toString('ascii',8,12)).toBe('WEBP');
		const stats=await page.evaluate(async base64=>{
			const blob=new Blob([Uint8Array.from(atob(base64),c=>c.charCodeAt(0))]);
			const img=await createImageBitmap(blob);
			const ctx=Object.assign(document.createElement('canvas'),{width:img.width,height:img.height}).getContext('2d');
			ctx.drawImage(img,0,0);
			const pixels=ctx.getImageData(0,0,img.width,img.height).data;
			let yellow=0,transparent=0,teal=0,white=0;
			for(let i=0;i<pixels.length;i+=4){
				if(pixels[i+3]==0) transparent++;
				else if(pixels[i]>190 && pixels[i+1]>160 && pixels[i+2]<90)yellow++;
				else if(pixels[i]<80 && pixels[i+1]>100 && pixels[i+2]>120)teal++;
				else if(pixels[i]>248 && pixels[i+1]>248 && pixels[i+2]>248)white++;
			}
			return {size:[img.width,img.height],yellow,transparent,white,teal,dirty:DocumentFile.has_unsaved_changes()};
		},bytes.toString('base64'));
		expect(stats.size).toEqual([440,280]);
		expect(stats.dirty).toBe(true);
		expect(stats.teal).toBeGreaterThan(5000);
		expect(stats.yellow).toBeGreaterThan(20);
		if(type=='JPG'){
			expect(stats.transparent).toBe(0);
			expect(stats.white).toBeGreaterThan(200);
		}else expect(stats.transparent).toBeGreaterThan(200);
		console.log(type,stats);
	}
	const project=await read_download(page,()=>menu('File','Save Project'));
	expect(JSON.parse(project).layers.length).toBe(3);
	page.once('dialog',dialog=>dialog.dismiss());
	await menu('File','New');
	expect(await page.evaluate(()=>AppConfig.layers.length)).toBe(3);
	const other=await context.newPage();
	await other.goto(url+'?image=https://invalid.example/a.png');
	await other.waitForFunction(()=>window.Layers && !AppConfig.need_render);
	expect(await other.evaluate(()=>AppConfig.layer.type)).toBeNull();
	const file=other.getByRole('menuitem',{name:'File',exact:true});
	await file.click();
	const [chooser]=await Promise.all([other.waitForEvent('filechooser'),other.getByText('Open Project',{exact:true}).click()]);
	await chooser.setFiles({name:'PaintX.json',mimeType:'application/json',buffer:project});
	await other.waitForFunction(()=>AppConfig.layers.length==3 && !AppConfig.background_tasks);
	expect(await other.evaluate(()=>[AppConfig.WIDTH,AppConfig.HEIGHT,AppConfig.layers.map(l=>l.type)])).toEqual([440,280,['image','text','brush']]);
	await other.close();
	expect(await page.evaluate(()=>AppConfig.layers.length)).toBe(3);
	console.log('Project download, cancel, independent tab and reopen passed');
};

// Run the installed free and QA packages in separate temporary profiles.
const {chromium, expect} = require('@playwright/test');
const path = require('node:path');
const fixture = require('./fixture.cjs');
async function measure(folder) {
	const dir = path.resolve(folder);
	const context = await chromium.launchPersistentContext('',{
		executablePath:chromium.executablePath(),headless:true,
		ignoreDefaultArgs:['--disable-extensions'],
		args:['--disable-extensions-except='+dir,'--load-extension='+dir],
	});
	try {
		const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
		const url = new URL('index.html',worker.url()).href;
		await context.setOffline(true);
		for (const width of [1920,3840]) {
			const page = await context.newPage();
			const errors = [];
			page.on('pageerror',e=>errors.push(e.message));
			page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
			const start = Date.now();
			await page.goto(url);
			await page.waitForFunction(()=>window.Layers && !AppConfig.need_render);
			const startup = Date.now()-start;
			const height = width*9/16;
			const file = await fixture(page,width,height);
			const [chooser] = await Promise.all([page.waitForEvent('filechooser'),page.evaluate(()=>window.FileOpen.open_file())]);
			const opened = Date.now();
			await chooser.setFiles(file);
			await page.waitForFunction(w=>AppConfig.WIDTH===w && !AppConfig.background_tasks,width);
			const load = Date.now()-opened;
			const data = await page.evaluate(async()=>{
				const start = performance.now();
				const canvas = FileSave.build_save_canvas('PNG','All').canvas;
				const blob = await FileSave.encode(canvas,'PNG',1);
				const image = await createImageBitmap(blob);
				const ctx = canvas.getContext('2d');
				ctx.clearRect(0,0,canvas.width,canvas.height);
				ctx.drawImage(image,0,0);
				image.close();
				return {exportDecode:Math.round(performance.now()-start),bytes:blob.size,
					heap:performance.memory?.usedJSHeapSize,pixel:[...ctx.getImageData(5,5,1,1).data]};
			});
			expect(data.pixel).toEqual([223,65,41,255]);
			expect(errors).toEqual([]);
			console.log(JSON.stringify({folder,width,height,startup,load,...data}));
			await page.close({runBeforeUnload:false});
		}
	} finally {
		await context.close();
	}
}
(async()=>{
	for (const folder of ['build/reference','build/extracted']) await measure(folder);
})().catch(e=>{ console.error(e); process.exitCode=1; });

const {chromium, expect} = require('@playwright/test');
const path = require('node:path');
const fixture = require('./fixture.cjs');
const dir = path.resolve(process.argv[2] || 'build/paintx');

(async () => {
	const context = await chromium.launchPersistentContext('', {
		executablePath: process.env.CHROMIUM || chromium.executablePath(),
		ignoreDefaultArgs:['--disable-extensions'], headless: true, viewport:{width:1280,height:720}, acceptDownloads:true,
		args:process.env.HTTP_FIXTURE ? [] : ['--disable-extensions-except='+dir, '--load-extension='+dir],
	});
	const errors = [];
	try {
		let url;
		if (process.env.HTTP_FIXTURE) {
			url = 'https://paintx.test/index.html';
			await context.route('https://paintx.test/**', route => {
				const file = path.join(dir, new URL(route.request().url()).pathname);
				const headers = {'content-security-policy': require(path.join(dir, 'manifest.json')).content_security_policy.extension_pages};
				return require('node:fs').existsSync(file) ? route.fulfill({path:file, headers}) : route.fulfill({status:404});
			});
		} else {
			const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker',{timeout:15000});
			url = new URL('index.html', worker.url()).href;
		}
		await context.setOffline(true);
		const page = await context.newPage();
		page.setDefaultTimeout(8000);
		page.on('pageerror', e=>errors.push(e.message));
		page.on('console', msg=>{if(msg.type()=='error') errors.push(msg.text().slice(0,200))});
		context.on('request', r=>{if(/^https?:/.test(r.url()) && !r.url().startsWith(new URL(url).origin+'/')) errors.push(r.url())});
		page.on('response',r=>{if(r.status()>=400) errors.push(r.url())});
		await page.goto(url);
		await page.waitForFunction(()=>window.Layers && !AppConfig.need_render);
		expect(await page.evaluate(()=>[...document.fonts].filter(f=>f.status=='loaded').length)).toBe(12);
		async function menu(name,item) {
			await page.getByRole('menuitem',{name,exact:true}).click();
			await page.getByText(item,{exact:true}).click();
		}
		const chooser = page.waitForEvent('filechooser');
		chooser.catch(()=>{});
		await menu('File','Import Image');
		await (await chooser).setFiles(await fixture(page));
		await page.waitForFunction(()=>AppConfig.layer.type=='image' && !AppConfig.background_tasks);
		const point = (x,y)=>page.evaluate(([x,y])=>{
			const el=document.getElementById('canvas_minipaint');
			const box=el.getBoundingClientRect(), start=Layers.get_world_coords(0,0);
			return [box.left+el.clientLeft+(x-start.x)*AppConfig.ZOOM,box.top+el.clientTop+(y-start.y)*AppConfig.ZOOM];
		},[x,y]);
		const drag = async (from,to)=>{
			await page.mouse.move(...from);
			await page.mouse.down();
			await page.mouse.move(...to,{steps:8});
			await page.mouse.up();
		};
		await page.locator('#tools_container #select').click();
		await drag(await point(100,100),await point(138,124));
		await page.waitForFunction(()=>AppConfig.layer.x>0);
		await page.keyboard.press('Control+z');
		await page.waitForFunction(()=>AppConfig.layer.x==0);
		await page.locator('#tools_container #text').click();
		await page.mouse.click(...await point(110,110));
		await page.waitForFunction(()=>document.activeElement.id=='text_tool_keyboard_input');
		await page.keyboard.type('PaintX');
		await page.locator('#tools_container #select').click();
		await page.waitForFunction(()=>AppConfig.layers.some(l=>l.type=='text' && JSON.stringify(l.data).includes('PaintX')));
		await menu('File','Export');
		const download = page.waitForEvent('download');
		await page.locator('[data-id=popup_ok]:visible').click();
		const bytes = require('node:fs').readFileSync(await (await download).path());
		expect(bytes.toString('hex',0,8)).toBe('89504e470d0a1a0a');
		expect([bytes.readUInt32BE(16),bytes.readUInt32BE(20)]).toEqual([480,320]);
		expect(errors).toEqual([]);
		console.log(process.env.HTTP_FIXTURE ? 'HTTP fixture' : 'Offline MV3', ' import, pointer move, undo, text and PNG passed');
	} finally {
		if(errors.length) console.error(errors.slice(0,10));
		await context.close();
	}
})().catch(e=>{console.error(e);process.exitCode=1});

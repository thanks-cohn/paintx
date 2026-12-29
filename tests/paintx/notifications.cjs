// Supply an extracted baseline, the original npm build directory, and the new extension root.
// The original library stays outside the release build and the dependency tree.
const {chromium, expect} = require('@playwright/test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const [oldDir, original, newDir, evidence] = process.argv.slice(2).map(dir=>path.resolve(dir));
const oldCode = fs.readFileSync(path.join(original,'alertify.min.js'),'utf8');
assert.match(oldCode,/alertifyjs - v1\.14\.0/);
const newCode = fs.readFileSync('src/js/libs/notifications.js','utf8').replace('export default','window.alertify =');

async function capture(dir, code, skin, width, variant) {
	const context = await chromium.launchPersistentContext('',{
		channel:'chromium',headless:true,ignoreDefaultArgs:['--disable-extensions'],
		args:['--load-extension='+dir,'--disable-extensions-except='+dir],
		viewport:{width,height:760},
	});
	try {
		const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
		const page = await context.newPage();
		await page.goto(new URL('index.html',worker.url()).href);
		await page.waitForSelector('#dp-skins');
		await page.evaluate(s=>document.body.dataset.skin=s,skin);
		// Exercise the bundled consumer before probing the four methods in isolation.
		await page.evaluate(()=>window.FileOpen.open_document_file({file:new File(['{'],'broken.json')}));
		const failure = page.locator('.ajs-error');
		await expect(failure).toHaveText('JSON file could not be opened.');
		await expect(failure).toHaveCount(0,{timeout:8000});
		await page.evaluate(code);
		await page.evaluate(()=>{
			const n = window.alertify;
			const progress = document.createElement('span');
			progress.textContent = 'Opening images...';
			window.progress = n.message(progress,0);
			window.progress.setContent('Opening images... 1 / 2');
			n.success('<span class="trn">Saved</span>: &lt;name&gt;.png',0);
			n.warning('Some parts of this PSD file can look different.',0);
			n.error('File could not be read.',0);
		});
		await page.evaluate(()=>Promise.all([...document.querySelectorAll('.ajs-message')].flatMap(el=>el.getAnimations().map(a=>a.finished))));
		const messages = page.locator('.ajs-message');
		await expect(messages).toHaveCount(4);
		const state = await messages.evaluateAll(items=>items.map(item=>{
			const style=getComputedStyle(item);
			const {x,y,width,height}=item.getBoundingClientRect();
			return [item.textContent,x,y,width,height,style.backgroundColor,style.color,style.font,
				style.transitionDuration,style.transitionTimingFunction,style.opacity];
		}));
		const images = [];
		for (const el of await messages.all()) images.push(await el.screenshot());
		if (evidence) await page.screenshot({
			path:path.join(evidence,skin+'-'+width+'-'+variant+'.png'),
			clip:{x:width-330,y:460,width:330,height:300},
		});
		await messages.last().click();
		await expect(messages).toHaveCount(3);
		await page.evaluate(()=>window.progress.dismiss());
		await expect(messages).toHaveCount(2);
		const timers = await page.evaluate(()=>{
			const waits=[];
			const originalTimer=window.setTimeout;
			window.setTimeout=(fn,ms,...args)=>{waits.push(ms);return originalTimer(fn,ms,...args);};
			try {
				window.alertify.message('default');
				window.alertify.warning('extended',15);
				window.alertify.success('short',2);
				window.alertify.message('persistent',0);
			} finally {window.setTimeout=originalTimer;}
			return waits;
		});
		await expect(messages.filter({hasText:'short'})).toHaveCount(0,{timeout:4000});
		await expect(messages.filter({hasText:'persistent'})).toHaveCount(1);
		await expect(messages.filter({hasText:'extended'})).toHaveCount(1);
		await expect(messages.filter({hasText:'default'})).toHaveCount(0,{timeout:5500});
		assert.deepEqual(timers,[5000,15000,2000]);
		return {state,images,timers};
	} finally { await context.close(); }
}

(async()=>{
	for (const skin of ['screen','floppy']) {
		for (const width of [1280,533]) {
			const before=await capture(oldDir,oldCode,skin,width,'before');
			const after=await capture(newDir,newCode,skin,width,'after');
			assert.deepEqual(after.state,before.state);
			assert.deepEqual(after.timers,before.timers);
			for (const [i,image] of before.images.entries()) assert.ok(image.equals(after.images[i]),skin+' pixel mismatch '+i);
			console.log(skin,width,'identical screenshots, layout, motion, dismissal and timers',before.timers);
		}
	}
})().catch(error=>{console.error(error.message.slice(0,900));process.exitCode=1;});

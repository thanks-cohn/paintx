const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('@playwright/test');
const dir = path.resolve(process.argv[2]);
const home = 'https://dearpaint.online/';
const profile = fs.mkdtempSync(path.join(require('node:os').tmpdir(),'dearpaint-install-'));

async function launch(first) {
	const context = await chromium.launchPersistentContext(profile, {
		channel:'chromium', headless:true, ignoreDefaultArgs:['--disable-extensions'],
		args:['--load-extension='+dir,'--disable-extensions-except='+dir],
	});
	try {
		const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
		if (first) {
			const page = context.pages().find(p=>p.url()===home) || await context.waitForEvent('page');
			await page.waitForURL(home);
			await page.locator('#plus').getByText('DearPaint+',{exact:true}).waitFor();
			assert.equal(await page.title(),'DearPaint — Make a little masterpiece.');
			assert.equal(context.pages().filter(p=>p.url()===home).length,1);
			await page.close();
		}
		const editor = await context.newPage();
		await editor.goto(new URL('index.html',worker.url()).href);
		await editor.waitForSelector('#dp-skins');
		assert.equal(context.pages().filter(p=>p.url()===home).length,0);
	} finally { await context.close(); }
}
(async () => {
	try {
		await launch(true);
		await launch(false);
		console.log('First installation opened DearPaint over HTTPS once. Same-profile relaunch stayed local.');
	} finally { fs.rmSync(profile,{recursive:true,force:true}); }
})().catch(e=>{console.error(e.message.slice(0,400));process.exitCode=1;});

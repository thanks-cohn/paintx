// Run only against the closed sandbox candidate with a fresh, unadmitted profile.
const {chromium,expect}=require('@playwright/test');
const dir=require('node:path').resolve(process.argv[2]);
const manifest=require(dir+'/manifest.json');
if(JSON.stringify(manifest.host_permissions)!=='["https://symmutvipaafyreltxuq.supabase.co/*"]')throw Error('Unexpected host');
(async()=>{
	const ctx=await chromium.launchPersistentContext('',{
		channel:'chromium',headless:true,ignoreDefaultArgs:['--disable-extensions'],
		proxy:process.env.HTTPS_PROXY ? {server:process.env.HTTPS_PROXY}:undefined,
		args:['--load-extension='+dir,'--disable-extensions-except='+dir],
	});
	try{
		const worker=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker');
		const url=new URL('index.html',worker.url()).href;
		const a=await ctx.newPage(), b=await ctx.newPage();
		await Promise.all([a.goto(url),b.goto(url)]);
		await a.click('#dp-skins');
		await a.click('[data-choice=floppy]');
		const count=ctx.pages().length;
		await a.locator('#dp-buy').evaluate(el=>{el.click();el.click();});
		await expect(a.locator('#dp-buy')).toBeDisabled();
		await expect(a.locator('#dp-buy')).toBeVisible();
		await b.click('#dp-buy');
		if(process.argv[3])await a.screenshot({path:process.argv[3]+'/checkout-busy.png'});
		await expect(b.locator('.dp-notice')).toContainText('already opening');
		await expect(a.locator('.dp-notice')).toContainText(/closed|not approved/,{timeout:25000});
		await expect(a.locator('#dp-buy')).toBeEnabled();
		expect(ctx.pages().length).toBe(count);
		await expect(a.locator('#lasso')).not.toBeVisible();
		console.log('Closed sandbox, repeat click and cross-tab lock passed');
	}finally{await ctx.close();}
})().catch(e=>{console.error(e.message.slice(0,420));process.exitCode=1;});

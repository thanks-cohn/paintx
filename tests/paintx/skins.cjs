const {chromium,expect}=require('@playwright/test');
const path=require('node:path');
const dir=path.resolve(process.argv[2]);
const evidence=process.argv[3];
(async()=>{
	const context=await chromium.launchPersistentContext(process.env.DP_PROFILE || '',{
		channel:'chromium',headless:true,ignoreDefaultArgs:['--disable-extensions'],
		args:['--load-extension='+dir,'--disable-extensions-except='+dir],
		viewport:{width:1440,height:960},
	});
	try {
		const worker=context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
		if (!process.env.DP_PROFILE) {
			const home = "https://dearpaint.online/";
			const welcome = context.pages().find(p=>p.url()===home) || await context.waitForEvent("page");
			await welcome.waitForURL(home, {waitUntil:"commit"});
			await welcome.close();
		}
		const page=await context.newPage();
		page.setDefaultTimeout(6000);
		await page.addInitScript(()=>{
			const observer=new MutationObserver(()=>{
				const logo=document.querySelector('.logo');
				if(!logo)return;
				window.firstLogo=[logo.textContent,document.body.dataset.skin];
				observer.disconnect();
			});
			observer.observe(document,{childList:true,subtree:true});
		});
		const checkStartup=async skin=>{
			const first=await page.evaluate(()=>window.firstLogo);
			expect(first).toEqual(['DearPaint',skin]);
			console.log('First logo and skin',first);
		};
		await page.goto(new URL('index.html',worker.url()).href);
		await page.waitForSelector('#dp-skins');
		const choose=async skin=>{
			await page.click('#dp-skins');
			await page.click('[data-choice='+skin+']');
			await expect(page.locator('body')).toHaveAttribute('data-skin',skin);
		};
		await page.click('#dp-skins');
		await page.keyboard.press('Escape');
		await expect(page.locator('#dp-skins')).toBeFocused();
		if(!process.env.DP_PROFILE)await expect(page.locator('body')).toHaveAttribute('data-skin','screen');
		if(!process.env.DP_PROFILE)await checkStartup('screen');
		await page.click('#tools_container #brush');
		const box=await page.locator('#canvas_minipaint').boundingBox();
		await page.mouse.move(box.x+80,box.y+70);
		await page.mouse.down();
		await page.mouse.move(box.x+170,box.y+110,{steps:15});
		await page.mouse.up();
		await page.waitForFunction(()=>!AppConfig.need_render && State.action_history.length >= 2);
		const snapshot=()=>page.evaluate(()=>({
			pixels:document.querySelector('#canvas_minipaint').toDataURL(),
			tool:AppConfig.TOOL.name,layers:AppConfig.layers.map(l=>l.id),zoom:AppConfig.ZOOM,
			history:State.action_history?.length,selection:AppConfig.selection,
		}));
		const before=await snapshot();
		const names=await page.evaluate(async()=>{
			const files=await (await fetch('mascots/manifest.json')).json();
			for(const name of files){
				const img=new Image();
				img.src='mascots/'+name;
				await img.decode();
			}
			return files;
		});
		expect(names).toEqual(['generic-05.png',...Array.from({length:9},(_,i)=>'generic-'+(i+1)+'.png')]);
		const remote=[];
		page.on('request',r=>{if(/^https?:/.test(r.url()))remote.push(r.resourceType());});
		for(const skin of ['floppy','screen','floppy']){
			await choose(skin);
			await page.waitForSelector('#dp-mascot[data-ready='+skin+']');
			const colored=await page.evaluate(()=>{
				const c=document.querySelector('#dp-mascot');
				const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
				for(let i=0;i<d.length;i+=4)if(d[i+3]&&(d[i]!==d[i+1]||d[i]!==d[i+2]||![0,255].includes(d[i])))return true;
				return false;
			});
			expect(colored).toBe(skin==='screen');
			expect(await snapshot()).toEqual(before);
			if(evidence)await page.screenshot({path:evidence+'/'+skin+'.png'});
		}
		expect(remote).toEqual([]);
		expect(await page.locator('#dp-skins').count()).toBe(1);
		await context.setOffline(true);
		await page.reload();
		await page.waitForSelector('#dp-skins');
		await expect(page.locator('body')).toHaveAttribute('data-skin','floppy');
		await checkStartup('floppy');
		await page.evaluate(()=>localStorage.setItem('dearpaint.skin','invalid'));
		await page.reload();
		await page.waitForSelector('#dp-skins');
		await expect(page.locator('body')).toHaveAttribute('data-skin','screen');
		await context.setOffline(true);
		await checkStartup('screen');
		await page.click('#dp-buy');
		await expect(page.locator('.dp-notice')).toContainText('unavailable');
		await expect(page.locator('#dp-buy')).toBeEnabled();
		await expect(page.locator('#lasso')).not.toBeVisible();
		if(evidence){
			await page.click('#dp-license');
			await page.screenshot({path:evidence+'/license.png'});
			await page.keyboard.press('Escape');
			await page.setViewportSize({width:533,height:500});
			await expect(page.locator('#dp-mascot')).toBeHidden();
			await page.screenshot({path:evidence+'/narrow.png'});
		}
		console.log('Installed skin switch, canvas equality, preference and Escape passed');
	} finally {await context.close();}
})().catch(error=>{console.error(error.message.slice(0,400));process.exitCode=1;});

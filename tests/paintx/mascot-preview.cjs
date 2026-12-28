/* global inventory, selectSkin, drawMascot, mascot */
const {chromium,expect}=require('@playwright/test');
const dir=require('node:path').resolve(process.argv[2]);
(async()=>{
	for(const density of [1,1.25,1.5]){
		const ctx=await chromium.launchPersistentContext('',{
			channel:'chromium',headless:true,deviceScaleFactor:density,
			viewport:{width:1440,height:960},ignoreDefaultArgs:['--disable-extensions'],
			args:['--load-extension='+dir,'--disable-extensions-except='+dir],
		});
		try{
			const worker=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker');
			const page=await ctx.newPage();
			await page.goto(new URL('index.html',worker.url()).href);
			await page.waitForSelector('#dp-mascot');
			const count=await page.evaluate(async()=>{
				const names=await inventory;
				const sheet=document.createElement('div');
				sheet.id='preview';
				sheet.style.cssText='position:fixed;top:100px;left:100px;width:720px;height:192px;z-index:9999';
				document.body.append(sheet);
				const original=names.slice();
				try{
					for(const skin of ['screen','floppy']){
						selectSkin(skin);
						for(const name of original){
							names.splice(0,names.length,name);
							await drawMascot();
							if(mascot.hidden||mascot.dataset.ready!==skin)throw Error('Missing '+name);
							const box=mascot.getBoundingClientRect();
							if(box.width>60||box.height>82)throw Error('Envelope exceeded');
							const tile=document.createElement('div');
							tile.style.cssText='float:left;width:72px;height:96px;display:grid;place-items:center;background:'+(skin==='screen'?'#222':'#ccc');
							const c=mascot.cloneNode();
							c.removeAttribute('id');
							c.style.imageRendering=getComputedStyle(mascot).imageRendering;
							c.getContext('2d').drawImage(mascot,0,0);
							tile.append(c);
							sheet.append(tile);
						}
					}
				}finally{names.splice(0,names.length,...original);}
				return sheet.children.length;
			});
			expect(count).toBe(20);
			await page.locator('#preview').screenshot({path:process.argv[3]+'/mascots-'+density*100+'.png'});
		}finally{await ctx.close();}
	}
})().catch(e=>{console.error(e.message);process.exitCode=1;});

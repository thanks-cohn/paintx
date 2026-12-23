const {expect}=require('@playwright/test');
module.exports=async function matrix(page) {
	for(const [width,height,zoom] of [[1920,1080,.8],[1280,720,1],[1024,768,1.25],[800,600,1.5]]){
		const installed = page.url().startsWith('chrome-extension:');
		await page.setViewportSize(installed ? {width,height} : {width:Math.round(width/zoom),height:Math.round(height/zoom)});
		if(installed) {
			await page.bringToFront();
			const value=await page.evaluate(async z=>{
				const tab=await chrome.tabs.getCurrent();
				await chrome.tabs.setZoom(tab.id,z);
				return chrome.tabs.getZoom(tab.id);
			},zoom);
			expect(value).toBeCloseTo(zoom,2);
		}
		await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
		const layout=await page.evaluate(()=>{
			const visible=el=>{
				const rect=el.getBoundingClientRect();
				return rect.width>0 && el.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
			};
			return {
				width:innerWidth, height:innerHeight,
				obscured:[...document.querySelectorAll('.px-actions button,.menu_bar [role=menuitem]')].filter(el=>!visible(el)).map(el=>el.textContent.trim()),
				overflow:document.documentElement.scrollWidth>innerWidth,
			};
		});
		console.log(width,height,zoom,layout);
		expect(layout.obscured).toEqual([]);
		expect(layout.overflow).toBe(false);
	}
	if(page.url().startsWith('chrome-extension:'))await page.evaluate(async()=>chrome.tabs.setZoom((await chrome.tabs.getCurrent()).id,1));
	await page.setViewportSize({width:1280,height:720});
};

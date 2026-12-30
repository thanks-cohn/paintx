// Only exercise a disposable profile. No payment submission or customer data.
const {chromium,expect}=require('@playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const dir=path.resolve(process.argv[2]);
const mode=process.argv[3];
const live=mode==='live';
const upgrade=mode==='upgrade';
const profile=fs.mkdtempSync('/tmp/gate-browser-');
const root=upgrade?path.join(profile,'unpacked'):dir;
if(upgrade) fs.cpSync(path.resolve(process.argv[4]),root,{recursive:true});
const manifest=require(path.join(root,'manifest.json'));
assert.equal(manifest.version,live?'0.3.0':'0.2.0');
const seen=new Set();
let context,page,url,original,step='startup';
async function restore(){
	step='restore';
	assert.ok(!live);
	const code=fs.readFileSync(0,'utf8').trim();
	assert.ok(/^PDX-[A-Za-z0-9_-]{43}$/.test(code));
	await page.click('#dp-license');
	await page.locator('.dp-dialog input').fill(code);
	await page.click('[data-action=redeem]');
	if(mode==='combined' || mode==='capacity'){
		await expect(page.locator('[data-action=cancel]')).toHaveText('Cancel checkout and restore',{timeout:25000});
		await page.click('[data-action=cancel]');
	}
	if(mode==='capacity'){
		await expect(page.locator('.dp-dialog p')).toHaveText(
			'Checkout cancelled. This license has reached its installation limit.',{timeout:45000});
		const input=page.locator('.dp-dialog input');
		await expect(input).toBeEnabled();
		assert.ok(await input.inputValue()==='');
		await page.keyboard.press('Escape');
		await expect(page.locator('#dp-cancel')).toBeHidden();
		await expect(page.locator('#dp-buy:enabled')).toHaveText('DearPaint+ $2.99');
		console.log('Full license preserved after cancellation, correction and purchase available');
		return;
	}
	await expect(page.locator('#dp-buy')).toBeHidden({timeout:25000});
	await page.keyboard.press('Escape');
	await context.setOffline(true);
	await page.reload();
	await page.click('#lasso');
	await page.waitForFunction(()=>AppConfig.TOOL.name==='lasso');
	console.log('restore + offline Lasso passed');
}
async function launch(){
	context=await chromium.launchPersistentContext(path.join(profile,'profile'),{channel:'chromium',
		headless:true,ignoreDefaultArgs:['--disable-extensions'],args:['--load-extension='+root,'--disable-extensions-except='+root]});
	context.on('response',r=>{
		if(r.url().includes('/functions/v1/'))console.log(r.request().postDataJSON()?.body?.action,r.status());
	});
	const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker');
	url=new URL('index.html',worker.url()).href;
	if(original) assert.ok(original===url);
	original=url;
	page=await context.newPage();await page.goto(url);await page.bringToFront();
	page.setDefaultTimeout(25000);
	await page.waitForSelector('#dp-license');
}
const buy=async(resume=false)=>{
	step=resume?'resume':'purchase';
	await expect(page.locator('#dp-buy')).toHaveText(resume?'Resume checkout':'DearPaint+ $2.99',{timeout:20000});
	const tab=context.waitForEvent('page',{timeout:30000}).catch(()=>null);
	await page.click('#dp-buy');
	const stripe=await tab;
	assert.ok(stripe);
	await stripe.waitForURL(/^https:\/\/checkout\.stripe\.com\//,{waitUntil:'commit'});
	const id=new URL(stripe.url()).pathname.split('/').pop();
	assert.ok(id.startsWith(live?'cs_live_':'cs_test_'));
	assert.ok(seen.has(id)===resume);seen.add(id);
	if(!resume && seen.size===1) await stripe.getByText(/\$2\.99/).first().waitFor({timeout:30000});
	return {stripe,id};
};
async function cancel(){
	step='cancel';
	await page.click('#dp-cancel');
	await page.click('[data-action=cancel]');
	await expect(page.locator('.dp-dialog p')).toHaveText('Checkout cancelled.',{timeout:30000});
	await page.keyboard.press('Escape');
	await expect(page.locator('#dp-cancel')).toBeHidden();
}
async function interrupted(){
	assert.ok(!live);
	step='failed tab creation';
	await page.evaluate(()=>{chrome.tabs.create=async()=>{throw Error('tab unavailable');};});
	const created=page.waitForResponse(r=>r.url().includes('/functions/v1/') &&
		r.request().postDataJSON()?.body?.action==='buy');
	await page.click('#dp-buy:enabled');
	const first=(await (await created).json()).reply.body.url;
	seen.add(new URL(first).pathname.split('/').pop());
	await page.waitForSelector('#dp-cancel:enabled');
	await context.close();
	await launch();
	const resumed=await buy(true);
	await resumed.stripe.close();
	await page.bringToFront();
	await page.evaluate(()=>{
		let saved;
		const transport=window.fetch.bind(window);
		window.fetch=async (url,options)=>{
			const action=options?.body && JSON.parse(options.body).body.action;
			if(action==='inspect' && saved){
				window.replayed=true;
				return Response.json(saved);
			}
			const response=await transport(url,options);
			if(action!=='cancel' || !response.ok)return response;
			saved=await response.json();
			window.terminal=saved.reply.body.expired===true;
			return Response.json({...saved,reply:{...saved.reply,body:{...saved.reply.body,recovery:'mismatch'}}});
		};
	});
	step='altered clearance';
	await page.click('#dp-cancel');
	await page.click('[data-action=cancel]');
	const status=page.locator('.dp-dialog p');
	await expect(status).toContainText('Try Check license',{timeout:30000});
	assert.ok(await page.evaluate(()=>window.terminal));
	await expect(page.locator('#dp-cancel')).toBeVisible();
	step='replayed clearance';
	await page.click('[data-action=status]');
	await page.waitForFunction(()=>window.replayed);
	await expect(page.locator('[data-action=status]')).toBeEnabled();
	await expect(page.locator('#dp-cancel')).toBeVisible();
	await context.close();
	await launch();
	await page.click('#dp-license:enabled');
	await page.click('[data-action=status]');
	await expect(page.locator('#dp-buy:enabled')).toHaveText('DearPaint+ $2.99',{timeout:30000});
	console.log('Tab launch failure, tampered proof, replay, restart and signed recheck passed');
}
async function staleActions(){
	assert.ok(!live);
	step='stale actions';
	const first=await buy();
	await first.stripe.close();
	const editors=[];
	for(const action of ['cancel','resume']){
		const editor=await context.newPage();
		editors.push(editor);
		await editor.goto(url);
		await editor.waitForSelector('#dp-cancel:enabled');
		if(action==='cancel'){
			await editor.click('#dp-license');
			await editor.locator('.dp-dialog input').fill('PDX-'+require('node:crypto').randomBytes(32).toString('base64url'));
			await editor.click('[data-action=redeem]');
			await expect(editor.locator('[data-action=cancel]')).toHaveText('Cancel checkout and restore',{timeout:25000});
		}
		// Delay the outer lock request before acquisition, like a suspended editor.
		await editor.evaluate(target=>{
			const locks=navigator.locks, acquire=locks.request.bind(locks);
			locks.request=(name,...args)=>{
				if(name!==target)return acquire(name,...args);
				locks.request=acquire;
				return new Promise(resolve=>{window.releaseAction=resolve;}).then(()=>acquire(name,...args));
			};
		},action==='cancel'?'paintx-licensing':'paintx-checkout');
		await editor.click(action==='cancel'?'[data-action=cancel]':'#dp-buy');
		await editor.waitForFunction(()=>!!window.releaseAction);
	}
	await page.bringToFront();
	await cancel();
	const second=await buy();
	assert.ok(first.id!==second.id);
	await second.stripe.close();
	let unexpected=0;
	context.on('page',()=>unexpected++);
	context.on('request',r=>{
		if(r.url().includes('/functions/v1/') && ['resume','cancel','buy'].includes(r.postDataJSON()?.body?.action)) unexpected++;
	});
	for(const editor of editors){
		await editor.evaluate(()=>window.releaseAction());
		await expect(editor.locator('.dp-dialog p')).toContainText('Checkout changed in another tab',{timeout:20000});
		await editor.close();
	}
	assert.equal(unexpected,0);
	const resumed=await buy(true);
	assert.ok(resumed.id===second.id);
	await page.bringToFront();
	await cancel();
	await resumed.stripe.close();
	console.log('Stale confirm and resume rejected, replacement resumed unchanged and cancelled');
}
async function failures(){
	assert.ok(!live);
	let dropped=false, cancels=0, claims=0, release;
	let gate = new Promise(resolve=>{release=resolve;});
	let pause=false;
	await context.route('**/functions/v1/**',async route=>{
		const b=route.request().postDataJSON()?.body;
		if(b.action==='buy' && !dropped){dropped=true;return route.abort();}
		if(b.action==='claim')claims++;
		if(b.action==='cancel'){
			cancels++;
			if(cancels===1)return route.fulfill({status:503,json:{expired:true}});
			if(pause)await gate;
		}
		await route.continue();
	});
	step='lost launch';
	await page.locator('#dp-buy:enabled').evaluate(el=>{el.click();el.click();});
	await page.waitForSelector('#dp-cancel:enabled');
	for(const skin of ['screen','floppy']){
		await page.setViewportSize({width:390,height:740});
		await page.click('#dp-skins');
		await page.click('[data-choice='+skin+']');
		assert.ok(await page.locator('#dp-cancel').evaluate(el=>{
			const b=el.getBoundingClientRect();
			return b.x>=0 && b.right<=innerWidth && document.elementFromPoint(b.x+4,b.y+4)===el;
		}));
		await page.focus('#dp-cancel');
		await page.keyboard.press('Enter');
		await expect(page.locator('[data-action=keep]')).toBeFocused();
		await page.keyboard.press('Escape');
		await page.waitForSelector('dialog.dp-dialog',{state:'hidden'});
	}
	assert.equal(cancels,0);
	await page.setViewportSize({width:1280,height:800});
	await page.click('#dp-cancel');
	await page.locator('[data-action=cancel]').evaluate(el=>{el.click();el.click();});
	await expect(page.locator('.dp-dialog p')).toContainText('Try Check license');
	assert.equal(cancels,1);
	await page.keyboard.press('Escape');
	await page.click('#dp-cancel');
	await page.click('[data-action=cancel]');
	await expect(page.locator('.dp-dialog p')).toHaveText('Checkout cancelled.',{timeout:20000});
	await page.keyboard.press('Escape');
	console.log('narrow keyboard, duplicate click, dropped buy, unsigned expiry rejection, retry passed');
	step='dismissal';
	const session=await buy();
	await session.stripe.close();
	const invalid='PDX-'+require('node:crypto').randomBytes(32).toString('base64url');
	const enter=async()=>{
		step='alternate code confirmation';
		await page.click('#dp-license');
		await page.locator('.dp-dialog input').fill(invalid);
		await page.click('[data-action=redeem]');
		await expect(page.locator('[data-action=cancel]')).toHaveText('Cancel checkout and restore',{timeout:25000});
	};
	await enter();
	await page.click('[data-action=keep]');
	await enter();
	pause=true;
	const before=claims;
	await page.click('[data-action=cancel]');
	await expect.poll(()=>cancels,{timeout:25000}).toBe(3);
	await page.keyboard.press('Escape');
	release();
	await expect(page.locator('#dp-buy:enabled')).toHaveText('DearPaint+ $2.99',{timeout:30000});
	assert.equal(claims,before);
	await page.click('#dp-license');
	await expect(page.locator('.dp-dialog input')).toHaveValue('');
	await page.keyboard.press('Escape');
	console.log('dismissed in-flight confirm reconciled without competing restore');
	step='unknown';
	const fresh=await buy();await fresh.stripe.close();
	await enter();
	await page.click('[data-action=cancel]');
	await expect(page.locator('.dp-dialog p')).toContainText('Checkout cancelled. Could not restore',{timeout:30000});
	await expect(page.locator('.dp-dialog input')).toBeEnabled();
	console.log('unknown code after confirmed cancellation allows correction');
}
(async()=>{
	try{
		await launch();
		if(mode==='interrupted'){await interrupted();return;}
		if(mode==='stale'){await staleActions();return;}
		if(mode==='failures'){await failures();return;}
		if(mode==='combined' || mode==='capacity'){
			const first=await buy();
			await first.stripe.close();
			await restore();
			return;
		}
		const cycles=mode==='cycles'?10:1;
		for(let i=0;i<cycles;i++){
			if(i && i%2===0)await page.waitForTimeout(61000);
			const start=await buy();
			await start.stripe.close();
			if(!i){
				await context.close();
				if(upgrade) fs.cpSync(dir,root,{recursive:true});
				await launch();
				await page.click('#dp-cancel');
				await page.click('[data-action=keep]');
				await page.click('#dp-license');
				await page.locator('.dp-dialog input').fill('invalid');
				await page.click('[data-action=redeem]');
				await expect(page.locator('.dp-dialog p')).toHaveText(/Check the recovery code/);
				await page.keyboard.press('Escape');
			}
			const resumed=await buy(true);
			assert.ok(start.id===resumed.id);
			if(i%2)await resumed.stripe.close();
			await page.bringToFront();
			const other=await context.newPage();await other.goto(url);
			await other.waitForSelector('#dp-cancel');
			await page.bringToFront();
			if(!i){
				step='artwork';
				const picker=page.waitForEvent('filechooser');
				await page.getByRole('menuitem',{name:'File',exact:true}).click();
				await page.locator('#main_menu').getByText('Import Image',{exact:true}).click();
				await (await picker).setFiles(await require('./fixture.cjs')(page));
				await page.waitForFunction(()=>AppConfig.layer.type==='image' && !AppConfig.background_tasks);
			}
			await cancel();
			if(!i){
				await page.keyboard.press('Escape');
				assert.ok(await page.evaluate(()=>AppConfig.layer.type==='image'));
				await page.keyboard.press('Control+z');
				await page.waitForFunction(()=>AppConfig.layer?.type!=='image');
				console.log('unsaved image and undo passed');
			}
			await other.bringToFront();
			await expect(other.locator('#dp-buy')).toHaveText('DearPaint+ $2.99');
			await other.close();
			if(!resumed.stripe.isClosed())await resumed.stripe.close();
			console.log('cycle',i+1,'new, resumed identical, cancelled, cross-tab clear');
		}
		if(mode==='cycles' || upgrade) await restore();
	} finally {await context?.close();}
})().catch(e=>{console.error(step,e.name,e.stack.split('\n').map(l=>l.match(/checkout-browser\.cjs:\d+:\d+/)?.[0]).filter(Boolean).join(' '));process.exitCode=1;});

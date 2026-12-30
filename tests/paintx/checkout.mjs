// Disposable local PostgreSQL only. Use the Edge driver's own version outside the application.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { service } from '../../supabase/functions/paintx-licensing/service.mjs';
import { pair, b64, utf8, thumb } from '../../src/js/unlimited/licensing/premium-crypto.mjs';
import { seal, profile, now, audience } from '../../src/js/unlimited/licensing/premium-contract.mjs';
import { rpc } from '../../src/js/unlimited/licensing/client.mjs';

const dir = process.env.GATE_PG;
assert.ok(dir?.startsWith('/tmp/'));
const {default:postgres} = await import(dir+'/node_modules/postgres/src/index.js');
const {service:old} = await import(process.env.GATE_BASE+'/supabase/functions/paintx-licensing/service.mjs');
const connect = database => postgres({host:dir,username:'postgres',database,prepare:false});
const admin = connect('postgres');
const dbName = 'fixture_'+Date.now();
await admin.unsafe('create database '+dbName);
const db = connect(dbName);
try {
	for (const role of ['anon','authenticated','paintx_licensing_runtime'])
		if (!(await admin.unsafe('select 1 from pg_roles where rolname=$1',[role])).length)
			await admin.unsafe('create role '+role);
	for (const name of ['25000001_schema','25000002_grants','25000003_overlap','25000004_upgrade','25000005_public-budget','30000001_attempts']) {
		const migration = readFileSync('supabase/migrations/202612'+name+'.sql','utf8');
		await db.begin(tx=>tx.unsafe(migration.replace(/^begin;|commit;\s*$/gm,'').replace('create role paintx_licensing_runtime nologin;', '')));
	}
	const root = await pair(), signer = await pair();
	// Mode only changes isolated fixtures. All Stripe calls use the in-memory adapter below.
	const livemode = process.argv.includes('--simulate-live');
	const p = profile(livemode ? 'live' : 'sandbox','abcdefghijklmnopqrst',root.jwk);
	const certificate = await seal({kind:'leaf',iss:p.issuer,aud:audience,env:p.mode,seq:1,
		kid:p.mode+'-es256-v1',start:now()-100,end:now()+400000,jwk:signer.jwk},root.privateKey);
	const account='fixture', product=livemode?'dearpaint_plus_lifetime':'prod_fixture', price='price_fixture', hook='whsec_'+crypto.randomUUID();
	const config = {account,product,price,p,certificate,key:signer.privateKey,amount:299,enabled:true,
		sandboxDeveloperAdmission:!livemode,publicAdmission:livemode,keks:{v1:b64(crypto.getRandomValues(new Uint8Array(32)))},version:'v1',hooks:[hook]};
	await db`insert into licensing.origin(issuer,mode,account,product) values(${p.issuer},${p.mode},${account},${product})`;
	const offer={amount:299,price,currency:'usd'};
	const code = () => 'PDX-'+b64(crypto.getRandomValues(new Uint8Array(32)));
	const sessions=[], events=new Map(), mail=new Set();
	let race, fault, posts=0, expireCalls=0, intentStatus='succeeded';
	function pay(s) {
		s.status='complete'; s.payment_status='paid'; s.payment_intent='pi_'+sessions.indexOf(s);
		s.customer='fixture'; s.customer_details={email:'fixture@example.invalid'};
	}
	async function stripe(path,form,key) {
		if (path==='account') return {id:account};
		if (path==='balance') return {livemode};
		if (path.startsWith('prices/')) return {id:price,product,livemode,active:true,
			unit_amount:299,currency:'usd',type:'one_time',billing_scheme:'per_unit'};
		if (path.startsWith('products/')) return {id:product,livemode,active:true};
		if (path.startsWith('events/')) return events.get(path.split('/')[1]);
		if (path.startsWith('payment_intents/')) {
			const id=path.split('/')[1].split('?')[0];
			return {id,livemode,status:intentStatus,customer:'fixture',amount_received:299,currency:'usd',
				latest_charge:{paid:true,livemode,payment_intent:id,amount:299,currency:'usd',
					refunded:fault==='refund',amount_refunded:fault==='refund'?299:0,disputed:false}};
		}
		if (path==='checkout/sessions') {
			posts++;
			if (fault==='before') throw Error('offline');
			const id=(livemode?'cs_live_':'cs_test_')+sessions.length;
			const session={id,mode:'payment',client_reference_id:form.client_reference_id,amount_total:299,
				livemode,currency:'usd',status:'open',payment_status:'unpaid',payment_intent:null,
				metadata:{purpose:'paintx-'+p.mode},url:'https://checkout.stripe.com/c/pay/'+id};
			sessions.push(session);
			if (fault==='lost') throw Error('offline');
			return session;
		}
		if (path.startsWith('checkout/sessions?')) return {data:sessions,has_more:false};
		const s=sessions.find(x=>path.split('/')[2]===x.id);
		assert.ok(s);
		if (path.includes('/line_items')) return {has_more:false,data:[{price:{id:fault==='price'?'other':price,
			product,livemode},currency:'usd',amount_total:299,quantity:1}]};
		if (path.endsWith('/expire')) {
			expireCalls++;
			assert.ok(key==='expire-'+s.client_reference_id);
			if (race) return race(s);
			s.status='expired';
			if (fault==='timeout') throw Error('timeout');
		}
		if (fault==='offline') throw Error('offline');
		return {...s};
	}
	const query = (sql,args) => db.begin(async tx=>{
		await tx.unsafe('set local role paintx_licensing_runtime');
		if (fault==='commit' && sql.includes("set state='expired'")) throw Error('rollback');
		return await tx.unsafe(sql,args);
	});
	const send=async (email,secret,id)=>{assert.ok(!mail.has(id));mail.add(id);};
	const app=service(config,query,stripe,send);
	const legacy=old(config,query,stripe,send);
	const closed=service({...config,enabled:false,publicAdmission:false,sandboxDeveloperAdmission:false,price:'price_changed'},query,stripe,send);
	const call=(k,action,c,target=app,o=offer)=>rpc(p,k,action,c,o,async (_,options)=>{
		const packet=JSON.parse(options.body);
		const data=await target.call(packet);
		return Response.json(data);
	});
	const event=async (s,type='checkout.session.completed')=>{
		const id='evt_'+events.size;
		const ev={id,type,livemode,data:{object:{...s}}};
		events.set(id,ev);
		const bytes=JSON.stringify(ev),t=now();
		const sig=createHmac('sha256',hook).update(t+'.'+bytes).digest('hex');
		const deliver=()=>app.webhook(utf8(bytes),'t='+t+',v1='+sig);
		await deliver();await deliver();
	};
	if(process.env.GATE_OLD_CLIENT){
		const {rpc:previous}=await import(process.env.GATE_OLD_CLIENT+'/src/js/unlimited/licensing/client.mjs');
		const keys=await pair(), original=code(), before=posts;
		const oldCall=(target,action,c,terms)=>previous(p,keys,action,c,terms,async(_,options)=>
			Response.json(await target.call(JSON.parse(options.body))));
		const quote=await oldCall(app,'quote');
		const terms={...offer,resume:false,issuer:p.issuer};
		assert.ok(quote.amount===terms.amount && quote.price===terms.price);
		const created=await oldCall(app,'buy',original,terms);
		for(const server of [legacy,app]){
			await oldCall(server,'quote',original);
			const resumed=await oldCall(server,'buy',original,{...terms,resume:true});
			assert.ok(resumed.url===created.url);
		}
		assert.equal(posts,before+1);
		await assert.rejects(call(keys,'cancel',original,legacy));
		assert.equal(sessions.at(-1).status,'open');
		assert.ok((await call(keys,'cancel',original)).expired);
		assert.ok((await oldCall(legacy,'claim',original)).expired);
		console.log('Previous client crossed deployment and rollback with one session');
	}
	const previousExpires=expireCalls;
	const k=await pair(), a=code(), b=code();
	const same=await call(k,'buy',a,legacy);
	assert.ok((await call(k,'resume',a,closed)).url===same.url);
	await assert.rejects(call(k,'cancel',a,legacy));
	await assert.rejects(call(await pair(),'cancel',a));
	const s=sessions.at(-1);
	const ref=s.client_reference_id;
	s.client_reference_id=crypto.randomUUID();
	await assert.rejects(call(k,'cancel',a));
	s.client_reference_id=ref;
	for(const f of ['price','offline']){
		fault=f;await assert.rejects(call(k,'cancel',a));
	}
	fault=null;s.payment_intent='pi_0';intentStatus='processing';
	await assert.rejects(call(k,'cancel',a));assert.equal(expireCalls,previousExpires);
	s.payment_intent=null;intentStatus='succeeded';
	race=()=>{throw Error('timeout');};
	await assert.rejects(call(k,'cancel',a),/PENDING/);assert.equal(s.status,'open');
	race=null;fault='commit';
	await assert.rejects(call(k,'cancel',a));
	fault=null;assert.ok((await call(k,'inspect',a)).expired);
	assert.ok((await call(k,'claim',a,legacy)).expired);
	await call(k,'buy',b);
	assert.ok((await call(k,'cancel',a)).expired);
	assert.equal(sessions.at(-1).status,'open');
	fault='timeout';assert.ok((await call(k,'cancel',b)).expired);fault=null;
	await event(s,'checkout.session.expired');
	console.log('Upgrade, rollback, paused catalog, ownership, processing, stale A/B, timeout and commit recovery passed');
	const miss=code(), stranger=await pair();
	assert.ok((await call(stranger,'cancel',miss)).expired);
	await assert.rejects(call(stranger,'buy',miss,legacy));
	for (const f of ['before','lost']) {
		const key=await pair(), c=code();
		fault=f;await assert.rejects(call(key,'buy',c));fault=null;
		const count=posts;
		if(f==='lost') {
			assert.ok((await call(key,'resume',c)).active);
			assert.ok((await call(key,'cancel',c)).expired);
		} else {
			await db`update licensing.orders set created=now()-interval '31 days' where session is null`;
			await db`update licensing.mail set expires=now()-interval '1 day' where id in(select id from licensing.orders where session is null)`;
			for(const op of ['resume','cancel','buy']) await assert.rejects(call(key,op,c));
		}
		assert.equal(posts,count);
	}
	console.log('Absent order fence, late legacy buy, expired escrow, missing and orphan session passed');
	let paidCode;
	const paidFixtures=[];
	for(const phase of ['before','during','after']){
		const key=await pair(), c=code(); paidCode=c;
		await call(key,'buy',c);
		const current=sessions.at(-1);
		if(phase==='before'){pay(current);await event(current);}
		race=async x=>{pay(x);if(phase==='during')await event(x);throw Error('already paid');};
		assert.ok((await call(key,'cancel',c)).paid);
		const first=await call(key,'claim',c);
		paidFixtures.push({code:c,license:first.license});
		await event(current);await event(current,'checkout.session.expired');
		assert.ok((await call(key,'claim',c)).activation===first.activation);
		await app.drain();await app.drain();
	}
	assert.equal(mail.size,3);
	race=null;
	fault='refund';await assert.rejects(call(await pair(),'claim',paidCode),/REVOKED/);fault=null;
	const buyer=await pair(), c=code();
	await call(buyer,'buy',c);
	await assert.rejects(call(buyer,'claim',paidCode,legacy));
	await call(buyer,'cancel',c);
	const results=await Promise.allSettled([call(buyer,'claim',paidCode),call(buyer,'buy',code(),legacy)]);
	assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
	const count=async()=>Number((await db`select count(*) as n from licensing.slots where license=${paidFixtures.at(-1).license} and active`)[0].n);
	let last,activation;
	while(await count()<3){
		last=await pair();activation=(await call(last,'claim',paidCode)).activation;
	}
	assert.ok((await call(last,'claim',paidCode)).activation===activation);
	await assert.rejects(call(await pair(),'claim',paidCode),/SLOTS/);
	assert.equal(await count(),3);
	const recovering=await pair(), abandoned=code();
	await call(recovering,'buy',abandoned);
	assert.ok((await call(recovering,'cancel',abandoned)).expired);
	await assert.rejects(call(recovering,'claim',code()),/PENDING/);
	await assert.rejects(call(recovering,'claim',paidCode),/SLOTS/);
	assert.equal(await count(),3);
	// Seed a previously disabled slot on another fixture. Never release an activation.
	const inactive=paidFixtures[0], fp=await thumb(recovering.jwk);
	await db`insert into licensing.slots values(${inactive.license},${fp},2,${crypto.randomUUID()},false)`;
	await assert.rejects(call(recovering,'claim',inactive.code),/SLOTS/);
	assert.equal((await db`select active from licensing.slots where fp=${fp}`)[0].active,false);
	const eligible=paidFixtures[1];
	// Drop the first response after allocation, then replay with a fresh request nonce.
	await call(recovering,'claim',eligible.code);
	const retry=await call(recovering,'claim',eligible.code);
	const active=await db`select activation from licensing.slots where fp=${fp} and active`;
	assert.equal(active.length,1);
	assert.ok(active[0].activation===retry.activation);
	assert.equal(await count(),3);
	console.log('Cancellation then unknown, full, inactive and eligible recovery with retry passed');
	console.log('Signed webhook ordering, single delivery, refund rejection, conflicting legacy buy/claim and slot capacity passed');
} finally {
	await db.end();
	await admin.unsafe('drop database '+dbName);
	await admin.end();
}
